
import React, { useEffect, useRef, useState } from 'react';
import { PhoneOff, Mic, MicOff, Loader2, AlertCircle, Lightbulb, X, ChevronRight } from 'lucide-react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { useWebRTC } from '../../contexts/WebRTCContext';
import { useAuth } from '../../contexts/AuthContext';
import { useConversationHints } from '../../hooks/useConversationHints';
import { useTutorialRef } from '../../hooks/useTutorial';
import BottomNavigation from '../BottomNavigation';
import { getAssetUrl } from '../../utils/assetUrl';

interface CallScreenProps {
  onNavigate?: (screen: 'home' | 'learn' | 'call' | 'profile' | 'call-feedback') => void;
}

const CallScreen: React.FC<CallScreenProps> = ({ onNavigate }) => {
  const {
    remoteStream,
    isInCall,
    isSearching,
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
    isAICall,
    aiStatus,
    aiTranscript,
    aiMessages,
    aiRole,
    myRole,
    feedbackLoading,
    feedbackError,
    latestFeedback
  } = useWebRTC();
  const { userProfile } = useAuth();
  // Conversation hints for P2P calls
  const { currentHint, isHidden: hintsHidden, nextHint, hideHints } = useConversationHints({
    userProfile,
    callDurationSeconds: callDuration,
    isP2PCall: !isAICall,
    isInCall,
  });

  const remoteAudioRef = useRef<HTMLAudioElement>(null);
  const [searchProgress, setSearchProgress] = useState(0);
  const [hasNavigatedToFeedback, setHasNavigatedToFeedback] = useState(false);
  const [showAIPrompt, setShowAIPrompt] = useState(false);
  const isMountedRef = useRef(true);

  // Tutorial refs
  const joinCallBtnRef = useTutorialRef('peer-join-call-btn');

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Play remote stream
  useEffect(() => {
    if (remoteAudioRef.current && remoteStream) {
      remoteAudioRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  useEffect(() => {
    if (!callEndReason) {
      setHasNavigatedToFeedback(false);
    }
  }, [callEndReason]);

  useEffect(() => {
    if (
      callEndReason &&
      !feedbackLoading &&
      latestFeedback &&
      !feedbackError &&
      !hasNavigatedToFeedback &&
      onNavigate
    ) {
      setHasNavigatedToFeedback(true);
      onNavigate('call-feedback');
    }
  }, [callEndReason, feedbackLoading, latestFeedback, feedbackError, hasNavigatedToFeedback, onNavigate]);

  // Progress bar animation for searching
  useEffect(() => {
    if (isSearching) {
      setSearchProgress(0);
      setShowAIPrompt(false);
      const interval = window.setInterval(() => {
        setSearchProgress(prev => {
          if (prev >= 100) {
            window.clearInterval(interval);
            return 100;
          }
          return prev + (100 / 45); // Fill over 45 seconds
        });
      }, 1000);

      const timeout = window.setTimeout(async () => {
        console.log('[CallScreen] 45s timeout reached - cancelling search and showing AI prompt');
        setShowAIPrompt(true); // Set this BEFORE cancelSearching
        console.log('[CallScreen] showAIPrompt set to true BEFORE cancel');

        try {
          await cancelSearching('timeout');
          console.log('[CallScreen] Search cancelled successfully');
        } catch (error) {
          console.error('Error cancelling search after timeout:', error);
          setShowAIPrompt(false); // Reset if cancel fails
        }
      }, 45000);

      return () => {
        window.clearInterval(interval);
        window.clearTimeout(timeout);
      };
    } else {
      // Reset progress when search stops
      setSearchProgress(0);
    }
    return undefined;
  }, [isSearching, cancelSearching]);

  const handleAcceptAiCall = async () => {
    setShowAIPrompt(false);
    // Navigate to AI fallback call screen
    onNavigate?.('call-fallback' as any);
  };

  const handleDeclineAiCall = () => {
    setShowAIPrompt(false);
  };

  const handleStartPractice = async () => {
    try {
      setShowAIPrompt(false);
      await startSearching();
    } catch (error) {
      console.error('Error starting practice:', error);
      alert('Failed to start practice session');
    }
  };

  const handleEndCall = async () => {
    try {
      if (isSearching && !isInCall) {
        await cancelSearching('user');
        return;
      }
      await endCall('user');
    } catch (error) {
      console.error('Error ending call:', error);
    }
  };

  const handleBackToStart = () => {
    resetCallEndScreen();
  };

  // Format duration as MM:SS
  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const aiStatusLabelMap: Record<string, string> = {
    connecting: 'Connecting to SpeakGenie AI…',
    listening: 'Listening to you',
    thinking: 'Thinking…',
    speaking: 'Speaking',
    idle: 'Idle',
    ended: 'Call ended',
    error: 'Issue detected',
  };

  const getAiStatusLabel = () => aiStatusLabelMap[aiStatus] ?? 'Preparing';

  // Debug logging
  useEffect(() => {
    console.log('[CallScreen] Render state:', {
      isSearching,
      isInCall,
      callEndReason,
      isAICall,
      showAIPrompt
    });
  }, [isSearching, isInCall, callEndReason, isAICall, showAIPrompt]);

  return (
    <div className="h-screen bg-white dark:bg-gray-900 flex flex-col w-full transition-colors duration-300">
      {/* Header */}
      <div
        className="flex items-center justify-center px-4 pb-4 border-b border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-900"
        style={{ paddingTop: 'max(3rem, env(safe-area-inset-top))' }}
      >
        <h1 className="text-gray-900 dark:text-white text-lg font-medium">Live Practice</h1>
      </div>

      {/* Main Content */}
      <div className="flex-1 px-6 overflow-y-auto flex flex-col items-center justify-center" style={{ paddingBottom: 'max(7rem, calc(7rem + env(safe-area-inset-bottom)))' }}>

        {/* Call Ended State */}
        {callEndReason && (
          <div className="text-center w-full max-w-md space-y-6">
            <h2 className="text-2xl font-medium text-gray-900 dark:text-white mb-4">
              {callEndReason === 'user' && 'Call Ended'}
              {callEndReason === 'partner' && 'Call Ended'}
              {callEndReason === 'failed' && 'Connection Failed'}
            </h2>

            <p className="text-gray-600 dark:text-gray-400">
              {callEndReason === 'user' && 'You ended the practice session'}
              {callEndReason === 'partner' && 'Your practice partner ended the call'}
              {callEndReason === 'failed' && 'Unable to establish connection'}
            </p>

            {/* Call Duration */}
            {(callEndReason === 'user' || callEndReason === 'partner') && callDuration > 0 && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Practice Duration</p>
                <p className="text-4xl font-semibold text-gray-900 dark:text-white">{formatDuration(callDuration)}</p>
              </div>
            )}

            {(callEndReason === 'user' || callEndReason === 'partner') && (
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-100 dark:border-gray-700 text-left space-y-3">
                {feedbackLoading && (
                  <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                    <Loader2 className="w-5 h-5 animate-spin text-green-500" />
                    <span className="text-sm">Coach Mira is preparing your personalised feedback...</span>
                  </div>
                )}

                {!feedbackLoading && feedbackError && (
                  <div className="flex items-start gap-3 text-sm text-red-500">
                    <AlertCircle className="w-5 h-5 mt-0.5" />
                    <span>{feedbackError}</span>
                  </div>
                )}

                {!feedbackLoading && !feedbackError && latestFeedback && (
                  <div className="space-y-3">
                    <p className="text-sm text-gray-700">Coach Mira has analysed this call.</p>
                    <button
                      onClick={() => onNavigate?.('call-feedback')}
                      className="w-full bg-green-500 hover:bg-green-600 text-white font-medium py-3 rounded-lg transition-colors"
                    >
                      View AI Feedback
                    </button>
                  </div>
                )}

                {!feedbackLoading && !feedbackError && !latestFeedback && (
                  <p className="text-sm text-gray-500">We\'ll share your AI feedback shortly after you finish a complete call.</p>
                )}
              </div>
            )}

            {/* Back Button */}
            <button
              onClick={handleBackToStart}
              className="w-full max-w-xs bg-green-500 hover:bg-green-600 text-white font-medium py-3 px-6 rounded-lg transition-colors"
            >
              Start New Practice
            </button>
          </div>
        )}

        {/* Idle State */}
        {!isSearching && !isInCall && !callEndReason && !isAICall && !showAIPrompt && (
          <div className="text-center w-full max-w-md space-y-8">
            <div className="mx-auto" style={{ width: '300px', height: '300px' }}>
              <DotLottieReact
                src="https://lottie.host/99c8467b-4ec9-4618-b4cf-6724fc2e2239/idN3FqEgfV.lottie"
                loop
                autoplay
                style={{ width: '300px', height: '300px' }}
              />
            </div>

            <div>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">Practice Speaking</h2>
              <p className="text-gray-500 dark:text-gray-400">
                Connect with students to practice English speaking
              </p>
            </div>

            <button
              ref={joinCallBtnRef as React.RefObject<HTMLButtonElement>}
              onClick={handleStartPractice}
              className="w-full max-w-xs bg-green-500 hover:bg-green-600 text-white font-semibold py-4 px-6 rounded-full transition-colors shadow-lg"
            >
              Start Live Practice
            </button>
          </div>
        )}

        {/* AI Prompt State */}
        {showAIPrompt && !isInCall && !callEndReason && (
          <div className="text-center w-full max-w-md space-y-8">
            <div className="w-24 h-24 mx-auto bg-yellow-50 rounded-full flex items-center justify-center border border-yellow-200">
              <svg className="w-12 h-12 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z" />
              </svg>
            </div>

            <div className="space-y-3">
              <h2 className="text-2xl font-semibold text-gray-900">Connect with SpeakGenie AI?</h2>
              <p className="text-gray-600 text-sm leading-relaxed">
                We couldn’t find a partner in time. Would you like to continue practicing with SpeakGenie AI instead?
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 w-full max-w-xs mx-auto">
              <button
                onClick={handleAcceptAiCall}
                className="bg-green-500 hover:bg-green-600 text-white font-medium py-3 rounded-lg transition-colors"
              >
                Yes, call SpeakGenie AI
              </button>
              <button
                onClick={handleDeclineAiCall}
                className="bg-white border border-gray-200 hover:border-gray-300 text-gray-700 font-medium py-3 rounded-lg transition-colors"
              >
                No, maybe later
              </button>
            </div>

            <button
              onClick={handleStartPractice}
              className="text-sm text-green-600 hover:text-green-700 font-medium"
            >
              Try searching again
            </button>
          </div>
        )}

        {/* Searching State */}
        {isSearching && !isInCall && (
          <div className="text-center w-full max-w-md space-y-6">
            {/* Lottie Animation */}
            <div className="mx-auto" style={{ width: '312px', height: '235px' }}>
              <DotLottieReact
                src={getAssetUrl('images/learnscreen/lottie/search for employee.lottie')}
                loop
                autoplay
                style={{ width: '312px', height: '235px' }}
              />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Finding Partner</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm">Searching for a partner. Matching your level. Almost there...</p>
            </div>

            {/* Progress Bar */}
            <div className="w-full max-w-xs mx-auto space-y-2">
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 transition-all duration-1000 ease-linear"
                  style={{ width: `${searchProgress}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 text-center">{Math.floor(searchProgress / (100 / 45))}s/45s</p>
            </div>

            <button
              onClick={handleEndCall}
              className="text-green-500 hover:text-green-600 font-semibold text-sm"
            >
              Cancel
            </button>

            {/* Did you know hint box */}
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-4 mx-4">
              <p className="text-green-600 dark:text-green-400 font-semibold text-sm mb-1">Did you know</p>
              <p className="text-gray-700 dark:text-gray-300 text-sm">Queue is the only word where the last four letters are silent.</p>
            </div>
          </div>
        )}

        {/* In Call State */}
        {isInCall && (
          <div className="text-center w-full max-w-md space-y-8 bg-yellow-50 rounded-2xl p-8 -mx-6" style={{ marginBottom: '-2rem' }}>
            <div className="space-y-2">
              <p className="text-sm text-gray-500">{isAICall ? 'Speaking with' : 'Call with'}</p>
              <h2 className="text-3xl font-semibold text-gray-900">{partnerName || 'Partner'}</h2>

              <div className="inline-flex items-center gap-2 bg-white/70 border border-yellow-200 rounded-full px-4 py-1.5 mt-2">
                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm font-medium text-gray-700">{formatDuration(callDuration)}</span>
              </div>

              {callTopic && (
                <div className="inline-flex items-center gap-2 bg-white/70 border border-yellow-200 rounded-full px-4 py-2 mt-2">
                  <span className="text-xl">💬</span>
                  <span className="text-sm font-medium text-gray-700">Topic: {callTopic}</span>
                </div>
              )}
            </div>

            {isAICall && (
              <div className="flex items-center justify-center gap-3 text-xs text-gray-500">
                <span className="px-3 py-1 bg-white/70 border border-yellow-200 rounded-full font-medium text-gray-700">You · {myRole ?? 'Learner'}</span>
                <span className="px-3 py-1 bg-white/70 border border-yellow-200 rounded-full font-medium text-gray-700">SpeakGenie AI · {aiRole ?? 'Coach'}</span>
              </div>
            )}

            <div className="w-24 h-24 mx-auto bg-gray-100 rounded-full flex items-center justify-center border-2 border-gray-300">
              <svg className="w-12 h-12 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>

            {
              isAICall && (
                <div className="w-full text-left bg-white border border-yellow-200 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-800">{getAiStatusLabel()}</p>
                    <span className="text-xs text-gray-400">Auto-sends after 3s pause</span>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-gray-400">Live transcript</p>
                    <p className="text-sm text-gray-800 min-h-[2.5rem]">
                      {aiTranscript || 'Speak naturally—SpeakGenie listens for short pauses before replying.'}
                    </p>
                  </div>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {aiMessages.length === 0 ? (
                      <p className="text-xs text-gray-500">Your conversation will appear here as soon as you speak.</p>
                    ) : (
                      aiMessages.map((message, index) => (
                        <div
                          key={`${message.sender}-${index}`}
                          className={`text-sm px-3 py-2 rounded-lg ${message.sender === 'user'
                            ? 'bg-green-50 text-gray-900 border border-green-100 ml-auto max-w-[85%]'
                            : 'bg-gray-100 text-gray-700 border border-gray-200 mr-auto max-w-[85%]'
                            }`}
                        >
                          <span className="block text-[11px] uppercase tracking-wide text-gray-400">
                            {message.sender === 'user' ? 'You' : 'SpeakGenie AI'}
                          </span>
                          {message.text}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )
            }
            {/* Conversation Hints (P2P only) */}
            {
              !isAICall && currentHint && !hintsHidden && (
                <div className="w-full bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-4 mb-6 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-0.5">
                      <Lightbulb className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs uppercase tracking-wide text-blue-600 font-semibold mb-1">
                        Conversation Hint
                      </p>
                      <p className="text-sm text-gray-800 leading-relaxed">
                        {currentHint.text}
                      </p>
                    </div>
                    <button
                      onClick={hideHints}
                      className="flex-shrink-0 p-1 hover:bg-blue-100 rounded-full transition-colors"
                      aria-label="Hide hints"
                    >
                      <X className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-end">
                    <button
                      onClick={nextHint}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg transition-colors"
                    >
                      Next hint
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            }
            {/* Call Controls */}
            <div className="flex items-center justify-center space-x-6 pt-8">
              <button
                onClick={toggleMute}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${isMuted
                  ? 'bg-gray-700 text-white'
                  : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
                  }`}
              >
                {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
              </button>

              <button
                onClick={handleEndCall}
                className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center transition-colors shadow-lg"
              >
                <PhoneOff size={24} className="text-white" />
              </button>
            </div>
          </div >
        )}

        {/* Hidden audio element for remote stream */}
        <audio ref={remoteAudioRef} autoPlay playsInline />
      </div >

      {/* Bottom Navigation */}
      < BottomNavigation
        activeTab="call"
        onTabChange={(tabId) => {
          if (onNavigate && (tabId === 'home' || tabId === 'learn' || tabId === 'call' || tabId === 'profile')) {
            onNavigate(tabId);
          }
        }}
      />


    </div >
  );
};

export default CallScreen;

