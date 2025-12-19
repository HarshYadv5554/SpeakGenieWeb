/**
 * XP Service
 *
 * Handles XP calculation, validation, and saving to Firestore.
 * Implements the XP rules defined in the requirements:
 * - Audio/Speaking Activities (Calls): 1 XP per 10 seconds (rounded up)
 * - Audio Story Completion: Flat 40 XP per story
 * - Quiz Activities: 5 XP per correct answer
 * - Weekly Leaderboard: Tracks XP per week (resets every Sunday)
 */

import { doc, updateDoc, arrayUnion, serverTimestamp, getDoc, setDoc, Timestamp, FieldValue } from 'firebase/firestore';
import { db } from '../firebase/config';
import { calculateLevel } from '../utils/levelCalculator';

export type ActivityType = 'ai_call' | 'p2p_call' | 'audio_story' | 'quiz' | 'word_game' | 'sentence_builder' | 'reading_comprehension' | 'story_creator' | 'phonics' | 'other';

export interface ActivityDetails {
  // Activity-specific metadata (not canonical duration - see parent XPActivityEntry.duration)
  characterName?: string;  // For AI calls (e.g., "Doraemon", "Shinchan")
  storyId?: string;         // For audio stories
  quizTopic?: string;       // For quizzes
  correctAnswers?: number;  // For quizzes (number of correct answers)
  callDuration?: number;    // Metadata: call duration in seconds (mapped to parent.duration)
  duration?: number;        // Metadata: non-call activity duration in seconds (mapped to parent.duration)
}

export interface XPActivityEntry {
  type: ActivityType;
  xpEarned: number;
  duration?: number;              // CANONICAL: Total duration in seconds (for time-based activities)
  questionsAnswered?: number;     // For quiz activities
  timestamp: Timestamp | FieldValue | number; // Firestore timestamp or Date.now()
  activityDetails: ActivityDetails; // Metadata only - duration fields here are mapped to parent.duration
}

export interface XPBreakdown {
  aiCalling: number;
  p2pCalling: number;
  audioStories: number;
  quizzes: number;
  wordGames: number;
  sentenceBuilder: number;
  readingComprehension: number;
  storyCreator: number;
  phonics: number;
  other: number;
}

export interface UserXP {
  total: number;
  level: number;
  currentLevelXP: number;
  nextLevelXP: number;
  lastUpdated: Timestamp | FieldValue; // Firestore timestamp
}

const MAX_ACTIVITY_HISTORY = 100;

/**
 * Get the start of the current week (Sunday) as YYYY-MM-DD
 * Used as the key for weekly XP tracking
 */
function getWeekStart(): string {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 (Sunday) to 6 (Saturday)
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - dayOfWeek);
  weekStart.setHours(0, 0, 0, 0);
  return weekStart.toISOString().split('T')[0];
}

/**
 * Calculate XP for time-based activities (calls only)
 * Rules: 1 XP per 10 seconds, minimum 10 seconds, always round UP
 */
export function calculateTimeBasedXP(durationSeconds: number): number {
  if (durationSeconds < 1) {
    return 0; // No XP for activities less than 1 second
  }
  // 1 XP per 10 seconds, round up
  return Math.ceil(durationSeconds / 10);
}

/**
 * Calculate XP for quiz activities
 * Rules: 5 XP per CORRECT answer
 */
export function calculateQuizXP(correctAnswers: number): number {
  return Math.max(0, correctAnswers * 5);
}

/**
 * Calculate XP for audio story completion
 * Rules: Flat 40 XP per story completed (regardless of duration)
 */
export function calculateAudioStoryXP(): number {
  return 40;
}

/**
 * Map activity type to breakdown field name
 */
function getBreakdownKey(activityType: ActivityType): keyof XPBreakdown {
  const mapping: Record<ActivityType, keyof XPBreakdown> = {
    'ai_call': 'aiCalling',
    'p2p_call': 'p2pCalling',
    'audio_story': 'audioStories',
    'quiz': 'quizzes',
    'word_game': 'wordGames',
    'sentence_builder': 'sentenceBuilder',
    'reading_comprehension': 'readingComprehension',
    'story_creator': 'storyCreator',
    'phonics': 'phonics',
    'other': 'other'
  };
  return mapping[activityType] || 'other';
}

/**
 * Internal helper to save XP to Firestore
 */
async function saveXPToFirestore(
  userId: string,
  activityType: ActivityType,
  xpEarned: number,
  activityDetails: ActivityDetails
): Promise<void> {
  const userRef = doc(db, 'users', userId);

  // Get current user data to check if XP fields exist
  const userSnap = await getDoc(userRef);
  const userData = userSnap.data();

  // Initialize XP fields if they don't exist
  if (!userData?.xp) {
    await setDoc(
      userRef,
      {
        xp: {
          total: 0,
          level: 1,
          currentLevelXP: 0,
          nextLevelXP: 100,
          lastUpdated: serverTimestamp()
        },
        xpBreakdown: {
          aiCalling: 0,
          p2pCalling: 0,
          audioStories: 0,
          quizzes: 0,
          wordGames: 0,
          sentenceBuilder: 0,
          readingComprehension: 0,
          storyCreator: 0,
          phonics: 0,
          other: 0
        },
        activityHistory: []
      },
      { merge: true }
    );
  }

  // Get updated user data
  const updatedSnap = await getDoc(userRef);
  const currentData = updatedSnap.data();

  const currentTotalXP = currentData?.xp?.total || 0;
  const newTotalXP = currentTotalXP + xpEarned;

  // Calculate new level info
  const levelInfo = calculateLevel(newTotalXP);

  // Update XP breakdown
  const currentBreakdown: XPBreakdown = currentData?.xpBreakdown || {
    aiCalling: 0,
    p2pCalling: 0,
    audioStories: 0,
    quizzes: 0,
    wordGames: 0,
    sentenceBuilder: 0,
    readingComprehension: 0,
    storyCreator: 0,
    phonics: 0,
    other: 0
  };

  const breakdownKey = getBreakdownKey(activityType);
  const updatedBreakdown = {
    ...currentBreakdown,
    [breakdownKey]: (currentBreakdown[breakdownKey] || 0) + xpEarned
  };

  // Create activity history entry
  const activityEntry: XPActivityEntry = {
    type: activityType,
    xpEarned,
    timestamp: Date.now(),
    activityDetails
  };

  // Map duration from activityDetails (prioritize specific fields)
  if (activityDetails.callDuration !== undefined) {
    activityEntry.duration = activityDetails.callDuration;
  } else if (activityDetails.duration !== undefined) {
    activityEntry.duration = activityDetails.duration;
  }

  if (activityType === 'quiz') {
    // Store actual number of correct answers, not XP
    // If correctAnswers passed in activityDetails, use it; otherwise compute from XP
    activityEntry.questionsAnswered = activityDetails.correctAnswers ?? (xpEarned / 5);
  }

  // Get current activity history
  const currentHistory: XPActivityEntry[] = currentData?.activityHistory || [];

  // Update weekly XP tracking
  const weekStart = getWeekStart();
  const currentWeeklyXP: Record<string, number> = currentData?.weeklyXP || {};
  const updatedWeeklyXP = {
    ...currentWeeklyXP,
    [weekStart]: (currentWeeklyXP[weekStart] || 0) + xpEarned
  };

  // Prepare update data
  const updateData = {
    xp: {
      total: newTotalXP,
      level: levelInfo.level,
      currentLevelXP: levelInfo.currentLevelXP,
      nextLevelXP: levelInfo.nextLevelXP,
      lastUpdated: serverTimestamp()
    },
    xpBreakdown: updatedBreakdown,
    weeklyXP: updatedWeeklyXP,
    activityHistory: currentHistory.length >= MAX_ACTIVITY_HISTORY
      ? [...currentHistory.slice(-(MAX_ACTIVITY_HISTORY - 1)), activityEntry]
      : arrayUnion(activityEntry)
  };

  // Save to Firestore
  await updateDoc(userRef, updateData);
}

/**
 * Award XP to a user and save to Firestore
 */
export async function awardXP(
  userId: string,
  activityType: ActivityType,
  xpEarned: number,
  activityDetails: ActivityDetails = {}
): Promise<void> {
  if (!userId || xpEarned <= 0) {
    return;
  }

  try {
    await saveXPToFirestore(userId, activityType, xpEarned, activityDetails);
  } catch (error: unknown) {
    const err = error as { code?: string; message?: string };
    console.error('Failed to award XP:', err?.code, err?.message);
    // Don't throw - XP award failures should not block user flow
  }
}

/**
 * Award XP for AI call completion
 */
export async function awardAICallXP(
  userId: string,
  durationSeconds: number,
  characterName: string
): Promise<void> {
  const xp = calculateTimeBasedXP(durationSeconds);
  if (xp > 0) {
    await awardXP(userId, 'ai_call', xp, {
      characterName,
      callDuration: durationSeconds
    });
  }
}

/**
 * Award XP for P2P call completion
 */
export async function awardP2PCallXP(
  userId: string,
  durationSeconds: number
): Promise<void> {
  const xp = calculateTimeBasedXP(durationSeconds);
  if (xp > 0) {
    await awardXP(userId, 'p2p_call', xp, {
      callDuration: durationSeconds
    });
  }
}

/**
 * Award XP for audio story completion
 */
export async function awardAudioStoryXP(
  userId: string,
  storyId: string,
  durationSeconds?: number
): Promise<void> {
  const xp = calculateAudioStoryXP();
  await awardXP(userId, 'audio_story', xp, {
    storyId,
    duration: durationSeconds
  });
}

/**
 * Award XP for quiz completion
 */
export async function awardQuizXP(
  userId: string,
  correctAnswers: number,
  _totalQuestions?: number,
  quizTopic?: string
): Promise<void> {
  const xp = calculateQuizXP(correctAnswers);
  if (xp > 0) {
    await awardXP(userId, 'quiz', xp, {
      quizTopic,
      correctAnswers  // Pass actual correct answer count
    });
  }
}

/**
 * Award XP for word game completion
 */
export async function awardWordGameXP(
  userId: string,
  gameType: string,
  wordsCompleted?: number
): Promise<void> {
  const baseXP = 10;
  const bonusXP = wordsCompleted ? Math.floor(wordsCompleted / 5) : 0; // 1 bonus XP per 5 words
  const totalXP = baseXP + bonusXP;
  if (totalXP > 0) {
    await awardXP(userId, 'word_game', totalXP, {
      quizTopic: gameType
    });
  }
}

/**
 * Award XP for sentence builder exercise
 */
export async function awardSentenceBuilderXP(
  userId: string,
  sentencesCompleted: number
): Promise<void> {
  const xp = sentencesCompleted * 5;
  if (xp > 0) {
    await awardXP(userId, 'sentence_builder', xp);
  }
}

/**
 * Award XP for reading comprehension
 */
export async function awardReadingComprehensionXP(
  userId: string,
  correctAnswers: number,
  storyTitle?: string
): Promise<void> {
  const baseXP = 15; // For reading the story
  const answerXP = correctAnswers * 5;
  const totalXP = baseXP + answerXP;
  if (totalXP > 0) {
    await awardXP(userId, 'reading_comprehension', totalXP, {
      quizTopic: storyTitle
    });
  }
}

/**
 * Award XP for story creator
 */
export async function awardStoryCreatorXP(
  userId: string,
  wordCount: number
): Promise<void> {
  const baseXP = 20;
  const lengthBonus = Math.floor(wordCount / 50); // 1 bonus XP per 50 words
  const totalXP = baseXP + lengthBonus;
  if (totalXP > 0) {
    await awardXP(userId, 'story_creator', totalXP);
  }
}

/**
 * Award XP for phonics lesson
 */
export async function awardPhonicsXP(
  userId: string,
  exercisesCompleted: number,
  sound?: string
): Promise<void> {
  const baseXP = 10; // For completing the lesson
  const exerciseXP = exercisesCompleted * 5;
  const totalXP = baseXP + exerciseXP;
  if (totalXP > 0) {
    await awardXP(userId, 'phonics', totalXP, {
      quizTopic: sound
    });
  }
}
