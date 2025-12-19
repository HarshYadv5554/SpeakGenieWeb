import React, { useEffect, useMemo, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase/config';
import { useAuth, getDefaultAvatar } from '../../contexts/AuthContext';
import { Crown, Trophy, Dice3, Smile, Gift, ChevronRight, Menu, MessageCircle, Award, Star, Zap, Target, Flame, BookOpen, Sparkles } from 'lucide-react';
import BottomNavigation from '../BottomNavigation';
import { getAssetUrl } from '../../utils/assetUrl';

interface ProfileScreenProps {
  onNavigate?: (screen: 'home' | 'learn' | 'call' | 'profile' | 'membership-manage' | 'membership' | 'membership-profile' | 'customer-support' | 'personal-info') => void;
  onOpenReport?: () => void;
  onOpenSettings?: () => void;
  onOpenLeaderboard?: () => void;
}

const statCardsDefault = [
  { id: 'accuracy', label: 'Accuracy', icon: getAssetUrl('images/Profile/stats/Accuracy.png'), background: '#E6F4FF', valueColor: '#1B74E4', labelColor: '#1B74E4' },
  { id: 'level', label: 'Level', icon: getAssetUrl('images/Profile/stats/Lesson.png'), background: '#E8F6E2', valueColor: '#2BA24C', labelColor: '#2BA24C' },
  { id: 'time', label: 'Time Spent', icon: getAssetUrl('images/Profile/stats/Time Spent.png'), background: '#FFE6F4', valueColor: '#F0649A', labelColor: '#F0649A' },
  { id: 'xp', label: 'XP Points', icon: getAssetUrl('images/Profile/stats/XP points.png'), background: '#FFF4D9', valueColor: '#F4A11D', labelColor: '#F4A11D' }
] as const;

/*
const menuItems = [
  {
    id: 'manage-membership',
    title: 'Manage Membership',
    subtitle: 'Checking Account Status...',
    icon: Crown,
    iconColor: '#FF8A3D',
    iconBg: '#FFEAD3',
    highlight: true
  },
  { id: 'student-report', title: 'Student Report', icon: Trophy, iconColor: '#CF8C33', iconBg: '#FFF1D8' },
  { id: 'leaderboard', title: 'Leaderboard', icon: Dice3, iconColor: '#5A6ACF', iconBg: '#E9ECFF' },
  { id: 'personal-info', title: 'Personal Information', icon: Smile, iconColor: '#F5A623', iconBg: '#FFEEDB' },
  { id: 'invite-friends', title: 'Invite Friends', icon: Gift, iconColor: '#EB5757', iconBg: '#FFE5E5' }
];
*/

// Achievement types with their unlock conditions based on level
interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: typeof Award;
  unlockLevel: number;
  gradient: string;
  iconColor: string;
}

const achievementsList: Achievement[] = [
  { 
    id: 'beginner', 
    title: 'Journey Starter', 
    description: 'You’ve taken your first step toward mastering English!',
    icon: Star,
    unlockLevel: 1, 
    gradient: 'from-blue-400 to-blue-600',
    iconColor: '#3B82F6'
  },
  { 
    id: 'explorer', 
    title: 'Brave Explorer', 
    description: 'You’re exploring new lessons and conquering challenges!💪',
    icon: Target,
    unlockLevel: 3, 
    gradient: 'from-green-400 to-green-600',
    iconColor: '#10B981'
  },
  { 
    id: 'achiever', 
    title: 'Rising Star', 
    description: 'You’re improving steadily and showing great dedication to your learning goals✨',
    icon: Award,
    unlockLevel: 5, 
    gradient: 'from-purple-400 to-purple-600',
    iconColor: '#8B5CF6'
  },
  { 
    id: 'dedicated', 
    title: 'Grammar Guru', 
    description: 'Your sentences are sharp, clear, and precise—just like a true Grammar Guru! 🔤',
    icon: Flame,
    unlockLevel: 10, 
    gradient: 'from-orange-400 to-orange-600',
    iconColor: '#F97316'
  },
  { 
    id: 'expert', 
    title: 'Vocab Wizard', 
    description: 'Words are your magic! You’ve expanded your vocabulary and can now express ideas with style',
    icon: Zap,
    unlockLevel: 15, 
    gradient: 'from-yellow-400 to-yellow-600',
    iconColor: '#EAB308'
  },
  { 
    id: 'master', 
    title: 'Fluency Master', 
    description: 'You speak with ease, confidence, and natural flow. Your hard work has paid off—you’re on your way to true fluency! 🌍🎉',
    icon: BookOpen,
    unlockLevel: 20, 
    gradient: 'from-pink-400 to-pink-600',
    iconColor: '#EC4899'
  }
];

const ProfileScreen: React.FC<ProfileScreenProps> = ({ onNavigate, onOpenReport, onOpenSettings, onOpenLeaderboard }) => {
  const [membershipPlan, setMembershipPlan] = useState<'active' | 'expiring' | 'free' | 'unknown'>('unknown');
  const [newlyUnlockedAchievement, setNewlyUnlockedAchievement] = useState<Achievement | null>(null);
  const [shownAchievements, setShownAchievements] = useState<Set<string>>(new Set());
  const [isShownAchievementsLoaded, setIsShownAchievementsLoaded] = useState(false);

  const { userProfile } = useAuth();
  const [totalTimeMs, setTotalTimeMs] = useState<number>(0);
  
  // Load shown achievements from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('shownAchievements');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setShownAchievements(new Set(parsed));
      } catch (error) {
        console.error('Error loading shown achievements:', error);
      }
    }
    setIsShownAchievementsLoaded(true);
  }, []);
  
  // Calculate unlocked achievements based on user level
  const unlockedAchievements = useMemo(() => {
    const currentLevel = userProfile?.xp?.level ?? 1;
    return achievementsList.map(achievement => ({
      ...achievement,
      unlocked: currentLevel >= achievement.unlockLevel
    }));
  }, [userProfile?.xp?.level]);
  
  // Detect newly unlocked achievements (only show once)
  useEffect(() => {
    // Wait until shownAchievements is loaded from localStorage
    if (!isShownAchievementsLoaded) return;
    
    const currentLevel = userProfile?.xp?.level ?? 1;
    
    // Only check if we have a valid level
    if (currentLevel > 0) {
      // Find achievement that matches current level and hasn't been shown yet
      const newlyUnlocked = achievementsList.find(
        achievement => 
          achievement.unlockLevel === currentLevel && 
          !shownAchievements.has(achievement.id)
      );
      
      if (newlyUnlocked) {
        setNewlyUnlockedAchievement(newlyUnlocked);
        
        // Mark as shown
        const updated = new Set(shownAchievements);
        updated.add(newlyUnlocked.id);
        setShownAchievements(updated);
        localStorage.setItem('shownAchievements', JSON.stringify([...updated]));
        
        // Auto-hide after 5 seconds
        setTimeout(() => setNewlyUnlockedAchievement(null), 5000);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userProfile?.xp?.level, isShownAchievementsLoaded]); // Run when level changes OR when localStorage data is loaded
  
  // Use userProfile from AuthContext instead of fetching separately
  useEffect(() => {
    if (userProfile) {
      const time = typeof userProfile.totalTimeMs === 'number' ? userProfile.totalTimeMs : 0;
      setTotalTimeMs(time);
    }
  }, [userProfile]);
  
  const formatDuration = (ms: number) => {
    if (!ms || ms <= 0) return '0 min';
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes} mins`;
  };

  
  useEffect(() => {
    const fetchMembershipPlan = async () => {
      try {
        if (auth.currentUser) {
          const planRef = doc(db, 'payment_plan', auth.currentUser.uid);
          const planSnap = await getDoc(planRef);
          if (planSnap.exists()) {
            const plan = planSnap.data().plan || 'free';
            setMembershipPlan(plan === 'active' || plan === 'expiring' ? 'active' : 'free');
          } else {
            setMembershipPlan('free');
          }
        }
      } catch (err) {
        console.error('Error fetching membership plan:', err);
        setMembershipPlan('free');
      }
    };
    fetchMembershipPlan();
  }, []);
  
  const menuItems = [
    {
      id: 'manage-membership',
      title: 'Manage Membership',
      subtitle:
        membershipPlan === 'active' || membershipPlan === 'expiring'
          ? 'Account Status: Premium'
          : membershipPlan === 'free'
          ? 'Account Status: Free'
          : 'Checking Account Status...',
      icon: Crown,
      iconColor: '#FF8A3D',
      iconBg: '#FFEAD3',
      highlight: true
    },
    { id: 'student-report', title: 'Student Report', icon: Trophy, iconColor: '#CF8C33', iconBg: '#FFF1D8' },
    { id: 'leaderboard', title: 'Leaderboard', icon: Dice3, iconColor: '#5A6ACF', iconBg: '#E9ECFF' },
    { id: 'personal-info', title: 'Personal Information', icon: Smile, iconColor: '#F5A623', iconBg: '#FFEEDB' },
    { id: 'customer-support', title: 'Customer Support', icon: MessageCircle, iconColor: '#19C472', iconBg: '#E3F9ED' },
    { id: 'invite-friends', title: 'Invite Friends', icon: Gift, iconColor: '#EB5757', iconBg: '#FFE5E5' }
  ];


  const [showInvite, setShowInvite] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  // Removed Firestore userData logic for profile display

  const inviteShareOptions = useMemo(
    () => [
      { id: 'whatsapp', color: '#25D366', icon: 'whatsapp' },
      { id: 'messenger', color: '#0084FF', icon: 'messenger' },
      { id: 'messages', color: '#FF9500', icon: 'messages' },
      { id: 'mail', color: '#FF3B30', icon: 'mail' }
    ],
    []
  );

  const handleCopyLink = async () => {
    const textToCopy = 'https://speakgenie.com/share';
    console.log('Copy link button clicked');
    
    try {
      // Try modern clipboard API first
      if (navigator.clipboard && window.isSecureContext) {
        console.log('Using modern clipboard API');
        await navigator.clipboard.writeText(textToCopy);
        console.log('Link copied successfully');
        setLinkCopied(true);
        setTimeout(() => setLinkCopied(false), 2000);
      } else {
        // Fallback for older browsers or non-secure contexts
        console.log('Using fallback copy method');
        const textArea = document.createElement('textarea');
        textArea.value = textToCopy;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
          const successful = document.execCommand('copy');
          console.log('Fallback copy result:', successful);
          if (successful) {
            setLinkCopied(true);
            setTimeout(() => setLinkCopied(false), 2000);
          } else {
            alert('Failed to copy link. Please copy manually: ' + textToCopy);
          }
        } catch (err) {
          console.error('Fallback: Failed to copy', err);
          alert('Failed to copy link. Please copy manually: ' + textToCopy);
        }
        
        document.body.removeChild(textArea);
      }
    } catch (err) {
      console.error('Failed to copy link:', err);
      alert('Failed to copy link. Please copy manually: ' + textToCopy);
    }
  };

  return (
    <div className="h-screen bg-[#F9FBFF] dark:bg-gray-900 flex flex-col w-full relative transition-colors duration-300">
      <div
        className="flex items-center justify-end px-6 pb-2 bg-[#F9FBFF] dark:bg-gray-900"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
      >
        <div className="flex-1 flex justify-center">
          <h1 className="text-base font-semibold text-gray-900 dark:text-white text-center">Profile</h1>
        </div>
        <button
          onClick={onOpenSettings}
          className="w-9 h-9 rounded-full bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center text-gray-700 dark:text-gray-300"
          aria-label="Open settings"
        >
          <Menu className="w-4 h-4" />
        </button>
      </div>

       <div
         className="px-6 pb-28 overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex-1"
         style={{ paddingBottom: 'max(7.5rem, calc(7.5rem + env(safe-area-inset-bottom)))' }}
       >
        <div className="flex flex-col items-center text-center">
          <div className="relative w-28 h-28 mb-4">
            <div className="absolute inset-0 rounded-full bg-[#FDECF2] dark:bg-gray-700" />
            <div className="absolute inset-1 rounded-full bg-white dark:bg-gray-800 shadow-[0_10px_25px_rgba(251,67,144,0.15)] dark:shadow-[0_10px_25px_rgba(0,0,0,0.3)] flex items-center justify-center overflow-hidden">
              <img
                src={userProfile?.avatar || getDefaultAvatar(userProfile?.gender)}
                alt="User avatar"
                className="w-24 h-24 object-cover rounded-full"
              />
            </div>
          </div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">{userProfile?.firstName || userProfile?.name || 'User'}</h1>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-8">
          {statCardsDefault.map(card => (
            <div
              key={card.id}
              className="rounded-[28px] p-5 shadow-[0px_18px_30px_rgba(86,110,155,0.15)] flex flex-col items-center text-center"
              style={{ backgroundColor: card.background }}
            >
              <div className="text-2xl font-semibold leading-none mb-3" style={{ color: card.valueColor }}>
                {card.label === 'Accuracy'
                  ? `${userProfile?.speakingStats?.overallAccuracy ?? 0}%`
                  : card.label === 'Level'
                    ? String(userProfile?.xp?.level ?? 1)
                    : card.label === 'Time Spent'
                      ? formatDuration(totalTimeMs)
                      : card.label === 'XP Points'
                        ? String(userProfile?.xp?.total ?? 0)
                        : '0'}
              </div>
              <div className="flex items-center gap-2">
                <img 
                  src={card.icon} 
                  alt={`${card.label} icon`} 
                  style={{ width: '20.14px', height: '20px' }}
                  className="object-contain"
                />
                <div className="text-sm font-semibold" style={{ color: card.labelColor }}>
                  {card.label}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Manage Membership Card */}
        <div className="mt-9">
          {menuItems.slice(0, 1).map((item) => {
            const Icon = item.icon;
            let subtitle = item.subtitle;
            if (item.id === 'manage-membership') {
              if (membershipPlan === 'active' || membershipPlan === 'expiring') subtitle = 'Account Status: Premium';
              else if (membershipPlan === 'free') subtitle = 'Account Status: Free';
              else subtitle = 'Checking...';
            }

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (membershipPlan === 'active' || membershipPlan === 'expiring') onNavigate?.('membership-manage');
                  else onNavigate?.('membership-profile');
                }}
                className="w-full flex items-center justify-between px-5 py-4 bg-white dark:bg-gray-800 rounded-[30px] shadow-[0px_12px_24px_rgba(82,98,120,0.08)] dark:shadow-[0px_12px_24px_rgba(0,0,0,0.3)] border border-[#EEF1F5] dark:border-gray-700"
              >
                <div className="flex items-center gap-4">
                  <span
                    className="w-12 h-12 rounded-2xl flex items-center justify-center"
                    style={{ backgroundColor: item.iconBg, color: item.iconColor }}
                  >
                    <Icon className="w-6 h-6" />
                  </span>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">{item.title}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{subtitle}</div>
                  </div>
                </div>

                <ChevronRight className="w-5 h-5 text-[#C7CBD4] dark:text-gray-600" />
              </button>
            );
          })}
        </div>


        {/* Other Menu Items - Grouped Card */}
        <div className="mt-4 rounded-[30px] bg-white dark:bg-gray-800 border border-[#EEF1F5] dark:border-gray-700 shadow-[0px_12px_24px_rgba(82,98,120,0.08)] dark:shadow-[0px_12px_24px_rgba(0,0,0,0.3)] overflow-hidden">
          {menuItems.slice(1).map((item, index) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'student-report') {
                    onOpenReport?.();
                  } else if (item.id === 'leaderboard') {
                    onOpenLeaderboard?.();
                  } else if (item.id === 'personal-info') {
                    onNavigate?.('personal-info');
                  } else if (item.id === 'customer-support') {
                    onNavigate?.('customer-support');
                  } else if (item.id === 'invite-friends') {
                    setShowInvite(true);
                  }
                }}
                className={`w-full flex items-center justify-between px-5 py-4 transition-colors duration-150 ${
                  index !== menuItems.slice(1).length - 1 ? 'border-b border-[#EEF1F5] dark:border-gray-700' : ''
                }`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className="w-12 h-12 rounded-2xl flex items-center justify-center"
                    style={{ backgroundColor: item.iconBg, color: item.iconColor }}
                  >
                    <Icon className="w-6 h-6" />
                  </span>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">{item.title}</div>
                  </div>
                </div>

                <ChevronRight className="w-5 h-5 text-[#C7CBD4] dark:text-gray-600" />
              </button>
            );
          })}
        </div>

        <div className="mt-9 mb-12">
          <div className="rounded-[32px] bg-white dark:bg-gray-800 border border-[#EEF1F5] dark:border-gray-700 shadow-[0px_12px_24px_rgba(82,98,120,0.08)] dark:shadow-[0px_12px_24px_rgba(0,0,0,0.3)] p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">Achievements</h2>
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500">
                <Trophy className="w-3.5 h-3.5 text-white" />
                <span className="text-xs font-bold text-white">
                  {unlockedAchievements.filter(a => a.unlocked).length}/{achievementsList.length}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {unlockedAchievements.map((achievement) => {
                const Icon = achievement.icon;
                const isUnlocked = achievement.unlocked;
                
                return (
                  <div
                    key={achievement.id}
                    onClick={() => isUnlocked && setNewlyUnlockedAchievement(achievement)}
                    className={`relative rounded-2xl p-3 transition-all duration-300 h-[120px] flex flex-col group ${
                      isUnlocked 
                        ? 'bg-gradient-to-br ' + achievement.gradient + ' shadow-lg hover:shadow-xl hover:scale-105 cursor-pointer' 
                        : 'bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 opacity-70'
                    }`}
                  >
                    {/* Shine effect for unlocked */}
                    {isUnlocked && (
                      <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-white/0 via-white/20 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    )}
                    
                    <div className={`relative flex flex-col items-center text-center flex-1 justify-center py-1.5 ${!isUnlocked ? 'invisible' : ''}`}>
                      {/* Icon with glow effect */}
                      <div className={`relative w-11 h-11 rounded-full flex items-center justify-center mb-2 flex-shrink-0 transition-transform duration-300 ${
                        isUnlocked 
                          ? 'bg-white/30 backdrop-blur-sm shadow-lg group-hover:scale-110' 
                          : 'bg-gray-300 dark:bg-gray-600'
                      }`}>
                        {isUnlocked && (
                          <div className="absolute inset-0 rounded-full bg-white/20 blur-sm" />
                        )}
                        <Icon 
                          className={`relative w-5 h-5 ${
                            isUnlocked 
                              ? 'text-white drop-shadow-md' 
                              : 'text-gray-500 dark:text-gray-400'
                          }`} 
                        />
                      </div>
                      
                      {/* Title */}
                      <h3 className={`text-xs font-bold leading-tight mb-1.5 flex-shrink-0 ${
                        isUnlocked 
                          ? 'text-white drop-shadow-sm' 
                          : 'text-gray-700 dark:text-gray-400'
                      }`}>
                        {achievement.title}
                      </h3>
                    </div>
                    
                    {/* Lock overlay for locked achievements */}
                    {!isUnlocked && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/5 dark:bg-black/20 rounded-2xl backdrop-blur-[1px]">
                        <div className="w-10 h-10 rounded-full bg-gray-400 dark:bg-gray-600 flex items-center justify-center shadow-md mb-2">
                          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <h3 className="text-xs font-bold text-gray-700 dark:text-gray-400 mb-2">
                          {achievement.title}
                        </h3>
                        <div className="px-2.5 py-1 rounded-full bg-gradient-to-r from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700 shadow-sm">
                          <span className="text-[9px] font-bold text-gray-800 dark:text-gray-200">
                            Level {achievement.unlockLevel}
                          </span>
                        </div>
                      </div>
                    )}
                    
                    {/* Unlocked checkmark */}
                    {isUnlocked && (
                      <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center shadow-sm">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {!showInvite && (
        <BottomNavigation
          activeTab="profile"
          onTabChange={(tabId) => {
            if (onNavigate && (tabId === 'home' || tabId === 'learn' || tabId === 'call' || tabId === 'profile')) {
              onNavigate(tabId);
            }
          }}
        />
      )}

      {showInvite && (
        <div className="fixed inset-0 bg-black/40 dark:bg-black/60 flex items-center justify-center px-4 z-[100] animate-fadeIn">
          <div className="bg-white dark:bg-gray-800 rounded-[32px] w-full max-w-sm shadow-2xl relative animate-scaleIn">
            {/* Close button */}
            <button
              onClick={() => setShowInvite(false)}
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-gray-800 dark:bg-gray-700 text-white flex items-center justify-center text-xl hover:bg-gray-700 dark:hover:bg-gray-600 transition-colors z-10"
            >
              ✕
            </button>

            {/* Copied Toast Notification */}
            {linkCopied && (
              <div className="absolute -top-16 left-1/2 -translate-x-1/2 bg-green-600 dark:bg-green-500 text-white px-6 py-3 rounded-full shadow-lg animate-slideInUp flex items-center gap-2 z-20">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
                <span className="font-semibold">Link copied to clipboard!</span>
              </div>
            )}

            {/* Content */}
            <div className="px-8 pt-10 pb-8">
              {/* Avatar Image */}
              <div className="flex justify-center mb-6">
                <img
                  src={getAssetUrl('images/Profile/share.png')}
                  alt="Invite a Friend"
                  className="object-contain"
                  style={{ width: '177px', height: '170px', opacity: 1 }}
                />
              </div>

              {/* Title */}
              <h2 className="text-xl font-bold text-gray-900 dark:text-white text-center mb-2">Invite a Friend</h2>
              
              {/* Subtitle */}
              <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-6">
                Invite your friends and learn together! 🎉<br />Share the link now!"
              </p>

              {/* Share Icons */}
              <div className="flex justify-center gap-4 mb-6">
                {inviteShareOptions.map((option) => (
                  <button
                    key={option.id}
                    className="w-14 h-14 rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-shadow"
                    style={{ backgroundColor: option.color }}
                  >
                    {option.icon === 'whatsapp' && (
                      <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                      </svg>
                    )}
                    {option.icon === 'messenger' && (
                      <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 0C5.373 0 0 4.975 0 11.111c0 3.497 1.745 6.616 4.472 8.652V24l4.086-2.242c1.09.301 2.246.464 3.442.464 6.627 0 12-4.974 12-11.11C24 4.975 18.627 0 12 0zm1.193 14.963l-3.056-3.259-5.963 3.259L10.733 8l3.13 3.259L19.752 8l-6.559 6.963z"/>
                      </svg>
                    )}
                    {option.icon === 'messages' && (
                      <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
                      </svg>
                    )}
                    {option.icon === 'mail' && (
                      <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                      </svg>
                    )}
                  </button>
                ))}
              </div>

              {/* Copy Link */}
              <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-full px-4 py-2.5 relative">
                <span className="flex-1 text-sm text-gray-600 dark:text-gray-300 truncate">speakgenie.com/share</span>
                <button 
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleCopyLink();
                  }}
                  className={`px-5 py-2 text-white text-sm font-semibold rounded-full transition-all duration-300 ${
                    linkCopied ? 'bg-green-600 dark:bg-green-500' : 'bg-[#16BF75] hover:bg-[#14A968] dark:bg-green-600 dark:hover:bg-green-500'
                  }`}
                >
                  {linkCopied ? '✓ Copied!' : 'Copy Link'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Achievement Unlock Animation */}
      {newlyUnlockedAchievement && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center px-4 z-[200] animate-fadeIn">
          <div className="relative max-w-sm w-full animate-scaleIn">
            {/* Celebration particles */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {[...Array(16)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-3 h-3 rounded-full animate-particle"
                  style={{
                    left: '50%',
                    top: '50%',
                    background: ['#FFD700', '#FFA500', '#FF69B4', '#00CED1', '#9370DB', '#FF6B6B'][i % 6],
                    animationDelay: `${i * 0.08}s`,
                    transform: `rotate(${i * 22.5}deg) translateY(-120px)`,
                    opacity: 0,
                    boxShadow: '0 0 10px currentColor'
                  }}
                />
              ))}
            </div>

            {/* Main achievement card */}
            <div className="relative bg-white dark:bg-gray-900 rounded-[32px] p-8 shadow-2xl border-2 border-white/20 dark:border-gray-700">
              {/* Glow effect */}
              <div 
                className={`absolute -inset-3 bg-gradient-to-r ${newlyUnlockedAchievement.gradient} opacity-30 blur-2xl rounded-[32px] animate-pulse`}
              />
              
              <div className="relative">
                {/* Trophy icon animation */}
                <div className="flex justify-center mb-6">
                  <div className="relative">
                    <div className={`w-28 h-28 rounded-full bg-gradient-to-br ${newlyUnlockedAchievement.gradient} flex items-center justify-center animate-bounce shadow-2xl`}>
                      {/* Inner glow */}
                      <div className="absolute inset-2 rounded-full bg-white/20 blur-md" />
                      {React.createElement(newlyUnlockedAchievement.icon, {
                        className: "relative w-14 h-14 text-white drop-shadow-2xl",
                        strokeWidth: 2.5
                      })}
                    </div>
                    {/* Sparkle effects */}
                    <div className="absolute -top-3 -right-3 w-10 h-10">
                      <Star className="w-10 h-10 text-yellow-400 animate-spin-slow fill-yellow-400 drop-shadow-lg" />
                    </div>
                    <div className="absolute -bottom-3 -left-3 w-7 h-7">
                      <Star className="w-7 h-7 text-yellow-300 animate-ping fill-yellow-300 drop-shadow-lg" />
                    </div>
                    <div className="absolute top-0 -left-4 w-6 h-6">
                      <Sparkles className="w-6 h-6 text-white animate-pulse" />
                    </div>
                  </div>
                </div>

                {/* Text content */}
                <div className="text-center space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-center gap-2">
                      <Trophy className="w-6 h-6 text-yellow-500" />
                      <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                        Achievement Unlocked!
                      </h3>
                      <Trophy className="w-6 h-6 text-yellow-500" />
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                      Congratulations! You've earned a new badge! 🎉
                    </p>
                  </div>
                  
                  <div className={`inline-block px-8 py-4 rounded-2xl bg-gradient-to-r ${newlyUnlockedAchievement.gradient} shadow-xl transform hover:scale-105 transition-transform`}>
                    <p className="text-2xl font-black text-white drop-shadow-lg mb-1">
                      {newlyUnlockedAchievement.title}
                    </p>
                    <p className="text-sm text-white/90 font-semibold">
                      {newlyUnlockedAchievement.description}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-center gap-2 text-gray-600 dark:text-gray-300">
                    <div className="h-px w-12 bg-gradient-to-r from-transparent to-gray-300 dark:to-gray-600" />
                    <p className="text-sm font-bold">
                      Level {newlyUnlockedAchievement.unlockLevel} Reached
                    </p>
                    <div className="h-px w-12 bg-gradient-to-l from-transparent to-gray-300 dark:to-gray-600" />
                  </div>
                </div>

                {/* Close button */}
                <button
                  onClick={() => setNewlyUnlockedAchievement(null)}
                  className={`mt-6 w-full py-4 px-6 bg-gradient-to-r ${newlyUnlockedAchievement.gradient} text-white font-bold text-lg rounded-2xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200 shadow-xl`}
                >
                  Continue Learning! 🚀
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileScreen;

