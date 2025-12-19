import React, { useEffect, useState, useMemo } from 'react';
import { Sparkles, ArrowRight, Phone, Moon, Sun, Video } from 'lucide-react';
import BottomNavigation from '../BottomNavigation';
import OptimizedImage from '../OptimizedImage';
import { chatRooms } from '../../data/chatrooms';
import { getUserAge, getAgeGroup, getStoriesByAgeGroup } from '../../data/audioStories';
import { useWebRTC } from '../../contexts/WebRTCContext';
import { useAuth, getDefaultAvatar } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { chatroomPresenceService } from '../../services/chatroomPresence';
import { useTutorialRef, useTutorialTrigger } from '../../hooks/useTutorial';
import { getAssetUrl } from '../../utils/assetUrl';

interface HomeScreenProps {
  onNavigate?: (screen: 'home' | 'learn' | 'call' | 'profile' | 'call-doraemon' | 'call-shinchan' | 'call-spiderman' | 'call-virat-kohli' | 'call-shashi-tharoor' | 'leaderboard' | 'roleplay' | 'audiobook' | 'stories' | 'membership' | 'all-ai-calls' | 'all-human-calls' | 'ai-chatbot' | 'interactive-video-learning') => void;
  userName?: string;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate, userName }) => {
  const { startSearching } = useWebRTC();
  const { userProfile } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [onlineCounts, setOnlineCounts] = useState<Map<string, number>>(new Map());
  const [isLoading, setIsLoading] = useState(true);

  // Tutorial refs - Register elements for highlighting
  // const profileCardRef = useTutorialRef('home-profile-card'); // Not currently used
  const profileAvatarRef = useTutorialRef('profile-avatar');
  const xpProgressRef = useTutorialRef('xp-progress');
  const gemsProRef = useTutorialRef('gems-pro-badge');
  const peerCallsRef = useTutorialRef('peer-calls-shortcut');
  const storiesRef = useTutorialRef('stories-shortcut');
  const aiCallsRef = useTutorialRef('ai-calls-shortcut');
  const audioStoriesSectionRef = useTutorialRef('audio-stories-section');
  const practiceHumansSectionRef = useTutorialRef('practice-humans-section');
  const practiceAiSectionRef = useTutorialRef('practice-ai-section');

  // Trigger tutorial on mount for eligible users
  useTutorialTrigger('home_tutorial');

  // Get display name from userProfile, fallback to userName prop, then 'User'
  const displayName = userProfile?.firstName || userProfile?.name || userName || 'User';

  // Get time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      return 'Good Morning';
    } else if (hour >= 12 && hour < 17) {
      return 'Good Afternoon';
    } else if (hour >= 17 && hour < 21) {
      return 'Good Evening';
    } else {
      return 'Good Night';
    }
  };

  const greeting = useMemo(() => getGreeting(), []);

  // Filter audio stories by user's age
  const filteredAudioStories = useMemo(() => {
    const userAge = getUserAge(userProfile?.birthYear);
    const ageGroup = getAgeGroup(userAge);
    return getStoriesByAgeGroup(ageGroup);
  }, [userProfile?.birthYear]);

  // Fetch online counts for all chatrooms on mount and every 10 minutes
  useEffect(() => {
    const fetchOnlineCounts = async () => {
      const chatroomIds = chatRooms.map(room => room.id);
      const counts = await chatroomPresenceService.getAllOnlineCounts(chatroomIds);
      setOnlineCounts(counts);
      setIsLoading(false);
    };

    // Initial fetch
    fetchOnlineCounts();

    // Refresh every 10 minutes
    const interval = setInterval(fetchOnlineCounts, 10 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  const handleChatRoomClick = async (roomId: string, topic: string) => {
    // Navigate to call screen first
    onNavigate?.('call');
    // Small delay to allow navigation, then start searching with topic
    setTimeout(async () => {
      await startSearching(topic, roomId);
    }, 100);
  };

  return (
    <div className="h-screen bg-gradient-to-b from-[#F2FFF4] via-[#F7FCFF] to-[#FFFFFF] dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex flex-col w-full transition-colors duration-300">
      <div className="flex-1 overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ paddingBottom: 'max(5rem, calc(5rem + env(safe-area-inset-bottom)))' }}>
        <div className="bg-gradient-to-b from-[#27CD7C] via-[#1FB86C] to-[#18A55D] rounded-b-[32px] px-4 sm:px-6 lg:px-8 pt-6 pb-4 shadow-[0_20px_45px_-20px_rgba(39,205,124,0.6)] text-white" style={{ paddingTop: 'max(2.75rem, env(safe-area-inset-top))' }}>
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <button
                ref={profileAvatarRef as React.RefObject<HTMLButtonElement>}
                onClick={() => onNavigate?.('profile')}
                className="w-[50px] h-[50px] rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center overflow-hidden shadow-lg hover:bg-white/30 hover:scale-105 transition-all duration-200 cursor-pointer"
              >
                <img
                  src={userProfile?.avatar || getDefaultAvatar(userProfile?.gender)}
                  alt="User avatar"
                  className="w-full h-full object-cover"
                />
              </button>
              <div>
                <p className="text-xs sm:text-sm lg:text-base opacity-80">{greeting}</p>
                <p className="text-2xl sm:text-3xl lg:text-4xl font-semibold">{displayName}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={toggleDarkMode}
                className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
                aria-label="Toggle dark mode"
              >
                {isDarkMode ? (
                  <Sun className="w-4 h-4 text-white" />
                ) : (
                  <Moon className="w-4 h-4 text-white" />
                )}
              </button>
              <div ref={gemsProRef as React.RefObject<HTMLDivElement>} className="flex items-center gap-2">
                <img
                  src={getAssetUrl('images/Homescreen/diamond.svg')}
                  alt="Diamond"
                  style={{ width: '57px', height: '28.133px' }}
                  className="object-contain"
                />
                <button
                  onClick={() => onNavigate?.('membership')}
                  className="cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <img
                    src={getAssetUrl('images/Homescreen/pro.svg')}
                    alt="PRO"
                    style={{ width: '51px', height: '26px', borderRadius: '8px' }}
                    className="object-contain"
                  />
                </button>
              </div>
            </div>
          </div>

          {/* XP Progress Card - Embedded in Banner */}
          <div className="mt-5 sm:mt-6 lg:mt-8">
            <div className="group relative">
              {/* Glow effect - only in dark mode */}
              <div className="absolute -inset-1 rounded-[30px] bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 opacity-0 dark:opacity-40 blur-xl dark:group-hover:opacity-60 transition-opacity duration-500" />
              
              {/* Main card */}
              <div 
                ref={xpProgressRef as React.RefObject<HTMLDivElement>}
                className="relative rounded-[28px] overflow-hidden border border-white/30 dark:border-white/10 bg-white/10 dark:bg-gray-900/80 backdrop-blur-sm px-4 sm:px-6 lg:px-8 py-4 sm:py-5 shadow-lg"
              >
                {/* Top glow line - only in dark mode */}
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-transparent dark:via-emerald-300/50 to-transparent" />
                
                <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6">
                  <div className="flex items-center gap-2 sm:gap-3 md:gap-4 w-full sm:flex-1">
                    <div className="relative flex h-10 w-10 sm:h-12 sm:w-12 md:h-14 md:w-14 items-center justify-center flex-shrink-0">
                      {/* Level Badge */}
                      <div className="absolute inset-0 rounded-full border-2 border-white/40 bg-white/10 dark:border-emerald-400/40 dark:bg-emerald-500/10 backdrop-blur-sm dark:shadow-lg dark:shadow-emerald-500/20" />
                      <div className="absolute inset-0 rounded-full bg-transparent dark:bg-gradient-to-br dark:from-emerald-400/20 dark:to-teal-400/20 blur-sm" />
                      <span className="relative text-xs sm:text-sm md:text-base font-bold text-white drop-shadow-md">L{userProfile?.xp?.level ?? 1}</span>
                    </div>

                    <div className="flex flex-col gap-1 sm:gap-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <span className="text-xs sm:text-sm md:text-base font-bold text-white drop-shadow-md whitespace-nowrap">XP PROGRESS</span>
                        <div className="h-1 w-1 sm:h-1.5 sm:w-1.5 rounded-full bg-white/60 dark:bg-emerald-300 dark:shadow-lg dark:shadow-emerald-500/50 dark:animate-pulse" />
                      </div>
                      <div className="h-1.5 sm:h-2 w-full overflow-hidden rounded-full bg-white/20 dark:bg-gray-700/50 backdrop-blur-sm border border-white/10">
                        <div
                          className="h-full rounded-full bg-white/80 dark:bg-gradient-to-r dark:from-emerald-400 dark:to-teal-400 dark:shadow-lg dark:shadow-emerald-500/50 transition-all duration-300"
                          style={{
                            width: `${Math.min(((userProfile?.xp?.currentLevelXP ?? 0) / (userProfile?.xp?.nextLevelXP ?? 100)) * 100, 100)}%`
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] sm:text-xs text-white/80 dark:text-white/90 font-medium">
                        <span>{userProfile?.xp?.currentLevelXP ?? 0}/{userProfile?.xp?.nextLevelXP ?? 100} XP</span>
                        <span>Next: L{(userProfile?.xp?.level ?? 1) + 1}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3 w-full sm:w-auto justify-between sm:justify-end flex-shrink-0">
                    <div className="relative flex h-7 w-7 sm:h-8 sm:w-8 md:h-10 md:w-10 items-center justify-center rounded-lg bg-white/10 dark:bg-emerald-500/10 backdrop-blur-sm border border-white/20 dark:border-emerald-400/20">
                      <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-white drop-shadow-md" />
                      <div className="absolute inset-0 rounded-lg bg-transparent dark:bg-emerald-400/10 blur-sm" />
                    </div>
                    <span className="text-xs sm:text-sm md:text-base font-semibold text-white drop-shadow-md whitespace-nowrap">{userProfile?.xp?.total ?? 0} XP</span>
                    <div className="flex gap-0.5 sm:gap-1">
                      <div className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-white/40 dark:bg-emerald-300/40 transition-all duration-300 group-hover:bg-white/60 dark:group-hover:bg-emerald-300 dark:group-hover:bg-emerald-400" />
                      <div className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-white/40 dark:bg-emerald-300/40 transition-all duration-300 group-hover:bg-white/60 dark:group-hover:bg-emerald-300 dark:group-hover:bg-emerald-400 group-hover:delay-75" />
                      <div className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-white/40 dark:bg-emerald-300/40 transition-all duration-300 group-hover:bg-white/60 dark:group-hover:bg-emerald-300 dark:group-hover:bg-emerald-400 group-hover:delay-150" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-4 sm:px-6 lg:px-8 mt-6 sm:mt-8 lg:mt-10">
          <div className="grid grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
            <button type="button" onClick={() => onNavigate?.('interactive-video-learning')} className="flex flex-col items-center space-y-2">
              <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center shadow-lg">
                <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 rounded-full bg-[#E6F3FF] dark:bg-blue-900/30 flex items-center justify-center">
                  <Video className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <span className="text-xs sm:text-sm lg:text-base font-semibold text-gray-700 dark:text-gray-300">Video Learning</span>
            </button>

            <button type="button" onClick={() => onNavigate?.('call')} className="flex flex-col items-center space-y-2">
              <div 
                ref={peerCallsRef as React.RefObject<HTMLDivElement>}
                className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center shadow-lg"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 rounded-full bg-[#E6F9FF] dark:bg-blue-900/30 flex items-center justify-center">
                  <OptimizedImage src={getAssetUrl('images/Homescreen/tabs/peercall.png')} alt="Peer Calls" className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 object-contain" loading="eager" />
                </div>
              </div>
              <span className="text-xs sm:text-sm lg:text-base font-semibold text-gray-700 dark:text-gray-300">Peer Calls</span>
            </button>

            <button type="button" onClick={() => onNavigate?.('stories')} className="flex flex-col items-center space-y-2">
              <div 
                ref={storiesRef as React.RefObject<HTMLDivElement>}
                className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center shadow-lg"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 rounded-full bg-[#FFF5E6] dark:bg-yellow-900/30 flex items-center justify-center">
                  <OptimizedImage src={getAssetUrl('images/Homescreen/tabs/stories.png')} alt="Stories" className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 object-contain" loading="eager" />
                </div>
              </div>
              <span className="text-xs sm:text-sm lg:text-base font-semibold text-gray-700 dark:text-gray-300">Stories</span>
            </button>

            <button type="button" onClick={() => onNavigate?.('all-ai-calls')} className="flex flex-col items-center space-y-2">
              <div 
                ref={aiCallsRef as React.RefObject<HTMLDivElement>}
                className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center shadow-lg"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 rounded-full bg-[#FFE6F0] dark:bg-pink-900/30 flex items-center justify-center">
                  <OptimizedImage src={getAssetUrl('images/Homescreen/tabs/AIcalls.png')} alt="AI Calls" className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 object-contain" loading="eager" />
                </div>
              </div>
              <span className="text-xs sm:text-sm lg:text-base font-semibold text-gray-700 dark:text-gray-300">AI Calls</span>
            </button>
          </div>
        </div>

        <div className="px-4 sm:px-6 lg:px-8">
          <section className="mt-8 sm:mt-10 lg:mt-12">
            <div 
              ref={audioStoriesSectionRef as React.RefObject<HTMLDivElement>}
              className="flex items-center justify-between mb-4 sm:mb-5 lg:mb-6"
            >
              <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-900 dark:text-white flex items-center gap-2 sm:gap-3">
                <span className="inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full bg-[#E6F9F0] dark:bg-green-900/30"><Sparkles className="text-[#16BF75] dark:text-green-400" size={18} /></span>
                Audio Stories
              </h2>
              <button 
                onClick={() => onNavigate?.('stories')}
                className="text-xs sm:text-sm lg:text-base font-semibold text-[#16BF75] dark:text-green-400 inline-flex items-center gap-1"
              >
                Show all
                <ArrowRight size={14} />
              </button>
            </div>

            <div className="-mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8">
              <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {filteredAudioStories.map((story) => (
                  <div key={story.id} className="flex-none snap-start" style={{ width: '128px', height: '214px', opacity: 1 }}>
                    <button
                      onClick={() => onNavigate?.('stories')}
                      className="w-full h-full text-left flex flex-col group"
                      style={{ gap: '8px' }}
                    >
                      <div className="overflow-hidden shadow-md group-hover:shadow-lg transition-all duration-300 group-hover:scale-105" style={{ width: '128px', height: '184px', borderRadius: '16px', opacity: 1 }}>
                        <img 
                          src={story.coverImage} 
                          alt={story.title} 
                          className="w-full h-full object-cover" 
                          loading="lazy"
                          onError={(e) => {
                            console.error('Image failed to load:', story.coverImage);
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                          }}
                        />
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-300 text-center leading-tight px-1 line-clamp-2">{story.title}</p>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="mt-10 sm:mt-12 lg:mt-16">
            <div 
              ref={practiceHumansSectionRef as React.RefObject<HTMLDivElement>}
              className="flex items-center justify-between mb-4 sm:mb-5 lg:mb-6 px-4 sm:px-6 lg:px-8"
            >
              <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-900 dark:text-white flex items-center gap-2 sm:gap-3">
                <span className="inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full bg-[#F1E8FF] dark:bg-purple-900/30 text-[#7C3AED] dark:text-purple-400">
                  <Phone size={16} />
                </span>
                Practice with Humans
              </h2>
              <button 
                onClick={() => onNavigate?.('all-human-calls')}
                className="text-xs sm:text-sm lg:text-base font-semibold text-[#16BF75] dark:text-green-400 inline-flex items-center gap-1"
              >
                Show all
                <ArrowRight size={14} />
              </button>
            </div>

            <div className="-mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8">
              <div className="flex space-x-4 sm:space-x-5 lg:space-x-6 overflow-x-auto pb-2 snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {chatRooms.slice(0, 6).map((room) => {
                  const onlineCount = onlineCounts.get(room.id) || 0;
                  
                  return (
                  <div 
                    key={room.id} 
                    className={`flex-none snap-start w-[calc(85%-0.5rem)] sm:w-[calc(60%-0.5rem)] lg:w-[calc(40%-0.5rem)] rounded-3xl p-4 sm:p-5 lg:p-6 shadow-md hover:shadow-lg transition-shadow relative overflow-hidden ${!room.backgroundImage ? `bg-gradient-to-br ${room.background}` : ''}`}
                  >
                    {/* Background Image Layer */}
                    {room.backgroundImage && (
                      <div 
                        className="absolute inset-0 rounded-3xl"
                        style={{
                          backgroundImage: `url("${room.backgroundImage}")`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          backgroundRepeat: 'no-repeat'
                        }}
                      />
                    )}
                    {/* Dark overlay for better text readability */}
                    <div className={`absolute inset-0 rounded-3xl ${room.backgroundImage ? 'bg-black/40' : 'bg-transparent'}`}></div>
                    
                    {/* Content */}
                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-0"></div>
                        <span className={`text-xs sm:text-sm font-semibold rounded-full px-3 py-1 sm:px-4 sm:py-1.5 ${room.backgroundImage ? 'text-white bg-black/30 backdrop-blur-sm' : 'text-gray-700 bg-white/70'}`}>
                          {isLoading ? '...' : onlineCount === 0 ? 'Be first!' : `${onlineCount} online`}
                        </span>
                      </div>
                      <h3 className={`text-sm sm:text-base lg:text-lg font-semibold mb-2 ${room.backgroundImage ? 'text-white' : 'text-gray-900'}`}>
                        {room.title}
                      </h3>
                      <p className={`text-xs sm:text-sm mb-4 line-clamp-2 ${room.backgroundImage ? 'text-white/90' : 'text-gray-600'}`}>
                        {room.description}
                      </p>
                      <button
                        onClick={() => handleChatRoomClick(room.id, room.topic)}
                        className="mt-2 w-full bg-white/90 text-[#16BF75] font-semibold text-sm sm:text-base py-2 sm:py-2.5 lg:py-3 rounded-full shadow hover:bg-white transition-colors"
                      >
                        Join & Start Call
                      </button>
                    </div>
                  </div>
                );
                })}
              </div>
            </div>
          </section>

          <section className="mt-10 sm:mt-12 lg:mt-16 mb-8 sm:mb-10 lg:mb-12">
            <div 
              ref={practiceAiSectionRef as React.RefObject<HTMLDivElement>}
              className="flex items-center justify-between mb-4 sm:mb-5 lg:mb-6 px-4 sm:px-6 lg:px-8"
            >
              <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-900 dark:text-white flex items-center gap-2 sm:gap-3">
                <span className="inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full bg-[#FFE4E6] dark:bg-red-900/30 text-[#E11D48] dark:text-red-400">
                  🤖
                </span>
                Practice with AI
              </h2>
              <button 
                onClick={() => onNavigate?.('all-ai-calls')}
                className="text-xs sm:text-sm lg:text-base font-semibold text-[#16BF75] dark:text-green-400 inline-flex items-center gap-1"
              >
                Show all
                <ArrowRight size={14} />
              </button>
            </div>

            <div className="-mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8">
              <div className="flex gap-2 overflow-x-auto pb-2 snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {[
                  {
                    title: 'Talk with Doraemon',
                    img: getAssetUrl('images/Homescreen/Practice with Ai/Doremon.jpg'),
                    bg: 'bg-[#B3E5FC]',
                    onClick: () => onNavigate?.('call-doraemon')
                  },
                  {
                    title: 'Talk with Spider Man',
                    img: getAssetUrl('images/Homescreen/Practice with Ai/Spiderman.jpg'),
                    bg: 'bg-[#FFCCBC]',
                    onClick: () => onNavigate?.('call-spiderman')
                  },
                  {
                    title: 'Talk with Shinchan',
                    img: getAssetUrl('images/Homescreen/Practice with Ai/ShinChan.jpg'),
                    bg: 'bg-[#C8E6C9]',
                    onClick: () => onNavigate?.('call-shinchan')
                  },
                  {
                    title: 'Talk with Virat Kohli',
                    img: getAssetUrl('images/Homescreen/Practice with Ai/Kohili.jpg'),
                    bg: 'bg-[#FFEBEE]',
                    onClick: () => onNavigate?.('call-virat-kohli')
                  },
                  {
                    title: 'Talk with Shashi Tharoor',
                    img: getAssetUrl('images/Homescreen/Practice with Ai/Shashi tharur.jpg'),
                    bg: 'bg-[#FFF9E6]',
                    onClick: () => onNavigate?.('call-shashi-tharoor')
                  }
                ].map((card) => (
                  <div key={card.title} className="flex-none snap-start" style={{ width: '154px', height: '182px' }}>
                    <div className="w-full h-full flex flex-col">
                      <button
                        onClick={card.onClick}
                        className={`flex-shrink-0 flex items-center justify-center ${card.bg} overflow-hidden cursor-pointer hover:opacity-90 transition-opacity`}
                        style={{ width: '154px', height: '154px', borderRadius: '12px' }}
                      >
                        <img src={card.img} alt={card.title} className="w-full h-full object-contain p-3" loading="lazy" />
                      </button>
                      <div className="flex-1 flex items-center justify-center pt-1">
                        {card.onClick && (
                          <button
                            onClick={card.onClick}
                            className="text-xs font-medium text-gray-900 dark:text-gray-300 hover:text-[#27CD7C] dark:hover:text-green-400 transition-colors"
                          >
                            {card.title}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <br />
            <br />
            <br />
          </section>
        </div>
      </div>
               
      <BottomNavigation
        activeTab="home"
        onTabChange={(tabId) => {
          if (onNavigate && (tabId === 'home' || tabId === 'learn' || tabId === 'call' || tabId === 'profile')) {
            onNavigate(tabId);
          }
        }}
      />
    </div>
  );
};

export default HomeScreen;