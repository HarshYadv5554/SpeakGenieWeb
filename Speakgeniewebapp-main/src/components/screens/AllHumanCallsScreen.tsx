import React, { useEffect, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Filter, SortAsc } from 'lucide-react';
import { chatRooms } from '../../data/chatrooms';
import { useWebRTC } from '../../contexts/WebRTCContext';
import { chatroomPresenceService } from '../../services/chatroomPresence';

interface AllHumanCallsScreenProps {
  onBack: () => void;
  onNavigate?: (screen: 'call') => void;
}

const AllHumanCallsScreen: React.FC<AllHumanCallsScreenProps> = ({ onBack, onNavigate }) => {
  const { startSearching } = useWebRTC();
  const [onlineCounts, setOnlineCounts] = useState<Map<string, number>>(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'topic' | 'popularity'>('topic');
  const [filterByAvailability, setFilterByAvailability] = useState<'all' | 'active' | 'empty'>('all');

  // Fetch online counts
  useEffect(() => {
    const fetchOnlineCounts = async () => {
      const chatroomIds = chatRooms.map(room => room.id);
      const counts = await chatroomPresenceService.getAllOnlineCounts(chatroomIds);
      setOnlineCounts(counts);
      setIsLoading(false);
    };

    fetchOnlineCounts();
    const interval = setInterval(fetchOnlineCounts, 30 * 1000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, []);

  // Filter chatrooms
  const filteredRooms = chatRooms.filter((room) => {
    const onlineCount = onlineCounts.get(room.id) || 0;
    if (filterByAvailability === 'active') return onlineCount > 0;
    if (filterByAvailability === 'empty') return onlineCount === 0;
    return true;
  });

  // Sort chatrooms
  const sortedRooms = [...filteredRooms].sort((a, b) => {
    if (sortBy === 'topic') {
      return a.title.localeCompare(b.title);
    } else {
      // Sort by popularity (online count)
      const countA = onlineCounts.get(a.id) || 0;
      const countB = onlineCounts.get(b.id) || 0;
      return countB - countA; // Descending order
    }
  });

  const handleChatRoomClick = async (roomId: string, topic: string) => {
    onNavigate?.('call');
    setTimeout(async () => {
      await startSearching(topic, roomId);
    }, 100);
  };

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

        <h1 className="text-sm sm:text-base md:text-lg font-semibold text-gray-900 dark:text-white">Practice with Humans</h1>

        <div className="w-8 sm:w-9" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6" style={{ paddingBottom: 'max(2rem, calc(2rem + env(safe-area-inset-bottom)))' }}>
        {/* Header Section */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#F1E8FF] dark:bg-purple-900/30 text-[#7C3AED] dark:text-purple-400">
              <span className="text-2xl">📞</span>
            </span>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Join Practice Rooms</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">Connect with learners worldwide</p>
            </div>
          </div>
        </div>

        {/* Filter and Sort Controls */}
        <div className="mb-6 flex flex-col sm:flex-row gap-3 sm:gap-4">
          {/* Availability Filter */}
          <div className="flex-1">
            <label className="flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
              <Filter size={14} />
              Filter by Availability
            </label>
            <select
              value={filterByAvailability}
              onChange={(e) => setFilterByAvailability(e.target.value as 'all' | 'active' | 'empty')}
              className="w-full px-4 py-2.5 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#19C472] focus:border-transparent transition-all"
            >
              <option value="all">All Rooms</option>
              <option value="active">Active (People Online)</option>
              <option value="empty">Empty Rooms</option>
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
              onChange={(e) => setSortBy(e.target.value as 'topic' | 'popularity')}
              className="w-full px-4 py-2.5 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-[#19C472] focus:border-transparent transition-all"
            >
              <option value="topic">Topic (A-Z)</option>
              <option value="popularity">Popularity (Most Active)</option>
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Showing <span className="font-semibold text-[#19C472] dark:text-green-400">{sortedRooms.length}</span> {sortedRooms.length === 1 ? 'room' : 'rooms'}
          </p>
        </div>

        {/* Chatrooms Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
          {sortedRooms.map((room) => {
            const onlineCount = onlineCounts.get(room.id) || 0;
            // Use the image path - encodeURI handles the full path properly
            const encodedImagePath = room.backgroundImage 
              ? encodeURI(room.backgroundImage)
              : null;
            return (
              <div 
                key={room.id} 
                className={`rounded-3xl p-5 shadow-md hover:shadow-lg transition-shadow relative overflow-hidden ${!encodedImagePath ? `bg-gradient-to-br ${room.background}` : ''}`}
              >
                {/* Background Image Layer */}
                {encodedImagePath && (
                  <div 
                    className="absolute inset-0 rounded-3xl"
                    style={{
                      backgroundImage: `url("${encodedImagePath}")`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      backgroundRepeat: 'no-repeat'
                    }}
                  />
                )}
                {/* Dark overlay for better text readability */}
                <div className={`absolute inset-0 rounded-3xl ${encodedImagePath ? 'bg-black/40' : 'bg-transparent'}`}></div>
                
                {/* Content */}
                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-0"></div>
                    <span className={`text-xs font-semibold rounded-full px-3 py-1.5 ${encodedImagePath ? 'text-white bg-black/30 backdrop-blur-sm' : 'text-gray-700 bg-white/70'}`}>
                      {isLoading ? '...' : onlineCount === 0 ? 'Be first!' : `${onlineCount} online`}
                    </span>
                  </div>

                  <h3 className={`text-base font-semibold mb-2 ${encodedImagePath ? 'text-white' : 'text-gray-900'}`}>
                    {room.title}
                  </h3>

                  <p className={`text-xs mb-4 line-clamp-2 ${encodedImagePath ? 'text-white/90' : 'text-gray-600'}`}>
                    {room.description}
                  </p>

                  <button
                    onClick={() => handleChatRoomClick(room.id, room.topic)}
                    className="w-full bg-white/90 text-[#16BF75] font-semibold text-sm py-2.5 rounded-full shadow hover:bg-white transition-colors"
                  >
                    Join & Start Call
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Info Card */}
        <div className="mt-8 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-3xl p-6 border border-purple-100 dark:border-purple-800 mb-12">
          <div className="flex items-start gap-3">
            <span className="text-2xl">💡</span>
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Practice with Real People</h3>
              <ul className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 dark:text-purple-400 mt-0.5">•</span>
                  <span>Real conversations - Practice with learners like you</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 dark:text-purple-400 mt-0.5">•</span>
                  <span>Topic-based rooms - Choose topics you're interested in</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 dark:text-purple-400 mt-0.5">•</span>
                  <span>Make friends - Connect with English learners globally</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 dark:text-purple-400 mt-0.5">•</span>
                  <span>Safe environment - Moderated rooms for better learning</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllHumanCallsScreen;
