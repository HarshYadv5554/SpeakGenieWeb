/**
 * AI Call Screen - Unified component for all AI character calls
 * 
 * Uses character configuration to render appropriate personality, voice, and visuals.
 * Replaces separate CallWithDoraemon, CallWithShinchan, CallWithSpiderman components.
 */

import React, { useState, useEffect, useRef } from 'react';
import { useAICall } from '../../hooks/useAICall';
import { getCharacter, type AICharacter } from '../../config/aiCharacters';
import InCallVoiceSettings from '../InCallVoiceSettings';
import TalkingVideoAvatar from '../TalkingVideoAvatar';

interface AICallScreenProps {
  characterId: string;
  onBack?: () => void;
  // Optional overrides
  character?: AICharacter;
  voiceName?: string;
}

const AICallScreen: React.FC<AICallScreenProps> = ({ 
  characterId, 
  onBack, 
  character: characterOverride,
  voiceName: voiceNameOverride 
}) => {
  // Get character config (use override or fetch from config)
  const character = characterOverride || getCharacter(characterId);

  if (!character) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 flex items-center justify-center p-6 transition-colors duration-300">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg max-w-md text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Character Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            The character "{characterId}" is not available.
          </p>
          {onBack && (
            <button
              onClick={onBack}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 transition-all"
            >
              Go Back
            </button>
          )}
        </div>
      </div>
    );
  }

  const {
    isActive,
    callStatus,
    currentScreen,
    callSummary,
    minutes,
    secs,
    conversation,
    userTranscript,
    assistantTranscript,
    isPlaying,
    isMicMuted,
    isSpeakerMuted,
    currentPipeline,
    isUserTurnToSpeak,
    startCall,
    endCall,
    resetSession,
    toggleMic,
    toggleSpeaker,
  } = useAICall({
    roleName: character.name,
    roleInstruction: character.roleInstruction,
    voiceName: voiceNameOverride || character.voiceName,
    onBack,
  });

  const [showVoiceSettings, setShowVoiceSettings] = useState(false);
  const transcriptScrollRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll to bottom when conversation updates (for STT-LLM-TTS)
  useEffect(() => {
    if (currentPipeline === 'sttLlmTts' && transcriptScrollRef.current) {
      transcriptScrollRef.current.scrollTo({
        top: transcriptScrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [conversation, userTranscript, currentPipeline]);
  
  // Cleanup: disconnect call when component unmounts or screen switches
  useEffect(() => {
    return () => {
      if (isActive) {
        endCall();
      }
    };
  }, []);
  
  // Listen for profile changes to update pipeline badge immediately
  useEffect(() => {
    const handleStorageChange = () => {
      // Force a re-render when profile changes
      // currentPipeline will update automatically via useAICall's userProfile dependency
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Call summary screen
  if (currentScreen === 'call-summary') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 dark:from-purple-900/20 dark:via-blue-900/20 dark:to-indigo-900/20 flex items-center justify-center p-6 transition-colors duration-300">
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-2xl max-w-md w-full">
          <div className="text-center mb-6">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
              <span className="text-5xl">🎉</span>
            </div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent mb-2">
              Great Job!
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              You earned{' '}
              <span className="font-bold text-purple-600 dark:text-purple-400">
                {callSummary?.xpEarned || 0} XP
              </span>
            </p>
          </div>

          <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/30 dark:to-blue-900/30 rounded-2xl p-6 mb-6">
            <p className="text-gray-700 dark:text-gray-200 text-center leading-relaxed">
              {callSummary?.summary || 'Well done!'}
            </p>
          </div>

          <button
            onClick={resetSession}
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02]"
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  // Main call screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-blue-900/20 dark:via-purple-900/20 dark:to-pink-900/20 flex flex-col transition-colors duration-300 h-screen overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 flex items-center justify-between p-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm shadow-sm border-b border-gray-100 dark:border-gray-800">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
          aria-label="Go back"
        >
          <svg className="w-6 h-6 text-gray-700 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">{character.displayTitle}</h1>
        
        {/* Voice Settings Button */}
        <button
          onClick={() => setShowVoiceSettings(true)}
          disabled={isActive}
          className={`p-2 rounded-full transition-colors ${
            isActive
              ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed'
              : 'text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/30'
          }`}
          title={isActive ? 'End call to change settings' : 'Voice Settings'}
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
        </button>
      </div>

      {/* Main Content - Scrollable */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="flex flex-col items-center">
          {/* Current Pipeline Badge */}
          {!isActive && (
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
        )}
          
          {/* Avatar */}
          <div className="mb-4">
            <div className="relative">
              {/* Use video avatar if videoSrc is provided, otherwise use regular image */}
              {character.videoSrc ? (
                <div className="w-40 h-40 rounded-full overflow-hidden bg-gray-100">
                  <TalkingVideoAvatar
                    videoSrc={character.videoSrc}
                    isSpeaking={callStatus === 'speaking' || isPlaying}
                    fallbackImageSrc={character.imageSrc}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                    className={`transition-transform duration-300 ${
                      isActive && isPlaying ? 'scale-105' : ''
                    }`}
                  />
                </div>
              ) : (
                <>
                  <img
                    src={character.imageSrc}
                    alt={character.name}
                    className={`w-40 h-40 object-contain rounded-full transition-transform duration-300 ${
                      isActive && isPlaying ? 'scale-105 animate-pulse' : ''
                    }`}
                    style={{
                      filter: isActive && isPlaying ? 'drop-shadow(0 0 20px rgba(147, 51, 234, 0.5))' : 'none'
                    }}
                  />
                  {isActive && isPlaying && (
                    <div className="absolute inset-0 rounded-full bg-purple-400 animate-ping opacity-20" />
                  )}
                </>
              )}
            </div>
          </div>

          {/* Status */}
          <div className="text-center mb-4">
          <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            {minutes}:{secs}
          </div>
          <div className="text-lg text-gray-600 dark:text-gray-400 capitalize">{callStatus}</div>
        </div>

          {/* Transcripts */}
          {isActive && (
            <div 
              ref={transcriptScrollRef}
              className="w-full max-w-md space-y-2 overflow-y-auto px-2"
              style={{ maxHeight: '180px', minHeight: '100px' }}
            >
            {currentPipeline === 'sttLlmTts' ? (
              /* Full Conversation History for STT-LLM-TTS */
              <>
                {conversation.map((msg, index) => (
                  <div
                    key={index}
                    className={`rounded-2xl p-3 shadow-sm border ${
                      msg.speaker === 'user'
                        ? 'bg-blue-100 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800'
                        : 'bg-purple-100 dark:bg-purple-900/30 border-purple-200 dark:border-purple-800'
                    }`}
                  >
                    <div className={`text-xs font-semibold mb-1 ${
                      msg.speaker === 'user'
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-purple-600 dark:text-purple-400'
                    }`}>
                      {msg.speaker === 'user' ? 'You' : character.name}
                    </div>
                    <div className="text-gray-800 dark:text-gray-200">{msg.text}</div>
                  </div>
                ))}
                {/* Show current user transcript if still speaking */}
                {userTranscript && (
                  <div className="bg-blue-100 dark:bg-blue-900/30 rounded-2xl p-2 shadow-sm border border-blue-200 dark:border-blue-800 opacity-70">
                    <div className="text-xs text-blue-600 dark:text-blue-400 font-semibold mb-1">You (speaking...)</div>
                    <div className="text-gray-800 dark:text-gray-200 text-sm">{userTranscript}</div>
                  </div>
                )}
              </>
            ) : (
              /* Live Interim Transcripts for Gemini Live */
              <>
                {/* User Transcript */}
                {userTranscript && (
                  <div className="bg-blue-100 dark:bg-blue-900/30 rounded-2xl p-4 shadow-sm border border-blue-200 dark:border-blue-800">
                    <div className="text-xs text-blue-600 dark:text-blue-400 font-semibold mb-1">You</div>
                    <div className="text-gray-800 dark:text-gray-200">{userTranscript}</div>
                  </div>
                )}

                {/* Assistant Transcript */}
                {assistantTranscript && (
                  <div className="bg-purple-100 dark:bg-purple-900/30 rounded-2xl p-4 shadow-sm border border-purple-200 dark:border-purple-800">
                    <div className="text-xs text-purple-600 dark:text-purple-400 font-semibold mb-1">{character.name}</div>
                    <div className="text-gray-800 dark:text-gray-200">{assistantTranscript}</div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
        </div>
      </div>

      {/* Control Buttons - Fixed at Bottom */}
      <div className="absolute bottom-0 left-0 right-0 w-full z-[9] flex-shrink-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-t border-gray-100 dark:border-gray-800 px-6 py-4" style={{ paddingBottom: 'max(4rem, calc(4rem + env(safe-area-inset-bottom)))' }}>
        <div className="flex gap-4 justify-center max-w-md mx-auto">
          {!isActive ? (
            <button
              onClick={startCall}
              className="px-12 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-full font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 flex items-center gap-2"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
              </svg>
              Start Call
            </button>
          ) : (
            <>
              {/* Microphone Toggle */}
              {currentPipeline === 'sttLlmTts' ? (
                /* STT-LLM-TTS: Manual mic on/off button */
                <button
                  onClick={toggleMic}
                  className={`relative flex items-center gap-2 px-6 py-4 rounded-full shadow-lg transition-all duration-300 hover:scale-105 ${
                    isMicMuted
                      ? `bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 text-gray-600 dark:text-gray-400 ${
                          isUserTurnToSpeak ? 'ring-4 ring-blue-400 ring-opacity-75 animate-pulse' : ''
                        }`
                      : 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600'
                  }`}
                  style={{
                    boxShadow: isMicMuted && isUserTurnToSpeak 
                      ? '0 0 25px rgba(59, 130, 246, 0.6), 0 0 50px rgba(59, 130, 246, 0.4)' 
                      : !isMicMuted 
                      ? '0 0 25px rgba(34, 197, 94, 0.6), 0 0 50px rgba(34, 197, 94, 0.4)' 
                      : undefined
                  }}
                  aria-label={isMicMuted ? 'Enable microphone' : 'Disable microphone'}
                >
                  {isMicMuted ? (
                    <>
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524l8.367 8.368zm1.414-1.414L6.524 5.11a6 6 0 018.367 8.367zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm font-semibold">Enable Mic</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm font-semibold">Mic On</span>
                    </>
                  )}
                  {/* Glow effects */}
                  {!isMicMuted && (
                    <div className="absolute inset-0 rounded-full bg-green-400 opacity-20 animate-ping" />
                  )}
                  {isMicMuted && isUserTurnToSpeak && (
                    <div className="absolute inset-0 rounded-full bg-blue-400 opacity-25 animate-ping" />
                  )}
                </button>
              ) : (
                /* Gemini Live: Traditional mute/unmute button */
                <button
                  onClick={toggleMic}
                  className={`p-6 rounded-full shadow-lg transition-all duration-200 hover:scale-105 ${
                    isMicMuted
                      ? 'bg-red-500 text-white'
                      : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                  aria-label={isMicMuted ? 'Unmute microphone' : 'Mute microphone'}
                >
                  {isMicMuted ? (
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524l8.367 8.368zm1.414-1.414L6.524 5.11a6 6 0 018.367 8.367zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              )}

              {/* Speaker Toggle */}
              <button
                onClick={toggleSpeaker}
                className={`p-6 rounded-full shadow-lg transition-all duration-200 hover:scale-105 ${
                  isSpeakerMuted
                    ? 'bg-red-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
                aria-label={isSpeakerMuted ? 'Unmute speaker' : 'Mute speaker'}
              >
                {isSpeakerMuted ? (
                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
                  </svg>
                )}
              </button>

              {/* End Call */}
              <button
                onClick={endCall}
                className="px-12 py-4 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-full font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 flex items-center gap-2"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                </svg>
                End Call
              </button>
            </>
          )}
        </div>
      </div>
      
      {/* Voice Settings Modal */}
      <InCallVoiceSettings
        isOpen={showVoiceSettings}
        onClose={() => setShowVoiceSettings(false)}
        currentPipeline={currentPipeline}
        isCallActive={isActive}
      />
    </div>
  );
};

export default AICallScreen;
