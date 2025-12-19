import { doc, getDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

export interface ProgressStats {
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
  lastActiveDate: Timestamp;
  milestones: Array<{
    id: string;
    name: string;
    completedAt: Timestamp;
  }>;
}

// Curriculum milestones for progress calculation
const TOTAL_CURRICULUM_ACTIVITIES = 100; // Adjust based on your curriculum

/**
 * Calculate curriculum progress percentage from completed activities
 */
const calculateCurriculumProgress = (completedActivities: ProgressStats['completedActivities']): number => {
  const totalCompleted = 
    completedActivities.aiCalls +
    completedActivities.p2pCalls +
    completedActivities.audioStories +
    completedActivities.quizzes +
    completedActivities.roleplayScenarios;

  const progress = Math.min(100, Math.round((totalCompleted / TOTAL_CURRICULUM_ACTIVITIES) * 100));
  return progress;
};

/**
 * Calculate streak based on last active date
 */
const calculateStreak = (lastActiveDate: Timestamp): { currentStreak: number; isActiveToday: boolean } => {
  const now = new Date();
  const lastActive = lastActiveDate.toDate();

  // Reset to start of day for comparison
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const lastActiveStart = new Date(lastActive.getFullYear(), lastActive.getMonth(), lastActive.getDate());

  const daysDiff = Math.floor((todayStart.getTime() - lastActiveStart.getTime()) / (1000 * 60 * 60 * 24));

  if (daysDiff === 0) {
    // Active today - streak continues
    return { currentStreak: 0, isActiveToday: true }; // Will be incremented by caller
  } else if (daysDiff === 1) {
    // Active yesterday - streak continues
    return { currentStreak: 0, isActiveToday: false }; // Will be incremented by caller
  } else {
    // Streak broken (more than 1 day gap)
    return { currentStreak: 1, isActiveToday: false }; // Reset to 1
  }
};

/**
 * Check and award milestone if applicable
 */
const checkMilestone = (
  completedActivities: ProgressStats['completedActivities'],
  existingMilestones: ProgressStats['milestones']
): { id: string; name: string; completedAt: Timestamp } | null => {
  const totalCalls = completedActivities.aiCalls + completedActivities.p2pCalls;
  const totalActivities = 
    totalCalls +
    completedActivities.audioStories +
    completedActivities.quizzes +
    completedActivities.roleplayScenarios;

  // Define milestones
  const milestones = [
    { id: 'first_call', name: 'First Call Completed', threshold: 1, checkField: 'calls' },
    { id: '10_calls', name: '10 Calls Milestone', threshold: 10, checkField: 'calls' },
    { id: '50_calls', name: '50 Calls Milestone', threshold: 50, checkField: 'calls' },
    { id: '100_calls', name: '100 Calls Milestone', threshold: 100, checkField: 'calls' },
    { id: 'first_story', name: 'First Story Completed', threshold: 1, checkField: 'stories' },
    { id: '10_stories', name: '10 Stories Milestone', threshold: 10, checkField: 'stories' },
    { id: 'first_quiz', name: 'First Quiz Completed', threshold: 1, checkField: 'quizzes' },
    { id: '50_activities', name: '50 Activities Milestone', threshold: 50, checkField: 'total' },
    { id: '100_activities', name: '100 Activities Milestone', threshold: 100, checkField: 'total' }
  ];

  // Check each milestone
  for (const milestone of milestones) {
    const alreadyCompleted = existingMilestones.some(m => m.id === milestone.id);
    if (alreadyCompleted) continue;

    let count = 0;
    if (milestone.checkField === 'calls') count = totalCalls;
    else if (milestone.checkField === 'stories') count = completedActivities.audioStories;
    else if (milestone.checkField === 'quizzes') count = completedActivities.quizzes;
    else if (milestone.checkField === 'total') count = totalActivities;

    if (count >= milestone.threshold) {
      return {
        id: milestone.id,
        name: milestone.name,
        completedAt: Timestamp.now()
      };
    }
  }

  return null;
};

/**
 * Update progress stats after an activity completion
 */
export const updateProgressStats = async (
  userId: string,
  activityType: 'ai_call' | 'p2p_call' | 'audio_story' | 'quiz' | 'roleplay'
): Promise<void> => {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      console.warn('[progressStatsService] User document not found');
      return;
    }

    const data = userDoc.data();
    const currentStats: ProgressStats = data.progressStats || {
      curriculumProgress: 0,
      completedActivities: {
        aiCalls: 0,
        p2pCalls: 0,
        audioStories: 0,
        quizzes: 0,
        roleplayScenarios: 0
      },
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: Timestamp.now(),
      milestones: []
    };

    // Update completed activities count
    const updatedActivities = { ...currentStats.completedActivities };
    if (activityType === 'ai_call') updatedActivities.aiCalls += 1;
    else if (activityType === 'p2p_call') updatedActivities.p2pCalls += 1;
    else if (activityType === 'audio_story') updatedActivities.audioStories += 1;
    else if (activityType === 'quiz') updatedActivities.quizzes += 1;
    else if (activityType === 'roleplay') updatedActivities.roleplayScenarios += 1;

    // Calculate curriculum progress
    const curriculumProgress = calculateCurriculumProgress(updatedActivities);

    // Update streak
    const { currentStreak, isActiveToday } = calculateStreak(currentStats.lastActiveDate);
    const newStreak = isActiveToday ? currentStats.currentStreak : currentStreak + 1;
    const longestStreak = Math.max(newStreak, currentStats.longestStreak);

    // Check for new milestone
    const newMilestone = checkMilestone(updatedActivities, currentStats.milestones);
    const updatedMilestones = newMilestone 
      ? [...currentStats.milestones, newMilestone]
      : currentStats.milestones;

    // Update Firestore
    await updateDoc(userRef, {
      'progressStats.curriculumProgress': curriculumProgress,
      'progressStats.completedActivities': updatedActivities,
      'progressStats.currentStreak': newStreak,
      'progressStats.longestStreak': longestStreak,
      'progressStats.lastActiveDate': Timestamp.now(),
      'progressStats.milestones': updatedMilestones
    });

    console.log('[progressStatsService] Updated progress stats:', {
      curriculumProgress,
      completedActivities: updatedActivities,
      currentStreak: newStreak,
      longestStreak,
      newMilestone: newMilestone?.name || 'none'
    });
  } catch (error) {
    console.error('[progressStatsService] Failed to update progress stats:', error);
    throw error;
  }
};

/**
 * Get progress stats from user profile
 */
export const getProgressStats = async (userId: string): Promise<ProgressStats | null> => {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      return null;
    }

    const data = userDoc.data();
    return data.progressStats || null;
  } catch (error) {
    console.error('[progressStatsService] Failed to get progress stats:', error);
    return null;
  }
};

/**
 * Initialize progress stats for new user
 */
export const initializeProgressStats = (): ProgressStats => {
  return {
    curriculumProgress: 0,
    completedActivities: {
      aiCalls: 0,
      p2pCalls: 0,
      audioStories: 0,
      quizzes: 0,
      roleplayScenarios: 0
    },
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: Timestamp.now(),
    milestones: []
  };
};
