/**
 * Reading Comprehension Service
 * Generates reading stories with comprehension questions using Gemini API
 */

import { sendGeminiChat } from './geminiClient';
import type { LearnerContext } from './quizGenerator';
import { cleanMarkdown } from '../utils/textCleaner';

export interface ReadingStory {
  title: string;
  content: string;
  estimatedReadingTime: number;
  vocabulary?: Array<{ word: string; definition: string }>;
  questions: Array<{
    question: string;
    options: string[];
    correctAnswer: number;
    explanation?: string;
  }>;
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

export async function generateReadingStory(
  difficulty: 'easy' | 'medium' | 'hard',
  theme?: string,
  learnerContext?: LearnerContext
): Promise<ReadingStory | null> {
  const learnerProfileBlock = buildLearnerProfilePrompt(learnerContext);
  
  const storyLength = difficulty === 'easy' ? '150-200 words' : difficulty === 'medium' ? '250-350 words' : '400-500 words';
  const questionCount = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 4 : 5;
  const readingTime = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 3 : 5;

  const themeText = theme ? `Theme: ${theme}` : 'Theme: Choose an engaging, age-appropriate theme (adventure, friendship, nature, animals, school, etc.)';

  const prompt = `You are a friendly ESL tutor creating a reading comprehension story for a child.

${learnerProfileBlock}

Create a reading comprehension story with:
- Difficulty: ${difficulty}
- Story length: ${storyLength}
- ${questionCount} comprehension questions
- Age-appropriate vocabulary and sentence structure
- Engaging, fun narrative
${themeText}

Format the response as JSON:
{
  "title": "Story Title",
  "content": "The full story text here...",
  "estimatedReadingTime": ${readingTime},
  "vocabulary": [
    {"word": "word1", "definition": "simple definition"},
    {"word": "word2", "definition": "simple definition"}
  ],
  "questions": [
    {
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0
    }
  ]
}

Important:
- Keep vocabulary simple and age-appropriate (3-5 key words)
- Questions should test understanding, not memory
- All options should be plausible
- correctAnswer is 0-indexed (0 = first option, 1 = second option, etc.)
- Story should be engaging and fun
- Use simple, clear language

Return ONLY the JSON. No prose, no markdown formatting.`;

  try {
    const response = await sendGeminiChat([], prompt);
    if (!response) return null;

    // Clean markdown from response
    let cleanedResponse = cleanMarkdown(response);
    
    // Extract JSON from response (handle cases where there might be extra text)
    const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('No JSON found in response');
      return null;
    }

    const jsonStr = jsonMatch[0];
    const data = JSON.parse(jsonStr);

    // Validate and structure the response
    if (!data.title || !data.content || !data.questions) {
      console.error('Invalid story data structure');
      return null;
    }

    // Clean content
    const story: ReadingStory = {
      title: cleanMarkdown(data.title),
      content: cleanMarkdown(data.content),
      estimatedReadingTime: data.estimatedReadingTime || readingTime,
      vocabulary: data.vocabulary?.map((v: any) => ({
        word: cleanMarkdown(v.word || ''),
        definition: cleanMarkdown(v.definition || '')
      })) || [],
      questions: data.questions.map((q: any) => ({
        question: cleanMarkdown(q.question || ''),
        options: (q.options || []).map((opt: string) => cleanMarkdown(opt)),
        correctAnswer: q.correctAnswer ?? 0,
        explanation: q.explanation ? cleanMarkdown(q.explanation) : undefined
      }))
    };

    return story;
  } catch (error) {
    console.error('Error generating reading story:', error);
    return null;
  }
}

