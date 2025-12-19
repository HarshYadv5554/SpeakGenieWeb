import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import {
  collection,
  doc,
  setDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
  query,
  where,
  getDocs,
  getDoc,
  serverTimestamp,
  Timestamp,
  type DocumentChange,
  type QuerySnapshot,
  type DocumentSnapshot,
  type FieldValue,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from './AuthContext';
import { SpeechTranscriber } from '../utils/speechTranscriber';
import type { SpeechTranscriptionResult } from '../utils/speechTranscriber';
import { GeminiLiveCallManager, type AiCallStatus } from '../services/geminiLiveCall';
import {
  createEnhancedFeedbackFromP2PCall,
  loadFeedbackHistory,
  type CallFeedback,
} from '../utils/feedback';
import { chatroomPresenceService } from '../services/chatroomPresence';
import { awardP2PCallXP } from '../services/xpService';

interface CallSession {
  id: string;
  participants: string[];
  roles: { [userId: string]: string };
  status: 'connecting' | 'connected' | 'ended';
  createdAt: FieldValue | Timestamp | Date;
}

interface WebRTCContextType {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  isInCall: boolean;
  isSearching: boolean;
  callSession: CallSession | null;
  myRole: string | null;
  partnerPhoneDisplay: string | null;
  partnerName: string | null;
  callTopic: string | null;
  startSearching: (topic?: string, chatroomId?: string) => Promise<void>;
  cancelSearching: (reason?: 'timeout' | 'user') => Promise<void>;
  endCall: (reason?: 'user' | 'partner' | 'failed') => Promise<void>;
  toggleMute: () => void;
  isMuted: boolean;
  callEndReason: 'user' | 'partner' | 'failed' | null;
  callDuration: number;
  resetCallEndScreen: () => void;
  noPartnerFound: boolean;
  isAICall: boolean;
  aiStatus: AiCallStatus;
  aiTranscript: string;
  aiMessages: Array<{ sender: 'user' | 'assistant'; text: string }>;
  aiRole: string | null;
  startAICall: (topic?: string) => Promise<void>;
  stopAICall: () => Promise<void>;
  feedbackHistory: CallFeedback[];
  latestFeedback: CallFeedback | null;
  feedbackLoading: boolean;
  feedbackError: string | null;
  clearLatestFeedback: () => void;
}

const WebRTCContext = createContext<WebRTCContextType | undefined>(undefined);

export const useWebRTC = () => {
  const context = useContext(WebRTCContext);
  if (!context) {
    throw new Error('useWebRTC must be used within WebRTCProvider');
  }
  return context;
};

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ]
};

export const WebRTCProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, userProfile } = useAuth();
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isInCall, setIsInCall] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [callSession, setCallSession] = useState<CallSession | null>(null);
  const [myRole, setMyRole] = useState<string | null>(null);
  const [partnerPhoneDisplay, setPartnerPhoneDisplay] = useState<string | null>(null);
  const [partnerName, setPartnerName] = useState<string | null>(null);
  const [callTopic, setCallTopic] = useState<string | null>(null);
  const [currentChatroomId, setCurrentChatroomId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [callEndReason, setCallEndReason] = useState<'user' | 'partner' | 'failed' | null>(null);
  const [callDuration, setCallDuration] = useState<number>(0);
  const [noPartnerFound, setNoPartnerFound] = useState(false);
  const [isAICall, setIsAICall] = useState(false);
  const [aiStatus, setAiStatus] = useState<AiCallStatus>('idle');
  const [aiTranscript, setAiTranscript] = useState('');
  const [aiMessages, setAiMessages] = useState<Array<{ sender: 'user' | 'assistant'; text: string }>>([]);
  const [aiRole, setAiRole] = useState<string | null>(null);
  const [p2pAIIntroduced, setP2pAIIntroduced] = useState(false);
  const [feedbackHistory, setFeedbackHistory] = useState<CallFeedback[]>([]);
  const [latestFeedback, setLatestFeedback] = useState<CallFeedback | null>(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const callSessionUnsubscribeRef = useRef<(() => void) | null>(null);
  const sessionDocUnsubscribeRef = useRef<(() => void) | null>(null); // Listen for session deletion
  const processingSessionRef = useRef<string | null>(null); // Track which session is being processed
  const isConnectingRef = useRef<boolean>(false); // Track if currently in connection phase
  const callStartTimeRef = useRef<number | null>(null); // Track when call started
  const hasEndedRef = useRef<boolean>(false); // Prevent duplicate end call triggers
  const transcriberRef = useRef<SpeechTranscriber | null>(null);
  const isTranscribingRef = useRef<boolean>(false);
  const aiCallManagerRef = useRef<GeminiLiveCallManager | null>(null);
  const p2pListenerRef = useRef<GeminiLiveCallManager | null>(null); // Passive listener for P2P calls
  const p2pAIIntroducedRef = useRef(false); // Ref to track AI introduction immediately

  const removeUserFromWaitingRoom = useCallback(async () => {
    if (!user) return;

    try {
      const waitingDocs = await getDocs(query(collection(db, 'waiting-room'), where('userId', '==', user.uid)));
      for (const waitingDoc of waitingDocs.docs) {
        await deleteDoc(waitingDoc.ref);
      }
    } catch (error) {
      console.error('[WebRTC] Error removing waiting room entry:', error);
    }
  }, [user]);

  const cancelSearching = useCallback(async (reason?: 'timeout' | 'user') => {
    await removeUserFromWaitingRoom();

    // Remove from chatroom presence
    if (currentChatroomId && user?.uid) {
      try {
        await chatroomPresenceService.leaveChatroom(currentChatroomId, user.uid);
        console.log(`[WebRTC] Left chatroom presence: ${currentChatroomId}`);
      } catch (error) {
        console.error('[WebRTC] Error leaving chatroom presence:', error);
      }
    }

    if (callSessionUnsubscribeRef.current) {
      callSessionUnsubscribeRef.current();
      callSessionUnsubscribeRef.current = null;
    }

    if (!callSession && sessionDocUnsubscribeRef.current) {
      sessionDocUnsubscribeRef.current();
      sessionDocUnsubscribeRef.current = null;
    }

    if (!isInCall && localStream && reason !== 'timeout') {
      localStream.getTracks().forEach((track: MediaStreamTrack) => track.stop());
      setLocalStream(null);
    }

    setIsSearching(false);
    processingSessionRef.current = null;
    isConnectingRef.current = false;

    if (!isInCall) {
      setCallSession(null);
      setMyRole(null);
      setPartnerPhoneDisplay(null);
      setPartnerName(null);
    }

    setNoPartnerFound(false);
  }, [removeUserFromWaitingRoom, callSession, isInCall, localStream, currentChatroomId, user]);

  useEffect(() => {
    if (user?.uid) {
      setFeedbackHistory(loadFeedbackHistory(user.uid));
    } else {
      setFeedbackHistory([]);
      setLatestFeedback(null);
    }
  }, [user?.uid]);

  // Timer for call duration
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isInCall) {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isInCall]);

  const determineLanguageHint = useCallback(() => {
    const grade = userProfile?.grade ?? 'middle school';
    return `Match the English proficiency of a ${grade} grade student in India. Keep the conversation supportive and accessible.`;
  }, [userProfile?.grade]);

  const resetAiState = useCallback(() => {
    setIsAICall(false);
    setAiStatus('idle');
    setAiTranscript('');
    setAiMessages([]);
    setAiRole(null);
  }, []);

  const startAICall = useCallback(async (topic?: string) => {
    if (!userProfile?.grade) {
      alert('Please complete your profile first');
      return;
    }

    try {
      // Check capabilities before starting
      const capabilities = await checkAICallCapabilities();
      if (!capabilities.supported) {
        throw new Error(capabilities.error || 'AI call not supported');
      }

      if (aiCallManagerRef.current) {
        await aiCallManagerRef.current.stop();
        aiCallManagerRef.current = null;
      }

      let streamToUse = localStream;
      if (!streamToUse) {
        streamToUse = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
        setLocalStream(streamToUse);
      }

      const roles = ['Student', 'Teacher', 'Friend', 'Interviewer', 'Customer', 'Shopkeeper'];
      const userRole = roles[Math.floor(Math.random() * roles.length)];
      let aiRoleName = roles[Math.floor(Math.random() * roles.length)];
      while (aiRoleName === userRole) {
        aiRoleName = roles[Math.floor(Math.random() * roles.length)];
      }

      setMyRole(userRole);
      setAiRole(aiRoleName);
      setPartnerName('SpeakGenie AI');
      setPartnerPhoneDisplay('AI ✨');
      setCallTopic(topic || null);
      setIsAICall(true);
      setIsInCall(true);
      setNoPartnerFound(false);
      setCallEndReason(null);
      callStartTimeRef.current = Date.now();

      const manager = new GeminiLiveCallManager({
        languageLevelHint: determineLanguageHint(),
        roleInstruction: `You are ${aiRoleName}. The learner is ${userRole}. Stay encouraging and keep exchanges short.`,
        persona: 'SpeakGenie AI',
        voiceName: 'Zephyr', // Can be customized: Zephyr, Puck, Charon, Kore
        topic: topic,
        callbacks: {
          onStatusChange: (status: AiCallStatus) => {
            setAiStatus(status);
            if (status === 'ended' || status === 'error') {
              setIsInCall(false);
            }
          },
          onTranscriptUpdate: (transcript: string) => {
            setAiTranscript(transcript);
          },
          onUserUtterance: (utterance: string) => {
            setAiMessages((prev) => [...prev, { sender: 'user', text: utterance }]);
          },
          onAssistantResponse: (response: string) => {
            setAiMessages((prev) => [...prev, { sender: 'assistant', text: response }]);
          },
          onPlaybackStart: () => {
            setAiStatus('speaking');
          },
          onPlaybackEnd: () => {
            setAiStatus('listening');
          },
          onError: (error: Error) => {
            console.error('[WebRTC] AI call error', error);
            setAiStatus('error');
            // Provide specific error messages based on error type
            if (error.message.includes('internet connection')) {
              alert('Speech recognition requires an internet connection. Please check your network and try again.');
            } else if (error.message.includes('Microphone access')) {
              alert('Microphone access is required for AI calls. Please allow microphone permissions and refresh the page.');
            } else if (error.message.includes('Speech recognition not supported')) {
              alert('Speech recognition is not supported in your browser. Please try using Chrome or Edge.');
            } else {
              alert('AI call encountered an error. Please try again.');
            }
            // Stop the AI call on error
            stopAICall();
          },
          onCallComplete: async (transcript: string, aiResponses: string[], userUtterances: string[]) => {
            // Generate feedback using transcript, aiResponses, and userUtterances
            setFeedbackLoading(true);
            setFeedbackError(null);
            try {
              // Use a dummy userId for AI calls, or fetch from context if needed
              const userId = user?.uid ?? 'ai-user';
              // Compose a pseudo SpeechTranscriptionResult
              const speechResult = {
                transcript,
                startedAt: callStartTimeRef.current ?? Date.now(),
                endedAt: Date.now(),
                aiResponses,
                userUtterances,
              };
              // Use feedback utility (createEnhancedFeedbackFromP2PCall) for AI calls
              const { feedback, history } = await createEnhancedFeedbackFromP2PCall(userId, speechResult, true, 'ai_call');
              setLatestFeedback(feedback);
              setFeedbackHistory(history);
            } catch (error) {
              console.error('[WebRTC] Failed to generate AI call feedback:', error);
              setFeedbackError('We could not analyse this AI call. Please try again later.');
            } finally {
              setFeedbackLoading(false);
              // Optionally, trigger navigation to feedback screen here if using a router or callback
              // For example: navigate('/feedback'); or set a state to show feedback UI
            }
          },
        },
      });

      aiCallManagerRef.current = manager;
      await manager.start();
    } catch (error) {
      console.error('[WebRTC] Failed to start AI call', error);
      setAiStatus('error');

      // Provide specific error messages
      if (error instanceof Error) {
        if (error.message.includes('internet connection')) {
          alert('Speech recognition requires an internet connection. Please check your network and try again.');
        } else if (error.message.includes('Microphone access')) {
          alert('Microphone access is required for AI calls. Please allow microphone permissions and try again.');
        } else if (error.message.includes('Speech recognition not supported')) {
          alert('Speech recognition is not supported in your browser. Please try using Chrome or Edge.');
        } else {
          alert('Unable to start AI practice. Please try again later.');
        }
      } else {
        alert('Unable to start AI practice right now. Please try again later.');
      }

      resetAiState();
    }
  }, [userProfile?.grade, localStream, determineLanguageHint, resetAiState]);

  const stopAICall = useCallback(async () => {
    if (aiCallManagerRef.current) {
      await aiCallManagerRef.current.stop();
      aiCallManagerRef.current = null;
    }

    resetAiState();
    setIsInCall(false);
    setPartnerName(null);
    setPartnerPhoneDisplay(null);
    setMyRole(null);
    callStartTimeRef.current = null;

    if (localStream) {
      localStream.getTracks().forEach((track: MediaStreamTrack) => track.stop());
      setLocalStream(null);
    }
  }, [localStream, resetAiState]);

  const ensureTranscriber = () => {
    if (!transcriberRef.current) {
      const locale = 'en-US';
      transcriberRef.current = new SpeechTranscriber(locale);
    }
    return transcriberRef.current;
  };

  const beginTranscription = () => {
    const transcriber = ensureTranscriber();
    if (!transcriber.isSupported()) {
      console.warn('[WebRTC] Speech recognition not supported in this browser.');
      setFeedbackError('Speech transcription is not supported on this device.');
      return;
    }

    if (isTranscribingRef.current) {
      return;
    }

    const started = transcriber.start((segment) => {
      console.debug('[WebRTC] Live transcription segment:', segment);
    });
    if (started) {
      isTranscribingRef.current = true;
      setFeedbackError(null);
      setFeedbackLoading(false);
      console.info('[WebRTC] Speech transcription started successfully');
    } else {
      console.warn('[WebRTC] Could not start transcription.');
      setFeedbackError('Unable to start speech transcription. Check microphone permissions.');
    }
  };

  const finishTranscription = async (): Promise<SpeechTranscriptionResult | null> => {
    if (!transcriberRef.current) {
      return null;
    }

    const result = await transcriberRef.current.stop();
    isTranscribingRef.current = false;
    if (result.transcript) {
      console.info('[WebRTC] Transcription complete with content:', result.transcript);
    } else {
      console.warn('[WebRTC] Transcription finished but no speech was captured.');
    }
    return result;
  };

  /**
   * Start passive Gemini Live monitoring for P2P calls
   * Uses Gemini Live API in passive mode (listen only, no AI responses)
   */
  const beginP2PMonitoring = async () => {
    // Check if Gemini Live API key is available
    const apiKey = import.meta.env.VITE_GEMINI_LIVE_API_KEY;
    if (!apiKey) {
      console.warn('[WebRTC] Gemini Live API key not found, falling back to browser speech recognition');
      beginTranscription();
      return;
    }

    try {
      console.log('[WebRTC] Starting Gemini Live passive monitoring for P2P call...');

      // Construct language level hint from user profile
      const levelMap = {
        'beginner': 'Beginner English learner',
        'intermediate': 'Intermediate English learner',
        'advanced': 'Advanced English learner'
      };
      const languageHint = userProfile?.englishLevel
        ? levelMap[userProfile.englishLevel] || 'Intermediate English learner'
        : 'Intermediate English learner';

      const p2pListener = new GeminiLiveCallManager({
        languageLevelHint: languageHint,
        roleInstruction: 'Monitor P2P call for performance analysis',
        persona: 'Performance Analyzer',
        passiveMode: true, // Critical: no AI responses, only listening
        callbacks: {
          onStatusChange: (status) => {
            console.log('[WebRTC] P2P Monitor status:', status);
          },
          onTranscriptUpdate: (transcript, isUser) => {
            if (isUser) {
              console.debug('[WebRTC] P2P Monitor - User speaking:', transcript);
            }
          },
          onUserUtterance: (utterance) => {
            console.log('[WebRTC] P2P Monitor - User utterance:', utterance);
          },
          onError: (error) => {
            console.error('[WebRTC] P2P Monitor error:', error);
            // Fallback to browser speech recognition
            if (!isTranscribingRef.current) {
              console.log('[WebRTC] Falling back to browser speech recognition');
              beginTranscription();
            }
          }
        }
      });

      await p2pListener.start();
      p2pListenerRef.current = p2pListener;
      console.log('[WebRTC] ✅ Gemini Live P2P monitoring active');
    } catch (error) {
      console.error('[WebRTC] Failed to start Gemini Live P2P monitoring:', error);
      // Fallback to browser speech recognition
      beginTranscription();
    }
  };

  /**
   * Stop passive P2P monitoring and get transcript
   */
  const stopP2PMonitoring = async (): Promise<SpeechTranscriptionResult | null> => {
    if (p2pListenerRef.current) {
      try {
        console.log('[WebRTC] Stopping Gemini Live P2P monitoring...');
        const startTime = callStartTimeRef.current ?? Date.now();
        const transcript = p2pListenerRef.current.getTranscript();

        await p2pListenerRef.current.stop();
        p2pListenerRef.current = null;

        console.log('[WebRTC] P2P monitoring stopped, transcript length:', transcript.length);

        return {
          transcript: transcript,
          startedAt: startTime,
          endedAt: Date.now()
        };
      } catch (error) {
        console.error('[WebRTC] Error stopping P2P monitoring:', error);
        p2pListenerRef.current = null;
      }
    }

    // Fallback to old transcription method
    return await finishTranscription();
  };

  const clearLatestFeedback = () => {
    setLatestFeedback(null);
    setFeedbackError(null);
  };

  // Check browser capabilities for AI calls
  const checkAICallCapabilities = useCallback(async (): Promise<{ supported: boolean; error?: string }> => {
    // Check if speech recognition is supported
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      return { supported: false, error: 'Speech recognition is not supported in your browser. Please try using Chrome or Edge.' };
    }

    // Check if online
    if (!navigator.onLine) {
      return { supported: false, error: 'Speech recognition requires an internet connection. Please check your network and try again.' };
    }

    // Check microphone permissions
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop()); // Clean up
      return { supported: true };
    } catch (error) {
      return { supported: false, error: 'Microphone access is required for AI calls. Please allow microphone permissions and try again.' };
    }
  }, []);

  // Introduce AI during P2P call for enhanced feedback
  const introduceAIForP2PCall = useCallback(async () => {
    if (p2pAIIntroducedRef.current || isAICall) return;

    try {
      p2pAIIntroducedRef.current = true;
      setP2pAIIntroduced(true);

      // AI introduces itself and starts conversation to enhance the call
      const introMessage = "Hi! I'm SpeakGenie AI assistant. I'm quietly listening to help provide better feedback after your call. Keep having your natural conversation!";

      // Use text-to-speech to briefly introduce the AI
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(introMessage);
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        utterance.volume = 0.3; // Lower volume to not interrupt the main conversation
        speechSynthesis.speak(utterance);
      }

      console.log('[WebRTC] AI introduced for P2P call enhancement');
    } catch (error) {
      console.error('[WebRTC] Failed to introduce AI for P2P call:', error);
    }
  }, [p2pAIIntroduced, isAICall]);

  // Function to mask phone number
  const maskPhoneNumber = (phoneNumber: string): string => {
    if (!phoneNumber) return 'XXXXX-XXXXX';
    // Remove any non-digit characters
    const digits = phoneNumber.replace(/\D/g, '');
    if (digits.length >= 5) {
      const firstFive = digits.substring(0, 5);
      const masked = 'X'.repeat(digits.length - 5);
      return `${firstFive}-${masked}`;
    }
    return 'XXXXX-XXXXX';
  };

  // Get user's grade as a number for matching
  const getGradeNumber = (grade: string): number => {
    const gradeMap: { [key: string]: number } = {
      'Pre-KG': 0, 'LKG': 1, 'UKG': 2,
      '1st': 3, '2nd': 4, '3rd': 5, '4th': 6,
      '5th': 7, '6th': 8, '7th': 9, '8th': 10,
      '9th': 11, '10th': 12, '11th': 13, '12th': 14
    };
    return gradeMap[grade] ?? -1;
  };

  // Start searching for a partner
  const startSearching = async (topic?: string, chatroomId?: string) => {
    if (!user || !userProfile?.grade) {
      alert('Please complete your profile first');
      return;
    }

    // Store the topic and chatroom for this call
    setCallTopic(topic || null);
    setCurrentChatroomId(chatroomId || null);

    // Add user to chatroom presence if chatroomId provided
    if (chatroomId && user?.uid) {
      try {
        await chatroomPresenceService.joinChatroom(chatroomId, user.uid);
        console.log(`[WebRTC] Joined chatroom presence: ${chatroomId}`);
      } catch (error) {
        console.error('[WebRTC] Error joining chatroom presence:', error);
      }
    }

    // Clear any stale processing ref from previous sessions
    processingSessionRef.current = null;
    isConnectingRef.current = false;
    setNoPartnerFound(false);
    setLatestFeedback(null);
    setFeedbackError(null);
    setFeedbackLoading(false);
    console.log('[WebRTC] Starting search - cleared processing ref');

    // Clean up old call sessions (older than 1 minute)
    console.log('[WebRTC] Cleaning up old call sessions...');
    try {
      const oneMinuteAgo = Date.now() - 60000; // 1 minute ago
      const oldSessionsQuery = query(
        collection(db, 'call-sessions'),
        where('participants', 'array-contains', user.uid)
      );
      const oldSessions = await getDocs(oldSessionsQuery);

      for (const sessionDoc of oldSessions.docs) {
        const sessionData = sessionDoc.data();
        const createdAt = sessionData.createdAt?.toMillis?.() || 0;

        // Delete sessions older than 1 minute
        if (createdAt < oneMinuteAgo || !createdAt) {
          console.log('[WebRTC] Deleting old session:', sessionDoc.id);
          await deleteDoc(doc(db, 'call-sessions', sessionDoc.id));
        }
      }
      console.log('[WebRTC] Old sessions cleaned up');
    } catch (error) {
      console.error('[WebRTC] Error cleaning old sessions:', error);
    }

    // Clean up old waiting room entries - ONLY for current user
    console.log('[WebRTC] Cleaning up old waiting room entries...');
    try {
      const waitingRoomQuery = query(
        collection(db, 'waiting-room'),
        where('userId', '==', user.uid) // Only query current user's entries
      );
      const waitingRoomDocs = await getDocs(waitingRoomQuery);
      const oneMinuteAgo = Date.now() - 60000;

      for (const waitingDoc of waitingRoomDocs.docs) {
        const waitingData = waitingDoc.data();
        const timestamp = waitingData.timestamp?.toMillis?.() || 0;

        // Delete entries older than 1 minute
        if (timestamp < oneMinuteAgo || !timestamp) {
          console.log('[WebRTC] Deleting old waiting room entry:', waitingDoc.id);
          await deleteDoc(doc(db, 'waiting-room', waitingDoc.id));
        }
      }
      console.log('[WebRTC] Old waiting room entries cleaned up');
    } catch (error) {
      console.error('[WebRTC] Error cleaning waiting room:', error);
    }

    setIsSearching(true);

    try {
      // Get user's audio stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      setLocalStream(stream);

      const myGrade = getGradeNumber(userProfile.grade);
      const myPhoneNumber = user.phoneNumber || '';
      const myEnglishLevel = userProfile.englishLevel || 'beginner';
      const myXPLevel = userProfile.xp?.level || 1;

      // PRIORITY-BASED MATCHMAKING
      // Priority 1: Same English level, same topic/chatroom
      // Priority 2: Same English level, any topic
      // Priority 3: Same grade (±1), same topic/chatroom
      // Priority 4: Same grade (±1), any topic
      // Priority 5: Same XP level (±2), any topic
      // Priority 6: Any match

      const waitingRoomRef = collection(db, 'waiting-room');
      const q = query(waitingRoomRef);
      const snapshot = await getDocs(q);

      let bestMatch: { score: number; docSnap: any; waitingUser: any } | null = null;

      for (const docSnap of snapshot.docs) {
        const waitingUser = docSnap.data();

        // Skip if it's the same user
        if (waitingUser.userId === user.uid) continue;

        // [MODIFIED] Match with anyone immediately
        // Original matching logic preserved below for future use
        /*
        const theirGrade = waitingUser.gradeNumber;
        const theirEnglishLevel = waitingUser.englishLevel || 'beginner';
        const theirXPLevel = waitingUser.xpLevel || 1;
        const theirChatroomId = waitingUser.chatroomId || null;

        // Calculate match score (higher is better)
        let score = 0;

        // English level match (highest priority)
        if (theirEnglishLevel === myEnglishLevel) {
          score += 1000;

          // Same topic/chatroom (bonus)
          if (chatroomId && theirChatroomId === chatroomId) {
            score += 500;
          }
        }

        // Grade match (second priority)
        if (Math.abs(myGrade - theirGrade) <= 1) {
          score += 100;

          // Same topic/chatroom (bonus)
          if (chatroomId && theirChatroomId === chatroomId) {
            score += 50;
          }
        }

        // XP level match (third priority)
        if (Math.abs(myXPLevel - theirXPLevel) <= 2) {
          score += 10;
        }

        // Keep track of best match
        if (!bestMatch || score > bestMatch.score) {
          bestMatch = { score, docSnap, waitingUser };
        }
        */

        // Simple match - just take the first one
        bestMatch = { score: 1, docSnap, waitingUser };
        break;
      }


      // If we found a match, connect with them
      if (bestMatch && bestMatch.score > 0) {
        const { waitingUser } = bestMatch;


        console.log(`[WebRTC] Match found with score ${bestMatch.score}!`);

        // NOTE: Don't delete the other user's waiting room entry here
        // Firebase security rules only allow users to delete their own data
        // The matched user will clean up their own entry when they detect the call session

        // Randomly assign roles
        const roles = ['Student', 'Teacher', 'Friend', 'Interviewer', 'Customer', 'Shopkeeper'];
        const role1 = roles[Math.floor(Math.random() * roles.length)];
        let role2 = roles[Math.floor(Math.random() * roles.length)];
        while (role2 === role1) {
          role2 = roles[Math.floor(Math.random() * roles.length)];
        }

        // Create call session
        const sessionId = `${user.uid}_${waitingUser.userId}_${Date.now()}`;
        const callSessionData: CallSession = {
          id: sessionId,
          participants: [user.uid, waitingUser.userId],
          roles: {
            [user.uid]: role1,
            [waitingUser.userId]: role2
          },
          status: 'connecting',
          createdAt: serverTimestamp()
        };

        try {
          console.log('[WebRTC] Creating call session in Firestore...');
          await setDoc(doc(db, 'call-sessions', sessionId), callSessionData);
          console.log('[WebRTC] ✅ Call session created:', sessionId);
        } catch (sessionError) {
          console.error('[WebRTC] ❌ Failed to create call session:', sessionError);
          throw new Error(`Failed to create call session: ${sessionError instanceof Error ? sessionError.message : 'Unknown error'}. Check Firebase security rules for 'call-sessions' collection.`);
        }

        console.log('[WebRTC] My role:', role1, 'Partner role:', role2);

        setMyRole(role1);
        setPartnerPhoneDisplay(maskPhoneNumber(waitingUser.phoneNumber));
        setCallSession(callSessionData);
        setIsSearching(false);

        // Fetch partner's name from Firestore
        try {
          const partnerDoc = await getDoc(doc(db, 'users', waitingUser.userId));
          if (partnerDoc.exists()) {
            const partnerData = partnerDoc.data();
            setPartnerName(partnerData.firstName || 'Partner');
            console.log('[WebRTC] Caller: Fetched partner name:', partnerData.firstName);
          }
        } catch (error) {
          console.error('[WebRTC] Caller: Error fetching partner info:', error);
        }

        // Mark this session as being processed
        processingSessionRef.current = sessionId;

        // Start WebRTC as caller
        console.log('[WebRTC] Initializing as CALLER');
        await initializeWebRTC(sessionId, true, waitingUser.userId, stream);

        return;
      }

      // No match found, add to waiting room with user's attributes
      const waitingRoomId = `${user.uid}_${Date.now()}`;
      await setDoc(doc(db, 'waiting-room', waitingRoomId), {
        userId: user.uid,
        name: userProfile.firstName || 'Anonymous', // Required by Firebase rules
        status: 'waiting', // Required by Firebase rules
        phoneNumber: myPhoneNumber,
        gradeNumber: myGrade,
        grade: userProfile.grade,
        englishLevel: myEnglishLevel,
        xpLevel: myXPLevel,
        chatroomId: chatroomId || null,
        topic: topic || null,
        timestamp: serverTimestamp()
      });

      // Listen for when someone creates a call session with us
      listenForCallSession();

    } catch (error: unknown) {
      console.error('Error starting search:', error);
      setIsSearching(false);

      // Provide more specific error messages
      let errorMessage = 'Failed to start search. Please try again.';

      if (error instanceof Error) {
        if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
          errorMessage = 'Microphone access denied. Please allow microphone permissions in your browser settings.';
        } else if (error.name === 'NotFoundError') {
          errorMessage = 'No microphone found. Please connect a microphone and try again.';
        } else if (error.name === 'NotReadableError') {
          errorMessage = 'Microphone is in use by another application. Please close other apps using the microphone.';
        } else if (error.message?.includes('blocked') || error.message?.includes('ERR_BLOCKED')) {
          errorMessage = 'Network request blocked. If you have an ad blocker, please disable it for this site.';
        } else if (error.message?.includes('network') || error.message?.includes('offline')) {
          errorMessage = 'Network error. Please check your internet connection.';
        } else {
          // For Firebase/Firestore errors
          console.error('Full error details:', error);
          errorMessage = `Connection error: ${error.message}. If you have an ad blocker, please disable it for this site.`;
        }
      }

      alert(errorMessage);
    }
  };

  // Listen for call sessions where current user is a participant
  const listenForCallSession = () => {
    if (!user) return;

    // Don't set up multiple listeners
    if (callSessionUnsubscribeRef.current) {
      console.log('[WebRTC] Listener already active, skipping setup');
      return;
    }

    console.log('[WebRTC] Setting up call session listener');
    const callSessionsRef = collection(db, 'call-sessions');
    const q = query(callSessionsRef, where('participants', 'array-contains', user.uid));

    const unsubscribe = onSnapshot(q, async (snapshot: QuerySnapshot) => {
      snapshot.docChanges().forEach(async (change: DocumentChange) => {
        if (change.type === 'added') {
          const session = change.doc.data() as CallSession;
          session.id = change.doc.id;

          console.log('[WebRTC] Detected new call session:', session.id);
          console.log('[WebRTC] Current state - isInCall:', isInCall, 'callSession:', callSession?.id);
          console.log('[WebRTC] Processing ref:', processingSessionRef.current);

          // Check if session is fresh (created within last minute)
          const createdAtValue = session.createdAt;
          const sessionCreatedAt = createdAtValue && 'toMillis' in createdAtValue
            ? (createdAtValue as Timestamp).toMillis()
            : 0;
          const oneMinuteAgo = Date.now() - 60000;

          if (sessionCreatedAt && sessionCreatedAt < oneMinuteAgo) {
            console.log('[WebRTC] Ignoring old session (created', new Date(sessionCreatedAt).toLocaleTimeString(), ')');
            return;
          }

          // Skip if we're already processing this exact session (caller created it)
          if (processingSessionRef.current === session.id) {
            console.log('[WebRTC] Skipping - already processing this session as CALLER');
            return;
          }

          // Check if we have a stale processing ref (different session ID)
          if (processingSessionRef.current && processingSessionRef.current !== session.id) {
            console.warn('[WebRTC] WARNING: Stale processing ref detected. Clearing and processing new session.');
            processingSessionRef.current = null;
          }

          // Only process if not already processing a different session
          if (!processingSessionRef.current) {
            console.log('[WebRTC] Processing session as ANSWERER');
            processingSessionRef.current = session.id;
            setCallSession(session);
            setMyRole(session.roles[user.uid]);
            setIsSearching(false);

            console.log('[WebRTC] My role:', session.roles[user.uid]);

            // Get partner's phone number and name
            const partnerId = session.participants.find(id => id !== user.uid);
            if (partnerId) {
              console.log('[WebRTC] Partner ID:', partnerId);

              // Fetch partner's info from users collection
              try {
                const partnerDoc = await getDoc(doc(db, 'users', partnerId));
                if (partnerDoc.exists()) {
                  const partnerData = partnerDoc.data();
                  setPartnerName(partnerData.firstName || 'Partner');
                  if (partnerData.phoneNumber) {
                    setPartnerPhoneDisplay(maskPhoneNumber(partnerData.phoneNumber));
                  }
                }
              } catch (error) {
                console.error('[WebRTC] Error fetching partner info:', error);
              }

              // Get microphone stream if we don't have it yet
              if (!localStream) {
                console.log('[WebRTC] Answerer: Getting microphone stream...');
                try {
                  const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
                  setLocalStream(stream);
                  console.log('[WebRTC] Answerer: Got microphone stream');

                  // Initialize WebRTC as answerer with the new stream
                  await initializeWebRTC(session.id, false, partnerId, stream);
                } catch (error) {
                  console.error('[WebRTC] Answerer: Failed to get microphone:', error);
                  processingSessionRef.current = null; // Clear processing ref on error
                  await endCall('failed');
                }
              } else {
                console.log('[WebRTC] Answerer: Already have microphone stream');
                // Initialize WebRTC as answerer
                await initializeWebRTC(session.id, false, partnerId, localStream);
              }
            }

            // Remove from waiting room
            const waitingDocs = await getDocs(query(collection(db, 'waiting-room'), where('userId', '==', user.uid)));
            for (const docSnap of waitingDocs.docs) {
              await deleteDoc(docSnap.ref);
            }
          }
        }
      });
    });

    callSessionUnsubscribeRef.current = unsubscribe;
  };

  // Initialize WebRTC connection
  const initializeWebRTC = async (sessionId: string, isCaller: boolean, _partnerId: string, streamToUse?: MediaStream) => {
    console.log('[WebRTC] initializeWebRTC called - isCaller:', isCaller, 'sessionId:', sessionId);

    // Use provided stream or fall back to localStream
    const stream = streamToUse || localStream;

    if (!stream) {
      console.error('[WebRTC] No local stream available!');
      return;
    }

    console.log('[WebRTC] Using stream:', stream.id);

    // Mark as connecting to prevent premature cleanup
    isConnectingRef.current = true;

    const peerConnection = new RTCPeerConnection(ICE_SERVERS);
    peerConnectionRef.current = peerConnection;

    console.log('[WebRTC] Peer connection created');

    // Add local stream tracks to peer connection
    stream.getTracks().forEach((track: MediaStreamTrack) => {
      console.log('[WebRTC] Adding track to peer connection:', track.kind);
      peerConnection.addTrack(track, stream);
    });

    // Handle remote stream
    const remoteMediaStream = new MediaStream();
    setRemoteStream(remoteMediaStream);

    peerConnection.ontrack = (event: RTCTrackEvent) => {
      console.log('[WebRTC] Received remote track');
      event.streams[0].getTracks().forEach((track: MediaStreamTrack) => {
        remoteMediaStream.addTrack(track);
      });
    };

    // Monitor connection state
    peerConnection.onconnectionstatechange = () => {
      console.log('[WebRTC] Connection state:', peerConnection.connectionState);
      console.log('[WebRTC] isConnecting:', isConnectingRef.current, 'isInCall:', isInCall);

      if (peerConnection.connectionState === 'connected') {
        console.log('[WebRTC] ✅ Successfully connected!');
        isConnectingRef.current = false; // Connection established
        callStartTimeRef.current = Date.now(); // Record call start time
        hasEndedRef.current = false; // Reset end flag
        setIsInCall(true);
        beginP2PMonitoring(); // Start Gemini Live passive monitoring

        // Introduce AI for enhanced feedback after a short delay
        setTimeout(() => {
          introduceAIForP2PCall();
        }, 3000); // 3 second delay to let the call settle
      } else if (peerConnection.connectionState === 'failed') {
        console.error('[WebRTC] ❌ Connection failed');
        // Prevent duplicate handling
        if (hasEndedRef.current) return;

        // Give ICE some time to establish connection (10 seconds grace period)
        // Don't immediately fail if we're still in connecting phase
        if (isConnectingRef.current) {
          console.log('[WebRTC] Still connecting, giving more time for ICE negotiation...');
          // Wait a bit before declaring complete failure
          setTimeout(() => {
            if (peerConnection.connectionState === 'failed' && !isInCall && !hasEndedRef.current) {
              console.error('[WebRTC] Connection truly failed after grace period');
              hasEndedRef.current = true;
              isConnectingRef.current = false;
              processingSessionRef.current = null;
              endCall('failed');
            }
          }, 10000); // 10 second grace period
        } else if (!isInCall && !hasEndedRef.current) {
          // Not connecting anymore and never connected, it's a real failure
          hasEndedRef.current = true;
          processingSessionRef.current = null;
          endCall('failed');
        }
      } else if (peerConnection.connectionState === 'disconnected') {
        console.warn('[WebRTC] ⚠️ Connection disconnected (may reconnect)');
        // Don't auto-end call on disconnect, WebRTC might reconnect
      } else if (peerConnection.connectionState === 'closed') {
        console.log('[WebRTC] Connection closed');
        // Prevent duplicate handling
        if (hasEndedRef.current) return;

        // Partner ended the call
        if (isInCall) {
          hasEndedRef.current = true;
          console.log('Partner ended the call');
          endCall('partner');
        }
      }
    };

    peerConnection.oniceconnectionstatechange = () => {
      console.log('[WebRTC] ICE connection state:', peerConnection.iceConnectionState);
      console.log('[WebRTC] ICE - isConnecting:', isConnectingRef.current, 'isInCall:', isInCall);

      if (peerConnection.iceConnectionState === 'connected' || peerConnection.iceConnectionState === 'completed') {
        console.log('[WebRTC] ✅ ICE connection established!');
        isConnectingRef.current = false; // Connection established
        if (!callStartTimeRef.current) {
          callStartTimeRef.current = Date.now(); // Record call start time
        }
        hasEndedRef.current = false; // Reset end flag
        setIsInCall(true);
        beginP2PMonitoring(); // Start Gemini Live passive monitoring

        // Introduce AI for enhanced feedback after a short delay
        setTimeout(() => {
          introduceAIForP2PCall();
        }, 3000); // 3 second delay to let the call settle
      } else if (peerConnection.iceConnectionState === 'failed') {
        console.error('[WebRTC] ❌ ICE connection failed');
        // Prevent duplicate handling
        if (hasEndedRef.current) return;

        // Give it more time - ICE can temporarily fail during negotiation
        if (isConnectingRef.current) {
          console.log('[WebRTC] ICE failed during connection phase, giving more time...');
          // Don't immediately fail - wait for connection state handler
        } else if (!isInCall && !hasEndedRef.current) {
          // Truly failed after connecting phase
          hasEndedRef.current = true;
          console.error('[WebRTC] ICE truly failed after connection attempts');
          processingSessionRef.current = null;
          endCall('failed');
        }
      } else if (peerConnection.iceConnectionState === 'disconnected') {
        console.warn('[WebRTC] ⚠️ ICE connection disconnected');
        // Don't auto-end on disconnect, it might reconnect
      } else if (peerConnection.iceConnectionState === 'closed') {
        console.log('[WebRTC] ICE connection closed by peer');
        // Prevent duplicate handling
        if (hasEndedRef.current) return;

        if (isInCall) {
          hasEndedRef.current = true;
          // Partner ended the call gracefully
          console.log('Partner ended the call (ICE closed)');
          endCall('partner');
        }
      }
    };

    // Handle ICE candidates
    peerConnection.onicecandidate = async (event) => {
      if (event.candidate) {
        console.log('[WebRTC] New ICE candidate:', event.candidate.type, event.candidate.protocol);
        const candidateCollection = collection(db, 'call-sessions', sessionId, 'candidates');
        try {
          await setDoc(doc(candidateCollection, `${user!.uid}_${Date.now()}`), {
            candidate: event.candidate.toJSON(),
            userId: user!.uid,
            timestamp: serverTimestamp()
          });
          console.log('[WebRTC] ICE candidate saved to Firestore');
        } catch (error) {
          console.error('[WebRTC] Error saving ICE candidate:', error);
        }
      } else {
        console.log('[WebRTC] ICE candidate gathering complete');
      }
    };

    // Queue for storing ICE candidates received before remote description is set
    const iceCandidateQueue: RTCIceCandidateInit[] = [];

    // Listen for remote ICE candidates
    const candidatesRef = collection(db, 'call-sessions', sessionId, 'candidates');
    onSnapshot(candidatesRef, (snapshot: QuerySnapshot) => {
      snapshot.docChanges().forEach(async (change: DocumentChange) => {
        if (change.type === 'added') {
          const data = change.doc.data();
          if (data.userId !== user!.uid) {
            const candidate = data.candidate;

            // Only add candidate if remote description is already set
            if (peerConnection.remoteDescription) {
              console.log('[WebRTC] Adding remote ICE candidate (remote desc set)');
              try {
                await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
              } catch (error) {
                console.error('[WebRTC] Error adding ICE candidate:', error);
              }
            } else {
              // Queue candidate for later
              console.log('[WebRTC] Queueing ICE candidate (remote desc not set yet)');
              iceCandidateQueue.push(candidate);
            }
          }
        }
      });
    });

    // Listen for call session deletion (partner ended call)
    const sessionDocRef = doc(db, 'call-sessions', sessionId);
    const sessionUnsubscribe = onSnapshot(sessionDocRef, (snapshot: DocumentSnapshot) => {
      if (!snapshot.exists()) {
        console.log('[WebRTC] Call session deleted - checking if partner ended call');
        // Only trigger partner end if we haven't already ended the call
        if (!hasEndedRef.current) {
          console.log('[WebRTC] Partner ended the call');
          hasEndedRef.current = true;
          endCall('partner');
        } else {
          console.log('[WebRTC] Session deleted as part of our own cleanup');
        }
      }
    }, (error) => {
      console.error('[WebRTC] Error in session document listener:', error);
    });
    sessionDocUnsubscribeRef.current = sessionUnsubscribe;

    if (isCaller) {
      console.log('[WebRTC] Creating offer...');
      // Create and send offer
      const offer = await peerConnection.createOffer();
      await peerConnection.setLocalDescription(offer);
      console.log('[WebRTC] Offer created and set as local description');

      await updateDoc(doc(db, 'call-sessions', sessionId), {
        offers: {
          type: offer.type,
          sdp: offer.sdp
        }
      });
      console.log('[WebRTC] Offer sent to Firestore');

      // Listen for answer
      onSnapshot(doc(db, 'call-sessions', sessionId), async (snapshot: DocumentSnapshot) => {
        const data = snapshot.data();
        if (data?.answers && !peerConnection.currentRemoteDescription) {
          console.log('[WebRTC] Answer received from answerer');
          try {
            const answerDescription = new RTCSessionDescription(data.answers);
            await peerConnection.setRemoteDescription(answerDescription);
            console.log('[WebRTC] Answer set as remote description');

            // Process queued ICE candidates
            console.log('[WebRTC] Processing', iceCandidateQueue.length, 'queued ICE candidates');
            for (const candidate of iceCandidateQueue) {
              try {
                await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
                console.log('[WebRTC] Added queued ICE candidate');
              } catch (error) {
                console.error('[WebRTC] Error adding queued ICE candidate:', error);
              }
            }
            iceCandidateQueue.length = 0; // Clear queue

            // Don't set isInCall here, wait for connection state change
          } catch (error) {
            console.error('[WebRTC] Error setting answer:', error);
          }
        }
      });
    } else {
      console.log('[WebRTC] Waiting for offer...');
      // Listen for offer and create answer
      onSnapshot(doc(db, 'call-sessions', sessionId), async (snapshot: DocumentSnapshot) => {
        const data = snapshot.data();
        if (data?.offers && !peerConnection.currentRemoteDescription) {
          console.log('[WebRTC] Offer received from caller');
          try {
            await peerConnection.setRemoteDescription(new RTCSessionDescription(data.offers));
            console.log('[WebRTC] Offer set as remote description');

            // Process queued ICE candidates
            console.log('[WebRTC] Processing', iceCandidateQueue.length, 'queued ICE candidates');
            for (const candidate of iceCandidateQueue) {
              try {
                await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
                console.log('[WebRTC] Added queued ICE candidate');
              } catch (error) {
                console.error('[WebRTC] Error adding queued ICE candidate:', error);
              }
            }
            iceCandidateQueue.length = 0; // Clear queue

            console.log('[WebRTC] Creating answer...');
            const answer = await peerConnection.createAnswer();
            await peerConnection.setLocalDescription(answer);
            console.log('[WebRTC] Answer created and set as local description');

            await updateDoc(doc(db, 'call-sessions', sessionId), {
              answers: {
                type: answer.type,
                sdp: answer.sdp
              }
            });
            console.log('[WebRTC] Answer sent to Firestore');
            // Don't set isInCall here, wait for connection state change
          } catch (error) {
            console.error('[WebRTC] Error in answerer flow:', error);
          }
        }
      });
    }
  };

  // End call
  const endCall = async (reason: 'user' | 'partner' | 'failed' = 'user') => {
    console.log('[WebRTC] endCall() called with reason:', reason);

    // Remove from chatroom presence
    if (currentChatroomId && user?.uid) {
      try {
        await chatroomPresenceService.leaveChatroom(currentChatroomId, user.uid);
        console.log(`[WebRTC] Left chatroom presence on call end: ${currentChatroomId}`);
        setCurrentChatroomId(null);
      } catch (error) {
        console.error('[WebRTC] Error leaving chatroom presence on call end:', error);
      }
    }

    if (isAICall) {
      if (callStartTimeRef.current) {
        const duration = Math.floor((Date.now() - callStartTimeRef.current) / 1000);
        setCallDuration(duration);
      } else {
        setCallDuration(0);
      }

      await stopAICall();
      setCallEndReason(reason);
      return;
    }

    // Set the call end reason to show the end screen
    setCallEndReason(reason);

    const transcriptionResult = await stopP2PMonitoring(); // Use Gemini Live monitoring result

    const maybeUserId = user?.uid ?? null;
    if (maybeUserId && reason !== 'failed') {
      const safeResult: SpeechTranscriptionResult = transcriptionResult ?? {
        transcript: '',
        startedAt: callStartTimeRef.current ?? Date.now(),
        endedAt: Date.now(),
      };

      setFeedbackLoading(true);
      setFeedbackError(null);

      if (!safeResult.transcript) {
        console.warn('[WebRTC] Feedback generation received an empty transcript.');
      }

      createEnhancedFeedbackFromP2PCall(maybeUserId, safeResult, true)
        .then(({ feedback, history }) => {
          setLatestFeedback(feedback);
          setFeedbackHistory(history);
        })
        .catch((error) => {
          console.error('[WebRTC] Failed to generate enhanced feedback:', error);
          setFeedbackError('We could not analyse this call. Please try again later.');
        })
        .finally(() => {
          setFeedbackLoading(false);
        });
    }

    // Calculate call duration if call was active
    if (callStartTimeRef.current && isInCall) {
      const duration = Math.floor((Date.now() - callStartTimeRef.current) / 1000); // in seconds
      setCallDuration(duration);
      console.log('[WebRTC] Call duration:', duration, 'seconds');

      // Award XP for P2P call
      if (user && duration > 0) {
        console.log(`[WebRTC] Awarding XP for ${duration}s P2P call`);
        awardP2PCallXP(user.uid, duration).catch(error => {
          console.error('[WebRTC] Failed to award P2P call XP:', error);
        });
      }
    } else {
      setCallDuration(0);
    }

    // Close peer connection
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    // Stop local stream
    if (localStream) {
      localStream.getTracks().forEach((track: MediaStreamTrack) => track.stop());
      setLocalStream(null);
    }

    // Clear remote stream
    setRemoteStream(null);

    // Delete call session
    if (callSession) {
      try {
        await deleteDoc(doc(db, 'call-sessions', callSession.id));
      } catch (error) {
        console.error('Error deleting call session:', error);
      }
    }

    // Remove from waiting room
    if (user) {
      const waitingDocs = await getDocs(query(collection(db, 'waiting-room'), where('userId', '==', user.uid)));
      const deletePromises = waitingDocs.docs.map((docSnap) => deleteDoc(docSnap.ref));
      await Promise.all(deletePromises).catch((error) => {
        console.error('Error deleting waiting room entries:', error);
      });
    }

    // Unsubscribe from call session listener
    if (callSessionUnsubscribeRef.current) {
      callSessionUnsubscribeRef.current();
      callSessionUnsubscribeRef.current = null;
    }

    // Unsubscribe from session document listener
    if (sessionDocUnsubscribeRef.current) {
      sessionDocUnsubscribeRef.current();
      sessionDocUnsubscribeRef.current = null;
    }

    setIsInCall(false);
    setIsSearching(false);
    // Don't clear call session and role immediately - needed for end screen
    // setCallSession(null);
    // setMyRole(null);
    // setPartnerPhoneDisplay(null);

    processingSessionRef.current = null; // Reset processing ref
    isConnectingRef.current = false; // Reset connecting flag
    callStartTimeRef.current = null; // Reset call start time
  };

  // Reset call end screen and clear all call data
  const resetCallEndScreen = () => {
    setCallEndReason(null);
    setCallDuration(0);
    setCallSession(null);
    setMyRole(null);
    setPartnerPhoneDisplay(null);
    setPartnerName(null);
    setCallTopic(null);
    setCurrentChatroomId(null);
    setNoPartnerFound(false);
    hasEndedRef.current = false;
    setP2pAIIntroduced(false); // Reset AI introduction state
    p2pAIIntroducedRef.current = false; // Reset AI introduction ref
    if (isAICall) {
      resetAiState();
    }
  };

  // Toggle mute
  const toggleMute = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach((track: MediaStreamTrack) => {
        track.enabled = !track.enabled;
      });
      setIsMuted(!isMuted);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Remove from chatroom presence on unmount
      if (user?.uid) {
        chatroomPresenceService.leaveAllChatrooms(user.uid);
      }

      if (localStream) {
        localStream.getTracks().forEach((track: MediaStreamTrack) => track.stop());
      }
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
      }
      if (callSessionUnsubscribeRef.current) {
        callSessionUnsubscribeRef.current();
      }
      if (sessionDocUnsubscribeRef.current) {
        sessionDocUnsubscribeRef.current();
      }
      if (transcriberRef.current) {
        transcriberRef.current.stop();
        transcriberRef.current = null;
      }
      isTranscribingRef.current = false;
      if (aiCallManagerRef.current) {
        aiCallManagerRef.current.stop();
        aiCallManagerRef.current = null;
      }

      // Cleanup presence service
      chatroomPresenceService.cleanup();
    };
  }, [user]);

  const value: WebRTCContextType = {
    localStream,
    remoteStream,
    isInCall,
    isSearching,
    callSession,
    myRole,
    partnerPhoneDisplay,
    partnerName,
    callTopic,
    startSearching,
    cancelSearching,
    endCall,
    toggleMute,
    isMuted,
    callEndReason,
    callDuration,
    resetCallEndScreen,
    noPartnerFound,
    isAICall,
    aiStatus,
    aiTranscript,
    aiMessages,
    aiRole,
    startAICall,
    stopAICall,
    feedbackHistory,
    latestFeedback,
    feedbackLoading,
    feedbackError,
    clearLatestFeedback
  };

  return (
    <WebRTCContext.Provider value={value}>
      {children}
    </WebRTCContext.Provider>
  );
};
