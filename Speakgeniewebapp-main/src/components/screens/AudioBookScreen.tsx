import React, { useState } from 'react';
import { ChevronLeft, Play, Lock } from 'lucide-react';
import AudioPlayerScreen from './AudioPlayerScreen';
import { getAssetUrl } from '../../utils/assetUrl';

interface Chapter {
  id: number;
  title: string;
  duration: string;
  isUnlocked: boolean;
  thumbnail: string;
}

interface AudioBookScreenProps {
  onBack: () => void;
  bookTitle?: string;
  bookImage?: string;
}

const AudioBookScreen: React.FC<AudioBookScreenProps> = ({ 
  onBack, 
  bookTitle = "The Good Guy",
  bookImage = getAssetUrl('images/Story Audio Book/The Good Guy Book.jpg')
}) => {
  const [currentView, setCurrentView] = useState<'chapters' | 'player'>('chapters');
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);

  const chapters: Chapter[] = [
    {
      id: 1,
      title: "Chapters - 01",
      duration: "10 Mins Audio",
      isUnlocked: true,
      thumbnail: "/images/Story Audio Book/The Good Guy Book.jpg"
    },
    {
      id: 2,
      title: "Chapters - 02",
      duration: "20 Mins Audio",
      isUnlocked: false,
      thumbnail: "/images/Story Audio Book/The Good Guy Book.jpg"
    },
    {
      id: 3,
      title: "Chapters - 03",
      duration: "18 Mins Audio",
      isUnlocked: false,
      thumbnail: "/images/Story Audio Book/The Good Guy Book.jpg"
    },
    {
      id: 4,
      title: "Chapters - 04",
      duration: "15 Mins Audio",
      isUnlocked: false,
      thumbnail: "/images/Story Audio Book/The Good Guy Book.jpg"
    }
  ];

  const handleChapterPlay = (chapter: Chapter) => {
    if (chapter.isUnlocked) {
      setSelectedChapter(chapter);
      setCurrentView('player');
    }
  };

  const handleBackFromPlayer = () => {
    setCurrentView('chapters');
    setSelectedChapter(null);
  };

  if (currentView === 'player' && selectedChapter) {
    return (
      <AudioPlayerScreen
        onBack={handleBackFromPlayer}
        chapter={selectedChapter}
        bookTitle={bookTitle}
        bookImage={bookImage}
      />
    );
  }

  return (
    <div className="h-screen bg-gradient-to-b from-gray-50 via-white to-gray-50 flex flex-col w-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white/80 backdrop-blur-sm border-b border-gray-100" style={{ paddingTop: 'max(3rem, calc(3rem + env(safe-area-inset-top)))' }}>
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
        >
          <ChevronLeft className="w-5 h-5 text-gray-700" />
        </button>
        <h1 className="text-lg font-semibold text-gray-900 tracking-tight">Story Audio Book</h1>
        <div className="w-10" />
      </div>

      {/* Book Cover */}
      <div className="px-6 py-6">
        <div className="w-full rounded-3xl overflow-hidden shadow-2xl relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-red-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <img
            src={bookImage}
            alt={bookTitle}
            className="w-full h-64 object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"></div>
          <div className="absolute bottom-4 left-4 right-4">
            <h2 className="text-white text-xl font-bold drop-shadow-lg">{bookTitle}</h2>
          </div>
        </div>
      </div>

      {/* Chapters List */}
      <div className="flex-1 px-6 pb-6 overflow-y-auto" style={{ paddingBottom: 'max(1.5rem, calc(1.5rem + env(safe-area-inset-bottom)))' }}>
        <div className="space-y-3">
          {chapters.map((chapter, index) => (
            <div
              key={chapter.id}
              className={`flex items-center bg-white rounded-2xl border shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md hover:-translate-y-1 animate-slideInUp ${
                chapter.isUnlocked 
                  ? 'border-green-100 hover:border-green-200' 
                  : 'border-gray-100 hover:border-gray-200'
              }`}
              style={{
                animationDelay: `${index * 100}ms`
              }}
            >
              {/* Chapter Thumbnail */}
              <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 flex-shrink-0 relative overflow-hidden">
                <img
                  src={chapter.thumbnail}
                  alt={chapter.title}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                />
                {!chapter.isUnlocked && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <Lock className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>

              {/* Chapter Info */}
              <div className="flex-1 px-4 py-3">
                <h3 className={`text-sm font-semibold mb-1 transition-colors duration-200 ${
                  chapter.isUnlocked ? 'text-gray-900' : 'text-gray-500'
                }`}>
                  {chapter.title}
                </h3>
                <p className="text-xs text-gray-500 flex items-center">
                  <span className="w-1 h-1 bg-green-500 rounded-full mr-2"></span>
                  {chapter.duration}
                </p>
              </div>

              {/* Play/Lock Button */}
              <div className="pr-4">
                {chapter.isUnlocked ? (
                  <button
                    onClick={() => handleChapterPlay(chapter)}
                    className="w-12 h-12 rounded-full bg-gradient-to-r from-[#16BF75] to-[#0EA669] flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 active:scale-95 group"
                  >
                    <Play className="w-5 h-5 text-white fill-current group-hover:scale-110 transition-transform duration-200" />
                  </button>
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-gray-200 to-gray-300 flex items-center justify-center shadow-sm">
                    <Lock className="w-5 h-5 text-gray-400" />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AudioBookScreen;