/**
 * useAICall Hook
 * 
 * Manages AI voice call state and logic using Gemini Live API.
 * Extracted from CallWithDoraemon to enable reusability across different character calls.
 * 
 * Features:
 * - Session management (start, stop, reset)
 * - Real-time conversation tracking
 * - Timer management
 * - XP calculation and awarding
 * - Call summary generation
 * - Audio control (mute/unmute)
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { GeminiLiveCallManager, type AiCallStatus } from '../services/geminiLiveCall';
import { SttLlmTtsCallManager, type CallStatus, type Message } from '../services/sttLlmTtsCall';
import { useXP } from './useXP';
import { useAuth } from '../contexts/AuthContext';
import { getCharacter } from '../config/aiCharacters';

export interface ConversationMessage {
  speaker: 'assistant' | 'user';
  text: string;
  time: number;
}

interface AICallOptions {
  roleName: string;
  roleInstruction: string;
  voiceName?: string;
  languageLevelHint?: string;
  onBack?: () => void;
  onError?: (error: Error) => void;
}

interface CallSummary {
  xpEarned: number;
  summary: string;
  durationSeconds: number;
  messageCount: number;
}

export interface UseAICallReturn {
  // Call state
  isActive: boolean;
  callStatus: AiCallStatus;
  seconds: number;
  minutes: string;
  secs: string;

  // Conversation state
  conversation: ConversationMessage[];
  userTranscript: string;
  assistantTranscript: string;

  // Audio state
  isPlaying: boolean;
  isMicMuted: boolean;
  isSpeakerMuted: boolean;

  // Screen state
  currentScreen: 'call' | 'call-summary';
  callSummary: CallSummary | null;

  // Pipeline state
  currentPipeline: 'geminiLive' | 'sttLlmTts';
  canSwitchPipeline: boolean;
  isUserTurnToSpeak: boolean;

  // Actions
  startCall: () => Promise<void>;
  endCall: () => Promise<void>;
  resetSession: () => Promise<void>;
  toggleMic: () => void;
  toggleSpeaker: () => void;
  switchPipeline: (pipeline: 'geminiLive' | 'sttLlmTts') => Promise<void>;
}

/**
 * Generate call summary message based on performance
 */
function generateSummary(durationSeconds: number, messageCount: number): string {
  if (durationSeconds < 30) {
    return 'Great start! Try speaking for longer next time to practice more.';
  }

  if (messageCount < 3) {
    return 'Good effort! Try responding more during the conversation.';
  }

  if (durationSeconds >= 120) {
    return 'Excellent conversation! You spoke confidently and kept the dialogue flowing.';
  }

  return 'Well done! You had a good conversation practice session.';
}

/**
 * Calculate XP earned from call duration
 * Rules: 1 XP per 10 seconds, min 1, max 30
 */
function calculateCallXP(durationSeconds: number): number {
  if (durationSeconds <= 0) return 0;
  return Math.min(30, Math.max(1, Math.floor(durationSeconds / 10)));
}

// Global session lock to ensure only one AI call is active at a time
let globalActiveSession: string | null = null;

/**
 * Custom hook for managing AI voice calls
 */
export function useAICall(options: AICallOptions): UseAICallReturn {
  const { roleName, roleInstruction, voiceName, languageLevelHint = 'Medium' } = options;
  const { awardAICall } = useXP();
  const { userProfile } = useAuth();

  // Generate unique session ID for this hook instance
  const sessionId = useRef(Math.random().toString(36).substring(7));

  // Call state
  const [isActive, setIsActive] = useState(false);
  const [callStatus, setCallStatus] = useState<AiCallStatus>('idle');
  const [seconds, setSeconds] = useState(0);
  const [callManager, setCallManager] = useState<GeminiLiveCallManager | null>(null);
  const [sttLlmTtsManager, setSttLlmTtsManager] = useState<SttLlmTtsCallManager | null>(null);
  const [currentPipeline, setCurrentPipeline] = useState<'geminiLive' | 'sttLlmTts'>('geminiLive');

  // Update currentPipeline from user profile
  useEffect(() => {
    const preferredPipeline = userProfile?.aiVoicePreferences?.pipeline;
    if (preferredPipeline && !isActive) {
      setCurrentPipeline(preferredPipeline);
    }
  }, [userProfile, isActive]);

  // Conversation state
  const [conversation, setConversation] = useState<ConversationMessage[]>([]);
  const [userTranscript, setUserTranscript] = useState('');
  const [assistantTranscript, setAssistantTranscript] = useState('');
  const [assistantMessages, setAssistantMessages] = useState<string[]>([]);
  const [isUserTurnToSpeak, setIsUserTurnToSpeak] = useState(false);

  // Audio state
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);

  // Screen state
  const [currentScreen, setCurrentScreen] = useState<'call' | 'call-summary'>('call');
  const [callSummary, setCallSummary] = useState<CallSummary | null>(null);

  // Refs
  const assistantMessagesRef = useRef<string[]>(assistantMessages);

  // Keep assistant messages ref in sync
  useEffect(() => {
    assistantMessagesRef.current = assistantMessages;
  }, [assistantMessages]);

  // Timer management
  useEffect(() => {
    if (!isActive) {
      setSeconds(0);
      return;
    }

    const timer = setInterval(() => {
      setSeconds(s => s + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (callManager) {
        try {
          void callManager.stop();
        } catch (e) {
          console.error('Error stopping call manager on unmount', e);
        }
      }

      if (sttLlmTtsManager) {
        try {
          sttLlmTtsManager.stop();
        } catch (e) {
          console.error('Error stopping STT manager on unmount', e);
        }
      }

      // Release global session lock
      if (globalActiveSession === sessionId.current) {
        globalActiveSession = null;
      }
    };
  }, [callManager, sttLlmTtsManager]);

  // Format time
  const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');

  /**
   * Start a new AI call
   */
  const startCall = useCallback(async () => {
    // Prevent multiple concurrent sessions
    if (globalActiveSession && globalActiveSession !== sessionId.current) {
      alert('Another AI call is already active. Please end that call first.');
      return;
    }

    // Acquire global session lock
    globalActiveSession = sessionId.current;

    // Determine which pipeline to use: user preference -> current state -> default live
    const preferredPipeline =
      userProfile?.aiVoicePreferences?.pipeline ||
      currentPipeline ||
      'geminiLive';
    // Use languageCode if available, otherwise fall back to accentCode for backward compatibility
    const languageCode = userProfile?.aiVoicePreferences?.languageCode || userProfile?.aiVoicePreferences?.accentCode || 'en-US';

    setCurrentPipeline(preferredPipeline);

    try {
      if (preferredPipeline === 'sttLlmTts') {
        // Check if STT is supported
        if (!SttLlmTtsCallManager.isSupported()) {
          console.warn('STT not supported, falling back to Gemini Live');
          await startGeminiLiveCall();
          return;
        }

        // Use STT-LLM-TTS pipeline
        const manager = new SttLlmTtsCallManager({
          characterId: roleName.toLowerCase().replace(/\s+/g, '-'),
          characterName: roleName,
          systemPrompt: roleInstruction,
          accentCode: languageCode as 'en-US' | 'en-GB' | 'en-IN' | 'en-AU' | 'hi-IN',
          onStatusChange: (status: CallStatus) => {
            setCallStatus(status as AiCallStatus);
          },
          onTranscript: (text: string, isFinal: boolean) => {
            if (!isFinal) {
              setUserTranscript(text);
            }
          },
          onMessage: (message: Message) => {
            if (message.role === 'user') {
              setConversation(prev => [...prev, {
                speaker: 'user',
                text: message.text,
                time: message.timestamp
              }]);
              // Reset user turn flag when user speaks
              setIsUserTurnToSpeak(false);
            } else {
              setAssistantMessages(prev => [...prev, message.text]);
              setConversation(prev => [...prev, {
                speaker: 'assistant',
                text: message.text,
                time: message.timestamp
              }]);
            }
          },
          onUserTurnToSpeak: () => {
            // Set flag to make Enable Mic button glow
            setIsUserTurnToSpeak(true);
          },
          onMicStateChange: (enabled: boolean) => {
            // Update mic muted state when service auto-disables mic
            setIsMicMuted(!enabled);
          },
        onError: (error: Error) => {
            console.error('STT-LLM-TTS error:', error);
            setCallStatus('error');
            options.onError?.(error);
            // Stay in STT pipeline; do not fall back to Live automatically
          }
        });

        setSttLlmTtsManager(manager);
        await manager.start();
        setIsActive(true);
        // Start with mic muted for STT-LLM-TTS - user must enable manually
        setIsMicMuted(true);

      } else {
        // Use Gemini Live pipeline
        await startGeminiLiveCall();
      }
    } catch (err) {
      console.error('Failed to start call:', err);
      setCallStatus('error');
      options.onError?.(err instanceof Error ? err : new Error('Failed to start call'));
    }
  }, [roleName, roleInstruction, voiceName, languageLevelHint, userProfile]); // eslint-disable-line react-hooks/exhaustive-deps

  /**
   * Start Gemini Live call
   */
  const startGeminiLiveCall = useCallback(async () => {
    setCurrentPipeline('geminiLive');

    // Determine voice name
    const character = getCharacter(roleName);
    const selectedVoice = voiceName || character?.voiceName || 'Zephyr';

    // Create Gemini Live call manager
    const manager = new GeminiLiveCallManager({
      languageLevelHint,
      roleInstruction,
      persona: roleName,
      userNativeLanguage: userProfile?.nativeLanguage,
      voiceName: selectedVoice,
      callbacks: {
        onStatusChange: (status: AiCallStatus) => setCallStatus(status),
        onTranscriptUpdate: (transcript: string, isUser: boolean) => {
          if (isUser) {
            setUserTranscript(transcript);
          } else {
            setAssistantTranscript(transcript);
          }
        },
        onUserUtterance: (utterance: string) => {
          setConversation(prev => [...prev, {
            speaker: 'user',
            text: utterance,
            time: Date.now()
          }]);
        },
        onAssistantResponse: (response: string) => {
          setAssistantMessages(prev => [...prev, response]);
          setConversation(prev => [...prev, {
            speaker: 'assistant',
            text: response,
            time: Date.now()
          }]);
        },
        onPlaybackStart: () => setIsPlaying(true),
        onPlaybackEnd: () => setIsPlaying(false),
        onError: (error: Error) => {
          console.error('Call error:', error);
          options.onError?.(error);
        },
        onCallComplete: (transcript: string) => {
          console.log('Call complete, transcript:', transcript);
        }
      }
    });

    setCallManager(manager);

    await manager.start();
    setIsActive(true);
  }, [roleName, roleInstruction, voiceName, languageLevelHint, userProfile]); // eslint-disable-line react-hooks/exhaustive-deps

  /**
   * End the current call and show summary
   */
  const endCall = useCallback(async () => {
    try {
      // Capture data before resetting
      const callDurationSeconds = seconds;
      const userMessageCount = conversation.filter(c => c.speaker === 'user').length;

      // Award XP
      let earnedXP = 0;
      if (callDurationSeconds > 0) {
        try {
          earnedXP = calculateCallXP(callDurationSeconds);
          await awardAICall(callDurationSeconds, roleName);
        } catch (xpError) {
          console.error('Failed to award XP:', xpError);
        }
      }

      // Generate summary
      const summary = generateSummary(callDurationSeconds, userMessageCount);

      setCallSummary({
        xpEarned: earnedXP,
        summary,
        durationSeconds: callDurationSeconds,
        messageCount: userMessageCount
      });

      // Stop call managers
      if (callManager) {
        await callManager.stop();
      }
      if (sttLlmTtsManager) {
        sttLlmTtsManager.stop();
      }

      // Release global session lock
      if (globalActiveSession === sessionId.current) {
        globalActiveSession = null;
      }

      // Update state
      setIsActive(false);
      setCallStatus('ended');
      setCallManager(null);
      setSttLlmTtsManager(null);
      setCurrentScreen('call-summary');

    } catch (err) {
      console.error('Error ending call:', err);
    }
  }, [seconds, conversation, callManager, sttLlmTtsManager, roleName, awardAICall]);

  /**
   * Reset session and return to call screen
   */
  const resetSession = useCallback(async () => {
    if (callManager) {
      try {
        await callManager.stop();
      } catch (e) {
        console.error('Error stopping call during reset:', e);
      }
    }
    if (sttLlmTtsManager) {
      try {
        sttLlmTtsManager.stop();
      } catch (e) {
        console.error('Error stopping STT-LLM-TTS during reset:', e);
      }
    }

    // Reset all state
    setIsActive(false);
    setCallStatus('idle');
    setCallManager(null);
    setSttLlmTtsManager(null);
    setUserTranscript('');
    setAssistantTranscript('');
    setAssistantMessages([]);
    setConversation([]);
    setSeconds(0);
    setCurrentScreen('call');
    setCallSummary(null);
    setIsMicMuted(false);
    setIsSpeakerMuted(false);
    setIsPlaying(false);
  }, [callManager, sttLlmTtsManager]);

  /**
   * Toggle microphone mute
   */
  const toggleMic = useCallback(() => {
    const newMuted = !isMicMuted;
    setIsMicMuted(newMuted);

    if (currentPipeline === 'sttLlmTts' && sttLlmTtsManager) {
      // For STT-LLM-TTS: Enable/disable mic manually
      if (newMuted) {
        sttLlmTtsManager.disableMic();
      } else {
        sttLlmTtsManager.enableMic();
      }
    } else if (callManager) {
      // For Gemini Live: Use existing pause/resume
      if (newMuted) {
        callManager.pause();
      } else {
        callManager.resume();
      }
    }
  }, [isMicMuted, callManager, sttLlmTtsManager, currentPipeline]);

  /**
   * Toggle speaker mute
   */
  const toggleSpeaker = useCallback(() => {
    setIsSpeakerMuted(prev => !prev);
    // Note: Gemini Live handles audio playback natively
    // Speaker mute would need to be implemented in the manager if needed
  }, []);

  /**
   * Switch between pipelines during a call
   */
  const switchPipeline = useCallback(async (newPipeline: 'geminiLive' | 'sttLlmTts') => {
    if (!isActive || newPipeline === currentPipeline) return;

    try {
      // Save conversation history
      const existingConversation = [...conversation];

      // Stop current pipeline
      if (callManager) {
        await callManager.stop();
        setCallManager(null);
      }
      if (sttLlmTtsManager) {
        sttLlmTtsManager.stop();
        setSttLlmTtsManager(null);
      }

      // Restore conversation (managers will have their own history)
      setConversation(existingConversation);

      // Start new pipeline
      if (newPipeline === 'geminiLive') {
        await startGeminiLiveCall();
      } else {
        // Use languageCode if available, otherwise fall back to accentCode for backward compatibility
        const languageCode = userProfile?.aiVoicePreferences?.languageCode || userProfile?.aiVoicePreferences?.accentCode || 'en-US';

        if (!SttLlmTtsCallManager.isSupported()) {
          alert('Speech recognition not supported. Staying with Gemini Live.');
          return;
        }

        const manager = new SttLlmTtsCallManager({
          characterId: roleName.toLowerCase().replace(/\s+/g, '-'),
          characterName: roleName,
          systemPrompt: roleInstruction,
          accentCode: languageCode as 'en-US' | 'en-GB' | 'en-IN' | 'en-AU' | 'hi-IN',
          onStatusChange: (status: CallStatus) => setCallStatus(status as AiCallStatus),
          onTranscript: (text: string, isFinal: boolean) => {
            if (!isFinal) setUserTranscript(text);
          },
          onMessage: (message: Message) => {
            if (message.role === 'user') {
              setConversation(prev => [...prev, {
                speaker: 'user',
                text: message.text,
                time: message.timestamp
              }]);
            } else {
              setAssistantMessages(prev => [...prev, message.text]);
              setConversation(prev => [...prev, {
                speaker: 'assistant',
                text: message.text,
                time: message.timestamp
              }]);
            }
          },
          onError: (error: Error) => {
            console.error('STT-LLM-TTS error:', error);
            alert('Error with accent-based pipeline. Switching to Gemini Live.');
            switchPipeline('geminiLive');
          }
        });

        setSttLlmTtsManager(manager);
        await manager.start();
      }

      setCurrentPipeline(newPipeline);

    } catch (error) {
      console.error('Error switching pipeline:', error);
      alert('Failed to switch pipeline. Please try again.');
    }
  }, [isActive, currentPipeline, conversation, callManager, sttLlmTtsManager, roleName, roleInstruction, userProfile, startGeminiLiveCall]);

  return {
    // Call state
    isActive,
    callStatus,
    seconds,
    minutes,
    secs,

    // Conversation state
    conversation,
    userTranscript,
    assistantTranscript,

    // Audio state
    isPlaying,
    isMicMuted,
    isSpeakerMuted,

    // Screen state
    currentScreen,
    callSummary,

    // Actions
    startCall,
    endCall,
    resetSession,
    toggleMic,
    toggleSpeaker,

    // Pipeline switching
    currentPipeline,
    canSwitchPipeline: isActive,
    isUserTurnToSpeak,
    switchPipeline
  };
}
