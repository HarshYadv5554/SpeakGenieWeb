/**
 * React Hooks for Supermemory Integration
 * Easy-to-use hooks for accessing learner memory in components
 */

import { useState, useEffect, useCallback } from 'react';
import { learnerMemoryManager } from '../services/learnerMemoryManager';
import { curriculumGenerator } from '../services/curriculumGenerator';
import { progressReportGenerator } from '../services/progressReportGenerator';
import type {
  LearnerProfile,
  SpeakingMistake,
  VocabularyItem,
  CharacterPreference,
  TopicInterest,
  LessonPlan,
  PersonalizedChallenge,
  ProgressReport,
  ConfidenceMetrics,
} from '../types/supermemory';

/**
 * Hook to access learner profile
 */
export function useLearnerProfile(userId: string, firstName: string, age: number) {
  const [profile, setProfile] = useState<LearnerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshProfile = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      setError(null);
      const newProfile = await learnerMemoryManager.buildLearnerProfile(userId, firstName, age);
      setProfile(newProfile);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load profile');
      console.error('Error loading learner profile:', err);
    } finally {
      setLoading(false);
    }
  }, [userId, firstName, age]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  return { profile, loading, error, refreshProfile };
}

/**
 * Hook to access speaking mistakes
 */
export function useSpeakingMistakes(userId: string, limit: number = 20) {
  const [mistakes, setMistakes] = useState<SpeakingMistake[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshMistakes = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      const data = await learnerMemoryManager.getSpeakingMistakes(userId, limit);
      setMistakes(data);
    } catch (err) {
      console.error('Error loading speaking mistakes:', err);
    } finally {
      setLoading(false);
    }
  }, [userId, limit]);

  useEffect(() => {
    refreshMistakes();
  }, [refreshMistakes]);

  return { mistakes, loading, refreshMistakes };
}

/**
 * Hook to access vocabulary
 */
export function useVocabulary(userId: string, limit: number = 100) {
  const [vocabulary, setVocabulary] = useState<VocabularyItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshVocabulary = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      const data = await learnerMemoryManager.getMasteredVocabulary(userId, limit);
      setVocabulary(data);
    } catch (err) {
      console.error('Error loading vocabulary:', err);
    } finally {
      setLoading(false);
    }
  }, [userId, limit]);

  useEffect(() => {
    refreshVocabulary();
  }, [refreshVocabulary]);

  return { vocabulary, loading, refreshVocabulary };
}

/**
 * Hook to access favorite characters
 */
export function useFavoriteCharacters(userId: string) {
  const [characters, setCharacters] = useState<CharacterPreference[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshCharacters = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      const data = await learnerMemoryManager.getFavoriteCharacters(userId);
      setCharacters(data);
    } catch (err) {
      console.error('Error loading favorite characters:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refreshCharacters();
  }, [refreshCharacters]);

  return { characters, loading, refreshCharacters };
}

/**
 * Hook to access topic interests
 */
export function useTopicInterests(userId: string) {
  const [topics, setTopics] = useState<TopicInterest[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshTopics = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      const data = await learnerMemoryManager.getTopicInterests(userId);
      setTopics(data);
    } catch (err) {
      console.error('Error loading topic interests:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refreshTopics();
  }, [refreshTopics]);

  return { topics, loading, refreshTopics };
}

/**
 * Hook to access confidence metrics
 */
export function useConfidenceMetrics(userId: string, days: number = 30) {
  const [metrics, setMetrics] = useState<ConfidenceMetrics[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshMetrics = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      const data = await learnerMemoryManager.getConfidenceTrend(userId, days);
      setMetrics(data);
    } catch (err) {
      console.error('Error loading confidence metrics:', err);
    } finally {
      setLoading(false);
    }
  }, [userId, days]);

  useEffect(() => {
    refreshMetrics();
  }, [refreshMetrics]);

  const latestMetric = metrics.length > 0 ? metrics[metrics.length - 1] : null;

  return { metrics, latestMetric, loading, refreshMetrics };
}

/**
 * Hook to generate and access personalized lesson plans
 */
export function usePersonalizedLesson(userId: string) {
  const [lesson, setLesson] = useState<LessonPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateLesson = useCallback(async (
    difficulty?: 'beginner' | 'intermediate' | 'advanced',
    focusAreas?: string[],
    duration: number = 30
  ) => {
    if (!userId) return;
    
    try {
      setLoading(true);
      setError(null);
      const newLesson = await curriculumGenerator.generateLessonPlan(
        userId,
        difficulty,
        focusAreas,
        duration
      );
      setLesson(newLesson);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate lesson');
      console.error('Error generating lesson:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  return { lesson, loading, error, generateLesson };
}

/**
 * Hook to access personalized challenges
 */
export function usePersonalizedChallenges(userId: string) {
  const [challenges, setChallenges] = useState<PersonalizedChallenge[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshChallenges = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      const data = await curriculumGenerator.generatePersonalizedChallenges(userId);
      setChallenges(data);
    } catch (err) {
      console.error('Error loading challenges:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refreshChallenges();
  }, [refreshChallenges]);

  return { challenges, loading, refreshChallenges };
}

/**
 * Hook to access progress reports
 */
export function useProgressReport(userId: string, periodDays: number = 30) {
  const [report, setReport] = useState<ProgressReport | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshReport = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      const data = await progressReportGenerator.generateReport(userId, periodDays);
      setReport(data);
    } catch (err) {
      console.error('Error loading progress report:', err);
    } finally {
      setLoading(false);
    }
  }, [userId, periodDays]);

  useEffect(() => {
    refreshReport();
  }, [refreshReport]);

  return { report, loading, refreshReport };
}

/**
 * Hook for recording learner activities during AI calls
 */
export function useMemoryRecorder(userId: string, sessionId: string) {
  const recordMistake = useCallback(async (
    mistake: SpeakingMistake,
    characterId?: string
  ) => {
    if (!userId || !sessionId) return false;
    
    try {
      return await learnerMemoryManager.recordSpeakingMistake(
        userId,
        mistake,
        sessionId,
        characterId
      );
    } catch (err) {
      console.error('Error recording mistake:', err);
      return false;
    }
  }, [userId, sessionId]);

  const recordVocabulary = useCallback(async (
    vocabulary: VocabularyItem,
    source: 'ai_call' | 'quiz' | 'story' | 'practice'
  ) => {
    if (!userId) return false;
    
    try {
      return await learnerMemoryManager.recordMasteredVocabulary(
        userId,
        vocabulary,
        source
      );
    } catch (err) {
      console.error('Error recording vocabulary:', err);
      return false;
    }
  }, [userId]);

  const recordConfidence = useCallback(async (metrics: ConfidenceMetrics) => {
    if (!userId || !sessionId) return false;
    
    try {
      return await learnerMemoryManager.updateConfidenceLevel(
        userId,
        metrics,
        sessionId
      );
    } catch (err) {
      console.error('Error recording confidence:', err);
      return false;
    }
  }, [userId, sessionId]);

  const recordCharacterInteraction = useCallback(async (
    character: CharacterPreference
  ) => {
    if (!userId || !sessionId) return false;
    
    try {
      return await learnerMemoryManager.recordCharacterInteraction(
        userId,
        character,
        sessionId
      );
    } catch (err) {
      console.error('Error recording character interaction:', err);
      return false;
    }
  }, [userId, sessionId]);

  const recordTopic = useCallback(async (topic: TopicInterest) => {
    if (!userId || !sessionId) return false;
    
    try {
      return await learnerMemoryManager.recordTopicInterest(
        userId,
        topic,
        sessionId
      );
    } catch (err) {
      console.error('Error recording topic:', err);
      return false;
    }
  }, [userId, sessionId]);

  return {
    recordMistake,
    recordVocabulary,
    recordConfidence,
    recordCharacterInteraction,
    recordTopic,
  };
}

/**
 * Hook for conversation context and continuity
 */
export function useConversationContext(userId: string, characterId?: string) {
  const [recentConversations, setRecentConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadContext = useCallback(async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      const conversations = await learnerMemoryManager.getRecentConversations(
        userId,
        characterId
      );
      setRecentConversations(conversations);
    } catch (err) {
      console.error('Error loading conversation context:', err);
    } finally {
      setLoading(false);
    }
  }, [userId, characterId]);

  useEffect(() => {
    loadContext();
  }, [loadContext]);

  return { recentConversations, loading, loadContext };
}

/**
 * Combined hook for comprehensive learner data
 */
export function useLearnerData(userId: string, firstName: string, age: number) {
  const { profile, loading: profileLoading, refreshProfile } = useLearnerProfile(userId, firstName, age);
  const { mistakes, loading: mistakesLoading } = useSpeakingMistakes(userId, 20);
  const { vocabulary, loading: vocabLoading } = useVocabulary(userId, 50);
  const { characters, loading: charactersLoading } = useFavoriteCharacters(userId);
  const { topics, loading: topicsLoading } = useTopicInterests(userId);
  const { latestMetric, loading: metricsLoading } = useConfidenceMetrics(userId, 30);

  const loading = profileLoading || mistakesLoading || vocabLoading || 
                  charactersLoading || topicsLoading || metricsLoading;

  return {
    profile,
    mistakes,
    vocabulary,
    characters,
    topics,
    confidence: latestMetric,
    loading,
    refreshProfile,
  };
}

