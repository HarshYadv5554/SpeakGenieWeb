import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Play, Pause, RotateCcw, Volume2, VolumeX, SkipBack, SkipForward, FileText, X, Repeat, Heart, Gauge, ClipboardCheck } from 'lucide-react';
import type { AudioStory } from '../../data/audioStories';
import { useXP } from '../../hooks/useXP';
import { formatDuration } from '../../services/audioStoryService';

interface AudioStoryPlayerProps {
  onBack: () => void;
  story: AudioStory;
  script: string;
  onQuizClick?: () => void;
}

const AudioStoryPlayer: React.FC<AudioStoryPlayerProps> = ({ onBack, story, script, onQuizClick }) => {
  const { awardAudioStory } = useXP();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showScript, setShowScript] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [showSpeedSlider, setShowSpeedSlider] = useState(false);
  const progressIntervalRef = useRef<number | null>(null);
  const listeningStartTimeRef = useRef<number | null>(null);
  const totalListeningTimeRef = useRef<number>(0);

  useEffect(() => {
    // Initialize audio element
    // story.audioPath is already correctly formed by getAssetUrl (including encoding)
    const audio = new Audio(story.audioPath);
    audioRef.current = audio;

    // Set up event listeners
    audio.addEventListener('loadedmetadata', () => {
      setDuration(audio.duration);
    });

    audio.addEventListener('timeupdate', () => {
      setCurrentTime(audio.currentTime);
    });

    audio.addEventListener('ended', () => {
      setIsPlaying(false);
      setCurrentTime(0);
      // Award XP for listening time
      if (totalListeningTimeRef.current > 0) {
        awardAudioStory(story.id, totalListeningTimeRef.current).catch(error => {
          console.error('Failed to award audio story XP:', error);
        });
      }
    });

    audio.addEventListener('play', () => {
      setIsPlaying(true);
      listeningStartTimeRef.current = Date.now();
    });

    audio.addEventListener('pause', () => {
      setIsPlaying(false);
      if (listeningStartTimeRef.current) {
        const duration = Math.floor((Date.now() - listeningStartTimeRef.current) / 1000);
        totalListeningTimeRef.current += duration;
        listeningStartTimeRef.current = null;
      }
    });

    // Cleanup
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      // Award XP on unmount
      if (totalListeningTimeRef.current > 0) {
        awardAudioStory(story.id, totalListeningTimeRef.current).catch(error => {
          console.error('Failed to award audio story XP:', error);
        });
      }
    };
  }, [story.audioPath, story.id, awardAudioStory]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const handlePlayPause = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(error => {
        console.error('Error playing audio:', error);
      });
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const newTime = percentage * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleSkipBackward = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10);
  };

  const handleSkipForward = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.min(duration, audioRef.current.currentTime + 10);
  };

  const handleRestart = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = 0;
    setCurrentTime(0);
  };

  const handleBack = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    onBack();
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;
  const [volume, setVolume] = useState(1);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (newVolume === 0) {
      setIsMuted(true);
    } else if (isMuted) {
      setIsMuted(false);
    }
  };

  return (
    <div className="h-screen flex flex-col w-full relative overflow-hidden bg-gradient-to-b from-emerald-100 via-teal-50 to-green-100 dark:from-[#1a3a2e] dark:via-[#0f1f1a] dark:to-[#0a0e0c] transition-colors duration-300">
      
      {/* Fixed Header */}
      <div
        className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-100/50 dark:border-gray-800/50 flex-shrink-0 z-20"
        style={{ paddingTop: 'max(1rem, calc(1rem + env(safe-area-inset-top)))' }}
      >
          <button
            onClick={handleBack}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/80 dark:bg-gray-800 hover:bg-white/90 dark:hover:bg-gray-700 backdrop-blur-sm flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm"
          >
            <ChevronDown className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700 dark:text-gray-300" />
          </button>
          <div className="flex-1 text-center px-4">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 uppercase tracking-wider font-medium">Now Playing</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowScript(!showScript)}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/80 dark:bg-gray-800 hover:bg-white/90 dark:hover:bg-gray-700 backdrop-blur-sm flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm"
              title="View Script"
            >
              <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700 dark:text-gray-300" />
            </button>
            {onQuizClick && (
              <button
                onClick={onQuizClick}
                className="relative px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 flex items-center gap-1.5 sm:gap-2 transition-all duration-200 hover:scale-105 active:scale-95 shadow-md hover:shadow-lg"
                title="Take Quiz - Test Your Understanding"
              >
                <ClipboardCheck className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                <span className="text-white text-xs sm:text-sm font-semibold hidden sm:inline">Quiz</span>
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 dark:bg-yellow-500 rounded-full flex items-center justify-center text-[10px] font-bold text-gray-900 dark:text-gray-800 shadow-sm">
                  7
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Script Modal */}
        {showScript && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowScript(false)}>
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-3xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col shadow-2xl border border-white/10" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between p-5 sm:p-6 border-b border-white/10">
                <h2 className="text-lg sm:text-xl font-bold">Story Script</h2>
                <button
                  onClick={() => setShowScript(false)}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                <p className="text-white/90 leading-relaxed whitespace-pre-wrap text-sm sm:text-base">{script}</p>
              </div>
            </div>
          </div>
        )}

        {/* Scrollable Content Section */}
        <div className="flex-1 min-h-0 overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-64" style={{ WebkitOverflowScrolling: 'touch' }}>
          <div className="flex flex-col items-center px-4 sm:px-6 py-4 sm:py-6 min-h-full">
            <div className="w-full max-w-sm sm:max-w-md md:max-w-lg flex flex-col items-center">
              {/* Album Art */}
              <div className="relative group w-full">
                <div className="aspect-square rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl bg-white dark:bg-gray-800 p-3 border-2 border-green-500 dark:border-green-600">
                  <div className="w-full h-full rounded-xl sm:rounded-2xl overflow-hidden">
                    <img 
                      src={story.coverImage} 
                      alt={story.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      loading="eager"
                      onError={(e) => {
                        console.error('Image failed to load:', story.coverImage);
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  </div>
                </div>
                {/* Floating play indicator */}
                {isPlaying && (
                  <div className="absolute -bottom-2 -right-2 sm:-bottom-3 sm:-right-3 w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                    <div className="flex gap-0.5 items-end h-4">
                      <div className="w-0.5 bg-white rounded-full animate-wave" style={{ animationDelay: '0s' }}></div>
                      <div className="w-0.5 bg-white rounded-full animate-wave" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-0.5 bg-white rounded-full animate-wave" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-0.5 bg-white rounded-full animate-wave" style={{ animationDelay: '0.3s' }}></div>
                    </div>
                  </div>
                )}
              </div>

              {/* Song Info and Actions */}
              <div className="mt-4 sm:mt-6 w-full">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex-1 min-w-0">
                    <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-1 sm:mb-2">{story.title}</h2>
                    <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">{story.description}</p>
                  </div>
                  <button
                    onClick={() => setLiked(!liked)}
                    className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full hover:bg-white/80 dark:hover:bg-gray-800 flex items-center justify-center transition-all active:scale-95"
                  >
                    <Heart className={`w-5 h-5 sm:w-6 sm:h-6 transition-all ${liked ? 'fill-green-500 text-green-500 dark:fill-green-400 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}`} />
                  </button>
                </div>
                
                {/* Quiz Call-to-Action Button */}
                {onQuizClick && (
                  <button
                    onClick={onQuizClick}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-200 active:scale-98 group"
                  >
                    <ClipboardCheck className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
                    <span className="text-white font-semibold text-sm sm:text-base">Test Your Understanding</span>
                    <span className="bg-white/30 text-white text-xs font-bold px-2 py-0.5 rounded-full">7 Questions</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Fixed Player Controls Section */}
        <div className="absolute bottom-0 w-full z-[9] px-4 sm:px-6 md:px-8 pt-4 pb-8 sm:pb-10 lg:pb-12 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-t border-gray-100/50 dark:border-gray-800/50" style={{ paddingBottom: 'max(4rem, calc(2rem + env(safe-area-inset-bottom)))' }}>
          <div className="max-w-2xl mx-auto">
            {/* Progress Bar */}
            <div className="mb-2">
              <div
                className="group relative w-full h-1.5 sm:h-2 bg-gray-300 dark:bg-gray-700 rounded-full overflow-visible cursor-pointer hover:h-2 transition-all"
                onClick={handleSeek}
              >
                <div
                  className="relative h-full bg-gradient-to-r from-green-500 to-emerald-600 rounded-full transition-all"
                  style={{ width: `${progressPercentage}%` }}
                >
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 sm:w-4 sm:h-4 bg-green-500 dark:bg-green-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"></div>
                </div>
              </div>
              <div className="flex justify-between text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-2 font-medium">
                <span className="text-green-600 dark:text-green-400">{formatDuration(currentTime)}</span>
                <span>{formatDuration(duration)}</span>
              </div>
            </div>

            {/* Main Controls with Vertical Sliders */}
            <div className="relative flex items-center justify-center gap-4 sm:gap-6 md:gap-8 mt-4 sm:mt-6">
              {/* Left: Volume Control (Vertical) */}
              <div className="relative flex flex-col items-center">
                {/* Slider expands upward - positioned absolutely */}
                {showVolumeSlider && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 flex flex-col-reverse items-center gap-2 mb-2 animate-fadeIn">
                    <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">{Math.round((isMuted ? 0 : volume) * 100)}%</span>
                    <div className="relative h-20 sm:h-24 w-1.5 bg-gray-300 dark:bg-gray-700 rounded-full">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={isMuted ? 0 : volume}
                        onChange={handleVolumeChange}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 sm:w-24 h-1.5 -rotate-90 origin-center bg-transparent appearance-none cursor-pointer [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-0 [&::-webkit-slider-thumb]:h-0 [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:w-0 [&::-moz-range-thumb]:h-0 [&::-moz-range-thumb]:border-0"
                      />
                      <div 
                        className="absolute bottom-0 w-full bg-gradient-to-t from-green-500 to-emerald-600 rounded-full transition-all pointer-events-none"
                        style={{ height: `${(isMuted ? 0 : volume) * 100}%` }}
                      />
                    </div>
                  </div>
                )}
                {/* Button aligned with playback controls */}
                <button
                  onClick={() => setShowVolumeSlider(!showVolumeSlider)}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full hover:bg-white/80 dark:hover:bg-gray-800 flex items-center justify-center transition-all active:scale-95 ${showVolumeSlider ? 'bg-white/80 dark:bg-gray-800' : ''}`}
                  title="Volume"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white" />
                  ) : (
                    <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white" />
                  )}
                </button>
              </div>

              {/* Center: Playback Controls */}
              <div className="flex items-center gap-3 sm:gap-4">
                <button
                  onClick={handleRestart}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full hover:bg-white/80 dark:hover:bg-gray-800 flex items-center justify-center transition-all active:scale-95"
                  title="Restart"
                >
                  <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white" />
                </button>

                <button
                  onClick={handleSkipBackward}
                  className="w-9 h-9 sm:w-11 sm:h-11 rounded-full hover:bg-white/80 dark:hover:bg-gray-800 flex items-center justify-center transition-all active:scale-95"
                  title="Skip Backward 10s"
                >
                  <SkipBack className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700 dark:text-gray-300 fill-gray-700 dark:fill-gray-300" />
                </button>

                <button
                  onClick={handlePlayPause}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 hover:scale-105 flex items-center justify-center shadow-2xl transition-all active:scale-95"
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6 sm:w-7 sm:h-7 text-white fill-white" />
                  ) : (
                    <Play className="w-6 h-6 sm:w-7 sm:h-7 text-white fill-white ml-1" />
                  )}
                </button>

                <button
                  onClick={handleSkipForward}
                  className="w-9 h-9 sm:w-11 sm:h-11 rounded-full hover:bg-white/80 dark:hover:bg-gray-800 flex items-center justify-center transition-all active:scale-95"
                  title="Skip Forward 10s"
                >
                  <SkipForward className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700 dark:text-gray-300 fill-gray-700 dark:fill-gray-300" />
                </button>

                <button
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full hover:bg-white/80 dark:hover:bg-gray-800 flex items-center justify-center transition-all active:scale-95 opacity-50"
                  title="Repeat (Coming Soon)"
                >
                  <Repeat className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700 dark:text-gray-300" />
                </button>
              </div>

              {/* Right: Speed Control (Vertical) */}
              <div className="relative flex flex-col items-center">
                {/* Slider expands upward - positioned absolutely */}
                {showSpeedSlider && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 flex flex-col-reverse items-center gap-2 mb-2 animate-fadeIn">
                    <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">{playbackRate.toFixed(2)}x</span>
                    <div className="relative h-20 sm:h-24 w-1.5 bg-gray-300 dark:bg-gray-700 rounded-full">
                      <input
                        type="range"
                        min="0.5"
                        max="2"
                        step="0.25"
                        value={playbackRate}
                        onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 sm:w-24 h-1.5 -rotate-90 origin-center bg-transparent appearance-none cursor-pointer [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-0 [&::-webkit-slider-thumb]:h-0 [&::-moz-range-track]:bg-transparent [&::-moz-range-thumb]:w-0 [&::-moz-range-thumb]:h-0 [&::-moz-range-thumb]:border-0"
                      />
                      <div 
                        className="absolute bottom-0 w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-full transition-all pointer-events-none"
                        style={{ height: `${((playbackRate - 0.5) / 1.5) * 100}%` }}
                      />
                    </div>
                  </div>
                )}
                {/* Button aligned with playback controls */}
                <button
                  onClick={() => setShowSpeedSlider(!showSpeedSlider)}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full hover:bg-white/80 dark:hover:bg-gray-800 flex items-center justify-center transition-all active:scale-95 ${showSpeedSlider ? 'bg-white/80 dark:bg-gray-800' : ''}`}
                  title="Playback Speed"
                >
                  <Gauge className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>
    </div>
  );
};

export default AudioStoryPlayer;

