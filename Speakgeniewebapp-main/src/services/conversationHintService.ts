import { sendGeminiChat } from './geminiClient';

export interface ConversationHint {
    id: string;
    text: string;
    topic?: string;
    difficulty?: 'easy' | 'medium' | 'hard';
    source: 'gemini' | 'fallback';
}

export interface HintGenerationContext {
    age?: number;
    englishLevel?: 'beginner' | 'intermediate' | 'advanced';
    callType?: 'p2p' | 'ai';
    previousTopics?: string[];
}

// Fallback hints for when Gemini is unavailable
const FALLBACK_HINTS: Record<string, ConversationHint[]> = {
    beginner: [
        { id: 'fb-b1', text: 'Ask your partner what their favorite color is.', topic: 'preferences', difficulty: 'easy', source: 'fallback' },
        { id: 'fb-b2', text: 'Talk about your favorite animal.', topic: 'animals', difficulty: 'easy', source: 'fallback' },
        { id: 'fb-b3', text: 'Ask what they like to eat for breakfast.', topic: 'food', difficulty: 'easy', source: 'fallback' },
        { id: 'fb-b4', text: 'Tell them about your family members.', topic: 'family', difficulty: 'easy', source: 'fallback' },
        { id: 'fb-b5', text: 'Ask about their favorite game or toy.', topic: 'hobbies', difficulty: 'easy', source: 'fallback' },
        { id: 'fb-b6', text: 'Talk about what you did today.', topic: 'daily-life', difficulty: 'easy', source: 'fallback' },
        { id: 'fb-b7', text: 'Ask which season they like best - winter, summer, spring, or fall.', topic: 'preferences', difficulty: 'easy', source: 'fallback' },
        { id: 'fb-b8', text: 'Share your favorite cartoon or TV show.', topic: 'entertainment', difficulty: 'easy', source: 'fallback' },
    ],
    intermediate: [
        { id: 'fb-i1', text: 'Ask your partner about their hobbies and interests.', topic: 'hobbies', difficulty: 'medium', source: 'fallback' },
        { id: 'fb-i2', text: 'Talk about a movie or book you enjoyed recently.', topic: 'entertainment', difficulty: 'medium', source: 'fallback' },
        { id: 'fb-i3', text: 'Ask them about their school and favorite subjects.', topic: 'education', difficulty: 'medium', source: 'fallback' },
        { id: 'fb-i4', text: 'Share a fun experience or trip you had.', topic: 'experiences', difficulty: 'medium', source: 'fallback' },
        { id: 'fb-i5', text: 'Ask what they want to be when they grow up.', topic: 'future', difficulty: 'medium', source: 'fallback' },
        { id: 'fb-i6', text: 'Talk about your favorite sport or physical activity.', topic: 'sports', difficulty: 'medium', source: 'fallback' },
        { id: 'fb-i7', text: 'Ask them to describe their best friend.', topic: 'relationships', difficulty: 'medium', source: 'fallback' },
        { id: 'fb-i8', text: 'Share something new you learned this week.', topic: 'learning', difficulty: 'medium', source: 'fallback' },
    ],
    advanced: [
        { id: 'fb-a1', text: 'Discuss a book you read recently and what you found interesting about it.', topic: 'literature', difficulty: 'hard', source: 'fallback' },
        { id: 'fb-a2', text: 'Ask your partner about their goals for the future and why.', topic: 'aspirations', difficulty: 'hard', source: 'fallback' },
        { id: 'fb-a3', text: 'Talk about an important issue in your community or school.', topic: 'social-issues', difficulty: 'hard', source: 'fallback' },
        { id: 'fb-a4', text: 'Share your perspective on the importance of learning English.', topic: 'education', difficulty: 'hard', source: 'fallback' },
        { id: 'fb-a5', text: 'Ask them to describe a challenging situation they overcame.', topic: 'experiences', difficulty: 'hard', source: 'fallback' },
        { id: 'fb-a6', text: 'Discuss how technology has changed the way students learn.', topic: 'technology', difficulty: 'hard', source: 'fallback' },
        { id: 'fb-a7', text: 'Talk about a person who inspires you and explain why.', topic: 'inspiration', difficulty: 'hard', source: 'fallback' },
        { id: 'fb-a8', text: 'Ask about their opinion on working in teams versus working alone.', topic: 'collaboration', difficulty: 'hard', source: 'fallback' },
    ],
};

/**
 * Generate conversation hints using Gemini API
 */
export async function generateConversationHints(
    context: HintGenerationContext
): Promise<ConversationHint[]> {
    const { age, englishLevel = 'intermediate', callType = 'p2p' } = context;

    // Only generate hints for P2P calls
    if (callType !== 'p2p') {
        return [];
    }

    // Determine age band
    const ageBand = getAgeBand(age);

    // Build Gemini prompt
    const prompt = buildHintPrompt(ageBand, englishLevel);

    try {
        console.log('[ConversationHints] Generating hints via Gemini...', { ageBand, englishLevel });

        const response = await sendGeminiChat([], prompt);

        if (!response) {
            console.warn('[ConversationHints] Gemini returned null, using fallback hints');
            return getFallbackHints(englishLevel);
        }

        // Parse Gemini response
        const hints = parseGeminiHints(response);

        if (hints.length === 0) {
            console.warn('[ConversationHints] Failed to parse Gemini response, using fallback');
            return getFallbackHints(englishLevel);
        }

        console.log('[ConversationHints] Successfully generated', hints.length, 'hints');
        return hints;

    } catch (error) {
        console.error('[ConversationHints] Error generating hints:', error);
        return getFallbackHints(englishLevel);
    }
}

/**
 * Get age band from age number
 */
function getAgeBand(age?: number): string {
    if (!age) return '10-12';

    if (age <= 10) return '8-10';
    if (age <= 14) return '11-14';
    return '15-18';
}

/**
 * Build Gemini prompt for hint generation
 */
function buildHintPrompt(ageBand: string, englishLevel: string): string {
    return `You are an English speaking practice coach for SpeakGenie, helping students aged ${ageBand} at ${englishLevel} level.

Generate 8 conversation prompts that students can use during a P2P (peer-to-peer) practice call. These prompts should help them maintain an engaging conversation.

REQUIREMENTS:
- Age-appropriate for ${ageBand} year olds
- Match ${englishLevel} English level (vocabulary and complexity)
- Encourage speaking and two-way conversation
- Be specific and concrete (avoid generic prompts)
- Use Indian English context where relevant
- Make them fun and interesting for young learners
- Each prompt should start with action words like "Ask", "Tell", "Talk about", "Share", "Describe"

FORMAT YOUR RESPONSE AS A JSON ARRAY:
[
  {
    "text": "Ask your partner about their favorite subject in school and why they like it.",
    "topic": "education",
    "difficulty": "medium"
  },
  ...
]

Generate exactly 8 prompts. Return ONLY the JSON array, no other text.`;
}

/**
 * Parse Gemini response into ConversationHint array
 */
function parseGeminiHints(response: string): ConversationHint[] {
    try {
        // Extract JSON array from response
        const jsonMatch = response.match(/\[[\s\S]*\]/);
        if (!jsonMatch) {
            console.error('[ConversationHints] No JSON array found in response');
            return [];
        }

        const parsed = JSON.parse(jsonMatch[0]);

        if (!Array.isArray(parsed)) {
            console.error('[ConversationHints] Parsed response is not an array');
            return [];
        }

        // Convert to ConversationHint format
        return parsed.map((item, index) => ({
            id: `gemini-${Date.now()}-${index}`,
            text: item.text || '',
            topic: item.topic,
            difficulty: item.difficulty as 'easy' | 'medium' | 'hard' | undefined,
            source: 'gemini' as const,
        })).filter(hint => hint.text.length > 0);

    } catch (error) {
        console.error('[ConversationHints] Failed to parse Gemini response:', error);
        return [];
    }
}

/**
 * Get fallback hints based on English level
 */
function getFallbackHints(englishLevel: string): ConversationHint[] {
    const hints = FALLBACK_HINTS[englishLevel] || FALLBACK_HINTS.intermediate;
    console.log('[ConversationHints] Using fallback hints for level:', englishLevel);
    return [...hints]; // Return a copy
}
