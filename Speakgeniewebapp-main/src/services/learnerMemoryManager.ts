/**
 * Learner Memory Manager
 * High-level service for managing child learner memories in SpeakGenie
 * Builds on Supermemory API for personalized learning
 */

import { supermemoryService } from './supermemoryService';
import type {
  SpeakingMistake,
  VocabularyItem,
  SentencePattern,
  ConfidenceMetrics,
  CharacterPreference,
  StoryPreference,
  TopicInterest,
  LearnerProfile,
  ConversationContext,
  MemoryMetadata,
} from '../types/supermemory';

class LearnerMemoryManager {
  /**
   * Store a speaking mistake for future improvement
   */
  async recordSpeakingMistake(
    userId: string,
    mistake: SpeakingMistake,
    sessionId: string,
    characterId?: string
  ): Promise<boolean> {
    const content = JSON.stringify({
      type: mistake.type,
      mistake: mistake.mistake,
      correction: mistake.correction,
      context: mistake.context,
    });

    const metadata: MemoryMetadata = {
      timestamp: Date.now(),
      source: 'ai_call',
      sessionId,
      characterId,
      confidence: 1.0,
    };

    const tags = [mistake.type, 'needs_practice'];

    const response = await supermemoryService.storeMemory(
      userId,
      content,
      'speaking_mistake',
      metadata,
      tags
    );

    return response.success;
  }

  /**
   * Record mastered vocabulary
   */
  async recordMasteredVocabulary(
    userId: string,
    vocabulary: VocabularyItem,
    source: 'ai_call' | 'quiz' | 'story' | 'practice'
  ): Promise<boolean> {
    const content = JSON.stringify({
      word: vocabulary.word,
      meaning: vocabulary.meaning,
      masteryLevel: vocabulary.masteryLevel,
      usageCount: vocabulary.usageCount,
      examples: vocabulary.exampleSentences,
    });

    const metadata: MemoryMetadata = {
      timestamp: Date.now(),
      source,
      confidence: vocabulary.masteryLevel / 100,
    };

    const tags = ['vocabulary', 'mastered', vocabulary.word.toLowerCase()];

    const response = await supermemoryService.storeMemory(
      userId,
      content,
      'vocabulary_mastered',
      metadata,
      tags
    );

    return response.success;
  }

  /**
   * Record sentence pattern struggle
   */
  async recordSentencePattern(
    userId: string,
    pattern: SentencePattern,
    sessionId: string
  ): Promise<boolean> {
    const content = JSON.stringify({
      pattern: pattern.pattern,
      description: pattern.description,
      difficulty: pattern.difficulty,
      masteryLevel: pattern.masteryLevel,
      examples: pattern.examples,
      commonMistakes: pattern.commonMistakes,
    });

    const metadata: MemoryMetadata = {
      timestamp: Date.now(),
      source: 'ai_call',
      sessionId,
      confidence: pattern.masteryLevel / 100,
    };

    const tags = ['sentence_pattern', pattern.difficulty, 'grammar'];

    const response = await supermemoryService.storeMemory(
      userId,
      content,
      'sentence_pattern',
      metadata,
      tags
    );

    return response.success;
  }

  /**
   * Update confidence level tracking
   */
  async updateConfidenceLevel(
    userId: string,
    metrics: ConfidenceMetrics,
    sessionId: string
  ): Promise<boolean> {
    const content = JSON.stringify({
      overall: metrics.overall,
      speaking: metrics.speaking,
      listening: metrics.listening,
      interaction: metrics.interaction,
      trend: metrics.trend,
    });

    const metadata: MemoryMetadata = {
      timestamp: Date.now(),
      source: 'ai_call',
      sessionId,
      confidence: 1.0,
    };

    const tags = ['confidence', metrics.trend];

    const response = await supermemoryService.storeMemory(
      userId,
      content,
      'confidence_level',
      metadata,
      tags
    );

    return response.success;
  }

  /**
   * Record character interaction and preference
   */
  async recordCharacterInteraction(
    userId: string,
    characterPref: CharacterPreference,
    sessionId: string
  ): Promise<boolean> {
    const content = JSON.stringify({
      characterId: characterPref.characterId,
      characterName: characterPref.characterName,
      favoriteRating: characterPref.favoriteRating,
      memorableConversations: characterPref.memorableConversations,
    });

    const metadata: MemoryMetadata = {
      timestamp: Date.now(),
      source: 'ai_call',
      sessionId,
      characterId: characterPref.characterId,
      confidence: 1.0,
    };

    const tags = ['character', characterPref.characterName, 'preference'];

    const response = await supermemoryService.storeMemory(
      userId,
      content,
      'favorite_character',
      metadata,
      tags
    );

    return response.success;
  }

  /**
   * Record story preference and engagement
   */
  async recordStoryPreference(
    userId: string,
    storyPref: StoryPreference
  ): Promise<boolean> {
    const content = JSON.stringify({
      storyId: storyPref.storyId,
      title: storyPref.title,
      genre: storyPref.genre,
      completionStatus: storyPref.completionStatus,
      enjoymentRating: storyPref.enjoymentRating,
      keyMoments: storyPref.keyMoments,
    });

    const metadata: MemoryMetadata = {
      timestamp: Date.now(),
      source: 'story',
      confidence: 1.0,
    };

    const tags = ['story', storyPref.genre, storyPref.completionStatus];

    const response = await supermemoryService.storeMemory(
      userId,
      content,
      'story_preference',
      metadata,
      tags
    );

    return response.success;
  }

  /**
   * Record topic interest
   */
  async recordTopicInterest(
    userId: string,
    topicInterest: TopicInterest,
    sessionId: string
  ): Promise<boolean> {
    const content = JSON.stringify({
      topic: topicInterest.topic,
      category: topicInterest.category,
      interestLevel: topicInterest.interestLevel,
      engagementTime: topicInterest.engagementTime,
      relatedVocabulary: topicInterest.relatedVocabulary,
      suggestedNextTopics: topicInterest.suggestedNextTopics,
    });

    const metadata: MemoryMetadata = {
      timestamp: Date.now(),
      source: 'ai_call',
      sessionId,
      confidence: topicInterest.interestLevel / 100,
    };

    const tags = ['topic', topicInterest.category, topicInterest.topic];

    const response = await supermemoryService.storeMemory(
      userId,
      content,
      'topic_interest',
      metadata,
      tags
    );

    return response.success;
  }

  /**
   * Store conversation context for continuity
   */
  async storeConversationContext(
    userId: string,
    context: ConversationContext
  ): Promise<boolean> {
    const content = JSON.stringify({
      sessionId: context.sessionId,
      characterId: context.characterId,
      topic: context.topic,
      emotionalTone: context.emotionalTone,
      keyPoints: context.childResponses.slice(-3), // Last 3 responses
    });

    const metadata: MemoryMetadata = {
      timestamp: Date.now(),
      source: 'ai_call',
      sessionId: context.sessionId,
      characterId: context.characterId,
      confidence: 1.0,
    };

    const tags = ['conversation', context.topic, context.emotionalTone];

    const response = await supermemoryService.storeMemory(
      userId,
      content,
      'conversation_context',
      metadata,
      tags
    );

    return response.success;
  }

  /**
   * Get all speaking mistakes for analysis
   */
  async getSpeakingMistakes(userId: string, limit: number = 50): Promise<SpeakingMistake[]> {
    const response = await supermemoryService.recallMemories(
      userId,
      undefined,
      'speaking_mistake',
      undefined,
      limit
    );

    if (!response.success) return [];

    return response.memories.map(memory => {
      const data = JSON.parse(memory.content);
      return {
        type: data.type,
        mistake: data.mistake,
        correction: data.correction,
        context: data.context,
        occurrences: 1,
        lastSeen: memory.metadata.timestamp,
        resolved: false,
      };
    });
  }

  /**
   * Get mastered vocabulary list
   */
  async getMasteredVocabulary(userId: string, limit: number = 100): Promise<VocabularyItem[]> {
    const response = await supermemoryService.recallMemories(
      userId,
      undefined,
      'vocabulary_mastered',
      undefined,
      limit
    );

    if (!response.success) return [];

    return response.memories.map(memory => {
      const data = JSON.parse(memory.content);
      return {
        word: data.word,
        meaning: data.meaning,
        masteryLevel: data.masteryLevel,
        firstSeen: memory.metadata.timestamp,
        lastPracticed: memory.metadata.timestamp,
        usageCount: data.usageCount || 1,
        exampleSentences: data.examples || [],
      };
    });
  }

  /**
   * Get favorite characters
   */
  async getFavoriteCharacters(userId: string): Promise<CharacterPreference[]> {
    const response = await supermemoryService.recallMemories(
      userId,
      undefined,
      'favorite_character',
      undefined,
      10
    );

    if (!response.success) return [];

    const characterMap = new Map<string, CharacterPreference>();

    response.memories.forEach(memory => {
      const data = JSON.parse(memory.content);
      const existing = characterMap.get(data.characterId);

      if (!existing || existing.lastInteraction < memory.metadata.timestamp) {
        characterMap.set(data.characterId, {
          characterId: data.characterId,
          characterName: data.characterName,
          interactionCount: (existing?.interactionCount || 0) + 1,
          favoriteRating: data.favoriteRating,
          lastInteraction: memory.metadata.timestamp,
          memorableConversations: data.memorableConversations || [],
        });
      }
    });

    return Array.from(characterMap.values()).sort(
      (a, b) => b.favoriteRating - a.favoriteRating
    );
  }

  /**
   * Get recent conversation context for continuity
   */
  async getRecentConversations(userId: string, characterId?: string): Promise<any[]> {
    const response = await supermemoryService.recallMemories(
      userId,
      undefined,
      'conversation_context',
      characterId ? [characterId] : undefined,
      5
    );

    if (!response.success) return [];

    return response.memories.map(memory => JSON.parse(memory.content));
  }

  /**
   * Get topics of interest
   */
  async getTopicInterests(userId: string): Promise<TopicInterest[]> {
    const response = await supermemoryService.recallMemories(
      userId,
      undefined,
      'topic_interest',
      undefined,
      20
    );

    if (!response.success) return [];

    return response.memories.map(memory => {
      const data = JSON.parse(memory.content);
      return {
        topic: data.topic,
        category: data.category,
        interestLevel: data.interestLevel,
        engagementTime: data.engagementTime,
        relatedVocabulary: data.relatedVocabulary || [],
        suggestedNextTopics: data.suggestedNextTopics || [],
      };
    }).sort((a, b) => b.interestLevel - a.interestLevel);
  }

  /**
   * Get confidence trend over time
   */
  async getConfidenceTrend(userId: string, days: number = 30): Promise<ConfidenceMetrics[]> {
    const timeRange = {
      start: Date.now() - days * 24 * 60 * 60 * 1000,
      end: Date.now(),
    };

    const response = await supermemoryService.recallMemories(
      userId,
      undefined,
      'confidence_level',
      undefined,
      100,
      timeRange
    );

    if (!response.success) return [];

    return response.memories.map(memory => {
      const data = JSON.parse(memory.content);
      return {
        overall: data.overall,
        speaking: data.speaking,
        listening: data.listening,
        interaction: data.interaction,
        trend: data.trend,
        lastUpdated: memory.metadata.timestamp,
      };
    }).sort((a, b) => a.lastUpdated - b.lastUpdated);
  }

  /**
   * Search memories semantically (e.g., "what animals does the child like?")
   */
  async searchMemories(userId: string, query: string, limit: number = 10): Promise<any[]> {
    const memories = await supermemoryService.semanticSearch(userId, query, limit);
    return memories.map(memory => ({
      ...memory,
      data: JSON.parse(memory.content),
    }));
  }

  /**
   * Build a comprehensive learner profile
   */
  async buildLearnerProfile(userId: string, firstName: string, age: number): Promise<LearnerProfile> {
    const [mistakes, vocabulary, confidence, _characters, _topics] = await Promise.all([
      this.getSpeakingMistakes(userId, 20),
      this.getMasteredVocabulary(userId, 50),
      this.getConfidenceTrend(userId, 7),
      this.getFavoriteCharacters(userId),
      this.getTopicInterests(userId),
    ]);

    const latestConfidence = confidence[confidence.length - 1] || {
      overall: 50,
      speaking: 50,
      listening: 50,
      interaction: 50,
      trend: 'stable' as const,
      lastUpdated: Date.now(),
    };

    // Analyze strengths and weaknesses
    const strengths: string[] = [];
    const areasForImprovement: string[] = [];

    if (latestConfidence.speaking >= 70) strengths.push('Speaking confidence');
    else if (latestConfidence.speaking < 50) areasForImprovement.push('Speaking confidence');

    if (vocabulary.length >= 100) strengths.push('Vocabulary knowledge');
    else if (vocabulary.length < 30) areasForImprovement.push('Vocabulary building');

    if (mistakes.filter(m => m.type === 'pronunciation').length > 5) {
      areasForImprovement.push('Pronunciation');
    }

    return {
      userId,
      firstName,
      age,
      currentLevel: vocabulary.length > 100 ? 'intermediate' : vocabulary.length > 50 ? 'beginner' : 'starter',
      confidenceMetrics: latestConfidence,
      vocabularySize: vocabulary.length,
      totalLearningTime: 0, // This would be tracked separately
      strengths,
      areasForImprovement,
      learningStyle: 'mixed', // Could be determined through analysis
      lastUpdated: Date.now(),
    };
  }
}

// Export singleton instance
export const learnerMemoryManager = new LearnerMemoryManager();

// Export class
export default LearnerMemoryManager;

