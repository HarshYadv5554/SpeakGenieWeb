/**
 * Curriculum Generator
 * Generates personalized learning content based on Supermemory data
 */

import { learnerMemoryManager } from './learnerMemoryManager';
import type {
  LessonPlan,
  LessonActivity,
  MemoryInsight,
  PersonalizedChallenge,
} from '../types/supermemory';

class CurriculumGenerator {
  /**
   * Generate a personalized lesson plan based on learner's memory
   */
  async generateLessonPlan(
    userId: string,
    targetDifficulty?: 'beginner' | 'intermediate' | 'advanced',
    focusAreas?: string[],
    duration: number = 30
  ): Promise<LessonPlan | null> {
    try {
      // Gather learner data
      const [mistakes, vocabulary, topics, confidence] = await Promise.all([
        learnerMemoryManager.getSpeakingMistakes(userId, 10),
        learnerMemoryManager.getMasteredVocabulary(userId, 50),
        learnerMemoryManager.getTopicInterests(userId),
        learnerMemoryManager.getConfidenceTrend(userId, 7),
      ]);

      // Generate insights from memories
      const insights = this.generateInsights(mistakes, vocabulary, topics, confidence);

      // Determine difficulty
      const difficulty = targetDifficulty || this.determineDifficulty(vocabulary.length, confidence);

      // Create lesson activities
      const activities = this.generateLessonActivities(
        mistakes,
        vocabulary,
        topics,
        difficulty,
        focusAreas,
        duration
      );

      // Generate objectives
      const objectives = this.generateObjectives(insights, focusAreas);

      // Determine prerequisites and next steps
      const prerequisites = this.determinePrerequisites(difficulty, focusAreas);
      const nextSteps = this.generateNextSteps(insights, focusAreas);

      const lessonPlan: LessonPlan = {
        id: `lesson_${Date.now()}_${userId}`,
        title: this.generateLessonTitle(focusAreas, topics),
        description: this.generateLessonDescription(objectives, difficulty),
        difficulty,
        objectives,
        activities,
        estimatedDuration: duration,
        prerequisites,
        nextSteps,
        generatedFrom: insights,
      };

      return lessonPlan;
    } catch (error) {
      console.error('Error generating lesson plan:', error);
      return null;
    }
  }

  /**
   * Generate insights from learner data
   */
  private generateInsights(
    mistakes: any[],
    vocabulary: any[],
    topics: any[],
    confidence: any[]
  ): MemoryInsight[] {
    const insights: MemoryInsight[] = [];

    // Pronunciation issues
    const pronunciationErrors = mistakes.filter(m => m.type === 'pronunciation');
    if (pronunciationErrors.length >= 3) {
      insights.push({
        insight: `Recurring pronunciation challenges in ${pronunciationErrors.length} instances`,
        category: 'pronunciation_error',
        importance: 'high',
        actionable: true,
        relatedMemories: pronunciationErrors.map(e => e.mistake),
      });
    }

    // Grammar patterns
    const grammarErrors = mistakes.filter(m => m.type === 'grammar');
    if (grammarErrors.length >= 2) {
      insights.push({
        insight: `Grammar improvement needed in sentence structure`,
        category: 'grammar_issue',
        importance: 'medium',
        actionable: true,
        relatedMemories: grammarErrors.map(e => e.mistake),
      });
    }

    // Vocabulary growth
    if (vocabulary.length > 0) {
      insights.push({
        insight: `${vocabulary.length} words mastered - ready for advanced vocabulary`,
        category: 'vocabulary_mastered',
        importance: 'medium',
        actionable: true,
        relatedMemories: vocabulary.slice(0, 5).map((v: any) => v.word),
      });
    }

    // Topic interests
    const highInterestTopics = topics.filter(t => t.interestLevel >= 70);
    if (highInterestTopics.length > 0) {
      insights.push({
        insight: `High engagement with topics: ${highInterestTopics.map((t: any) => t.topic).join(', ')}`,
        category: 'topic_interest',
        importance: 'high',
        actionable: true,
        relatedMemories: highInterestTopics.map((t: any) => t.topic),
      });
    }

    // Confidence trend
    if (confidence.length >= 2) {
      const latest = confidence[confidence.length - 1];
      const previous = confidence[confidence.length - 2];
      if (latest.overall > previous.overall) {
        insights.push({
          insight: 'Confidence is improving - maintain momentum with challenging content',
          category: 'confidence_level',
          importance: 'medium',
          actionable: true,
          relatedMemories: [],
        });
      } else if (latest.overall < previous.overall) {
        insights.push({
          insight: 'Confidence declining - need supportive, success-oriented activities',
          category: 'confidence_level',
          importance: 'high',
          actionable: true,
          relatedMemories: [],
        });
      }
    }

    return insights;
  }

  /**
   * Create lesson activities based on learner data
   */
  private generateLessonActivities(
    mistakes: any[],
    _vocabulary: any[],
    topics: any[],
    _difficulty: string,
    _focusAreas?: string[],
    duration: number = 30
  ): LessonActivity[] {
    const activities: LessonActivity[] = [];
    let remainingTime = duration;

    // 1. Warm-up conversation (5 minutes)
    const favoriteTopics = topics.slice(0, 2).map(t => t.topic);
    activities.push({
      type: 'conversation',
      content: `Warm-up chat about ${favoriteTopics.join(' or ')}`,
      instructions: `Start with a friendly conversation about topics the child enjoys. Keep it light and engaging.`,
      focusAreas: ['confidence', 'fluency'],
      estimatedTime: 5,
    });
    remainingTime -= 5;

    // 2. Address pronunciation issues if any
    const pronunciationErrors = mistakes.filter(m => m.type === 'pronunciation');
    if (pronunciationErrors.length > 0 && remainingTime >= 5) {
      const wordsToFocus = pronunciationErrors.slice(0, 3).map(e => e.mistake);
      activities.push({
        type: 'pronunciation',
        content: `Practice pronunciation: ${wordsToFocus.join(', ')}`,
        instructions: `Use minimal pairs and repetition. Provide positive reinforcement for improvement.`,
        focusAreas: ['pronunciation', 'accuracy'],
        estimatedTime: 5,
      });
      remainingTime -= 5;
    }

    // 3. Vocabulary building
    if (remainingTime >= 8) {
      const topicForVocab = topics[0]?.topic || 'everyday life';
      activities.push({
        type: 'vocabulary',
        content: `Learn 5 new words related to ${topicForVocab}`,
        instructions: `Introduce new vocabulary in context. Use visuals and examples. Practice with sentences.`,
        focusAreas: ['vocabulary', 'context understanding'],
        estimatedTime: 8,
      });
      remainingTime -= 8;
    }

    // 4. Story or role-play based on interests
    if (remainingTime >= 10) {
      const storyTopic = topics[0]?.topic || 'adventure';
      activities.push({
        type: 'story',
        content: `Interactive story about ${storyTopic}`,
        instructions: `Create an engaging story where the child participates. Ask questions and encourage responses.`,
        focusAreas: ['listening', 'comprehension', 'engagement'],
        estimatedTime: 10,
      });
      remainingTime -= 10;
    }

    // 5. Quick quiz or review
    if (remainingTime >= 5) {
      activities.push({
        type: 'quiz',
        content: 'Fun review quiz of today\'s learning',
        instructions: 'Ask 5 questions covering vocabulary and concepts from today. Keep it fun and rewarding.',
        focusAreas: ['retention', 'confidence'],
        estimatedTime: remainingTime,
      });
    }

    return activities;
  }

  /**
   * Generate lesson objectives
   */
  private generateObjectives(insights: MemoryInsight[], _focusAreas?: string[]): string[] {
    const objectives: string[] = [];

    // Based on insights
    if (insights.some(i => i.category === 'pronunciation_error')) {
      objectives.push('Improve pronunciation accuracy of commonly mispronounced words');
    }

    if (insights.some(i => i.category === 'grammar_issue')) {
      objectives.push('Practice correct sentence structure and grammar patterns');
    }

    if (insights.some(i => i.category === 'vocabulary_mastered')) {
      objectives.push('Expand vocabulary with 5-10 new contextual words');
    }

    if (insights.some(i => i.category === 'topic_interest')) {
      objectives.push('Engage with personally interesting topics to boost confidence');
    }

    // Always include
    objectives.push('Build conversational fluency through interactive dialogue');
    objectives.push('Increase speaking confidence in a supportive environment');

    return objectives;
  }

  /**
   * Determine difficulty level
   */
  private determineDifficulty(
    vocabularySize: number,
    confidence: any[]
  ): 'beginner' | 'intermediate' | 'advanced' {
    const latestConfidence = confidence[confidence.length - 1];
    const avgConfidence = latestConfidence?.overall || 50;

    if (vocabularySize < 30 || avgConfidence < 40) return 'beginner';
    if (vocabularySize < 100 || avgConfidence < 70) return 'intermediate';
    return 'advanced';
  }

  /**
   * Generate lesson title
   */
  private generateLessonTitle(focusAreas?: string[], topics?: any[]): string {
    if (focusAreas && focusAreas.length > 0) {
      return `${focusAreas[0].charAt(0).toUpperCase() + focusAreas[0].slice(1)} Practice Session`;
    }
    if (topics && topics.length > 0) {
      return `Exploring ${topics[0].topic}`;
    }
    return 'Personalized Speaking Practice';
  }

  /**
   * Generate lesson description
   */
  private generateLessonDescription(objectives: string[], difficulty: string): string {
    return `A ${difficulty}-level personalized lesson focusing on: ${objectives.slice(0, 2).join(' and ')}. ` +
           `This lesson is tailored to your learning history and interests.`;
  }

  /**
   * Determine prerequisites
   */
  private determinePrerequisites(difficulty: string, _focusAreas?: string[]): string[] {
    const prerequisites: string[] = [];

    if (difficulty === 'intermediate' || difficulty === 'advanced') {
      prerequisites.push('Basic vocabulary foundation');
      prerequisites.push('Comfortable with simple conversations');
    }

    if (difficulty === 'advanced') {
      prerequisites.push('Good pronunciation skills');
      prerequisites.push('Understanding of common grammar patterns');
    }

    return prerequisites;
  }

  /**
   * Generate next steps
   */
  private generateNextSteps(insights: MemoryInsight[], _focusAreas?: string[]): string[] {
    const nextSteps: string[] = [];

    const highPriorityInsights = insights.filter(i => i.importance === 'high');
    
    highPriorityInsights.forEach(insight => {
      if (insight.category === 'pronunciation_error') {
        nextSteps.push('Continue pronunciation practice with feedback');
      }
      if (insight.category === 'topic_interest') {
        nextSteps.push('Explore advanced topics in areas of interest');
      }
    });

    nextSteps.push('Practice newly learned vocabulary in daily conversations');
    nextSteps.push('Review and reinforce today\'s lessons');

    return nextSteps;
  }

  /**
   * Generate personalized challenges based on memory
   */
  async generatePersonalizedChallenges(userId: string): Promise<PersonalizedChallenge[]> {
      const [mistakes, vocabulary, confidence, _topics] = await Promise.all([
      learnerMemoryManager.getSpeakingMistakes(userId, 10),
      learnerMemoryManager.getMasteredVocabulary(userId, 50),
      learnerMemoryManager.getConfidenceTrend(userId, 7),
      learnerMemoryManager.getTopicInterests(userId),
    ]);

    const challenges: PersonalizedChallenge[] = [];

    // Pronunciation challenge
    if (mistakes.filter(m => m.type === 'pronunciation').length >= 3) {
      challenges.push({
        id: `challenge_pronunciation_${Date.now()}`,
        title: 'Pronunciation Master',
        description: 'Practice 10 words with correct pronunciation',
        type: 'daily',
        difficulty: 'medium',
        progress: 0,
        goal: {
          type: 'pronunciation',
          target: 10,
          current: 0,
          metric: 'words pronounced correctly',
        },
        reward: {
          type: 'xp',
          value: 50,
          description: '+50 XP and Pronunciation Badge',
        },
        basedOnMemories: mistakes.map(m => m.mistake),
      });
    }

    // Vocabulary challenge
    if (vocabulary.length >= 20) {
      challenges.push({
        id: `challenge_vocabulary_${Date.now()}`,
        title: 'Word Explorer',
        description: 'Learn and use 5 new words this week',
        type: 'weekly',
        difficulty: 'easy',
        progress: 0,
        goal: {
          type: 'vocabulary',
          target: 5,
          current: 0,
          metric: 'new words learned',
        },
        reward: {
          type: 'badge',
          value: 'word_explorer',
          description: 'Word Explorer Badge',
        },
        basedOnMemories: vocabulary.map(v => v.word),
      });
    }

    // Conversation challenge
    const latestConfidence = confidence[confidence.length - 1];
    if (latestConfidence && latestConfidence.overall < 60) {
      challenges.push({
        id: `challenge_conversation_${Date.now()}`,
        title: 'Confidence Booster',
        description: 'Complete 3 conversations this week',
        type: 'weekly',
        difficulty: 'easy',
        progress: 0,
        goal: {
          type: 'conversation',
          target: 3,
          current: 0,
          metric: 'conversations completed',
        },
        reward: {
          type: 'xp',
          value: 100,
          description: '+100 XP and Confidence Star',
        },
        basedOnMemories: ['confidence_tracking'],
      });
    }

    return challenges;
  }

  /**
   * Generate next lesson suggestions
   */
  async suggestNextLesson(userId: string): Promise<string[]> {
    const insights = await this.getKeyInsights(userId);
    const suggestions: string[] = [];

    insights.forEach(insight => {
      if (insight.category === 'pronunciation_error') {
        suggestions.push('Pronunciation focus session');
      }
      if (insight.category === 'vocabulary_mastered') {
        suggestions.push('Advanced vocabulary building');
      }
      if (insight.category === 'topic_interest') {
        suggestions.push(`Deep dive into ${insight.relatedMemories[0]}`);
      }
    });

    if (suggestions.length === 0) {
      suggestions.push('General speaking practice');
      suggestions.push('Story-based learning');
    }

    return suggestions;
  }

  /**
   * Get key insights for a learner
   */
  private async getKeyInsights(userId: string): Promise<MemoryInsight[]> {
    const [mistakes, vocabulary, topics, confidence] = await Promise.all([
      learnerMemoryManager.getSpeakingMistakes(userId, 10),
      learnerMemoryManager.getMasteredVocabulary(userId, 50),
      learnerMemoryManager.getTopicInterests(userId),
      learnerMemoryManager.getConfidenceTrend(userId, 7),
    ]);

    return this.generateInsights(mistakes, vocabulary, topics, confidence);
  }
}

// Export singleton instance
export const curriculumGenerator = new CurriculumGenerator();

// Export class
export default CurriculumGenerator;

