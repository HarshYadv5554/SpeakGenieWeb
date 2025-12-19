import React, { useState } from 'react';
import { ChevronLeft, Filter, SortAsc } from 'lucide-react';
import { getAssetUrl } from '../../utils/assetUrl';

interface AllAICallsScreenProps {
  onBack: () => void;
  onNavigate?: (screen: 'call-doraemon' | 'call-shinchan' | 'call-spiderman' | 'call-virat-kohli' | 'call-shashi-tharoor') => void;
}

const aiCharacters = [
  {
    id: 'doraemon',
    title: 'Talk with Doraemon',
    description: 'Practice English with the friendly robot cat from the future!',
    img: getAssetUrl('images/Homescreen/Practice with Ai/doremon.svg'),
    bg: 'bg-[#B3E5FC]',
    route: 'call-doraemon' as const,
    level: 'Beginner',
    duration: '15-20 min'
  },
  {
    id: 'spiderman',
    title: 'Talk with Spider Man',
    description: 'Swing into action with your friendly neighborhood Spider-Man!',
    img: getAssetUrl('images/Homescreen/Practice with Ai/spiderman.svg'),
    bg: 'bg-[#FFCCBC]',
    route: 'call-spiderman' as const,
    level: 'Intermediate',
    duration: '15-20 min'
  },
  {
    id: 'shinchan',
    title: 'Talk with Shinchan',
    description: 'Have fun conversations with the mischievous Shinchan!',
    img: getAssetUrl('images/call/shinchan.png'),
    bg: 'bg-[#C8E6C9]',
    route: 'call-shinchan' as const,
    level: 'Beginner',
    duration: '15-20 min'
  },
  {
    id: 'virat-kohli',
    title: 'Talk with Virat Kohli',
    description: 'Learn English with cricket legend Virat Kohli!',
    img: getAssetUrl('images/call/king_virat_kohlii.webp'),
    bg: 'bg-[#FFEBEE]',
    route: 'call-virat-kohli' as const,
    level: 'Intermediate',
    duration: '15-20 min'
  },
  {
    id: 'shashi-tharoor',
    title: 'Talk with Shashi Tharoor',
    description: 'Master advanced English with the eloquent wordsmith!',
    img: getAssetUrl('images/call/shashi__tharoor.webp'),
    bg: 'bg-[#FFF9E6]',
    route: 'call-shashi-tharoor' as const,
    level: 'Advanced',
    duration: '15-20 min'
  }
];

const AllAICallsScreen: React.FC<AllAICallsScreenProps> = ({ onBack, onNavigate }) => {
  const [sortBy, setSortBy] = useState<'name' | 'level'>('name');
  const [filterLevel, setFilterLevel] = useState<string>('all');

  // Filter characters by level
  const filteredCharacters = filterLevel === 'all' 
    ? aiCharacters 
    : aiCharacters.filter(char => char.level.toLowerCase() === filterLevel.toLowerCase());

  // Sort characters
  const sortedCharacters = [...filteredCharacters].sort((a, b) => {
    if (sortBy === 'name') {
      return a.title.localeCompare(b.title);
    } else {
      const levelOrder = { 'Beginner': 1, 'Intermediate': 2, 'Advanced': 3 };
      return (levelOrder[a.level as keyof typeof levelOrder] || 0) - (levelOrder[b.level as keyof typeof levelOrder] || 0);
    }
  });

  return (
    <div className="h-screen bg-gradient-to-b from-[#F2FFF4] via-[#F7FCFF] to-[#FFFFFF] dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex flex-col w-full transition-colors duration-300">
      {/* Header */}
      <div 
        className="flex items-center justify-between px-3 sm:px-4 pb-3 sm:pb-4 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800"
        style={{ paddingTop: 'max(1rem, calc(1rem + env(safe-area-inset-top)))' }}
      >
        <button
          onClick={onBack}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 flex items-center justify-center text-gray-700 dark:text-gray-300 transition-all active:scale-95"
          aria-label="Go back"
        >
          <ChevronLeft className="w-5 h-5 sm:w-4 sm:h-4" />
        </button>

        <h1 className="text-sm sm:text-base md:text-lg font-semibold text-gray-900 dark:text-white">Practice with AI</h1>

        <div className="w-8 sm:w-9" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6" style={{ paddingBottom: 'max(2rem, calc(2rem + env(safe-area-inset-bottom)))' }}>
        {/* Header Section */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#FFE4E6] dark:bg-red-900/30 text-[#E11D48] dark:text-red-400 text-2xl">
              🤖
            </span>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">AI Characters</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">Choose your AI practice partner</p>
            </div>
          </div>
        </div>

        {/* Filter and Sort Controls */}
        <div className="mb-6 flex flex-col sm:flex-row gap-3 sm:gap-4">
          {/* Level Filter */}
          <div className="flex-1">
            <label className="flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
              <Filter size={14} />
              Filter by Level
            </label>
            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
              className="w-full px-4 py-2.5 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#19C472] focus:border-transparent transition-all"
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          {/* Sort Options */}
          <div className="flex-1">
            <label className="flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
              <SortAsc size={14} />
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'name' | 'level')}
              className="w-full px-4 py-2.5 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#19C472] focus:border-transparent transition-all"
            >
              <option value="name">Name (A-Z)</option>
              <option value="level">Difficulty Level</option>
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Showing <span className="font-semibold text-[#19C472] dark:text-green-400">{sortedCharacters.length}</span> {sortedCharacters.length === 1 ? 'character' : 'characters'}
          </p>
        </div>

        {/* AI Characters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
          {sortedCharacters.map((character) => (
            <div 
              key={character.id}
              className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Character Image */}
              <div className={`${character.bg} p-6 flex items-center justify-center`} style={{ height: '200px' }}>
                <img 
                  src={character.img} 
                  alt={character.title} 
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Character Info */}
              <div className="p-4">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">{character.title}</h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">{character.description}</p>

                {/* Metadata */}
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[10px] font-medium px-2 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                    {character.level}
                  </span>
                  <span className="text-[10px] text-gray-500 dark:text-gray-400">
                    ⏱️ {character.duration}
                  </span>
                </div>

                {/* Call Button */}
                <button
                  onClick={() => onNavigate?.(character.route)}
                  className="w-full bg-gradient-to-r from-[#27CD7C] to-[#1FB86C] text-white text-sm font-semibold py-2.5 rounded-full shadow hover:shadow-md transition-shadow"
                >
                  Start Call
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Info Card */}
        <div className="mt-8 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-3xl p-6 border border-green-100 dark:border-green-800 mb-12">
          <div className="flex items-start gap-3">
            <span className="text-2xl">✨</span>
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Why Practice with AI?</h3>
              <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-green-600 dark:text-green-400 mt-0.5">•</span>
                  <span>Available 24/7 - Practice anytime you want</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 dark:text-green-400 mt-0.5">•</span>
                  <span>No judgment - Build confidence at your own pace</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 dark:text-green-400 mt-0.5">•</span>
                  <span>Instant feedback - Learn from your mistakes immediately</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 dark:text-green-400 mt-0.5">•</span>
                  <span>Fun conversations - Engage with your favorite characters</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllAICallsScreen;
