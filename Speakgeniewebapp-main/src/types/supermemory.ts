/**
 * Supermemory Integration Types for SpeakGenie
 * Provides long-term memory and personalized learning tracking
 */

// ============================================================================
// Core Memory Types
// ============================================================================

export interface SupermemoryConfig {
  apiKey: string;
  baseUrl?: string;
  userId?: string;
}

export interface MemoryMetadata {
  timestamp: number;
  source: 'ai_call' | 'quiz' | 'story' | 'practice' | 'manual';
  sessionId?: string;
  characterId?: string;
  confidence?: number; // 0-1 confidence score
}

export interface Memory {
  id: string;
  content: string;
  metadata: MemoryMetadata;
  tags?: string[];
  category: MemoryCategory;
}

export type MemoryCategory = 
  | 'speaking_mistake'
  | 'vocabulary_mastered'
  | 'sentence_pattern'
  | 'confidence_level'
  | 'favorite_character'
  | 'story_preference'
  | 'topic_interest'
  | 'achievement'
  | 'conversation_context'
  | 'pronunciation_error'
  | 'grammar_issue'
  | 'learning_milestone';

// ============================================================================
// Learning & Progress Tracking Types
// ============================================================================

export interface SpeakingMistake {
  type: 'pronunciation' | 'grammar' | 'vocabulary' | 'fluency';
  mistake: string;
  correction: string;
  context: string;
  occurrences: number;
  lastSeen: number;
  resolved: boolean;
}

export interface VocabularyItem {
  word: string;
  meaning: string;
  masteryLevel: number; // 0-100
  firstSeen: number;
  lastPracticed: number;
  usageCount: number;
  exampleSentences: string[];
}

export interface SentencePattern {
  pattern: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  masteryLevel: number; // 0-100
  examples: string[];
  commonMistakes: string[];
}

export interface ConfidenceMetrics {
  overall: number; // 0-100
  speaking: number;
  listening: number;
  interaction: number;
  trend: 'improving' | 'stable' | 'declining';
  lastUpdated: number;
}

// ============================================================================
// Preferences & Continuity Types
// ============================================================================

export interface CharacterPreference {
  characterId: string;
  characterName: string;
  interactionCount: number;
  favoriteRating: number; // 0-10
  lastInteraction: number;
  memorableConversations: string[];
}

export interface StoryPreference {
  storyId: string;
  title: string;
  genre: string;
  completionStatus: 'not_started' | 'in_progress' | 'completed';
  enjoymentRating: number; // 0-10
  lastAccessed: number;
  keyMoments: string[];
}

export interface TopicInterest {
  topic: string;
  category: string;
  interestLevel: number; // 0-100
  engagementTime: number; // minutes
  relatedVocabulary: string[];
  suggestedNextTopics: string[];
}

// ============================================================================
// Curriculum & Lesson Generation Types
// ============================================================================

export interface LessonPlan {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  objectives: string[];
  activities: LessonActivity[];
  estimatedDuration: number; // minutes
  prerequisites: string[];
  nextSteps: string[];
  generatedFrom: MemoryInsight[];
}

export interface LessonActivity {
  type: 'conversation' | 'vocabulary' | 'pronunciation' | 'story' | 'quiz';
  content: string;
  instructions: string;
  focusAreas: string[];
  estimatedTime: number; // minutes
}

export interface MemoryInsight {
  insight: string;
  category: MemoryCategory;
  importance: 'high' | 'medium' | 'low';
  actionable: boolean;
  relatedMemories: string[];
}

// ============================================================================
// Progress Reports & Analytics Types
// ============================================================================

export interface ProgressReport {
  userId: string;
  period: {
    start: number;
    end: number;
  };
  summary: ProgressSummary;
  improvements: Improvement[];
  challenges: Challenge[];
  recommendations: Recommendation[];
  achievements: Achievement[];
}

export interface ProgressSummary {
  totalSessions: number;
  totalMinutes: number;
  vocabularyGrowth: number;
  confidenceChange: number;
  accuracyImprovement: number;
  streakDays: number;
}

export interface Improvement {
  area: string;
  improvement: number; // percentage
  description: string;
  examples: string[];
}

export interface Challenge {
  area: string;
  description: string;
  frequency: number;
  suggestions: string[];
  priority: 'high' | 'medium' | 'low';
}

export interface Recommendation {
  title: string;
  description: string;
  type: 'practice' | 'lesson' | 'activity' | 'review';
  priority: 'high' | 'medium' | 'low';
  estimatedTime: number;
  expectedBenefit: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlockedAt: number;
  category: string;
  icon?: string;
}

// ============================================================================
// Gamification & Challenge Types
// ============================================================================

export interface PersonalizedChallenge {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly' | 'milestone';
  difficulty: 'easy' | 'medium' | 'hard';
  progress: number; // 0-100
  goal: ChallengeGoal;
  reward: Reward;
  expiresAt?: number;
  basedOnMemories: string[];
}

export interface ChallengeGoal {
  type: 'vocabulary' | 'pronunciation' | 'conversation' | 'practice_time' | 'accuracy';
  target: number;
  current: number;
  metric: string;
}

export interface Reward {
  type: 'xp' | 'badge' | 'unlock' | 'special_item';
  value: number | string;
  description: string;
}

// ============================================================================
// API Request/Response Types
// ============================================================================

export interface StoreMemoryRequest {
  userId: string;
  content: string;
  category: MemoryCategory;
  metadata: MemoryMetadata;
  tags?: string[];
}

export interface StoreMemoryResponse {
  success: boolean;
  memoryId: string;
  message?: string;
}

export interface RecallMemoryRequest {
  userId: string;
  query?: string;
  category?: MemoryCategory;
  tags?: string[];
  limit?: number;
  timeRange?: {
    start: number;
    end: number;
  };
}

export interface RecallMemoryResponse {
  success: boolean;
  memories: Memory[];
  totalCount: number;
}

export interface GenerateLessonRequest {
  userId: string;
  targetDifficulty?: 'beginner' | 'intermediate' | 'advanced';
  focusAreas?: string[];
  duration?: number;
}

export interface GenerateLessonResponse {
  success: boolean;
  lessonPlan: LessonPlan;
  reasoning: string;
}

// ============================================================================
// Context & State Types
// ============================================================================

export interface LearnerProfile {
  userId: string;
  firstName: string;
  age: number;
  currentLevel: string;
  confidenceMetrics: ConfidenceMetrics;
  vocabularySize: number;
  totalLearningTime: number; // minutes
  strengths: string[];
  areasForImprovement: string[];
  learningStyle: 'visual' | 'auditory' | 'kinesthetic' | 'mixed';
  lastUpdated: number;
}

export interface ConversationContext {
  sessionId: string;
  characterId: string;
  topic: string;
  startTime: number;
  previousConversations: string[];
  emotionalTone: 'positive' | 'neutral' | 'frustrated' | 'excited';
  childResponses: string[];
  aiResponses: string[];
}

export interface MemoryStats {
  totalMemories: number;
  memoriesByCategory: Record<MemoryCategory, number>;
  oldestMemory: number;
  newestMemory: number;
  mostCommonTags: string[];
}

