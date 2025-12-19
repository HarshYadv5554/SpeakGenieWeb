import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Pause, Play, RotateCcw, Volume2, VolumeX, SkipBack, SkipForward } from 'lucide-react';
import { synthesizeSpeechBrowser, stopAllSpeech } from '../../services/browserSpeech';
import { useXP } from '../../hooks/useXP';

type StoryChapter = {
  id: number;
  title: string;
  content: string;
  duration: string;
  isUnlocked: boolean;
  audioGenerated: boolean;
};

type Story = {
  id: string;
  title: string;
  img: string;
  description: string;
  chapters: StoryChapter[];
  isGenerated: boolean;
};

interface Props {
  onBack: () => void;
  story: Story;
  chapter: StoryChapter;
}

const StoryAudioPlayerScreen: React.FC<Props> = ({ onBack, story, chapter }) => {
  const { awardAudioStory } = useXP();
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [rate, setRate] = useState<number>(() => {
    const saved = Number(localStorage.getItem('sg_story_rate') || '1');
    return saved && isFinite(saved) ? Math.min(2, Math.max(0.5, saved)) : 1;
  });
  const [progressChars, setProgressChars] = useState<number>(0);
  const resumeIndexRef = useRef<number>(0);
  const speakingRef = useRef<boolean>(false);
  const currentText = useMemo(() => chapter.content || '', [chapter.content]);

  // XP tracking: listening time
  const listeningStartTimeRef = useRef<number | null>(null);
  const totalListeningTimeRef = useRef<number>(0); // in seconds

  useEffect(() => {
    // Cleanup TTS when leaving the screen
    return () => {
      try { stopAllSpeech(); } catch {}

      // Award XP for listening time when leaving the screen
      if (totalListeningTimeRef.current > 0) {
        const totalSeconds = totalListeningTimeRef.current;
        awardAudioStory(`${story.id}-chapter-${chapter.id}`, totalSeconds).catch(error => {
          console.error('Failed to award audio story XP:', error);
        });
      }
    };
  }, [awardAudioStory, story.id, chapter.id]);

  useEffect(() => {
    localStorage.setItem('sg_story_rate', String(rate));
  }, [rate]);

  const speakFrom = async (startIndex: number) => {
    const textToSpeak = currentText.slice(startIndex);
    if (!textToSpeak) {
      setIsPlaying(false);
      return;
    }
    speakingRef.current = true;

    // Start tracking listening time
    listeningStartTimeRef.current = Date.now();

    try {
      await synthesizeSpeechBrowser(textToSpeak, undefined, {
        onStart: () => setIsPlaying(true),
        onBoundary: (b) => {
          // Track approximate progress via boundary char index relative to slice
          const absoluteIndex = startIndex + (b?.charIndex || 0);
          setProgressChars(absoluteIndex);
        },
        onEnd: () => {
          speakingRef.current = false;
          resumeIndexRef.current = startIndex + textToSpeak.length;
          setIsPlaying(false);

          // Accumulate listening time
          if (listeningStartTimeRef.current) {
            const duration = Math.floor((Date.now() - listeningStartTimeRef.current) / 1000);
            totalListeningTimeRef.current += duration;
            listeningStartTimeRef.current = null;
          }
        },
      });
    } catch (e: any) {
      // If interrupted due to pause/stop, keep resume index where it is
      speakingRef.current = false;
      setIsPlaying(false);

      // Accumulate listening time even if interrupted
      if (listeningStartTimeRef.current) {
        const duration = Math.floor((Date.now() - listeningStartTimeRef.current) / 1000);
        totalListeningTimeRef.current += duration;
        listeningStartTimeRef.current = null;
      }
    }
  };

  const handlePlayPause = async () => {
    if (isPlaying) {
      // Pause: cancel speech and keep resume index
      try { stopAllSpeech(); } finally {
        speakingRef.current = false;
        setIsPlaying(false);
        resumeIndexRef.current = progressChars;
      }
      return;
    }

    // Start or resume
    try {
      // Apply current rate and mute via localStorage hints used in synthesizeSpeechBrowser
      localStorage.setItem('sg_tts_rate', String(rate));
      // Volume isn't directly controllable via our API; emulate mute by skipping speech
      if (isMuted) {
        setIsPlaying(true);
        setTimeout(() => setIsPlaying(false), 400); // brief play indicator
        return;
      }
      await speakFrom(resumeIndexRef.current || 0);
    } catch {}
  };

  const handleRestart = () => {
    try { stopAllSpeech(); } finally {
      resumeIndexRef.current = 0;
      setProgressChars(0);
      setIsPlaying(false);
    }
  };

  // Skip backward by approximately 100 characters (rough estimate for content)
  const handleSkipBackward = async () => {
    const skipAmount = 100;
    const newIndex = Math.max(0, resumeIndexRef.current - skipAmount);
    
    // Stop current playback
    try { stopAllSpeech(); } catch {}
    
    // Update position
    resumeIndexRef.current = newIndex;
    setProgressChars(newIndex);
    
    // If was playing, resume from new position
    if (isPlaying) {
      speakingRef.current = false;
      setIsPlaying(false);
      
      // Small delay to ensure speech is stopped
      setTimeout(async () => {
        if (!isMuted) {
          localStorage.setItem('sg_tts_rate', String(rate));
          await speakFrom(newIndex);
        }
      }, 100);
    }
  };

  // Skip forward by approximately 100 characters
  const handleSkipForward = async () => {
    const skipAmount = 100;
    const newIndex = Math.min(currentText.length, resumeIndexRef.current + skipAmount);
    
    // Stop current playback
    try { stopAllSpeech(); } catch {}
    
    // Update position
    resumeIndexRef.current = newIndex;
    setProgressChars(newIndex);
    
    // If was playing, resume from new position
    if (isPlaying) {
      speakingRef.current = false;
      setIsPlaying(false);
      
      // Small delay to ensure speech is stopped
      setTimeout(async () => {
        if (!isMuted && newIndex < currentText.length) {
          localStorage.setItem('sg_tts_rate', String(rate));
          await speakFrom(newIndex);
        } else if (newIndex >= currentText.length) {
          // Reached end
          setIsPlaying(false);
        }
      }, 100);
    }
  };

  return (
    <div className="h-screen bg-gradient-to-b from-gray-50 via-white to-gray-50 flex flex-col w-full">
      {/* Header */}
      <div
        className="flex items-center justify-between p-4 bg-white/80 backdrop-blur-sm border-b border-gray-100"
        style={{ paddingTop: 'max(3rem, calc(3rem + env(safe-area-inset-top)))' }}
      >
        <button
          onClick={() => { try { stopAllSpeech(); } finally { onBack(); } }}
          className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
        >
          <ChevronLeft className="w-5 h-5 text-gray-700" />
        </button>
        <h1 className="text-lg font-semibold text-gray-900 tracking-tight">{story.title}</h1>
        <div className="w-10" />
      </div>

      {/* Artwork and Title */}
      <div className="px-6 py-6 flex flex-col items-center gap-4">
        <div className="w-40 h-40 rounded-2xl overflow-hidden shadow-lg bg-gray-100">
          <img src={story.img} alt={story.title} className="w-full h-full object-cover" />
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-500">Chapter {chapter.id}</div>
          <div className="text-base font-semibold text-gray-900">{chapter.title}</div>
        </div>
      </div>

      {/* Progress */}
      <div className="px-6">
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-2 bg-green-500 transition-all duration-200"
            style={{ width: `${Math.min(100, (progressChars / Math.max(1, currentText.length)) * 100)}%` }}
          />
        </div>
        <div className="mt-2 text-xs text-gray-500 flex justify-between">
          <span>{Math.floor((progressChars / Math.max(1, currentText.length)) * 100)}%</span>
          <span>{chapter.duration}</span>
        </div>
      </div>

       {/* Controls */}
       <div className="mt-auto px-6 pb-8" style={{ paddingBottom: 'max(2rem, calc(2rem + env(safe-area-inset-bottom)))' }}>
         <div className="flex items-center justify-center gap-4">
           <button
             onClick={handleRestart}
             className="w-11 h-11 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center shadow transition-all active:scale-95"
             title="Restart"
           >
             <RotateCcw className="w-5 h-5 text-gray-700" />
           </button>

           <button
             onClick={handleSkipBackward}
             className="w-11 h-11 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center shadow transition-all active:scale-95"
             title="Skip Backward"
           >
             <SkipBack className="w-5 h-5 text-gray-700" />
           </button>

           <button
             onClick={handlePlayPause}
             className="w-16 h-16 rounded-full bg-gradient-to-r from-[#16BF75] to-[#0EA669] flex items-center justify-center shadow-lg transition-all active:scale-95"
             title={isPlaying ? 'Pause' : 'Play'}
           >
             {isPlaying ? (
               <Pause className="w-7 h-7 text-white" />
             ) : (
               <Play className="w-7 h-7 text-white ml-1" />
             )}
           </button>

           <button
             onClick={handleSkipForward}
             className="w-11 h-11 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center shadow transition-all active:scale-95"
             title="Skip Forward"
           >
             <SkipForward className="w-5 h-5 text-gray-700" />
           </button>

           <button
             onClick={() => setIsMuted((m) => !m)}
             className="w-11 h-11 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center shadow transition-all active:scale-95"
             title={isMuted ? 'Unmute' : 'Mute'}
           >
             {isMuted ? (
               <VolumeX className="w-5 h-5 text-gray-700" />
             ) : (
               <Volume2 className="w-5 h-5 text-gray-700" />
             )}
           </button>
         </div>

        {/* Speed */}
        <div className="mt-6 flex items-center justify-center gap-3 text-sm">
          <span className="text-gray-600">Speed</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRate((r) => Math.max(0.5, parseFloat((r - 0.1).toFixed(2))))}
              className="px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200"
            >
              -
            </button>
            <span className="min-w-[3rem] text-center font-medium">{rate.toFixed(2)}x</span>
            <button
              onClick={() => setRate((r) => Math.min(2, parseFloat((r + 0.1).toFixed(2))))}
              className="px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200"
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoryAudioPlayerScreen;


