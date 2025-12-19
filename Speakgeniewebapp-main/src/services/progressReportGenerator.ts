/**
 * Progress Report Generator
 * Generates comprehensive learning reports using Supermemory data
 */

import { learnerMemoryManager } from './learnerMemoryManager';
import type {
  ProgressReport,
  ProgressSummary,
  Improvement,
  Challenge,
  Recommendation,
  Achievement,
} from '../types/supermemory';

class ProgressReportGenerator {
  /**
   * Generate a comprehensive progress report for a time period
   */
  async generateReport(
    userId: string,
    periodDays: number = 30,
    _firstName?: string
  ): Promise<ProgressReport | null> {
    try {
      const now = Date.now();
      const periodStart = now - periodDays * 24 * 60 * 60 * 1000;

      const [mistakes, vocabulary, confidence, topics, _characters] = await Promise.all([
        learnerMemoryManager.getSpeakingMistakes(userId, 100),
        learnerMemoryManager.getMasteredVocabulary(userId, 200),
        learnerMemoryManager.getConfidenceTrend(userId, periodDays),
        learnerMemoryManager.getTopicInterests(userId),
        learnerMemoryManager.getFavoriteCharacters(userId),
      ]);

      // Filter data for the period
      const periodMistakes = mistakes.filter(m => m.lastSeen >= periodStart);
      const periodVocabulary = vocabulary.filter(v => v.firstSeen >= periodStart);
      const periodConfidence = confidence.filter(c => c.lastUpdated >= periodStart);

      // Generate report sections
      const summary = this.generateSummary(
        periodConfidence,
        periodVocabulary,
        periodMistakes,
        periodDays
      );

      const improvements = this.generateImprovements(
        periodConfidence,
        periodVocabulary,
        periodMistakes
      );

      const challenges = this.generateChallenges(periodMistakes, periodConfidence);

      const recommendations = this.generateRecommendations(
        periodMistakes,
        periodVocabulary,
        topics,
        periodConfidence
      );

      const achievements = this.generateAchievements(
        vocabulary,
        confidence,
        periodVocabulary,
        periodConfidence
      );

      return {
        userId,
        period: {
          start: periodStart,
          end: now,
        },
        summary,
        improvements,
        challenges,
        recommendations,
        achievements,
      };
    } catch (error) {
      console.error('Error generating progress report:', error);
      return null;
    }
  }

  /**
   * Generate progress summary
   */
  private generateSummary(
    confidence: any[],
    vocabulary: any[],
    mistakes: any[],
    _periodDays: number
  ): ProgressSummary {
    // Calculate sessions (approximate from confidence tracking)
    const totalSessions = confidence.length;
    const totalMinutes = totalSessions * 15; // Approximate 15 min per session

    // Vocabulary growth
    const vocabularyGrowth = vocabulary.length;

    // Confidence change
    let confidenceChange = 0;
    if (confidence.length >= 2) {
      const first = confidence[0].overall;
      const last = confidence[confidence.length - 1].overall;
      confidenceChange = last - first;
    }

    // Accuracy improvement (inverse of mistakes)
    const accuracyImprovement = Math.max(0, 100 - mistakes.length * 5);

    // Streak calculation (consecutive days with confidence entries)
    const streakDays = this.calculateStreak(confidence);

    return {
      totalSessions,
      totalMinutes,
      vocabularyGrowth,
      confidenceChange,
      accuracyImprovement,
      streakDays,
    };
  }

  /**
   * Calculate learning streak
   */
  private calculateStreak(confidence: any[]): number {
    if (confidence.length === 0) return 0;

    const sortedDates = confidence
      .map(c => new Date(c.lastUpdated).toDateString())
      .filter((date, index, self) => self.indexOf(date) === index)
      .sort();

    let streak = 1;
    let currentStreak = 1;

    for (let i = 1; i < sortedDates.length; i++) {
      const prevDate = new Date(sortedDates[i - 1]);
      const currDate = new Date(sortedDates[i]);
      const diffDays = Math.floor(
        (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (diffDays === 1) {
        currentStreak++;
        streak = Math.max(streak, currentStreak);
      } else {
        currentStreak = 1;
      }
    }

    return streak;
  }

  /**
   * Generate improvements list
   */
  private generateImprovements(
    confidence: any[],
    vocabulary: any[],
    mistakes: any[]
  ): Improvement[] {
    const improvements: Improvement[] = [];

    // Confidence improvement
    if (confidence.length >= 2) {
      const first = confidence[0].overall;
      const last = confidence[confidence.length - 1].overall;
      const change = last - first;

      if (change > 5) {
        improvements.push({
          area: 'Speaking Confidence',
          improvement: Math.round(change),
          description: `Confidence has increased by ${Math.round(change)} points`,
          examples: [
            'More willing to initiate conversations',
            'Speaking with less hesitation',
            'Improved interaction quality',
          ],
        });
      }
    }

    // Vocabulary growth
    if (vocabulary.length > 0) {
      improvements.push({
        area: 'Vocabulary',
        improvement: vocabulary.length,
        description: `Learned ${vocabulary.length} new words`,
        examples: vocabulary.slice(0, 5).map(v => `"${v.word}" - ${v.meaning}`),
      });
    }

    // Pronunciation improvement (inverse of pronunciation mistakes)
    const pronunciationMistakes = mistakes.filter(m => m.type === 'pronunciation');
    if (pronunciationMistakes.length < 5 && mistakes.length > 0) {
      improvements.push({
        area: 'Pronunciation',
        improvement: Math.round((1 - pronunciationMistakes.length / mistakes.length) * 100),
        description: 'Showing strong pronunciation accuracy',
        examples: ['Clear articulation', 'Correct word stress', 'Good rhythm'],
      });
    }

    return improvements;
  }

  /**
   * Generate challenges list
   */
  private generateChallenges(mistakes: any[], confidence: any[]): Challenge[] {
    const challenges: Challenge[] = [];

    // Pronunciation challenges
    const pronunciationMistakes = mistakes.filter(m => m.type === 'pronunciation');
    if (pronunciationMistakes.length >= 3) {
      const words = pronunciationMistakes.slice(0, 3).map(m => m.mistake);
      challenges.push({
        area: 'Pronunciation',
        description: `Recurring pronunciation difficulties with: ${words.join(', ')}`,
        frequency: pronunciationMistakes.length,
        suggestions: [
          'Practice with minimal pairs',
          'Listen and repeat exercises',
          'Use pronunciation feedback tools',
        ],
        priority: 'high',
      });
    }

    // Grammar challenges
    const grammarMistakes = mistakes.filter(m => m.type === 'grammar');
    if (grammarMistakes.length >= 2) {
      challenges.push({
        area: 'Grammar',
        description: 'Need more practice with sentence structure',
        frequency: grammarMistakes.length,
        suggestions: [
          'Sentence building exercises',
          'Grammar pattern practice',
          'Structured conversation practice',
        ],
        priority: 'medium',
      });
    }

    // Confidence challenges
    if (confidence.length > 0) {
      const latest = confidence[confidence.length - 1];
      if (latest.overall < 50) {
        challenges.push({
          area: 'Confidence',
          description: 'Building confidence in speaking situations',
          frequency: 0,
          suggestions: [
            'Practice with favorite topics',
            'Shorter, success-oriented sessions',
            'Positive reinforcement activities',
          ],
          priority: 'high',
        });
      }
    }

    return challenges;
  }

  /**
   * Generate recommendations
   */
  private generateRecommendations(
    mistakes: any[],
    vocabulary: any[],
    topics: any[],
    confidence: any[]
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];

    // Based on mistakes
    if (mistakes.length > 0) {
      const mistakeTypes = new Set(mistakes.map(m => m.type));
      mistakeTypes.forEach(type => {
        recommendations.push({
          title: `${type.charAt(0).toUpperCase() + type.slice(1)} Practice`,
          description: `Focus on improving ${type} through targeted exercises`,
          type: 'practice',
          priority: 'high',
          estimatedTime: 15,
          expectedBenefit: `Reduce ${type} errors and improve accuracy`,
        });
      });
    }

    // Vocabulary expansion
    if (vocabulary.length >= 10) {
      recommendations.push({
        title: 'Advanced Vocabulary',
        description: 'Ready to learn more complex words and phrases',
        type: 'lesson',
        priority: 'medium',
        estimatedTime: 20,
        expectedBenefit: 'Expand expression ability and comprehension',
      });
    }

    // Topic-based learning
    if (topics.length > 0) {
      const favoriteTopic = topics[0];
      recommendations.push({
        title: `Explore ${favoriteTopic.topic}`,
        description: `Deep dive into ${favoriteTopic.topic} - a high-interest area`,
        type: 'activity',
        priority: 'high',
        estimatedTime: 25,
        expectedBenefit: 'Increase engagement and vocabulary in preferred topics',
      });
    }

    // Review sessions
    if (vocabulary.length >= 20) {
      recommendations.push({
        title: 'Vocabulary Review',
        description: 'Review and reinforce previously learned words',
        type: 'review',
        priority: 'medium',
        estimatedTime: 10,
        expectedBenefit: 'Strengthen long-term retention',
      });
    }

    // Confidence building
    if (confidence.length > 0 && confidence[confidence.length - 1].overall < 60) {
      recommendations.push({
        title: 'Confidence Building Activities',
        description: 'Fun, low-pressure speaking activities',
        type: 'activity',
        priority: 'high',
        estimatedTime: 20,
        expectedBenefit: 'Build speaking confidence and reduce anxiety',
      });
    }

    return recommendations;
  }

  /**
   * Generate achievements
   */
  private generateAchievements(
    allVocabulary: any[],
    allConfidence: any[],
    periodVocabulary: any[],
    periodConfidence: any[]
  ): Achievement[] {
    const achievements: Achievement[] = [];
    const now = Date.now();

    // Vocabulary milestones
    if (allVocabulary.length >= 100 && periodVocabulary.some(v => v.firstSeen >= now - 7 * 24 * 60 * 60 * 1000)) {
      achievements.push({
        id: 'vocab_100',
        title: 'Word Master',
        description: 'Mastered 100 words!',
        unlockedAt: now,
        category: 'vocabulary',
        icon: '📚',
      });
    } else if (allVocabulary.length >= 50 && periodVocabulary.length >= 5) {
      achievements.push({
        id: 'vocab_50',
        title: 'Word Collector',
        description: 'Mastered 50 words!',
        unlockedAt: now,
        category: 'vocabulary',
        icon: '📖',
      });
    }

    // Confidence milestones
    if (periodConfidence.length > 0) {
      const latest = periodConfidence[periodConfidence.length - 1];
      if (latest.overall >= 70) {
        achievements.push({
          id: 'confidence_high',
          title: 'Confident Speaker',
          description: 'Achieved high speaking confidence!',
          unlockedAt: now,
          category: 'confidence',
          icon: '⭐',
        });
      }
    }

    // Streak achievements
    const streak = this.calculateStreak(allConfidence);
    if (streak >= 7) {
      achievements.push({
        id: 'streak_7',
        title: '7-Day Streak',
        description: 'Practiced for 7 days in a row!',
        unlockedAt: now,
        category: 'consistency',
        icon: '🔥',
      });
    }

    // New vocabulary this period
    if (periodVocabulary.length >= 10) {
      achievements.push({
        id: 'vocab_growth',
        title: 'Learning Machine',
        description: `Learned ${periodVocabulary.length} new words this period!`,
        unlockedAt: now,
        category: 'progress',
        icon: '🚀',
      });
    }

    return achievements;
  }

  /**
   * Generate monthly summary for parents
   */
  async generateMonthlySummary(userId: string, firstName: string): Promise<string> {
    const report = await this.generateReport(userId, 30, firstName);
    if (!report) return 'Unable to generate report at this time.';

    const { summary, improvements, challenges, achievements } = report;

    let summaryText = `📊 Monthly Progress Report for ${firstName}\n\n`;

    // Overview
    summaryText += `📈 Overview:\n`;
    summaryText += `• Completed ${summary.totalSessions} practice sessions (${summary.totalMinutes} minutes)\n`;
    summaryText += `• Learned ${summary.vocabularyGrowth} new words\n`;
    summaryText += `• Confidence ${summary.confidenceChange >= 0 ? 'increased' : 'changed'} by ${Math.abs(summary.confidenceChange)} points\n`;
    if (summary.streakDays > 1) {
      summaryText += `• Maintained a ${summary.streakDays}-day learning streak! 🔥\n`;
    }
    summaryText += `\n`;

    // Improvements
    if (improvements.length > 0) {
      summaryText += `✨ Key Improvements:\n`;
      improvements.forEach(imp => {
        summaryText += `• ${imp.area}: ${imp.description}\n`;
      });
      summaryText += `\n`;
    }

    // Achievements
    if (achievements.length > 0) {
      summaryText += `🏆 Achievements Unlocked:\n`;
      achievements.forEach(ach => {
        summaryText += `${ach.icon} ${ach.title}: ${ach.description}\n`;
      });
      summaryText += `\n`;
    }

    // Areas for growth
    if (challenges.length > 0) {
      summaryText += `🎯 Focus Areas:\n`;
      challenges.forEach(ch => {
        summaryText += `• ${ch.area}: ${ch.description}\n`;
      });
      summaryText += `\n`;
    }

    // Next steps
    summaryText += `➡️ Recommended Next Steps:\n`;
    const topRecommendations = report.recommendations.slice(0, 3);
    topRecommendations.forEach(rec => {
      summaryText += `• ${rec.title}: ${rec.description}\n`;
    });

    return summaryText;
  }

  /**
   * Generate weekly highlights
   */
  async generateWeeklyHighlights(userId: string): Promise<string[]> {
    const report = await this.generateReport(userId, 7);
    if (!report) return [];

    const highlights: string[] = [];

    // Vocabulary highlight
    if (report.summary.vocabularyGrowth > 0) {
      highlights.push(`Learned ${report.summary.vocabularyGrowth} new words this week! 📚`);
    }

    // Confidence highlight
    if (report.summary.confidenceChange > 5) {
      highlights.push(`Speaking confidence improved by ${Math.round(report.summary.confidenceChange)}%! ⭐`);
    }

    // Streak highlight
    if (report.summary.streakDays >= 3) {
      highlights.push(`On a ${report.summary.streakDays}-day learning streak! 🔥`);
    }

    // Achievement highlight
    if (report.achievements.length > 0) {
      highlights.push(`Unlocked ${report.achievements.length} new achievement${report.achievements.length > 1 ? 's' : ''}! 🏆`);
    }

    // Session highlight
    if (report.summary.totalSessions >= 5) {
      highlights.push(`Completed ${report.summary.totalSessions} practice sessions! 💪`);
    }

    return highlights;
  }
}

// Export singleton instance
export const progressReportGenerator = new ProgressReportGenerator();

// Export class
export default ProgressReportGenerator;

