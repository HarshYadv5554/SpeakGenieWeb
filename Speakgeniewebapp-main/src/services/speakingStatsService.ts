import { doc, getDoc, updateDoc, collection, query, orderBy, limit, getDocs, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import type { CallFeedback } from '../utils/feedback';

export interface SpeakingStats {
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
  lastCallDate: Timestamp;
  categoryScores: {
    vocabulary: number;
    grammar: number;
    pronunciation: number;
    listening: number;
  };
}

/**
 * Calculate category scores from call feedback AI analysis
 * Maps feedback scores to 0-5 scale for report screen
 */
const calculateCategoryScores = (feedbacks: CallFeedback[]) => {
  if (feedbacks.length === 0) {
    return {
      vocabulary: 0,
      grammar: 0,
      pronunciation: 0,
      listening: 0
    };
  }

  // Average scores from all feedbacks (1-10 scale)
  const avgVocabulary = feedbacks.reduce((sum, f) => sum + f.scores.vocabulary, 0) / feedbacks.length;
  const avgFluency = feedbacks.reduce((sum, f) => sum + f.scores.fluency, 0) / feedbacks.length;
  const avgPronunciation = feedbacks.reduce((sum, f) => sum + f.scores.pronunciation, 0) / feedbacks.length;
  const avgConfidence = feedbacks.reduce((sum, f) => sum + f.scores.confidence, 0) / feedbacks.length;

  // Convert 1-10 scale to 0-5 scale for report UI
  // Formula: (score / 10) * 5, rounded to 1 decimal
  return {
    vocabulary: Math.round((avgVocabulary / 10) * 5 * 10) / 10,
    grammar: Math.round((avgFluency / 10) * 5 * 10) / 10, // Grammar proxied by fluency
    pronunciation: Math.round((avgPronunciation / 10) * 5 * 10) / 10,
    listening: Math.round((avgConfidence / 10) * 5 * 10) / 10 // Listening proxied by confidence
  };
};

/**
 * Fetch all call feedbacks for a user from Firestore subcollection
 */
const fetchCallFeedbacks = async (userId: string): Promise<CallFeedback[]> => {
  try {
    const feedbackCollectionRef = collection(db, 'users', userId, 'callFeedback');
    const feedbackQuery = query(feedbackCollectionRef, orderBy('createdAt', 'desc'), limit(100));
    const feedbackSnapshot = await getDocs(feedbackQuery);

    const feedbacks: CallFeedback[] = [];
    feedbackSnapshot.forEach((doc) => {
      const data = doc.data();
      feedbacks.push({
        id: doc.id,
        transcript: data.transcript || '',
        durationSeconds: data.durationSeconds || 0,
        createdAt: data.createdAt || Date.now(),
        summary: data.summary || '',
        strengths: data.strengths || [],
        improvements: data.improvements || [],
        homework: data.homework || [],
        sentiment: data.sentiment || 'encouraging',
        scores: {
          fluency: data.scores?.fluency || 0,
          pronunciation: data.scores?.pronunciation || 0,
          vocabulary: data.scores?.vocabulary || 0,
          confidence: data.scores?.confidence || 0,
          overall: data.scores?.overall || 0
        }
      });
    });

    return feedbacks;
  } catch (error) {
    console.error('[speakingStatsService] Failed to fetch call feedbacks:', error);
    return [];
  }
};

/**
 * Calculate speaking stats from all call feedbacks
 */
export const calculateSpeakingStats = async (userId: string): Promise<SpeakingStats | null> => {
  try {
    const feedbacks = await fetchCallFeedbacks(userId);

    if (feedbacks.length === 0) {
      return {
        overallAccuracy: 0,
        averageScores: {
          fluency: 0,
          pronunciation: 0,
          vocabulary: 0,
          confidence: 0,
          overall: 0
        },
        totalCallsCompleted: 0,
        totalCallDuration: 0,
        lastCallDate: Timestamp.now(),
        categoryScores: {
          vocabulary: 0,
          grammar: 0,
          pronunciation: 0,
          listening: 0
        }
      };
    }

    // Calculate averages
    const avgFluency = feedbacks.reduce((sum, f) => sum + f.scores.fluency, 0) / feedbacks.length;
    const avgPronunciation = feedbacks.reduce((sum, f) => sum + f.scores.pronunciation, 0) / feedbacks.length;
    const avgVocabulary = feedbacks.reduce((sum, f) => sum + f.scores.vocabulary, 0) / feedbacks.length;
    const avgConfidence = feedbacks.reduce((sum, f) => sum + f.scores.confidence, 0) / feedbacks.length;
    const avgOverall = feedbacks.reduce((sum, f) => sum + f.scores.overall, 0) / feedbacks.length;

    // Overall accuracy = average overall score converted to percentage (1-10 → 0-100%)
    const overallAccuracy = Math.round((avgOverall / 10) * 100);

    // Total call duration in seconds
    const totalCallDuration = feedbacks.reduce((sum, f) => sum + f.durationSeconds, 0);

    // Last call date (most recent feedback timestamp)
    const lastCallTimestamp = feedbacks[0].createdAt; // Already sorted by desc
    const lastCallDate = Timestamp.fromMillis(lastCallTimestamp);

    return {
      overallAccuracy,
      averageScores: {
        fluency: Math.round(avgFluency * 10) / 10,
        pronunciation: Math.round(avgPronunciation * 10) / 10,
        vocabulary: Math.round(avgVocabulary * 10) / 10,
        confidence: Math.round(avgConfidence * 10) / 10,
        overall: Math.round(avgOverall * 10) / 10
      },
      totalCallsCompleted: feedbacks.length,
      totalCallDuration,
      lastCallDate,
      categoryScores: calculateCategoryScores(feedbacks)
    };
  } catch (error) {
    console.error('[speakingStatsService] Failed to calculate speaking stats:', error);
    return null;
  }
};

/**
 * Update user's speakingStats in Firestore after a new call feedback is saved
 */
export const updateSpeakingStats = async (userId: string): Promise<void> => {
  try {
    const stats = await calculateSpeakingStats(userId);

    if (!stats) {
      console.warn('[speakingStatsService] No stats calculated, skipping update');
      return;
    }

    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      speakingStats: stats
    });

    console.log('[speakingStatsService] Updated speaking stats:', stats);
  } catch (error) {
    console.error('[speakingStatsService] Failed to update speaking stats:', error);
    throw error;
  }
};

/**
 * Get speaking stats from user profile (cached in Firestore)
 */
export const getSpeakingStats = async (userId: string): Promise<SpeakingStats | null> => {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      return null;
    }

    const data = userDoc.data();
    return data.speakingStats || null;
  } catch (error) {
    console.error('[speakingStatsService] Failed to get speaking stats:', error);
    return null;
  }
};
