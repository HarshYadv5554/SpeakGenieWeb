/**
 * STT-LLM-TTS Call Manager
 * Alternative pipeline to Gemini Live for AI calls with accent support
 */

import { sendGeminiChat } from './geminiClient';

export type CallStatus = 'idle' | 'connecting' | 'listening' | 'thinking' | 'speaking' | 'error';

export interface Message {
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

interface SttLlmTtsCallConfig {
  characterId: string;
  characterName: string;
  systemPrompt: string;
  accentCode: string; // e.g., 'en-US', 'en-GB', 'en-IN', 'en-AU', 'hi-IN'
  onStatusChange?: (status: CallStatus) => void;
  onTranscript?: (text: string, isFinal: boolean) => void;
  onMessage?: (message: Message) => void;
  onError?: (error: Error) => void;
  onMicStateChange?: (enabled: boolean) => void;
  onUserTurnToSpeak?: () => void;
}

// Web Speech API types (not fully standardized)
interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

// Extended window type for Web Speech API
interface WindowWithSpeech extends Window {
  SpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitAudioContext?: typeof AudioContext;
}

export class SttLlmTtsCallManager {
  private status: CallStatus = 'idle';
  private recognition: SpeechRecognitionInstance | null = null;
  private audioContext: AudioContext | null = null;
  private currentAudioSource: AudioBufferSourceNode | null = null;
  private conversationHistory: Message[] = [];
  private config: SttLlmTtsCallConfig;
  private isProcessing = false;
  private backendUrl = 'https://speakgenie-backend-241028309955.us-central1.run.app';
  private micEnabled = false; // Default mic off for manual control

  constructor(config: SttLlmTtsCallConfig) {
    this.config = config;
  }

  /**
   * Start the call session
   */
  async start(): Promise<void> {
    try {
      this.updateStatus('connecting');

      // Initialize audio context with user gesture (already happened via button click)
      const windowWithWebkit = window as WindowWithSpeech;
      const AudioContextConstructor = window.AudioContext || windowWithWebkit.webkitAudioContext;
      
      if (!AudioContextConstructor) {
        throw new Error('AudioContext not supported in this browser');
      }
      
      this.audioContext = new AudioContextConstructor();

      // Resume audio context immediately to reduce latency
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      // Initialize speech recognition
      const windowWithSpeech = window as WindowWithSpeech;
      const SpeechRecognition = windowWithSpeech.SpeechRecognition || windowWithSpeech.webkitSpeechRecognition;

      if (!SpeechRecognition) {
        throw new Error('Speech recognition not supported in this browser');
      }

      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      // Use the configured language/accent code for speech recognition
      this.recognition.lang = this.config.accentCode;
      this.recognition.maxAlternatives = 1; // Reduce processing overhead

      this.recognition.onstart = () => {
        this.updateStatus('listening');
      };

      this.recognition.onresult = (event: SpeechRecognitionEvent) => {
        // Completely ignore and don't process anything when AI is speaking or mic is disabled
        if (this.status === 'speaking' || this.status === 'thinking' || !this.micEnabled) {
          return; // Ignore all user speech while AI is processing or talking or mic is off
        }

        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }

        if (interimTranscript && this.config.onTranscript) {
          this.config.onTranscript(interimTranscript, false);
        }

        if (finalTranscript && !this.isProcessing) {
          this.isProcessing = true;
          // Clear interim transcript when final transcript is ready
          if (this.config.onTranscript) {
            this.config.onTranscript('', true);
          }
          this.handleUserMessage(finalTranscript.trim());
        }
      };

      this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'no-speech' || event.error === 'aborted') {
          // Capture stable references to avoid race conditions
          const recognition = this.recognition;
          const status = this.status;
          const micEnabled = this.micEnabled;
          
          // Ignore no-speech/aborted errors, just restart immediately if mic is enabled
          if (status === 'listening' && micEnabled && recognition) {
            setTimeout(() => {
              // Use captured instance to avoid racing with stop() or reassignment
              try {
                recognition.start();
              } catch (err) {
                // Ignore errors if recognition was already stopped
                console.debug('Recognition restart failed (likely stopped):', err);
              }
            }, 50);
          }
        } else if (event.error !== 'network') {
          this.handleError(new Error(`Speech recognition error: ${event.error}`));
        }
      };

      this.recognition.onend = () => {
        // Restart recognition if we're still in listening mode and mic is enabled
        if (this.status === 'listening' && this.micEnabled && this.recognition) {
          try {
            this.recognition.start();
          } catch (error) {
            console.error('Error restarting recognition:', error);
          }
        }
      };

      // Do NOT enable mic automatically - wait for user to toggle it
      // this.enableMic(); // REMOVED

      // Send initial greeting
      await this.sendInitialGreeting();

    } catch (error) {
      this.handleError(error instanceof Error ? error : new Error('Failed to start call'));
    }
  }

  /**
   * Send initial greeting from the AI character
   */
  private async sendInitialGreeting(): Promise<void> {
    try {
      // Determine language instruction based on accent code
      const isHindi = this.config.accentCode === 'hi-IN';
      const languageInstruction = isHindi
        ? 'Respond in Hindi (Devanagari script) with English words mixed in for teaching. Example: "नमस्ते! मैं आपकी English सीखने में help करूंगी।"'
        : 'Respond in English and hindi for teaching purposes.';

      const greetingPrompt = `${this.config.systemPrompt}\n\n${languageInstruction}\n\nStart the conversation with a friendly greeting as ${this.config.characterName}. Keep it to 1 sentence (under 20 words).`;

      // Use timeout for faster failure
      const responsePromise = sendGeminiChat([], greetingPrompt);
      const timeoutPromise = new Promise<string>((_, reject) =>
        setTimeout(() => reject(new Error('Greeting timeout')), 5000)
      );

      const response = await Promise.race([responsePromise, timeoutPromise]);

      if (!response) {
        throw new Error('No response from AI');
      }

      const message: Message = {
        role: 'assistant',
        text: response,
        timestamp: Date.now()
      };

      this.conversationHistory.push(message);

      if (this.config.onMessage) {
        this.config.onMessage(message);
      }

      await this.speakText(response);

      // After initial greeting, set status to listening (but don't start recognition yet)
      if (this.status !== 'idle') {
        this.updateStatus('listening');
      }
    } catch (error) {
      console.error('Error sending initial greeting:', error);
      // Even if greeting fails, set to listening state
      if (this.status !== 'idle') {
        this.updateStatus('listening');
      }
    }
  }

  /**
   * Handle user message from STT
   */
  private async handleUserMessage(text: string): Promise<void> {
    if (!text.trim()) {
      this.isProcessing = false;
      return;
    }

    try {
      // Stop recognition completely while processing to prevent freezing
      if (this.recognition) {
        try {
          this.recognition.stop();
        } catch (e) {
          // Already stopped
        }
      }

      this.updateStatus('thinking');

      // Add user message to history
      const userMessage: Message = {
        role: 'user',
        text,
        timestamp: Date.now()
      };

      this.conversationHistory.push(userMessage);

      if (this.config.onMessage) {
        this.config.onMessage(userMessage);
      }

      // Build conversation context (only last 6 messages for speed)
      const recentHistory = this.conversationHistory.slice(-6);
      const conversationContext = recentHistory
        .map(msg => `${msg.role === 'user' ? 'User' : this.config.characterName}: ${msg.text}`)
        .join('\n');

      // Determine language instruction based on accent code
      const isHindi = this.config.accentCode === 'hi-IN';
      const languageInstruction = isHindi
        ? 'Respond in Hindi (Devanagari script) with some English words mixed in for teaching purposes. Example: "बहुत अच्छा! यह एक good example है।"'
        : 'Respond in English.';

      const prompt = `${this.config.systemPrompt}\n\n${languageInstruction}\n\nRecent conversation:\n${conversationContext}\n\nRespond as ${this.config.characterName} in 1-2 short sentences (under 40 words). Be conversational.`;

      // Get LLM response with timeout to prevent long waits
      const responsePromise = sendGeminiChat([], prompt);
      const timeoutPromise = new Promise<string>((_, reject) =>
        setTimeout(() => reject(new Error('Response timeout')), 10000)
      );

      const response = await Promise.race([responsePromise, timeoutPromise]);

      if (!response) {
        throw new Error('No response from AI');
      }

      // Add assistant message to history
      const assistantMessage: Message = {
        role: 'assistant',
        text: response,
        timestamp: Date.now()
      };

      this.conversationHistory.push(assistantMessage);

      if (this.config.onMessage) {
        this.config.onMessage(assistantMessage);
      }

      // Speak the response
      await this.speakText(response);

      // Resume listening - speakText will handle restarting recognition
      this.isProcessing = false;

    } catch (error) {
      console.error('Error handling user message:', error);
      this.isProcessing = false;

      // Restart recognition on error if mic is enabled
      if (this.recognition && this.status !== 'idle' && this.micEnabled) {
        this.updateStatus('listening');
        try {
          this.recognition.start();
        } catch (e) {
          // Already running
        }
      }

      this.handleError(error instanceof Error ? error : new Error('Failed to process message'));
    }
  }

  /**
   * Clean text for TTS by removing punctuation that shouldn't be spoken
   */
  private cleanTextForTTS(text: string): string {
    return text
      // Remove asterisks (often used for emphasis in markdown)
      .replace(/\*/g, '')
      // Remove multiple exclamation/question marks, keep only one
      .replace(/!+/g, '!')
      .replace(/\?+/g, '?')
      // Remove ellipsis
      .replace(/\.{3,}/g, ' ')
      // Remove quotation marks (but not apostrophes in contractions)
      .replace(/[""]/g, '')
      // Remove smart quotes at start/end of words, but keep apostrophes mid-word
      .replace(/^['']/g, '')
      .replace(/['']\s/g, ' ')
      .replace(/\s['']/g, ' ')
      .replace(/['']$/g, '')
      // Remove parentheses and brackets
      .replace(/[()[\]{}]/g, '')
      // Remove dashes and underscores
      .replace(/[-_]/g, ' ')
      // Remove multiple spaces
      .replace(/\s+/g, ' ')
      // Trim whitespace
      .trim();
  }

  /**
   * Convert text to speech and play it
   */
  private async speakText(text: string): Promise<void> {
    try {
      this.updateStatus('speaking');

      // Auto-disable mic when TTS starts speaking
      this.disableMic();

      // Stop any currently playing audio
      if (this.currentAudioSource) {
        this.currentAudioSource.stop();
        this.currentAudioSource = null;
      }

      // Clean text for TTS
      const cleanedText = this.cleanTextForTTS(text);

      // Call backend TTS endpoint with binary format
      console.log('[TTS] Requesting speech for text:', cleanedText.substring(0, 50), '...');
      console.log('[TTS] Using accent/language code:', this.config.accentCode);

      const response = await fetch(`${this.backendUrl}/tts?format=binary`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: cleanedText,
          accentCode: this.config.accentCode,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[TTS] Error response:', response.status, errorText);
        throw new Error(`TTS request failed: ${response.status} ${errorText}`);
      }

      console.log('[TTS] Successfully received audio response');

      const arrayBuffer = await response.arrayBuffer();

      // Ensure audio context is available (some browsers may suspend/clear it)
      if (!this.audioContext) {
        const windowWithWebkit = window as WindowWithSpeech;
        const AudioContextConstructor = window.AudioContext || windowWithWebkit.webkitAudioContext;
        if (!AudioContextConstructor) {
          throw new Error('AudioContext not supported in this browser');
        }
        this.audioContext = new AudioContextConstructor();
      }

      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      const decodedAudio = await this.audioContext.decodeAudioData(arrayBuffer);

      // Play the audio
      const source = this.audioContext.createBufferSource();
      source.buffer = decodedAudio;
      source.connect(this.audioContext.destination);
      this.currentAudioSource = source;

      // When audio finishes, go back to listening immediately
      source.onended = () => {
        this.currentAudioSource = null;
        if (this.status !== 'idle') {
          this.updateStatus('listening');
          // Notify that it's user's turn to speak (for UI glow effect)
          if (this.config.onUserTurnToSpeak) {
            this.config.onUserTurnToSpeak();
          }
          // Restart recognition immediately for faster response if mic is enabled
          if (this.recognition && this.status === 'listening' && this.micEnabled) {
            try {
              this.recognition.start();
            } catch (e) {
              // Already running, ignore
            }
          }
        }
      };

      source.start(0);

    } catch (error) {
      console.error('Error speaking text:', error);
      // Continue even if TTS fails
      if (this.status !== 'idle') {
        this.updateStatus('listening');
      }
    }
  }

  /**
   * Stop the call session
   */
  stop(): void {
    this.updateStatus('idle');

    // Stop recognition
    if (this.recognition) {
      this.recognition.stop();
      this.recognition = null;
    }

    // Stop audio
    if (this.currentAudioSource) {
      this.currentAudioSource.stop();
      this.currentAudioSource = null;
    }

    // Close audio context
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    this.conversationHistory = [];
    this.isProcessing = false;
    this.micEnabled = false;
  }

  /**
   * Enable microphone and start speech recognition
   */
  enableMic(): void {
    this.micEnabled = true;
    // Notify UI of mic state change
    if (this.config.onMicStateChange) {
      this.config.onMicStateChange(true);
    }
    // Ensure we're in listening state when mic is enabled
    if (this.status === 'connecting' || this.status === 'idle') {
      this.updateStatus('listening');
    }
    if (this.recognition && (this.status === 'listening' || this.status === 'connecting')) {
      try {
        this.recognition.start();
      } catch (e) {
        // Already running, ignore
        console.error('Recognition already running:', e);
      }
    }
  }

  /**
   * Disable microphone and stop speech recognition
   */
  disableMic(): void {
    this.micEnabled = false;
    // Notify UI of mic state change
    if (this.config.onMicStateChange) {
      this.config.onMicStateChange(false);
    }
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        // Already stopped, ignore
      }
    }
  }

  /**
   * Check if microphone is enabled
   */
  isMicEnabled(): boolean {
    return this.micEnabled;
  }

  /**
   * Get current conversation history
   */
  getMessages(): Message[] {
    return [...this.conversationHistory];
  }

  /**
   * Get current status
   */
  getStatus(): CallStatus {
    return this.status;
  }

  /**
   * Update status and notify listeners
   */
  private updateStatus(newStatus: CallStatus): void {
    this.status = newStatus;
    if (this.config.onStatusChange) {
      this.config.onStatusChange(newStatus);
    }
  }

  /**
   * Handle errors
   */
  private handleError(error: Error): void {
    console.error('SttLlmTtsCallManager error:', error);
    this.updateStatus('error');
    if (this.config.onError) {
      this.config.onError(error);
    }
  }

  /**
   * Test if STT is available
   */
  static isSupported(): boolean {
    const windowWithSpeech = window as WindowWithSpeech;
    const SpeechRecognition = windowWithSpeech.SpeechRecognition || windowWithSpeech.webkitSpeechRecognition;
    return !!SpeechRecognition;
  }
}
