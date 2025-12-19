import React, { useState } from 'react';
import { ChevronDown, MoreVertical, SkipBack, SkipForward, Pause, Play, Volume2 } from 'lucide-react';
import { getAssetUrl } from '../../utils/assetUrl';

interface Chapter {
  id: number;
  title: string;
  duration: string;
  isUnlocked: boolean;
  thumbnail: string;
}

interface AudioPlayerScreenProps {
  onBack: () => void;
  chapter?: Chapter;
  bookTitle?: string;
  bookImage?: string;
}

const AudioPlayerScreen: React.FC<AudioPlayerScreenProps> = ({ 
  onBack, 
  bookTitle = "Fairy Tale Story",
  bookImage = getAssetUrl('images/Story Audio Book/The Good Guy Book.jpg')
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime] = useState(321); // 5:21 in seconds
  const [totalTime] = useState(1221); // 20:21 in seconds
  const [progress] = useState(26); // 26% progress

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="h-screen bg-gradient-to-b from-[#FFF8E1] via-[#FFFBEB] to-[#F5F5DC] flex flex-col w-full relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-32 h-32 bg-gradient-to-br from-orange-200/30 to-yellow-200/30 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute bottom-40 left-5 w-24 h-24 bg-gradient-to-br from-amber-200/20 to-orange-200/20 rounded-full blur-lg animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>
      
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-transparent relative z-10" style={{ paddingTop: 'max(2rem, calc(2rem + env(safe-area-inset-top)))' }}>
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white/30 backdrop-blur-md flex items-center justify-center transition-all duration-300 hover:bg-white/40 hover:scale-110 active:scale-95 border border-white/20"
        >
          <ChevronDown className="w-5 h-5 text-gray-700" />
        </button>
        <div className="w-10 h-10 rounded-full bg-white/30 backdrop-blur-md flex items-center justify-center transition-all duration-300 hover:bg-white/40 hover:scale-110 active:scale-95 border border-white/20">
          <MoreVertical className="w-5 h-5 text-gray-700" />
        </div>
      </div>

      {/* Book Cover */}
      <div className="flex-1 flex items-center justify-center px-6 py-4 relative z-10 min-h-0">
        <div className="relative group">
          {/* Glow Effect */}
          <div className="absolute -inset-4 bg-gradient-to-r from-orange-300/30 via-yellow-300/30 to-amber-300/30 rounded-full blur-2xl opacity-60 group-hover:opacity-80 transition-opacity duration-500"></div>
          
          {/* Album Art */}
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 md:w-80 md:h-80 rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/20 transition-all duration-500 group-hover:scale-105 group-hover:shadow-3xl">
            <img
              src={bookImage}
              alt={bookTitle}
              className="w-full h-full object-cover"
            />
            {/* Shine Effect */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          </div>
          
          {/* Floating Animation */}
          <div className="absolute inset-0 animate-pulse">
            <div className="absolute top-2 right-2 w-2 h-2 bg-white/60 rounded-full animate-ping"></div>
            <div className="absolute bottom-4 left-4 w-1 h-1 bg-yellow-300/80 rounded-full animate-ping" style={{ animationDelay: '1s' }}></div>
          </div>
        </div>
      </div>

      {/* Song Info */}
      <div className="px-6 pb-3 relative z-10">
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 text-center mb-1 animate-fade-in">
          {bookTitle}
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 text-center leading-relaxed animate-fade-in" style={{ animationDelay: '0.2s' }}>
          Cinderella lived with a wicked step-mother and two step-sisters.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="px-6 pb-4 relative z-10">
        <div className="relative mb-3">
          <div className="w-full h-1 bg-gray-300/50 rounded-full backdrop-blur-sm">
            <div 
              className="h-1 bg-gradient-to-r from-[#16BF75] to-[#0EA669] rounded-full transition-all duration-300 shadow-sm"
              style={{ width: `${progress}%` }}
            />
            <div 
              className="absolute w-3 h-3 bg-gradient-to-r from-[#16BF75] to-[#0EA669] rounded-full -mt-1 transition-all duration-300 shadow-lg ring-2 ring-white/50"
              style={{ left: `calc(${progress}% - 6px)` }}
            />
          </div>
        </div>
        
        <div className="flex justify-between text-xs sm:text-sm text-gray-600 font-medium">
          <span className="bg-white/30 backdrop-blur-sm px-2 py-1 rounded-lg">{formatTime(currentTime)}</span>
          <span className="bg-white/30 backdrop-blur-sm px-2 py-1 rounded-lg">{formatTime(totalTime)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="px-4 relative z-10 pb-4" style={{ paddingBottom: 'max(2rem, calc(2rem + env(safe-area-inset-bottom)))' }}>
        <div className="flex items-center justify-center space-x-4 sm:space-x-6">
          {/* Subtitle/Speed */}
          <button className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 active:scale-95 border border-white/30">
            <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 17h18v2H3zm0-6h18v2H3zm0-6h18v2H3z"/>
            </svg>
          </button>

          {/* Previous */}
          <button className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 active:scale-95 border border-white/30 group">
            <SkipBack className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700 fill-current group-hover:text-gray-900 transition-colors duration-200" />
          </button>

          {/* Play/Pause */}
          <button
            onClick={togglePlayPause}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-r from-[#16BF75] to-[#0EA669] flex items-center justify-center shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-110 active:scale-95 ring-4 ring-white/20 group"
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 sm:w-8 sm:h-8 text-white fill-current group-hover:scale-110 transition-transform duration-200" />
            ) : (
              <Play className="w-6 h-6 sm:w-8 sm:h-8 text-white fill-current ml-0.5 group-hover:scale-110 transition-transform duration-200" />
            )}
          </button>

          {/* Next */}
          <button className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 active:scale-95 border border-white/30 group">
            <SkipForward className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700 fill-current group-hover:text-gray-900 transition-colors duration-200" />
          </button>

          {/* Volume */}
          <button className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 active:scale-95 border border-white/30 group">
            <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700 group-hover:text-gray-900 transition-colors duration-200" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AudioPlayerScreen;