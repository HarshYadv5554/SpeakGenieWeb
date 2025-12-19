/**
 * Supermemory Integration Helper
 * Provides helper functions for integrating Supermemory with existing components
 */

import { learnerMemoryManager } from './learnerMemoryManager';
import { curriculumGenerator } from './curriculumGenerator';
import type {
  SpeakingMistake,
  VocabularyItem,
  ConfidenceMetrics,
  CharacterPreference,
  TopicInterest,
} from '../types/supermemory';

/**
 * Process AI call feedback and store in memory
 */
export async function processAICallFeedback(
  userId: string,
  sessionId: string,
  feedback: {
    characterId: string;
    characterName: string;
    topic: string;
    duration: number; // minutes
    scores?: {
      fluency?: number;
      pronunciation?: number;
      vocabulary?: number;
      confidence?: number;
      overall?: number;
    };
    mistakes?: Array<{
      type: 'pronunciation' | 'grammar' | 'vocabulary' | 'fluency';
      text: string;
      correction?: string;
      context?: string;
    }>;
    newWords?: Array<{
      word: string;
      meaning: string;
      context?: string;
    }>;
    conversationHighlights?: string[];
    emotionalTone?: 'positive' | 'neutral' | 'frustrated' | 'excited';
  }
): Promise<boolean> {
  try {
    const promises: Promise<any>[] = [];

    // Record mistakes
    if (feedback.mistakes && feedback.mistakes.length > 0) {
      feedback.mistakes.forEach(mistake => {
        const speakingMistake: SpeakingMistake = {
          type: mistake.type,
          mistake: mistake.text,
          correction: mistake.correction || '',
          context: mistake.context || feedback.topic,
          occurrences: 1,
          lastSeen: Date.now(),
          resolved: false,
        };
        promises.push(
          learnerMemoryManager.recordSpeakingMistake(
            userId,
            speakingMistake,
            sessionId,
            feedback.characterId
          )
        );
      });
    }

    // Record new vocabulary
    if (feedback.newWords && feedback.newWords.length > 0) {
      feedback.newWords.forEach(word => {
        const vocabulary: VocabularyItem = {
          word: word.word,
          meaning: word.meaning,
          masteryLevel: 50, // Initial mastery
          firstSeen: Date.now(),
          lastPracticed: Date.now(),
          usageCount: 1,
          exampleSentences: word.context ? [word.context] : [],
        };
        promises.push(
          learnerMemoryManager.recordMasteredVocabulary(userId, vocabulary, 'ai_call')
        );
      });
    }

    // Record confidence metrics
    if (feedback.scores) {
      const confidenceMetrics: ConfidenceMetrics = {
        overall: feedback.scores.overall || 50,
        speaking: feedback.scores.confidence || 50,
        listening: feedback.scores.fluency || 50,
        interaction: feedback.scores.overall || 50,
        trend: 'stable',
        lastUpdated: Date.now(),
      };
      promises.push(
        learnerMemoryManager.updateConfidenceLevel(userId, confidenceMetrics, sessionId)
      );
    }

    // Record character interaction
    const characterPref: CharacterPreference = {
      characterId: feedback.characterId,
      characterName: feedback.characterName,
      interactionCount: 1,
      favoriteRating: feedback.scores?.overall ? Math.round(feedback.scores.overall / 10) : 5,
      lastInteraction: Date.now(),
      memorableConversations: feedback.conversationHighlights || [],
    };
    promises.push(
      learnerMemoryManager.recordCharacterInteraction(userId, characterPref, sessionId)
    );

    // Record topic interest
    const topicInterest: TopicInterest = {
      topic: feedback.topic,
      category: 'conversation',
      interestLevel: feedback.scores?.overall || 50,
      engagementTime: feedback.duration,
      relatedVocabulary: feedback.newWords?.map(w => w.word) || [],
      suggestedNextTopics: [],
    };
    promises.push(
      learnerMemoryManager.recordTopicInterest(userId, topicInterest, sessionId)
    );

    // Wait for all to complete
    await Promise.all(promises);

    return true;
  } catch (error) {
    console.error('Error processing AI call feedback:', error);
    return false;
  }
}

/**
 * Get personalized greeting for AI character based on memory
 */
export async function getPersonalizedGreeting(
  userId: string,
  characterId: string,
  characterName: string,
  childName: string
): Promise<string> {
  try {
    // Get recent conversations with this character
    const recentConversations = await learnerMemoryManager.getRecentConversations(
      userId,
      characterId
    );

    // Get favorite topics
    const topics = await learnerMemoryManager.getTopicInterests(userId);

    if (recentConversations.length > 0) {
      const lastConvo = recentConversations[0];
      const lastTopic = lastConvo.topic || 'our last chat';
      
      return `Hey ${childName}! Great to see you again! Remember when we talked about ${lastTopic}? ` +
             `That was so fun! What would you like to talk about today?`;
    } else if (topics.length > 0) {
      const favoriteTopic = topics[0].topic;
      return `Hi ${childName}! I'm ${characterName}! I heard you like ${favoriteTopic}. ` +
             `That's so cool! Want to chat about it?`;
    } else {
      return `Hello ${childName}! I'm ${characterName}! I'm so excited to get to know you! ` +
             `What do you like to talk about?`;
    }
  } catch (error) {
    console.error('Error generating personalized greeting:', error);
    return `Hello ${childName}! I'm ${characterName}! Ready for a fun conversation?`;
  }
}

/**
 * Get conversation context for AI to maintain continuity
 */
export async function getConversationContext(
  userId: string,
  characterId?: string
): Promise<string> {
  try {
    const [recentConversations, topics, vocabulary, mistakes] = await Promise.all([
      learnerMemoryManager.getRecentConversations(userId, characterId),
      learnerMemoryManager.getTopicInterests(userId),
      learnerMemoryManager.getMasteredVocabulary(userId, 20),
      learnerMemoryManager.getSpeakingMistakes(userId, 10),
    ]);

    let context = 'LEARNER CONTEXT:\n\n';

    // Recent conversations
    if (recentConversations.length > 0) {
      context += 'Recent Topics Discussed:\n';
      recentConversations.slice(0, 3).forEach(conv => {
        context += `- ${conv.topic} (${conv.emotionalTone || 'neutral'} tone)\n`;
      });
      context += '\n';
    }

    // Interests
    if (topics.length > 0) {
      context += 'Topics of Interest:\n';
      topics.slice(0, 3).forEach(topic => {
        context += `- ${topic.topic} (interest level: ${topic.interestLevel}%)\n`;
      });
      context += '\n';
    }

    // Vocabulary to reinforce
    if (vocabulary.length > 0) {
      context += 'Recently Learned Words (use these naturally):\n';
      context += vocabulary.slice(0, 5).map(v => v.word).join(', ');
      context += '\n\n';
    }

    // Areas to avoid/support
    if (mistakes.length > 0) {
      const pronunciationIssues = mistakes.filter(m => m.type === 'pronunciation');
      if (pronunciationIssues.length > 0) {
        context += 'Pronunciation Challenges (be supportive):\n';
        context += pronunciationIssues.slice(0, 3).map(m => m.mistake).join(', ');
        context += '\n\n';
      }
    }

    context += 'INSTRUCTION: Use this context to personalize the conversation, maintain continuity, ' +
               'and provide appropriate support. Be encouraging and build on past interactions.';

    return context;
  } catch (error) {
    console.error('Error getting conversation context:', error);
    return 'No specific context available. Engage naturally and positively.';
  }
}

/**
 * Get suggested next activities based on memory
 */
export async function getSuggestedActivities(userId: string): Promise<Array<{
  title: string;
  description: string;
  type: 'lesson' | 'practice' | 'story' | 'quiz' | 'call';
  priority: 'high' | 'medium' | 'low';
  estimatedTime: number;
}>> {
  try {
    const suggestions = await curriculumGenerator.suggestNextLesson(userId);
    
    return suggestions.map(suggestion => ({
      title: suggestion,
      description: `Personalized ${suggestion.toLowerCase()} based on your learning history`,
      type: 'lesson' as const,
      priority: 'high' as const,
      estimatedTime: 20,
    }));
  } catch (error) {
    console.error('Error getting suggested activities:', error);
    return [];
  }
}

/**
 * Analyze conversation and extract learnings
 */
export function analyzeConversation(
  transcript: Array<{ speaker: 'ai' | 'user'; text: string; timestamp: number }>
): {
  mistakes: Array<{ type: string; text: string; correction?: string }>;
  newWords: Array<{ word: string; meaning: string }>;
  topic: string;
  emotionalTone: 'positive' | 'neutral' | 'frustrated' | 'excited';
  highlights: string[];
} {
  // This is a simplified analysis - in production, you'd use AI/ML for this
  const analysis = {
    mistakes: [] as Array<{ type: string; text: string; correction?: string }>,
    newWords: [] as Array<{ word: string; meaning: string }>,
    topic: 'general conversation',
    emotionalTone: 'positive' as const,
    highlights: [] as string[],
  };

  // Extract potential mistakes (simple pattern matching - would use AI in production)
  transcript.filter(t => t.speaker === 'user').forEach(utterance => {
    // Check for common patterns that might indicate mistakes
    // This is just a placeholder - real implementation would use NLP
    
    // Extract notable user responses as highlights
    if (utterance.text.length > 20) {
      analysis.highlights.push(utterance.text.substring(0, 100));
    }
  });

  // Determine topic from conversation (simple keyword extraction)
  const allText = transcript.map(t => t.text).join(' ').toLowerCase();
  if (allText.includes('animal') || allText.includes('dog') || allText.includes('cat')) {
    analysis.topic = 'animals';
  } else if (allText.includes('school') || allText.includes('teacher') || allText.includes('class')) {
    analysis.topic = 'school';
  } else if (allText.includes('sport') || allText.includes('football') || allText.includes('cricket')) {
    analysis.topic = 'sports';
  }

  return analysis;
}

/**
 * Generate AI system prompt with memory context
 */
export async function generateAISystemPrompt(
  userId: string,
  characterId: string,
  _characterName: string,
  childName: string,
  basePrompt: string
): Promise<string> {
  const context = await getConversationContext(userId, characterId);
  
  return `${basePrompt}\n\n` +
         `CHILD'S NAME: ${childName}\n\n` +
         `${context}\n\n` +
         `Remember to:\n` +
         `- Maintain continuity with past conversations\n` +
         `- Use topics the child is interested in\n` +
         `- Reinforce recently learned vocabulary naturally\n` +
         `- Be supportive of pronunciation challenges\n` +
         `- Adapt difficulty to the child's level\n` +
         `- Keep the conversation engaging and fun!`;
}

export default {
  processAICallFeedback,
  getPersonalizedGreeting,
  getConversationContext,
  getSuggestedActivities,
  analyzeConversation,
  generateAISystemPrompt,
};

