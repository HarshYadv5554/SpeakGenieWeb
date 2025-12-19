/**
 * useXP Hook
 *
 * React hook for easy XP operations in components.
 * Provides convenient methods to award XP for different activities.
 */

import { useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  awardAICallXP,
  awardP2PCallXP,
  awardAudioStoryXP,
  awardQuizXP
} from '../services/xpService';

export interface UseXPReturn {
  /**
   * Award XP for AI call completion
   * @param durationSeconds Call duration in seconds
   * @param characterName Character name (e.g., "Doraemon", "Shinchan")
   */
  awardAICall: (durationSeconds: number, characterName: string) => Promise<void>;

  /**
   * Award XP for P2P call completion
   * @param durationSeconds Call duration in seconds
   */
  awardP2PCall: (durationSeconds: number) => Promise<void>;

  /**
   * Award XP for audio story listening
   * @param storyId Story identifier
   * @param durationSeconds Optional listening duration in seconds
   */
  awardAudioStory: (storyId: string, durationSeconds?: number) => Promise<void>;

  /**
   * Award XP for quiz completion
   * @param correctAnswers Number of correct answers
   * @param quizTopic Optional quiz topic/name
   */
  awardQuiz: (correctAnswers: number, quizTopic?: string) => Promise<void>;

  /**
   * Current user's XP data (from AuthContext)
   */
  userXP: {
    total: number;
    level: number;
    currentLevelXP: number;
    nextLevelXP: number;
  } | null;

  /**
   * Current user's XP breakdown by activity type (from AuthContext)
   */
  xpBreakdown: {
    aiCalling: number;
    p2pCalling: number;
    audioStories: number;
    quizzes: number;
    other: number;
  } | null;
}

/**
 * Hook to award XP for various activities
 * Automatically uses the current authenticated user
 */
export function useXP(): UseXPReturn {
  const { user, userProfile, refreshUserProfile } = useAuth();

  const awardAICall = useCallback(
    async (durationSeconds: number, characterName: string) => {
      if (!user?.uid) return;
      await awardAICallXP(user.uid, durationSeconds, characterName);
      await refreshUserProfile();
    },
    [user?.uid, refreshUserProfile]
  );

  const awardP2PCall = useCallback(
    async (durationSeconds: number) => {
      if (!user?.uid) return;
      await awardP2PCallXP(user.uid, durationSeconds);
      await refreshUserProfile();
    },
    [user?.uid, refreshUserProfile]
  );

  const awardAudioStory = useCallback(
    async (storyId: string, durationSeconds?: number) => {
      if (!user?.uid) return;
      await awardAudioStoryXP(user.uid, storyId, durationSeconds);
      await refreshUserProfile();
    },
    [user?.uid, refreshUserProfile]
  );

  const awardQuiz = useCallback(
    async (correctAnswers: number, quizTopic?: string) => {
      if (!user?.uid) return;
      await awardQuizXP(user.uid, correctAnswers, undefined, quizTopic);
      await refreshUserProfile();
    },
    [user?.uid, refreshUserProfile]
  );

  // Extract XP data from user profile
  const userXP = userProfile?.xp
    ? {
        total: userProfile.xp.total || 0,
        level: userProfile.xp.level || 1,
        currentLevelXP: userProfile.xp.currentLevelXP || 0,
        nextLevelXP: userProfile.xp.nextLevelXP || 100
      }
    : null;

  const xpBreakdown = userProfile?.xpBreakdown
    ? {
        aiCalling: userProfile.xpBreakdown.aiCalling || 0,
        p2pCalling: userProfile.xpBreakdown.p2pCalling || 0,
        audioStories: userProfile.xpBreakdown.audioStories || 0,
        quizzes: userProfile.xpBreakdown.quizzes || 0,
        other: userProfile.xpBreakdown.other || 0
      }
    : null;

  return {
    awardAICall,
    awardP2PCall,
    awardAudioStory,
    awardQuiz,
    userXP,
    xpBreakdown
  };
}
