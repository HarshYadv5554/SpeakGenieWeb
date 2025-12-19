import { useEffect, useState, lazy, Suspense } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { WebRTCProvider } from './contexts/WebRTCContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { NavigationProvider, useNavigation } from './contexts/NavigationContext';
import { TutorialProvider } from './contexts/TutorialContext';
import TutorialOverlay from './components/TutorialOverlay';
import type { AppScreen } from './services/navigationService';
import { signOut } from 'firebase/auth';
import { auth, db } from './firebase/config';
import { doc, getDoc } from 'firebase/firestore';
import { appTimeTracker } from './services/appTimeTracker';
import { notificationService } from './services/notificationService';

// Eagerly load critical screens for initial render
import SplashScreen from './components/screens/SplashScreen';
import AuthScreen from './components/screens/AuthScreen';
import HomeScreen from './components/screens/HomeScreen';

// Lazy load all other screens to reduce initial bundle size
const UserOnboarding = lazy(() => import('./components/screens/UserOnboarding'));
const LearnScreen = lazy(() => import('./components/screens/LearnScreen'));
const RoleplayScreen = lazy(() => import('./components/screens/RoleplayScreen'));
const AIChatbot = lazy(() => import('./components/screens/AIChatbot'));
const WordMeaning = lazy(() => import('./components/screens/WordMeaning'));
const VoiceSettings = lazy(() => import('./components/screens/VoiceSettings'));
const FixGrammar = lazy(() => import('./components/screens/FixGrammar'));
const AudioBookScreen = lazy(() => import('./components/screens/AudioBookScreen'));
const StoriesScreen = lazy(() => import('./components/screens/StoriesScreen'));
const StoriesViewMoreScreen = lazy(() => import('./components/screens/StoriesViewMoreScreen'));
const CustomerSupportScreen = lazy(() => import('./components/screens/CustomerSupportScreen'));
const CallScreen = lazy(() => import('./components/screens/CallScreen'));
const ProfileScreen = lazy(() => import('./components/screens/ProfileScreen'));
const ReportScreen = lazy(() => import('./components/screens/ReportScreen'));
const SettingsScreen = lazy(() => import('./components/screens/SettingsScreen'));
const PersonalInfoScreen = lazy(() => import('./components/screens/PersonalInfoScreen'));
const EnglishLevelScreen = lazy(() => import('./components/screens/EnglishLevelScreen'));
const NativeLanguageScreen = lazy(() => import('./components/screens/NativeLanguageScreen'));
const AlarmSettingsScreen = lazy(() => import('./components/screens/AlarmSettingsScreen'));
const LeaderboardScreen = lazy(() => import('./components/screens/LeaderboardScreen'));
const CallWithDoraemon = lazy(() => import('./components/screens/CallWithDoraemon'));
const CallWithShinchan = lazy(() => import('./components/screens/CallWithShinchan'));
const CallWithSpiderman = lazy(() => import('./components/screens/CallWithSpiderman'));
const CallWithViratKohli = lazy(() => import('./components/screens/CallWithViratKohli'));
const CallWithShashiTharoor = lazy(() => import('./components/screens/CallWithShashiTharoor'));
const AICallScreen = lazy(() => import('./components/screens/AICallScreen'));
const CallFeedbackScreen = lazy(() => import('./components/screens/CallFeedbackScreen'));
const MembershipFlow = lazy(() => import('./components/screens/MembershipFlow'));
const Quiz = lazy(() => import('./components/screens/Quiz'));
const VideoRecommendations = lazy(() => import('./components/screens/VideoRecommendations'));
const AllAICallsScreen = lazy(() => import('./components/screens/AllAICallsScreen'));
const AllHumanCallsScreen = lazy(() => import('./components/screens/AllHumanCallsScreen'));
const WordGamesScreen = lazy(() => import('./components/screens/WordGamesScreen'));
const SentenceBuilderScreen = lazy(() => import('./components/screens/SentenceBuilderScreen'));
const ReadingComprehensionScreen = lazy(() => import('./components/screens/ReadingComprehensionScreen'));
const StoryCreatorScreen = lazy(() => import('./components/screens/StoryCreatorScreen'));
const PhonicsScreen = lazy(() => import('./components/screens/PhonicsScreen'));
const InteractiveVideoLearningScreen = lazy(() => import('./components/screens/InteractiveVideoLearningScreen'));

function AppContent() {
  const { user, userProfile, loading, isNewUser, setIsNewUser, refreshUserProfile } = useAuth();
  const { currentScreen, previousScreen, navigateTo, setPreviousScreen } = useNavigation();
  const [showSplash, setShowSplash] = useState(true);
  const [splashFading, setSplashFading] = useState(false);
  const [shouldShowOnboarding, setShouldShowOnboarding] = useState<boolean>(false);
  const skipAuth = import.meta.env.VITE_SKIP_AUTH === 'true';

  const handleUserOnboardingComplete = async () => {
    // After user completes onboarding, refresh profile and set isNewUser to false
    await refreshUserProfile();
    setIsNewUser(false);
    setShouldShowOnboarding(false);
    navigateTo('home', { replace: true });
  };

  const handleNavigation = (screen: AppScreen) => {
    navigateTo(screen);
  };

  // Start/stop app time tracking as auth state changes
  useEffect(() => {
    const uid = user?.uid;
    if (uid) {
      appTimeTracker.start(uid);

      // Load and start alarm notifications
      const loadAlarmSettings = async () => {
        try {
          const userRef = doc(db, 'users', uid);
          const docSnap = await getDoc(userRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            const alarmSettings = data.alarmSettings;
            if (alarmSettings) {
              await notificationService.startAlarms(alarmSettings);
            }
          }
        } catch (error) {
          console.error('Error loading alarm settings:', error);
        }
      };

      loadAlarmSettings();

      return () => {
        appTimeTracker.stop();
        notificationService.stopAllAlarms();
      };
    }
    appTimeTracker.stop();
    notificationService.stopAllAlarms();
  }, [user?.uid]);

  if (loading && !skipAuth) {
    return (
      <div className="h-screen bg-gradient-to-b from-green-400 to-green-500 flex items-center justify-center w-full">
        <div className="text-white text-lg sm:text-xl lg:text-2xl">Loading...</div>
      </div>
    );
  }

  const handleSplashComplete = () => {
    setSplashFading(true);
    setTimeout(() => {
      setShowSplash(false);
      setSplashFading(false);
    }, 500); // 500ms fade duration
  };

  // Show splash screen first for unauthenticated users
  if (!skipAuth && !user && showSplash) {
    return (
      <div className={`transition-opacity duration-500 ${splashFading ? 'opacity-0' : 'opacity-100'}`}>
        <SplashScreen onComplete={handleSplashComplete} />
      </div>
    );
  }

  const handleAuthSuccess = async (isNewUserFlag: boolean, fromGetStarted?: boolean) => {
    if (isNewUserFlag) {
      setIsNewUser(true);
    }

    // If user came from "Get Started" flow, always show onboarding
    if (fromGetStarted) {
      setShouldShowOnboarding(true);
    }

    await refreshUserProfile().catch(error => {
      if (import.meta.env.DEV) {
        console.error('Error refreshing user profile after auth success:', error);
      }
    });
  };

  const handleSignOut = async () => {
    appTimeTracker.stop();
    await signOut(auth).catch(error => {
      if (import.meta.env.DEV) {
        console.error('Error signing out:', error);
      }
    });
    setShouldShowOnboarding(false);
    navigateTo('home', { replace: true });
  };

  const profileLoading = user && userProfile === undefined;

  if (profileLoading) {
    return (
      <div className="h-screen bg-gradient-to-b from-green-400 to-green-500 flex items-center justify-center w-full">
        <div className="text-white text-lg sm:text-xl lg:text-2xl">Loading profile...</div>
      </div>
    );
  }

  if (!skipAuth && !user) {
    return (
      <div className="animate-fade-in">
        <AuthScreen onAuthSuccess={handleAuthSuccess} />
      </div>
    );
  }

  // Show onboarding if:
  // 1. User came from "Get Started" flow (shouldShowOnboarding is true)
  // 2. User is new (isNewUser is true)
  // 3. User profile doesn't exist (userProfile === null)
  // 4. User profile exists but hasn't completed onboarding (!userProfile.hasCompletedOnboarding)
  if (!skipAuth && (shouldShowOnboarding || isNewUser || userProfile === null || (userProfile && !userProfile.hasCompletedOnboarding))) {
    return (
      <Suspense fallback={
        <div className="h-screen bg-gradient-to-b from-green-400 to-green-500 flex items-center justify-center w-full">
          <div className="text-white text-lg sm:text-xl lg:text-2xl">Loading...</div>
        </div>
      }>
        <UserOnboarding onComplete={handleUserOnboardingComplete} />
      </Suspense>
    );
  }

  // Show main app screens for existing users
  const renderScreen = () => {
    switch (currentScreen) {
      case 'learn':
        return <LearnScreen
          onNavigate={handleNavigation}
          onOpenAIChatbot={() => navigateTo('ai-chatbot')}
          onOpenFixGrammar={() => navigateTo('fix-grammar')}
          onOpenRoleplay={() => navigateTo('roleplay')}
          onOpenWordMeaning={() => navigateTo('word-meaning')}
          onOpenQuizGenerator={() => navigateTo('quiz-generator')}
          onOpenWordGames={() => navigateTo('word-games')}
          onOpenSentenceBuilder={() => navigateTo('sentence-builder')}
          onOpenReadingComprehension={() => navigateTo('reading-comprehension')}
          onOpenStoryCreator={() => navigateTo('story-creator')}
          onOpenPhonics={() => navigateTo('phonics')}
        />;
      case 'roleplay':
        return <RoleplayScreen
          onBack={() => navigateTo('learn')}
          onOpenSettings={() => {
            setPreviousScreen('roleplay');
            navigateTo('voice-settings');
          }}
        />;
      case 'ai-chatbot':
        return <AIChatbot
          onBack={() => navigateTo('learn')}
          onOpenSettings={() => {
            setPreviousScreen('ai-chatbot');
            navigateTo('voice-settings');
          }}
        />;
      case 'word-meaning':
        return <WordMeaning
          onBack={() => navigateTo('learn')}
          onOpenSettings={() => {
            setPreviousScreen('word-meaning');
            navigateTo('voice-settings');
          }}
        />;
      case 'word-games':
        return <WordGamesScreen onBack={() => navigateTo('learn')} />;
      case 'sentence-builder':
        return <SentenceBuilderScreen onBack={() => navigateTo('learn')} />;
      case 'reading-comprehension':
        return <ReadingComprehensionScreen onBack={() => navigateTo('learn')} />;
      case 'story-creator':
        return <StoryCreatorScreen onBack={() => navigateTo('learn')} />;
      case 'phonics':
        return <PhonicsScreen onBack={() => navigateTo('learn')} />;
      case 'voice-settings':
        return <VoiceSettings onBack={() => previousScreen ? navigateTo(previousScreen) : navigateTo('learn')} />;
      case 'fix-grammar':
        return <FixGrammar
          onBack={() => navigateTo('learn')}
          onOpenSettings={() => {
            setPreviousScreen('fix-grammar');
            navigateTo('voice-settings');
          }}
        />;
      case 'home':
        return <HomeScreen userName={userProfile?.firstName} onNavigate={handleNavigation} />;
      case 'call':

        return <CallScreen onNavigate={handleNavigation} />;

      case 'profile':
        return (
          <ProfileScreen
            onNavigate={(screen) => {
              if (screen === 'personal-info') {
                navigateTo('personal-info');
              } else {
                handleNavigation(screen);
              }
            }}
            onOpenReport={() => navigateTo('report')}
            onOpenSettings={() => navigateTo('settings')}
            onOpenLeaderboard={() => navigateTo('leaderboard')}
          />
        );
      case 'report':
        return <ReportScreen onBack={() => navigateTo('profile')} />;
      case 'settings':
        return (
          <SettingsScreen
            onBack={() => navigateTo('profile')}
            onOpenPersonalInfo={() => navigateTo('personal-info')}
            onOpenEnglishLevel={() => navigateTo('english-level')}
            onOpenNativeLanguage={() => navigateTo('native-language')}
            onOpenAlarmSettings={() => navigateTo('alarm-settings')}
            onOpenMembership={() => navigateTo('membership')}
            onLogout={handleSignOut}
          />
        );
      case 'personal-info':
        return <PersonalInfoScreen onBack={() => navigateTo('profile')} />;
      case 'english-level':
        return <EnglishLevelScreen onBack={() => navigateTo('settings')} />;
      case 'native-language':
        return <NativeLanguageScreen onBack={() => navigateTo('settings')} />;
      case 'alarm-settings':
        return <AlarmSettingsScreen onBack={() => navigateTo('settings')} />;
      case 'leaderboard':
        return <LeaderboardScreen onBack={() => navigateTo('profile')} />;
      case 'call-doraemon':
        return <CallWithDoraemon onBack={() => navigateTo('home')} />;
      case 'call-shinchan':
        return <CallWithShinchan onBack={() => navigateTo('home')} />;
      case 'call-spiderman':
        return <CallWithSpiderman onBack={() => navigateTo('home')} />;
      case 'call-virat-kohli':
        return <CallWithViratKohli onBack={() => navigateTo('home')} />;
      case 'call-shashi-tharoor':
        return <CallWithShashiTharoor onBack={() => navigateTo('home')} />;
      case 'call-fallback':
        return <AICallScreen characterId="fallback" onBack={() => navigateTo('call')} />;
      case 'call-feedback':
        return <CallFeedbackScreen onNavigate={handleNavigation} />;
      case 'audiobook':
        return <AudioBookScreen
          onBack={() => navigateTo('home')}
          bookTitle="Book Title"
          bookImage="/default-book.png"
        />;
      case 'stories':
        return <StoriesScreen
          onBack={() => navigateTo('home')}
          onNavigate={(screen) => {
            if (screen === 'stories-view-more') {
              navigateTo('stories-view-more');
            }
          }}
        />;
      case 'stories-view-more':
        return <StoriesViewMoreScreen onBack={() => navigateTo('stories')} />;
      case 'membership':
        return <MembershipFlow
          onBack={() => navigateTo('home')}
          onComplete={() => navigateTo('home')}
          initialScreen="plan"
        />;
      case 'membership-manage':
        return <MembershipFlow
          onBack={() => navigateTo('profile')}
          onComplete={() => navigateTo('profile')}
          initialScreen="manage"
        />;
      case 'membership-profile':
        return <MembershipFlow
          onBack={() => navigateTo('profile')}
          onComplete={() => navigateTo('profile')}
          initialScreen="plan"
        />;
      case 'customer-support':
        return <CustomerSupportScreen onBack={() => navigateTo('profile')} />;
      case 'quiz-generator':
        return <Quiz onBack={() => navigateTo('learn')} />;
      case 'video-recommendations':
        return <VideoRecommendations onBack={() => navigateTo('home')} />;
      case 'all-ai-calls':
        return <AllAICallsScreen
          onBack={() => navigateTo('home')}
          onNavigate={handleNavigation}
        />;
      case 'all-human-calls':
        return <AllHumanCallsScreen
          onBack={() => navigateTo('home')}
          onNavigate={handleNavigation}
        />;
      case 'interactive-video-learning':
        return <InteractiveVideoLearningScreen
          onBack={() => navigateTo('home')}
        />;
      default:
        return <HomeScreen userName={userProfile?.firstName} onNavigate={handleNavigation} />;
    }
  };

  return (
    <div className="min-h-screen bg-white overflow-x-hidden w-full relative">
      <Suspense fallback={
        <div className="h-screen bg-gradient-to-b from-green-400 to-green-500 flex items-center justify-center w-full">
          <div className="text-white text-lg sm:text-xl lg:text-2xl">Loading...</div>
        </div>
      }>
        {renderScreen()}
      </Suspense>
      <TutorialOverlay onNavigate={handleNavigation} />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <TutorialProvider>
          <WebRTCProvider>
            <NavigationProvider initialScreen="home">
              <AppContent />
            </NavigationProvider>
          </WebRTCProvider>
        </TutorialProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
