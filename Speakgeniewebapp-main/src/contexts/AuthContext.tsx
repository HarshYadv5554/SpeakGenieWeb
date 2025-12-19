import { createContext, useContext, useEffect, useState } from 'react';
import { type User, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, Timestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

interface UserXP {
  total: number;
  level: number;
  currentLevelXP: number;
  nextLevelXP: number;
  lastUpdated?: Timestamp | Date;
}

interface XPBreakdown {
  aiCalling: number;
  p2pCalling: number;
  audioStories: number;
  quizzes: number;
  other: number;
}

interface ActivityDetails {
  // Activity-specific metadata (not canonical duration - see parent ActivityHistoryEntry.duration)
  characterName?: string;
  storyId?: string;
  quizTopic?: string;
  correctAnswers?: number;  // For quizzes (number of correct answers)
  callDuration?: number;    // Metadata: call duration in seconds (mapped to parent.duration)
  duration?: number;        // Metadata: non-call activity duration in seconds (mapped to parent.duration)
}

interface ActivityHistoryEntry {
  type: 'ai_call' | 'p2p_call' | 'audio_story' | 'quiz' | 'other';
  xpEarned: number;
  duration?: number;              // CANONICAL: Total duration in seconds (source of truth)
  questionsAnswered?: number;
  timestamp: Timestamp | Date;
  activityDetails: ActivityDetails; // Metadata only - duration fields here are for reference
}

interface SpeakingStats {
  overallAccuracy: number;
  averageScores: {
    fluency: number;
    pronunciation: number;
    vocabulary: number;
    confidence: number;
    overall: number;
  };
  totalCallsCompleted: number;
  totalCallDuration: number;
  lastCallDate: Timestamp | Date | null;
  categoryScores: {
    vocabulary: number;
    grammar: number;
    pronunciation: number;
    listening: number;
  };
}

interface ProgressStats {
  curriculumProgress: number;
  completedActivities: {
    aiCalls: number;
    p2pCalls: number;
    audioStories: number;
    quizzes: number;
    roleplayScenarios: number;
  };
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: Timestamp | Date | null;
  milestones: Array<{
    id: string;
    name: string;
    completedAt: Timestamp | Date;
  }>;
}

export interface UserProfile {
  name?: string;
  age?: string;
  level?: string;
  interests?: string[];
  hasCompletedOnboarding?: boolean;
  grade?: string;
  phoneNumber?: string;
  firstName?: string;
  schoolName?: string;
  schoolBoard?: string;
  gender?: string;
  birthYear?: string;
  englishLevel?: 'beginner' | 'intermediate' | 'advanced';
  nativeLanguage?: string;
  totalTimeMs?: number;
  avatar?: string;

  // AI Voice Preferences
  aiVoicePreferences?: {
    pipeline: 'geminiLive' | 'sttLlmTts';
    accentCode?: string; // Legacy - for backward compatibility
    languageCode?: string; // e.g. 'en-US', 'en-GB', 'en-IN', 'en-AU', 'hi-IN'
  };

  // XP and Progress Tracking
  xp?: UserXP;
  xpBreakdown?: XPBreakdown;
  activityHistory?: ActivityHistoryEntry[];

  // Speaking Performance
  speakingStats?: SpeakingStats;

  // Progress Tracking
  progressStats?: ProgressStats;
}

import { getAssetUrl } from '../utils/assetUrl';

// Helper function to get default avatar based on gender
export const getDefaultAvatar = (gender?: string): string => {
  if (gender === 'male') {
    return getAssetUrl('images/Profile/boy_default.png');
  } else if (gender === 'female') {
    return getAssetUrl('images/Profile/Mask Group.png');
  }
  // Default fallback
  return getAssetUrl('images/Profile/boy_default.png');
};

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null | undefined;
  loading: boolean;
  isNewUser: boolean;
  setIsNewUser: (value: boolean) => void;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [isNewUser, setIsNewUser] = useState(false);
  const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true';

  const refreshUserProfile = async () => {
    if (user) {
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const profile = userDoc.data() as UserProfile;
          setUserProfile(profile);

          // Check if onboarding is completed
          const needsOnboarding = !profile.hasCompletedOnboarding;
          setIsNewUser(needsOnboarding);
        } else {
          setUserProfile(null);
          setIsNewUser(true);
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
        setUserProfile(undefined);
      }
    }
  };

  useEffect(() => {
    if (isDemoMode) {
      // In demo mode, read a fake user from localStorage and bypass Firebase entirely
      const stored = localStorage.getItem('speakgenie_demo_user');
      if (stored) {
        const parsed = JSON.parse(stored) as { uid: string; phoneNumber?: string };
        // Minimal shim to satisfy "user" checks in app without real Firebase user object
        const demoUser = { uid: parsed.uid } as unknown as User;
        setUser(demoUser);
        // No Firestore in demo: force onboarding for new demo users
        setUserProfile(null);
        setIsNewUser(true);
      } else {
        setUser(null);
        setUserProfile(undefined);
        setIsNewUser(false);
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);

      if (user) {
        // Check if user profile exists in Firestore
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            const profile = userDoc.data() as UserProfile;
            setUserProfile(profile);

            // User needs onboarding if profile doesn't exist OR hasCompletedOnboarding is false
            const needsOnboarding = !profile.hasCompletedOnboarding;
            setIsNewUser(needsOnboarding);
          } else {
            setUserProfile(null);
            setIsNewUser(true);
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
          setUserProfile(undefined);
        }
      } else {
        setUserProfile(undefined);
        setIsNewUser(false);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, [isDemoMode]);

  const value = {
    user,
    userProfile,
    loading,
    isNewUser,
    setIsNewUser,
    refreshUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};