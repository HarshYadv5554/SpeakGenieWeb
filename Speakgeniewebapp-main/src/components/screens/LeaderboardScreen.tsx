import React, { useEffect, useState } from 'react';
import { IoChevronBackOutline } from 'react-icons/io5';
import { Trophy, Medal, Award, Zap, TrendingUp } from 'lucide-react';
import { auth } from '../../firebase/config';
import { getDefaultAvatar } from '../../contexts/AuthContext';
import { useNavigation } from '../../contexts/NavigationContext';

interface LeaderboardScreenProps {
  onBack?: () => void;
}

interface LeaderboardUser {
  id: string;
  firstName: string;
  avatar?: string;
  gender?: string;
  level: number;
  totalXP: number;
  weeklyXP: number;
  rank: number;
}

type LeaderboardTab = 'alltime' | 'weekly';

const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({ onBack }) => {
  const { goBack } = useNavigation();
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [currentUserRank, setCurrentUserRank] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<LeaderboardTab>('alltime');

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      goBack();
    }
  };

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`${BACKEND_URL}/api/leaderboard?type=${activeTab}&limit=50`);

        if (!response.ok) {
          throw new Error(`Failed to fetch leaderboard: ${response.status}`);
        }

        const data = await response.json();
        const userList: LeaderboardUser[] = data.users || [];

        // Find current user's rank
        const currentUserId = auth.currentUser?.uid;
        if (currentUserId) {
          const currentUser = userList.find(u => u.id === currentUserId);
          if (currentUser) {
            setCurrentUserRank(currentUser.rank);
          } else {
            setCurrentUserRank(null);
          }
        }

        setUsers(userList);
      } catch (err) {
        console.error('Error fetching leaderboard:', err);
        setError(err instanceof Error ? err.message : 'Failed to load leaderboard');
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [activeTab]);


  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-[#FFD700]" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-[#C0C0C0]" />;
    if (rank === 3) return <Award className="w-5 h-5 text-[#CD7F32]" />;
    return null;
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-100 to-yellow-50 border-yellow-300';
    if (rank === 2) return 'bg-gradient-to-r from-gray-100 to-gray-50 border-gray-300';
    if (rank === 3) return 'bg-gradient-to-r from-orange-100 to-orange-50 border-orange-300';
    return 'bg-white border-gray-200';
  };

  const isCurrentUser = (userId: string) => {
    return userId === auth.currentUser?.uid;
  };

  return (
    <div className="h-screen bg-gradient-to-b from-[#22C55E] via-[#16A34A] to-[#15803D] flex flex-col w-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pb-2 text-white" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}>
        <button
          onClick={handleBack}
          className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-lg hover:bg-white/30 transition-colors"
          aria-label="Back"
        >
          <IoChevronBackOutline size={18} />
        </button>

        <h1 className="text-lg font-bold flex items-center gap-2">
          <Trophy className="w-5 h-5" />
          Leaderboard
        </h1>

        <div className="w-9" />
      </div>

      {/* Current User Stats */}
      {currentUserRank && (
        <div className="mx-5 mt-4 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 px-4 py-3 text-center shadow-lg">
          <div className="flex items-center justify-center gap-2 text-white">
            <Zap className="w-4 h-4 text-yellow-300" />
            <span className="text-sm font-semibold">
              Your Rank: <span className="text-yellow-300">#{currentUserRank}</span>
            </span>
          </div>
        </div>
      )}

      {/* Tab Switcher */}
      <div className="mx-5 mt-4 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 p-1 flex gap-1 shadow-lg">
        <button
          onClick={() => setActiveTab('alltime')}
          className={`flex-1 py-2 px-4 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${activeTab === 'alltime'
            ? 'bg-white text-green-700 shadow-md'
            : 'text-white hover:bg-white/10'
            }`}
        >
          <Trophy className="w-4 h-4" />
          All Time
        </button>
        <button
          onClick={() => setActiveTab('weekly')}
          className={`flex-1 py-2 px-4 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${activeTab === 'weekly'
            ? 'bg-white text-green-700 shadow-md'
            : 'text-white hover:bg-white/10'
            }`}
        >
          <TrendingUp className="w-4 h-4" />
          This Week
        </button>
      </div>

      {/* Leaderboard List */}
      <div className="flex-1 overflow-y-auto px-5 mt-6" style={{ paddingBottom: 'max(6rem, calc(6rem + env(safe-area-inset-bottom)))' }}>
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden mb-6">
          {loading ? (
            <div className="text-center py-12 text-gray-500 bg-white">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-600 mx-auto mb-3"></div>
              Loading leaderboard...
            </div>
          ) : error ? (
            <div className="text-center py-12 text-red-500 bg-white">
              <Trophy className="w-12 h-12 mx-auto mb-3 text-red-300" />
              <p className="font-medium">Failed to load leaderboard</p>
              <p className="text-sm text-gray-500 mt-1">{error}</p>
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-12 text-gray-500 bg-white">
              <Trophy className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              No players yet. Be the first!
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {users.map((user, index) => (
                <div
                  key={user.id}
                  className={`flex items-center justify-between px-4 py-4 transition-all relative ${isCurrentUser(user.id)
                    ? 'bg-green-50'
                    : user.rank <= 3
                      ? getRankColor(user.rank)
                      : 'bg-white hover:bg-gray-50'
                    } ${index === 0 ? 'rounded-t-3xl' : ''} ${index === users.length - 1 ? 'rounded-b-3xl' : ''}`}
                >
                  {/* Left border indicator for current user or top 3 */}
                  {(isCurrentUser(user.id) || user.rank <= 3) && (
                    <div
                      className={`absolute left-0 top-0 bottom-0 w-1 ${isCurrentUser(user.id)
                        ? 'bg-green-500'
                        : user.rank === 1
                          ? 'bg-yellow-400'
                          : user.rank === 2
                            ? 'bg-gray-400'
                            : 'bg-orange-400'
                        } ${index === 0 ? 'rounded-tl-3xl' : ''} ${index === users.length - 1 ? 'rounded-bl-3xl' : ''}`}
                    />
                  )}

                  {/* Rank & Avatar */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="flex-shrink-0 w-10 flex items-center justify-center">
                      {getRankIcon(user.rank) || (
                        <span className="text-sm font-bold text-gray-500">#{user.rank}</span>
                      )}
                    </div>

                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center overflow-hidden shadow-md flex-shrink-0">
                      <img
                        src={user.avatar || getDefaultAvatar(user.gender)}
                        alt={user.firstName}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {user.firstName}
                        </p>
                        {isCurrentUser(user.id) && (
                          <span className="px-2 py-0.5 bg-green-500 text-white text-[10px] font-bold rounded-full">
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs font-semibold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
                          Lvl {user.level}
                        </span>
                        <span className="text-xs text-gray-500">
                          {activeTab === 'weekly' ? `${user.weeklyXP} XP this week` : `${user.totalXP} XP`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* XP Display */}
                  <div className="flex-shrink-0 text-right ml-3">
                    <div className="flex items-center gap-1 justify-end">
                      {activeTab === 'weekly' ? (
                        <TrendingUp className="w-4 h-4 text-green-500" />
                      ) : (
                        <Zap className="w-4 h-4 text-yellow-500" />
                      )}
                      <span className="text-lg font-bold text-gray-900">
                        {activeTab === 'weekly' ? user.weeklyXP : user.totalXP}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-500 font-medium">
                      {activeTab === 'weekly' ? 'Weekly XP' : 'XP Points'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeaderboardScreen;