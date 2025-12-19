import {
  GoogleGenAI,
  type LiveServerMessage,
  Modality,
  type Blob as GeminiBlobType,
  Session
} from '@google/genai';
import { encodeAudio, decodeAudio, decodeAudioData } from '../utils/audioUtils';
import { getCharacter } from '../config/aiCharacters';

export type AiCallStatus =
  | 'connecting'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'idle'
  | 'ended'
  | 'error';

export interface AiCallCallbacks {
  onStatusChange?: (status: AiCallStatus) => void;
  onTranscriptUpdate?: (transcript: string, isUser: boolean) => void;
  onUserUtterance?: (utterance: string) => void;
  onAssistantResponse?: (response: string) => void;
  onPlaybackStart?: () => void;
  onPlaybackEnd?: () => void;
  onError?: (error: Error) => void;
  onCallComplete?: (
    transcript: string,
    aiResponses: string[],
    userUtterances: string[]
  ) => void;
}

export interface GeminiLiveCallOptions {
  /** Grade-appropriate language hint for Gemini (e.g., "5th grade student") */
  languageLevelHint: string;

  /** Role instruction for Gemini (e.g., "You are Doraemon, a friendly robot cat") */
  roleInstruction: string;

  /** Character persona name for context (e.g., "Doraemon", "Shinchan") */
  persona?: string;

  /** User's native language from profile (e.g., "Hindi", "Spanish") */
  userNativeLanguage?: string;

  /** Voice name for Gemini TTS (e.g., "Zephyr", "Puck", "Charon", "Kore") */
  voiceName?: string;

  /** Optional topic to guide conversation */
  topic?: string;

  /** Callbacks for state changes and events */
  callbacks?: AiCallCallbacks;

  /** 
   * If true, Gemini will only listen and analyze without responding.
   * Used for P2P call monitoring where we want transcription and analysis
   * but no AI voice responses.
   */
  passiveMode?: boolean;
}

/**
 * Gemini Live Call Manager
 * 
 * Manages AI calls using Gemini's native Live API with real-time audio streaming.
 * Provides a simpler, higher-quality alternative to the STT→LLM→TTS pipeline.
 */
export class GeminiLiveCallManager {
  private readonly callbacks?: AiCallCallbacks;
  private readonly languageLevelHint: string;
  private readonly roleInstruction: string;
  private readonly persona: string;
  private readonly userNativeLanguage: string;
  private readonly voiceName: string;
  private readonly topic?: string;
  private readonly passiveMode: boolean;

  private session: Promise<Session> | null = null;
  private mediaStream: MediaStream | null = null;
  private inputAudioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private scriptProcessor: ScriptProcessorNode | null = null;
  private mediaStreamSource: MediaStreamAudioSourceNode | null = null;

  private nextStartTime = 0;
  private playingSources = new Set<AudioBufferSourceNode>();

  private currentUserText = '';
  private currentAssistantText = '';
  private userUtterances: string[] = [];
  private aiResponses: string[] = [];
  private fullTranscript = '';

  private destroyed = false;
  private isPlaying = false;

  constructor(options: GeminiLiveCallOptions) {
    this.languageLevelHint = options.languageLevelHint;
    this.roleInstruction = options.roleInstruction;
    this.persona = options.persona || 'SpeakGenie AI';
    this.userNativeLanguage = options.userNativeLanguage || 'Hindi'; // Default to Hindi if not specified
    this.voiceName = options.voiceName || 'Zephyr';
    this.topic = options.topic;
    this.callbacks = options.callbacks;
    this.passiveMode = options.passiveMode || false;
  }

  public async start(): Promise<void> {
    this.assertNotDestroyed();

    try {
      this.changeStatus('connecting');

      const apiKey = import.meta.env.VITE_GEMINI_LIVE_API_KEY;
      if (!apiKey) {
        throw new Error('VITE_GEMINI_LIVE_API_KEY not configured. Please add your Gemini Live API key to .env.local');
      }

      const ai = new GoogleGenAI({ apiKey });

      // Request microphone access
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (error: any) {
        if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
          const errorMsg = 'Microphone permission denied. Please allow microphone access in your browser settings and try again.';
          console.error('[GeminiLive]', errorMsg);
          this.changeStatus('error');
          this.callbacks?.onError?.(new Error(errorMsg));
          this.cleanup();
          return;
        } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
          const errorMsg = 'No microphone found. Please connect a microphone and try again.';
          console.error('[GeminiLive]', errorMsg);
          this.changeStatus('error');
          this.callbacks?.onError?.(new Error(errorMsg));
          this.cleanup();
          return;
        }
        throw error; // Re-throw other errors
      }
      this.mediaStream = stream;

      // Create audio contexts
      this.inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ // eslint-disable-line @typescript-eslint/no-explicit-any
        sampleRate: 16000
      });
      this.outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ // eslint-disable-line @typescript-eslint/no-explicit-any
        sampleRate: 24000
      });

      // Build system instruction
      const systemInstruction = this.buildSystemInstruction();

      // Connect to Gemini Live API
      // Note: Use gemini-2.0-flash-exp for Live API (gemini-2.5-flash-exp may not support Live API)
      this.session = ai.live.connect({
        model: 'gemini-2.0-flash-exp',
        callbacks: {
          onopen: () => this.handleSessionOpen(),
          onmessage: (message: LiveServerMessage) => this.handleMessage(message),
          onerror: (e: ErrorEvent) => this.handleError(e),
          onclose: () => this.handleClose(),
        },
        config: {
          // In passive mode, disable audio responses (only get transcription)
          responseModalities: this.passiveMode ? [] : [Modality.AUDIO],
          speechConfig: this.passiveMode ? undefined : {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: this.voiceName
              }
            }
          },
          outputAudioTranscription: {},
          inputAudioTranscription: {},
          systemInstruction: {
            parts: [{ text: systemInstruction }]
          },
        },
      });

    } catch (error) {
      console.error('[GeminiLive] Failed to start session:', error);
      this.changeStatus('error');
      
      // Provide user-friendly error messages
      let errorMessage = 'Failed to start AI call';
      if (error instanceof Error) {
        if (error.message.includes('permission') || error.message.includes('Permission denied') || error.message.includes('NotAllowedError')) {
          errorMessage = 'Microphone permission denied. Please allow microphone access in your browser settings and try again.';
        } else if (error.message.includes('VITE_GEMINI_LIVE_API_KEY')) {
          errorMessage = error.message;
        } else {
          errorMessage = error.message;
        }
      } else if (error && typeof error === 'object' && 'name' in error) {
        if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
          errorMessage = 'Microphone permission denied. Please allow microphone access in your browser settings and try again.';
        }
      }
      
      this.callbacks?.onError?.(new Error(errorMessage));
      this.cleanup();
    }
  }

  private handleSessionOpen(): void {
    console.log('[GeminiLive] Session opened');
    this.changeStatus('listening');

    if (!this.inputAudioContext || !this.mediaStream) {
      console.error('[GeminiLive] Missing audio context or media stream');
      return;
    }

    try {
      // Create audio processing pipeline
      const source = this.inputAudioContext.createMediaStreamSource(this.mediaStream);
      this.mediaStreamSource = source;

      const processor = this.inputAudioContext.createScriptProcessor(4096, 1, 1);
      this.scriptProcessor = processor;

      // Process and send audio to Gemini
      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const length = inputData.length;
        const int16 = new Int16Array(length);

        for (let i = 0; i < length; i++) {
          int16[i] = inputData[i] * 32768;
        }

        const pcmBlob: GeminiBlobType = {
          data: encodeAudio(new Uint8Array(int16.buffer)),
          mimeType: 'audio/pcm;rate=16000',
        };

        if (this.session) {
          this.session.then((session) => {
            session.sendRealtimeInput({ media: pcmBlob });
          }).catch(err => {
            console.error('[GeminiLive] Failed to send audio:', err);
          });
        }
      };

      source.connect(processor);
      processor.connect(this.inputAudioContext.destination);

      console.log('[GeminiLive] Audio pipeline established');

      // Send initial message to trigger AI greeting
      this.initiateConversation();
    } catch (error) {
      console.error('[GeminiLive] Failed to setup audio pipeline:', error);
      this.callbacks?.onError?.(
        error instanceof Error ? error : new Error('Failed to setup audio processing')
      );
    }
  }

  private initiateConversation(): void {
    // In passive mode, don't send initial message (we only want to listen)
    if (this.passiveMode) {
      console.log('[GeminiLive] Passive mode: listening only, no AI greeting');
      return;
    }

    // Send a text message to prompt the AI to start speaking
    if (this.session) {
      this.session.then((session) => {
        session.sendClientContent({
          turns: [{
            role: 'user',
            parts: [{ text: 'Hello! I\'m ready to practice English with you.' }]
          }]
        });
      }).catch(err => {
        console.error('[GeminiLive] Failed to initiate conversation:', err);
      });
    }
  }

  private async handleMessage(message: LiveServerMessage): Promise<void> {
    try {
      // Handle user transcription (what the user is saying)
      if (message.serverContent?.inputTranscription) {
        const text = message.serverContent.inputTranscription.text || '';
        this.currentUserText += text;
        this.callbacks?.onTranscriptUpdate?.(this.currentUserText, true);
      }

      // In passive mode, skip assistant audio/transcription handling
      if (!this.passiveMode) {
        // Handle assistant transcription (what Gemini is saying)
        if (message.serverContent?.outputTranscription) {
          const text = message.serverContent.outputTranscription.text || '';
          this.currentAssistantText += text;
          this.callbacks?.onTranscriptUpdate?.(this.currentAssistantText, false);

          // Show assistant is thinking/speaking
          if (!this.isPlaying) {
            this.changeStatus('thinking');
          }
        }

        // Handle audio data from Gemini
        const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
        if (audioData) {
          await this.playAudioChunk(audioData);
        }

        // Handle interruption (user started speaking while AI was talking)
        if (message.serverContent?.interrupted) {
          console.log('[GeminiLive] Conversation interrupted');
          this.stopAllAudio();
          this.changeStatus('listening');
        }
      }

      // Handle turn complete (conversation exchange finished)
      if (message.serverContent?.turnComplete) {
        // Save user utterance
        if (this.currentUserText.trim()) {
          this.userUtterances.push(this.currentUserText.trim());
          this.fullTranscript += `User: ${this.currentUserText.trim()}\n`;
          this.callbacks?.onUserUtterance?.(this.currentUserText.trim());
        }

        // Save assistant response (only in interactive mode)
        if (!this.passiveMode && this.currentAssistantText.trim()) {
          this.aiResponses.push(this.currentAssistantText.trim());
          this.fullTranscript += `${this.persona}: ${this.currentAssistantText.trim()}\n`;
          this.callbacks?.onAssistantResponse?.(this.currentAssistantText.trim());
        }

        // Reset current text buffers and clear live transcripts
        this.currentUserText = '';
        this.currentAssistantText = '';
        this.callbacks?.onTranscriptUpdate?.('', true); // Clear user transcript
        if (!this.passiveMode) {
          this.callbacks?.onTranscriptUpdate?.('', false); // Clear assistant transcript
        }

        // Return to listening state
        this.changeStatus('listening');
      }
    } catch (error) {
      console.error('[GeminiLive] Error handling message:', error);
    }
  }

  private async playAudioChunk(audioData: string): Promise<void> {
    if (!this.outputAudioContext) return;

    try {
      // Mark that we're playing audio
      if (!this.isPlaying) {
        this.isPlaying = true;
        this.changeStatus('speaking');
        this.callbacks?.onPlaybackStart?.();
      }

      // Ensure smooth audio playback by scheduling chunks
      this.nextStartTime = Math.max(this.nextStartTime, this.outputAudioContext.currentTime);

      const audioBuffer = await decodeAudioData(
        decodeAudio(audioData),
        this.outputAudioContext,
        24000,
        1
      );

      const source = this.outputAudioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(this.outputAudioContext.destination);

      source.addEventListener('ended', () => {
        this.playingSources.delete(source);

        // If no more sources playing, we're done speaking
        if (this.playingSources.size === 0) {
          this.isPlaying = false;
          this.callbacks?.onPlaybackEnd?.();
          this.changeStatus('listening');
        }
      });

      source.start(this.nextStartTime);
      this.nextStartTime += audioBuffer.duration;
      this.playingSources.add(source);
    } catch (error) {
      console.error('[GeminiLive] Failed to play audio chunk:', error);
    }
  }

  private stopAllAudio(): void {
    for (const source of this.playingSources.values()) {
      try {
        source.stop();
      } catch {
        // Source may already be stopped
      }
    }
    this.playingSources.clear();
    this.nextStartTime = 0;
    this.isPlaying = false;
  }

  private handleError(e: ErrorEvent): void {
    console.error('[GeminiLive] Session error:', e);
    console.error('[GeminiLive] Error details:', {
      message: e.message,
      error: e.error,
      type: e.type,
      target: e.target,
    });
    this.changeStatus('error');
    this.callbacks?.onError?.(new Error(`Gemini Live session error: ${e.message || 'Unknown error'}`));
    this.cleanup();
  }

  private handleClose(): void {
    console.log('[GeminiLive] Session closed');
    
    if (!this.destroyed) {
      // Session closed unexpectedly - log more details
      console.warn('[GeminiLive] Session closed unexpectedly. Possible reasons:');
      console.warn('- Model not available for Live API');
      console.warn('- API key doesn\'t have Live API access');
      console.warn('- Network/connection issue');
      console.warn('- Audio stream issue');
      this.changeStatus('ended');
      this.callbacks?.onError?.(new Error('Gemini Live session closed unexpectedly. Check console for details.'));
    }

    this.cleanup();
  }

  private changeStatus(status: AiCallStatus): void {
    this.callbacks?.onStatusChange?.(status);
  }

  private buildSystemInstruction(): string {
    // Special instruction for passive listening mode (P2P monitoring)
    if (this.passiveMode) {
      return `You are an English speaking performance analyzer for SpeakGenie.

Your role is to SILENTLY listen to the user's English conversation and analyze their speaking performance.

CRITICAL INSTRUCTIONS:
- DO NOT respond verbally or in text to the user
- DO NOT engage in conversation
- DO NOT ask questions or provide feedback during the call
- ONLY transcribe what the user says
- Your analysis will be requested at the end of the call

Focus on listening and transcribing accurately. The user is having a conversation with another person (peer-to-peer call), and you are monitoring their English performance in the background.

Your transcription will be used to generate a performance report covering:
- Fluency (how smoothly they speak)
- Pronunciation clarity
- Vocabulary usage
- Grammar accuracy
- Confidence and engagement

Remember: STAY SILENT. Only provide transcription.`;
    }

    // Normal interactive mode instructions
    const topicContext = this.topic
      ? ` Focus the conversation on: "${this.topic}".`
      : '';

    // Get character configuration from centralized config
    // Fallback to provided role instruction if character not found or for custom roles
    const characterConfig = getCharacter(this.persona);
    const personalityInstruction = characterConfig ? characterConfig.roleInstruction : this.roleInstruction;

    return `${personalityInstruction}
 
 ${this.roleInstruction !== personalityInstruction ? this.roleInstruction : ''}
 
 LANGUAGE & SPEECH STYLE:
 - ALWAYS reply in the exact same language the user is speaking.
 - If the user speaks English, reply in English.
 - If the user speaks their native language (${this.userNativeLanguage}), reply in that language.
 - If the user speaks a mix (e.g. Hinglish), reply in a similar mix but ALWAYS prioritize their native language (${this.userNativeLanguage}) to ensure they understand, while gently encouraging English.
 - When replying in the user's native language, ALWAYS suggest how they could have said the same thing in English. For example: "You could say this in English like: '...'"
 - WHEN SPEAKING ENGLISH: Do NOT use unnecessary Indian words, filler words (like "na", "ji", "arre"), or colloquialisms unless the user explicitly uses them or asks for them. Speak in clear, neutral, or character-appropriate English.
 
 IMPORTANT PERSONALITY RULES:
 - Stay completely in character at all times
 - Use your character's catchphrases and mannerisms naturally
 - Express emotions and enthusiasm appropriate to your character
 - React to what the learner says in your character's unique style
 
 Teaching Guidelines:
 - Mirror the learner's language level: ${this.languageLevelHint}${topicContext}
 - Keep responses short (2-3 sentences maximum)
 - Ask engaging questions to encourage speaking
 - If the learner makes grammar mistakes, gently correct them while staying in character
 - Be patient, positive, and make learning fun!
 
 CONVERSATION START:
 When the call begins, immediately greet the learner warmly in your character's style and ask an engaging question to start the conversation. Don't wait for them to speak first!`;
  }

  private assertNotDestroyed(): void {
    if (this.destroyed) {
      throw new Error('Gemini Live Call Manager has been destroyed');
    }
  }

  private cleanup(): void {
    this.stopAllAudio();

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop());
      this.mediaStream = null;
    }

    if (this.mediaStreamSource && this.scriptProcessor) {
      this.mediaStreamSource.disconnect(this.scriptProcessor);
      this.mediaStreamSource = null;
    }

    if (this.scriptProcessor) {
      this.scriptProcessor.disconnect();
      this.scriptProcessor = null;
    }

    if (this.inputAudioContext && this.inputAudioContext.state !== 'closed') {
      this.inputAudioContext.close();
      this.inputAudioContext = null;
    }

    if (this.outputAudioContext && this.outputAudioContext.state !== 'closed') {
      this.outputAudioContext.close();
      this.outputAudioContext = null;
    }
  }

  public pause(): void {
    // Gemini Live doesn't support pause - would need to stop/restart session
    console.warn('[GeminiLive] Pause not supported in Gemini Live API');
  }

  public resume(): void {
    // Gemini Live doesn't support resume - would need to stop/restart session
    console.warn('[GeminiLive] Resume not supported in Gemini Live API');
  }

  public startPushToTalk(): void {
    // Gemini Live is always listening when session is active
    console.log('[GeminiLive] Push-to-talk mode - session is listening');
    this.changeStatus('listening');
  }

  public stopPushToTalk(): void {
    // Gemini Live handles turn-taking automatically
    console.log('[GeminiLive] Push-to-talk released - session continues');
  }

  public async stop(): Promise<void> {
    this.destroyed = true;

    // In passive mode, request performance analysis before closing
    if (this.passiveMode && this.fullTranscript.trim()) {
      await this.requestPerformanceAnalysis();
    }

    // Close Gemini session
    if (this.session) {
      try {
        const resolvedSession = await this.session;
        resolvedSession.close();
      } catch (error) {
        console.error('[GeminiLive] Error closing session:', error);
      }
      this.session = null;
    }

    // Cleanup resources
    this.cleanup();

    // Trigger completion callback
    this.callbacks?.onCallComplete?.(
      this.fullTranscript,
      this.aiResponses,
      this.userUtterances
    );

    this.changeStatus('ended');
  }

  /**
   * Request performance analysis from Gemini (passive mode only)
   * This asks Gemini to analyze the transcribed speech and return a JSON report
   */
  private async requestPerformanceAnalysis(): Promise<void> {
    if (!this.session || !this.passiveMode) return;

    try {
      console.log('[GeminiLive] Requesting performance analysis...');

      const analysisPrompt = `Based on the conversation you just listened to, provide a detailed performance analysis in JSON format.

Analyze the user's English speaking performance across these dimensions:

    1. ** Fluency ** (0 - 100): How smoothly and naturally they spoke
    2. ** Pronunciation ** (0 - 100): Clarity and correctness of pronunciation
    3. ** Vocabulary ** (0 - 100): Range and appropriateness of vocabulary used
    4. ** Grammar ** (0 - 100): Grammatical accuracy
    5. ** Confidence ** (0 - 100): How confident and engaged they sounded
    6. ** Overall ** (0 - 100): Overall speaking performance

Also provide:
- ** strengths **: Array of specific things they did well
      - ** improvements **: Array of specific areas to improve
        - ** highlights **: Array of notable moments or good examples from the conversation

Return ONLY valid JSON in this exact format:
    {
      "fluencyScore": number,
        "pronunciationScore": number,
          "vocabularyScore": number,
            "grammarScore": number,
              "confidenceScore": number,
                "overallScore": number,
                  "strengths": ["strength1", "strength2"],
                    "improvements": ["improvement1", "improvement2"],
                      "highlights": ["highlight1", "highlight2"]
    } `;

      const resolvedSession = await this.session;
      await resolvedSession.sendClientContent({
        turns: [{
          role: 'user',
          parts: [{ text: analysisPrompt }]
        }]
      });

      // Note: The response will come through handleMessage as text content
      // The WebRTCContext will need to extract this JSON from the session
      console.log('[GeminiLive] Performance analysis request sent');
    } catch (error) {
      console.error('[GeminiLive] Failed to request performance analysis:', error);
    }
  }

  /**
   * Get the full transcript collected so far
   */
  public getTranscript(): string {
    return this.fullTranscript;
  }

  /**
   * Get user utterances array
   */
  public getUserUtterances(): string[] {
    return [...this.userUtterances];
  }
}
