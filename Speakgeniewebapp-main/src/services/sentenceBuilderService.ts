/**
 * Sentence Builder Service
 * Validates sentences and provides grammar feedback using Gemini API
 */

import { sendGeminiChat } from './geminiClient';
import { cleanMarkdown, cleanStringArray } from '../utils/textCleaner';

export interface SentenceValidation {
  isValid: boolean;
  errors: Array<{
    word: string;
    position: number;
    issue: string;
    suggestion: string;
  }>;
  feedback: string;
  correctedSentence?: string;
  grammarRules?: string[];
}

export interface SentenceBuilderExercise {
  words: string[];
  correctOrder: number[];
  hint: string;
  grammarRule: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export async function validateSentence(
  sentence: string,
  learnerContext?: { age?: number; grade?: string; englishLevel?: string }
): Promise<SentenceValidation | null> {
  const age = learnerContext?.age || 10;

  const prompt = `You are a friendly English grammar tutor for kids aged ${age}.

Validate this sentence: "${sentence}"

Check for:
- Grammar errors (subject-verb agreement, tense, articles, etc.)
- Spelling mistakes
- Punctuation issues
- Word order problems

Provide feedback in a simple, encouraging way suitable for a ${age}-year-old.

Format the response as JSON:
{
  "isValid": true/false,
  "errors": [
    {
      "word": "incorrect word",
      "position": 0,
      "issue": "What's wrong",
      "suggestion": "Correct word"
    }
  ],
  "feedback": "Encouraging feedback message",
  "correctedSentence": "Corrected sentence if needed",
  "grammarRules": ["Rule 1", "Rule 2"]
}

Return ONLY the JSON. No prose.`;

  try {
    const response = await sendGeminiChat([], prompt);
    
    if (!response) {
      return null;
    }

    // Extract JSON
    const extractJSON = (text: string): string | null => {
      const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
      if (fenceMatch && fenceMatch[1]) return fenceMatch[1].trim();

      const first = text.indexOf('{');
      const last = text.lastIndexOf('}');
      if (first !== -1 && last !== -1 && last > first) {
        return text.slice(first, last + 1);
      }
      return null;
    };

    const cleaned = extractJSON(response) ?? response;
    const validation = JSON.parse(cleaned) as SentenceValidation;

    // Clean all text fields
    if (validation.feedback) {
      validation.feedback = cleanMarkdown(validation.feedback);
    }
    if (validation.correctedSentence) {
      validation.correctedSentence = cleanMarkdown(validation.correctedSentence);
    }
    if (validation.grammarRules) {
      validation.grammarRules = cleanStringArray(validation.grammarRules);
    }
    if (validation.errors) {
      validation.errors = validation.errors.map(err => ({
        ...err,
        word: cleanMarkdown(err.word),
        issue: cleanMarkdown(err.issue),
        suggestion: cleanMarkdown(err.suggestion)
      }));
    }

    return validation;
  } catch (error) {
    console.error('Error validating sentence:', error);
    return null;
  }
}

export async function generateSentenceBuilderExercise(
  difficulty: 'easy' | 'medium' | 'hard',
  grammarTopic?: string,
  learnerContext?: { age?: number; grade?: string }
): Promise<SentenceBuilderExercise | null> {
  const age = learnerContext?.age || 10;
  const topic = grammarTopic || 'subject-verb agreement';

  const prompt = `You are a friendly English grammar tutor for kids aged ${age}.

Create a sentence builder exercise:
- Difficulty: ${difficulty}
- Grammar topic: ${topic}
- Age: ${age} years

Provide:
- A jumbled sentence (words in wrong order)
- The correct order (array of indices)
- A helpful hint
- The grammar rule being practiced

Format the response as JSON:
{
  "words": ["word1", "word2", "word3", ...],
  "correctOrder": [2, 0, 1, 3, ...],
  "hint": "Helpful hint for the learner",
  "grammarRule": "Grammar rule being practiced",
  "difficulty": "${difficulty}"
}

Return ONLY the JSON. No prose.`;

  try {
    const response = await sendGeminiChat([], prompt);
    
    if (!response) {
      return null;
    }

    const extractJSON = (text: string): string | null => {
      const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
      if (fenceMatch && fenceMatch[1]) return fenceMatch[1].trim();

      const first = text.indexOf('{');
      const last = text.lastIndexOf('}');
      if (first !== -1 && last !== -1 && last > first) {
        return text.slice(first, last + 1);
      }
      return null;
    };

    const cleaned = extractJSON(response) ?? response;
    const exercise = JSON.parse(cleaned) as SentenceBuilderExercise;

    // Clean all text fields
    exercise.words = cleanStringArray(exercise.words || []);
    exercise.hint = cleanMarkdown(exercise.hint || '');
    exercise.grammarRule = cleanMarkdown(exercise.grammarRule || '');

    return exercise;
  } catch (error) {
    console.error('Error generating sentence builder exercise:', error);
    return null;
  }
}

