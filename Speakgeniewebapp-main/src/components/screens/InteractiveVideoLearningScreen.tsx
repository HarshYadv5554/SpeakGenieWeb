import React, { useEffect, useRef, useState } from 'react';
import { IoChevronBackOutline } from 'react-icons/io5';
import { Video } from 'lucide-react';
import { getAvailableLessons, loadLesson } from '../../services/videoTimestampService';
import type { VideoLesson, VideoTimestamp } from '../../services/videoTimestampService';

interface InteractiveVideoLearningScreenProps {
  onBack: () => void;
}

type ScreenState = 'select' | 'player';

const InteractiveVideoLearningScreen: React.FC<InteractiveVideoLearningScreenProps> = ({ onBack }) => {
  const [screenState, setScreenState] = useState<ScreenState>('select');
  const [selectedLesson, setSelectedLesson] = useState<VideoLesson | null>(null);
  const [timestamps, setTimestamps] = useState<VideoTimestamp[]>([]);
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const [activePrompt, setActivePrompt] = useState<VideoTimestamp | null>(null);
  const [isLoadingLesson, setIsLoadingLesson] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [sttError, setSttError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const recognitionRef = useRef<any>(null);

  // Load available lessons
  const lessons = getAvailableLessons();

  const handleBackToSelect = () => {
    setScreenState('select');
    setSelectedLesson(null);
    setTimestamps([]);
    setCurrentPromptIndex(0);
    setActivePrompt(null);
    setIsListening(false);
    setSttError(null);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
  };

  // Handle lesson selection
  const handleSelectLesson = async (lessonId: string) => {
    try {
      setIsLoadingLesson(true);
      const lesson = await loadLesson(lessonId);
      if (!lesson) {
        setIsLoadingLesson(false);
        return;
      }

      setSelectedLesson(lesson);
      setTimestamps(lesson.timestamps || []);
      setCurrentPromptIndex(0);
      setActivePrompt(null);
      setSttError(null);
      setScreenState('player');
    } finally {
      setIsLoadingLesson(false);
    }
  };

  // When video time passes a timestamp, pause and show prompt
  const handleTimeUpdate = () => {
    if (!videoRef.current || !timestamps.length) return;
    if (activePrompt) return; // already showing a prompt

    const currentTime = videoRef.current.currentTime;

    // Find the next timestamp that we've not yet triggered,
    // allowing for small timing jumps (e.g. on mobile)
    const nextIndex = timestamps.findIndex((ts, index) => {
      if (index < currentPromptIndex) return false;
      // Add a small buffer so we still catch timestamps if the
      // timeupdate event skips slightly past the exact second
      return currentTime + 0.15 >= ts.time;
    });

    if (nextIndex !== -1) {
      const nextTimestamp = timestamps[nextIndex];
      videoRef.current.pause();
      setActivePrompt(nextTimestamp);
      setCurrentPromptIndex(nextIndex + 1);
    }
  };

  const startListeningForPrompt = (prompt: VideoTimestamp) => {
    if (typeof window === 'undefined') return;

    const w = window as any;
    const SpeechRecognition = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSttError('Speech recognition is not supported on this device/browser.');
      return;
    }

    // Stop any existing recognition
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      setSttError(null);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setSttError('Could not hear clearly. Please try again.');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const transcriptRaw = Array.from(event.results)
        .map((r: any) => r[0]?.transcript || '')
        .join(' ');
      const transcript = transcriptRaw.toLowerCase().trim();

      const target = prompt.word.toLowerCase().trim();

      let isCorrect = false;

      // Special handling for "my name is ___" in Lesson 3 - Talking About Myself
      if (selectedLesson?.id === 'lesson-3' && target.startsWith('my name is')) {
        // As long as the child says a sentence starting with "my name is"
        // and adds something after, we accept it.
        if (transcript.startsWith('my name is') && transcript.length > 'my name is'.length + 1) {
          isCorrect = true;
        }
      } else {
        // Default behavior: transcript should contain the target phrase
        if (transcript.includes(target)) {
          isCorrect = true;
        }
      }

      if (isCorrect) {
        setIsListening(false);
        setSttError(null);
        setActivePrompt(null);
        if (videoRef.current) {
          videoRef.current.play();
        }
      } else {
        setSttError(`We heard: "${transcriptRaw}". Please say "${prompt.word}" clearly.`);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      // ignore
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  return (
    <div className="h-screen bg-gray-900 dark:bg-gray-900 flex flex-col w-full">
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 bg-gray-900 dark:bg-gray-900 border-b border-gray-800 dark:border-gray-800 shadow-sm z-10"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
      >
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-gray-800 dark:bg-gray-800 flex items-center justify-center text-gray-300 dark:text-gray-300 hover:bg-gray-700 dark:hover:bg-gray-700 transition-all"
          aria-label="Back"
        >
          <IoChevronBackOutline size={20} />
        </button>

        <div className="flex items-center gap-2">
          <Video className="w-5 h-5 text-green-500 dark:text-green-400" />
          <h1 className="text-lg font-bold text-white dark:text-white">Interactive Video Learning</h1>
        </div>

        <div className="w-10" />
      </div>

      {/* Content */}
      <div
        className="flex-1 overflow-y-auto"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {screenState === 'select' && (
          <div className="px-4 py-6 bg-gray-900 dark:bg-gray-900">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold text-white mb-2 text-center">Choose a Lesson</h2>
              <p className="text-gray-400 mb-6 text-center">Practice speaking by repeating words at specific moments</p>
              
              <div className="space-y-4">
                {lessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    onClick={() => handleSelectLesson(lesson.id)}
                    className="w-full bg-gray-800 dark:bg-gray-800 rounded-xl hover:bg-gray-700 dark:hover:bg-gray-700 transition-all text-left border border-gray-700 dark:border-gray-700 overflow-hidden disabled:opacity-60"
                    disabled={isLoadingLesson}
                  >
                    <div className="relative w-full h-40 bg-gray-700">
                      {lesson.thumbnailPath ? (
                        <img 
                          src={lesson.thumbnailPath} 
                          alt={lesson.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            // Fallback if thumbnail doesn't exist
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-green-500/20 to-blue-500/20">
                          <Video className="w-16 h-16 text-green-400" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                          <Video className="w-6 h-6 text-white" />
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="text-lg font-semibold text-white mb-1">{lesson.title}</h3>
                      <p className="text-sm text-gray-400">
                        {lesson.id.startsWith('lesson-') ? 'Interactive speaking practice' : 'Video lesson'}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {screenState === 'player' && selectedLesson && (
          <div className="h-full flex flex-col bg-gray-900 overflow-y-auto">
            <div className="px-4 py-3 border-b border-gray-800 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">{selectedLesson.title}</h2>
                <p className="text-sm text-gray-400">Repeat after the video when it pauses</p>
              </div>
              <button
                onClick={handleBackToSelect}
                className="px-3 py-2 text-sm rounded-lg bg-gray-800 text-gray-200 hover:bg-gray-700"
              >
                Back to lessons
              </button>
            </div>

            <div className="flex-1 flex flex-col items-center px-4 py-4 gap-4">
              <div className="w-full max-w-2xl">
                <div className="relative rounded-xl overflow-hidden bg-black">
                  <video
                    ref={videoRef}
                    src={selectedLesson.videoPath}
                    className="w-full h-auto"
                    controls
                    onTimeUpdate={handleTimeUpdate}
                  />

                  {activePrompt && (
                    <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center px-4">
                      <p className="text-lg text-gray-200 mb-1">Say this aloud:</p>
                      <p className="text-2xl font-bold text-white mb-4 text-center">
                        “{activePrompt.word}”
                      </p>
                      <button
                        onClick={() => startListeningForPrompt(activePrompt)}
                        className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-full shadow-lg disabled:opacity-60"
                        disabled={isListening}
                      >
                        {isListening ? 'Listening…' : 'Tap to speak'}
                      </button>
                      {sttError && (
                        <p className="mt-2 text-sm text-red-300 text-center">{sttError}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {timestamps.length > 0 && (
                <div className="w-full max-w-2xl bg-gray-800/70 rounded-xl p-3 text-xs text-gray-300">
                  <p className="font-semibold mb-1">Upcoming prompts</p>
                  <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto">
                    {timestamps.slice(currentPromptIndex, currentPromptIndex + 5).map((ts) => (
                      <span
                        key={`${ts.time}-${ts.word}`}
                        className="px-2 py-1 rounded-full bg-gray-700 text-gray-100"
                      >
                        {ts.word}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InteractiveVideoLearningScreen;
