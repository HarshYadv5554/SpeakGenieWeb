import React, { useEffect, useRef, useState } from 'react';
import { Phone, PhoneOff, Settings } from 'lucide-react';
import AnimatedAvatar from '../AnimatedAvatar';
import { type AvataaarsConfig } from '../AvataaarsImage';
import { IoChevronBackOutline } from 'react-icons/io5';
import { getAssetUrl } from '../../utils/assetUrl';
import { useAICall } from '../../hooks/useAICall';
import { useAuth } from '../../contexts/AuthContext';

interface AIChatbotProps {
  onBack: () => void;
  onOpenSettings?: () => void;
}

const AIChatbot: React.FC<AIChatbotProps> = ({ onBack, onOpenSettings }) => {
  const listRef = useRef<HTMLDivElement | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [fontWeight, setFontWeight] = useState<'normal' | 'semibold' | 'bold'>('normal');
  const { refreshUserProfile } = useAuth();

  // Error state for displaying permission errors
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Use the same AI call system as P2P fallback
  const {
    isActive,
    callStatus,
    conversation,
    userTranscript,
    assistantTranscript,
    isMicMuted,
    currentPipeline,
    startCall,
    endCall,
    toggleMic,
  } = useAICall({
    roleName: 'Genie',
    roleInstruction:
      'You are Genie, a friendly AI English tutor for Indian kids aged 8-14. ' +
      'Keep responses conversational, short (under 60 words), encouraging, and simple. ' +
      'Help with English practice in a natural, supportive way. ' +
      'Adapt to the learner\'s level and be patient with mistakes.',
    voiceName: 'Zephyr', // Friendly voice
    languageLevelHint: 'Medium',
    onError: (error) => {
      console.error('Call error:', error);
      setErrorMessage(error.message);
    },
  });
  
  // Listen for profile changes to update pipeline badge immediately
  useEffect(() => {
    const handleStorageChange = async () => {
      await refreshUserProfile();
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [refreshUserProfile]);

  // Auto-scroll to bottom when conversation updates
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTo({
        top: listRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [conversation, userTranscript, assistantTranscript]);

  // Load font settings
  useEffect(() => {
    const loadFontSettings = () => {
      const storedFontSize = localStorage.getItem('sg_font_size');
      if (storedFontSize) setFontSize(storedFontSize as 'small' | 'medium' | 'large');
      const storedFontWeight = localStorage.getItem('sg_font_weight');
      if (storedFontWeight) setFontWeight(storedFontWeight as 'normal' | 'semibold' | 'bold');
    };
    loadFontSettings();
    // Listen for storage changes to update in real-time
    window.addEventListener('storage', loadFontSettings);
    return () => window.removeEventListener('storage', loadFontSettings);
  }, []);

  // Cleanup: disconnect call when component unmounts or screen switches
  useEffect(() => {
    return () => {
      if (isActive) {
        endCall();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle connect/disconnect button
  const handleConnectionToggle = () => {
    if (!isActive) {
      // Connect
      setHasStarted(true);
      startCall();
    } else {
      // Disconnect - go back to intro screen
      endCall();
      setHasStarted(false);
    }
  };

  // Determine status badge text
  const getStatusText = () => {
    switch (callStatus) {
      case 'connecting':
        return 'Connecting...';
      case 'listening':
        return 'Listening';
      case 'thinking':
        return 'Thinking...';
      case 'speaking':
        return 'Speaking';
      default:
        return 'Ready';
    }
  };

  const getStatusColor = () => {
    switch (callStatus) {
      case 'listening':
        return 'bg-green-500';
      case 'thinking':
        return 'bg-yellow-500';
      case 'speaking':
        return 'bg-blue-500';
      default:
        return 'bg-gray-400';
    }
  };

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'small': return 'text-xs';
      case 'large': return 'text-base';
      default: return 'text-sm';
    }
  };

  const getFontWeightClass = () => {
    switch (fontWeight) {
      case 'semibold': return 'font-semibold';
      case 'bold': return 'font-bold';
      default: return 'font-normal';
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#F7FBF9] dark:bg-gray-900 w-full transition-colors duration-300">
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 pb-2 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
      >
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
          aria-label="Back to Learn Screen"
        >
          <IoChevronBackOutline size={18} />
        </button>

        <h1 className="text-base font-semibold text-gray-900 dark:text-white">AI Chatbot</h1>

        <button
          onClick={onOpenSettings}
          className="w-9 h-9 rounded-full bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
        >
          <Settings size={18} />
        </button>
      </div>

      {/* Intro Screen - shown when not connected */}
      {!hasStarted && (
        <div className="flex-1 flex flex-col items-center justify-center px-8">
          {/* Pipeline Badge */}
          <div className="mb-6 flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border border-purple-200 dark:border-purple-700">
            <div className={`flex items-center gap-2 text-sm font-semibold ${
              currentPipeline === 'geminiLive'
                ? 'text-purple-700 dark:text-purple-400'
                : 'text-emerald-700 dark:text-emerald-400'
            }`}>
              {currentPipeline === 'geminiLive' ? (
                <>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                  </svg>
                  <span>Gemini Live AI</span>
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                    <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                  </svg>
                  <span>Accent-based AI</span>
                </>
              )}
            </div>
          </div>
          
          {/* Bot Avatar */}
          <div className="w-48 h-48 rounded-full bg-gradient-to-br from-[#DEF6E9] to-[#C2EED8] p-2 shadow-lg flex items-center justify-center mb-6">
            <AnimatedAvatar
              isSpeaking={false}
              avataaarsConfig={(() => {
                try {
                  const stored = localStorage.getItem('sg_avatar_avataaars');
                  if (stored) return JSON.parse(stored) as AvataaarsConfig;
                } catch { }
                return undefined;
              })()}
              liveAvatarConfig={(() => {
                try {
                  return JSON.parse(localStorage.getItem('sg_avatar') || 'null') || undefined;
                } catch {
                  return undefined;
                }
              })()}
              style={{ width: '100%', height: '100%', borderRadius: '9999px' }}
            />
          </div>

          {/* Intro Text */}
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3 text-center">
            AI Chatbot
          </h2>
          <p className="text-base text-gray-600 dark:text-gray-400 text-center leading-relaxed mb-8 max-w-sm">
            Connect with Genie, your friendly AI English tutor.
            Practice speaking English naturally and get instant feedback!
          </p>

          {/* Error Message */}
          {errorMessage && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg max-w-sm">
              <p className="text-sm text-red-800 dark:text-red-200 font-medium mb-2">
                ⚠️ Permission Required
              </p>
              <p className="text-xs text-red-700 dark:text-red-300 mb-3">
                {errorMessage}
              </p>
              <div className="text-xs text-red-600 dark:text-red-400 space-y-1">
                <p><strong>How to fix:</strong></p>
                <p>1. Click the lock icon (🔒) in your browser's address bar</p>
                <p>2. Find "Microphone" and set it to "Allow"</p>
                <p>3. Refresh the page and try again</p>
              </div>
              <button
                onClick={() => setErrorMessage(null)}
                className="mt-3 text-xs text-red-700 dark:text-red-300 underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Connect Button */}
          <button
            onClick={handleConnectionToggle}
            className="w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 shadow-xl bg-gradient-to-br from-[#27CD7C] to-[#1CBF73] hover:scale-105"
          >
            <Phone size={36} className="text-white" strokeWidth={2.5} />
          </button>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-4 font-medium">
            Tap to Connect
          </p>
        </div>
      )}

      {/* Chat Interface - shown when connected */}
      {hasStarted && (
        <>
          {/* Chat Messages Area */}
          <div
            ref={listRef}
            className="flex-1 overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-5 pt-2 pb-4"
          >
            {/* Bot Avatar and Intro */}
            <div className="flex flex-col items-center mb-6">
              <div className="w-40 h-40 rounded-full bg-gradient-to-br from-[#DEF6E9] to-[#C2EED8] p-1.5 shadow-inner flex items-center justify-center">
                <AnimatedAvatar
                  isSpeaking={callStatus === 'speaking'}
                  avataaarsConfig={(() => {
                    try {
                      const stored = localStorage.getItem('sg_avatar_avataaars');
                      if (stored) return JSON.parse(stored) as AvataaarsConfig;
                    } catch { }
                    return undefined;
                  })()}
                  liveAvatarConfig={(() => {
                    try {
                      return JSON.parse(localStorage.getItem('sg_avatar') || 'null') || undefined;
                    } catch {
                      return undefined;
                    }
                  })()}
                  style={{ width: '100%', height: '100%', borderRadius: '9999px' }}
                />
              </div>

              {/* Status Badge */}
              <div className={`mt-3 px-4 py-1.5 rounded-full ${getStatusColor()} text-white text-xs font-semibold`}>
                {getStatusText()}
              </div>
            </div>

            {/* Welcome Message */}
            {conversation.length === 0 && !userTranscript && !assistantTranscript && (
              <div className="flex justify-start mb-4">
                <div className="flex-shrink-0 mr-3">
                  <div className="w-9 h-9 rounded-full overflow-hidden bg-white border border-green-100 flex items-center justify-center">
                    <img
                      src={getAssetUrl('images/learnscreen/Chatbot/Group 427320650.png')}
                      alt="Genie AI"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className={`max-w-[75%] px-4 py-3 rounded-3xl ${getFontSizeClass()} leading-relaxed shadow-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-green-100 dark:border-gray-700`}>
                  <p className={`whitespace-pre-line ${getFontWeightClass()}`}>
                    Hello! 😊 I'm Genie, your AI Tutor.{'\n'}You can ask me any questions.
                  </p>
                </div>
              </div>
            )}

            {/* Conversation Messages */}
            {conversation
              .filter((message) => message.speaker === 'assistant')
              .map((message, index) => (
                <div
                  key={index}
                  className="flex justify-start mb-4"
                >
                  <div className="flex-shrink-0 mr-3">
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-white border border-green-100 flex items-center justify-center">
                      <img
                        src={getAssetUrl('images/learnscreen/Chatbot/Group 427320650.png')}
                        alt="Genie AI"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  <div
                    className={`max-w-[75%] px-4 py-3 rounded-3xl ${getFontSizeClass()} leading-relaxed shadow-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-green-100 dark:border-gray-700`}
                  >
                    <p className={`whitespace-pre-line ${getFontWeightClass()}`}>{message.text}</p>
                  </div>
                </div>
              ))}

            {/* Hide user interim transcripts in UI */}

            {assistantTranscript && (
              <div className="flex justify-start mb-4 opacity-70">
                <div className="flex-shrink-0 mr-3">
                  <div className="w-9 h-9 rounded-full overflow-hidden bg-white dark:bg-gray-800 border border-green-100 dark:border-gray-700 flex items-center justify-center">
                    <img
                      src={getAssetUrl('images/learnscreen/Chatbot/Group 427320650.png')}
                      alt="Genie AI"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className={`max-w-[75%] px-4 py-3 rounded-3xl ${getFontSizeClass()} leading-relaxed shadow-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-2 border-dashed border-blue-300 dark:border-blue-500`}>
                  <p className={`whitespace-pre-line italic ${getFontWeightClass()}`}>{assistantTranscript}</p>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Controls */}
          <div
            className="px-5 pt-4 pb-6 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800"
            style={{
              paddingBottom: 'max(1.5rem, calc(1.5rem + env(safe-area-inset-bottom)))',
            }}
          >
            <div className="flex items-center justify-center space-x-4">
              {/* Mic toggle for accent/STT pipeline only */}
              {isActive && currentPipeline === 'sttLlmTts' && (
                <button
                  onClick={toggleMic}
                  className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 shadow-md ${
                    isMicMuted
                      ? 'bg-red-100 text-red-600 border border-red-200'
                      : 'bg-green-100 text-green-700 border border-green-200'
                  }`}
                  title={isMicMuted ? 'Enable mic' : 'Mute mic'}
                >
                  {isMicMuted ? (
                    <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 14a3 3 0 0 0 3-3V7a3 3 0 1 0-6 0v4a3 3 0 0 0 3 3Zm5-3a1 1 0 0 1 2 0 7 7 0 0 1-6 6.93V20h3a1 1 0 1 1 0 2H8a1 1 0 1 1 0-2h3v-2.07A7.002 7.002 0 0 1 5 11a1 1 0 1 1 2 0 5 5 0 1 0 10 0Z" />
                      <path d="m5.21 4.79 14 14a1 1 0 0 1-1.42 1.42l-14-14A1 1 0 1 1 5.2 4.8Z" />
                    </svg>
                  ) : (
                    <svg className="w-7 h-7" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 14a3 3 0 0 0 3-3V7a3 3 0 1 0-6 0v4a3 3 0 0 0 3 3Zm0 2a5.002 5.002 0 0 0 4.9-4H18a1 1 0 1 1 0 2 7 7 0 0 1-6 6.93V20h3a1 1 0 1 1 0 2H8a1 1 0 1 1 0-2h3v-1.07A7.002 7.002 0 0 1 6 12a1 1 0 1 1 2 0 5 5 0 0 0 5 5Z" />
                    </svg>
                  )}
                </button>
              )}

              {/* Connect/Disconnect Button */}
              <button
                onClick={handleConnectionToggle}
                className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg ${isActive
                  ? 'bg-gradient-to-br from-red-500 to-red-600'
                  : 'bg-gradient-to-br from-[#27CD7C] to-[#1CBF73]'
                  }`}
                title={isActive ? 'Disconnect' : 'Connect'}
              >
                {isActive ? (
                  <PhoneOff size={28} className="text-white" strokeWidth={2.2} />
                ) : (
                  <Phone size={28} className="text-white" strokeWidth={2.2} />
                )}
              </button>
            </div>

            {/* Instruction Text */}
            <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-3">
              {!isActive
                ? 'Connecting...'
                : 'Speak naturally - I\'m listening!'}
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default AIChatbot;