/**
 * Story Creator Service
 * Generates story prompts and provides feedback on student stories using Gemini API
 */

import { sendGeminiChat } from './geminiClient';
import type { LearnerContext } from './quizGenerator';
import { cleanMarkdown } from '../utils/textCleaner';

export interface StoryPrompt {
  title: string;
  prompt: string;
  characters: string[];
  setting: string;
  beginning?: string;
  wordSuggestions?: string[];
}

export interface StoryFeedback {
  vocabularyScore: number;
  grammarScore: number;
  creativityScore: number;
  overallScore: number;
  strengths: string[];
  improvements: string[];
  suggestions: string[];
  grammarErrors?: Array<{
    sentence: string;
    issue: string;
    suggestion: string;
  }>;
  overallFeedback?: string;
}

const buildLearnerProfilePrompt = (learner?: LearnerContext): string => {
  if (!learner) {
    return `Learner profile:
- Age: 10-12 years old
- Grade: middle school
- English Level: moderate
- Priority: keep content friendly for young learners`;
  }

  const interestText = learner.interests?.length ? learner.interests.join(', ') : 'not specified';
  const name = learner.firstName ?? 'Learner';
  const ageText = learner.age ? `${learner.age} years` : 'not provided';
  const gradeText = learner.grade ?? 'not specified';
  const englishLevel = learner.englishLevel ?? 'not specified';

  return `Learner profile:
- Name: ${name}
- Age: ${ageText}
- Grade/Class: ${gradeText}
- English Level: ${englishLevel}
- Interests: ${interestText}
Priority: age and grade ALWAYS override the requested difficulty when adapting vocabulary and story complexity.`;
};

export async function generateStoryPrompt(
  difficulty: 'easy' | 'medium' | 'hard',
  theme?: string,
  learnerContext?: LearnerContext
): Promise<StoryPrompt | null> {
  const learnerProfileBlock = buildLearnerProfilePrompt(learnerContext);
  
  const wordCount = difficulty === 'easy' ? '50-100 words' : difficulty === 'medium' ? '100-200 words' : '200-300 words';
  const vocabLevel = difficulty === 'easy' ? 'simple, everyday words' : difficulty === 'medium' ? 'moderate vocabulary' : 'rich, descriptive vocabulary';
  const themeText = theme ? `Theme: ${theme}` : 'Theme: Choose an engaging, age-appropriate theme (adventure, friendship, magic, animals, etc.)';

  const prompt = `You are a friendly ESL tutor creating a creative writing prompt for a child.

${learnerProfileBlock}

Create a story writing prompt with:
- Difficulty: ${difficulty}
- Target length: ${wordCount}
- Vocabulary level: ${vocabLevel}
- Age-appropriate and engaging
${themeText}

Format the response as JSON:
{
  "title": "Story Title/Prompt Name",
  "prompt": "A brief, inspiring prompt description (1-2 sentences)",
  "characters": ["Character 1", "Character 2", "Character 3"],
  "setting": "Brief setting description",
  "beginning": "Optional opening sentence to help them start",
  "wordSuggestions": ["word1", "word2", "word3", "word4", "word5"]
}

Important:
- Keep it fun and inspiring
- Characters should be 2-4 interesting characters
- Setting should be clear and engaging
- Beginning is optional but helpful for easy level
- wordSuggestions should be 3-5 relevant words for the story
- All content should be age-appropriate

Return ONLY the JSON. No prose, no markdown formatting.`;

  try {
    const response = await sendGeminiChat([], prompt);
    if (!response) return null;

    // Clean markdown from response
    let cleanedResponse = cleanMarkdown(response);
    
    // Extract JSON from response
    const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('No JSON found in response');
      return null;
    }

    const jsonStr = jsonMatch[0];
    const data = JSON.parse(jsonStr);

    // Validate and structure the response
    if (!data.title || !data.prompt || !data.characters || !data.setting) {
      console.error('Invalid prompt data structure');
      return null;
    }

    const storyPrompt: StoryPrompt = {
      title: cleanMarkdown(data.title),
      prompt: cleanMarkdown(data.prompt),
      characters: (data.characters || []).map((c: string) => cleanMarkdown(c)),
      setting: cleanMarkdown(data.setting),
      beginning: data.beginning ? cleanMarkdown(data.beginning) : undefined,
      wordSuggestions: data.wordSuggestions ? (data.wordSuggestions || []).map((w: string) => cleanMarkdown(w)) : undefined
    };

    return storyPrompt;
  } catch (error) {
    console.error('Error generating story prompt:', error);
    return null;
  }
}

export async function getStoryFeedback(
  storyText: string,
  learnerContext?: LearnerContext
): Promise<StoryFeedback | null> {
  const learnerProfileBlock = buildLearnerProfilePrompt(learnerContext);
  
  const prompt = `You are a friendly ESL tutor providing constructive feedback on a student's creative story.

${learnerProfileBlock}

Student's Story:
${storyText}

Provide detailed, encouraging feedback. Be positive and supportive while offering helpful suggestions.

Format the response as JSON:
{
  "vocabularyScore": 8,
  "grammarScore": 7,
  "creativityScore": 9,
  "overallScore": 8,
  "strengths": [
    "Strength 1",
    "Strength 2",
    "Strength 3"
  ],
  "improvements": [
    "Area to improve 1",
    "Area to improve 2"
  ],
  "suggestions": [
    "Helpful suggestion 1",
    "Helpful suggestion 2"
  ],
  "grammarErrors": [
    {
      "sentence": "Example sentence with error",
      "issue": "What's wrong",
      "suggestion": "Corrected version"
    }
  ],
  "overallFeedback": "Overall encouraging feedback paragraph"
}

Important:
- Scores should be 0-10 (be encouraging, not harsh)
- Provide 2-4 strengths (what they did well)
- Provide 2-3 improvements (areas to work on)
- Provide 2-3 suggestions (how to improve)
- Keep feedback age-appropriate and encouraging
- Focus on learning, not perfection

Return ONLY the JSON. No prose, no markdown formatting.`;

  try {
    const response = await sendGeminiChat([], prompt);
    if (!response) return null;

    // Clean markdown from response
    let cleanedResponse = cleanMarkdown(response);
    
    // Extract JSON from response
    const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('No JSON found in response');
      return null;
    }

    const jsonStr = jsonMatch[0];
    const data = JSON.parse(jsonStr);

    // Validate and structure the response
    if (typeof data.vocabularyScore !== 'number' || 
        typeof data.grammarScore !== 'number' ||
        typeof data.creativityScore !== 'number' ||
        typeof data.overallScore !== 'number') {
      console.error('Invalid feedback data structure');
      return null;
    }

    const feedback: StoryFeedback = {
      vocabularyScore: Math.max(0, Math.min(10, data.vocabularyScore)),
      grammarScore: Math.max(0, Math.min(10, data.grammarScore)),
      creativityScore: Math.max(0, Math.min(10, data.creativityScore)),
      overallScore: Math.max(0, Math.min(10, data.overallScore)),
      strengths: (data.strengths || []).map((s: string) => cleanMarkdown(s)),
      improvements: (data.improvements || []).map((i: string) => cleanMarkdown(i)),
      suggestions: (data.suggestions || []).map((s: string) => cleanMarkdown(s)),
      grammarErrors: data.grammarErrors ? (data.grammarErrors || []).map((e: any) => ({
        sentence: cleanMarkdown(e.sentence || ''),
        issue: cleanMarkdown(e.issue || ''),
        suggestion: cleanMarkdown(e.suggestion || '')
      })) : undefined,
      overallFeedback: data.overallFeedback ? cleanMarkdown(data.overallFeedback) : undefined
    };

    return feedback;
  } catch (error) {
    console.error('Error getting story feedback:', error);
    return null;
  }
}

