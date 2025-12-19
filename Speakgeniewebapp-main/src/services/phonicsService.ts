/**
 * Phonics & Pronunciation Service
 * Generates phonics lessons and word lists using Gemini API
 */

import { sendGeminiChat } from './geminiClient';
import { cleanMarkdown, cleanStringArray } from '../utils/textCleaner';

export interface PhonicsLesson {
  sound: string; // e.g., "sh", "th", "ch"
  soundName: string; // e.g., "SH sound"
  words: Array<{
    word: string;
    phonetic: string;
    example: string; // Example sentence
  }>;
  difficulty: 'easy' | 'medium' | 'hard';
  lessonNumber: number;
}

export interface PhonicsExercise {
  sound: string;
  words: string[];
  correctWords: string[]; // Words that contain the sound
  distractors: string[]; // Words that don't contain the sound
  instructions: string;
}

export async function generatePhonicsLesson(
  sound: string,
  difficulty: 'easy' | 'medium' | 'hard',
  learnerContext?: { age?: number; grade?: string }
): Promise<PhonicsLesson | null> {
  const age = learnerContext?.age || 10;
  const wordCount = difficulty === 'easy' ? 8 : difficulty === 'medium' ? 12 : 16;

  const prompt = `You are a phonics teacher for kids aged ${age}.

Create a phonics lesson for the "${sound}" sound:
- Difficulty: ${difficulty}
- Age: ${age} years
- ${wordCount} words containing the "${sound}" sound
- Each word should have phonetic spelling and an example sentence
- Age-appropriate vocabulary

Format the response as JSON:
{
  "sound": "${sound}",
  "soundName": "Name of the sound (e.g., 'SH sound')",
  "words": [
    {
      "word": "word1",
      "phonetic": "/phonetic spelling/",
      "example": "Example sentence using the word"
    }
  ],
  "difficulty": "${difficulty}",
  "lessonNumber": 1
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
    const lesson = JSON.parse(cleaned) as PhonicsLesson;

    // Clean all text fields
    lesson.soundName = cleanMarkdown(lesson.soundName || '');
    lesson.sound = cleanMarkdown(lesson.sound || '');
    
    if (lesson.words) {
      lesson.words = lesson.words.map(w => ({
        word: cleanMarkdown(w.word),
        phonetic: cleanMarkdown(w.phonetic),
        example: cleanMarkdown(w.example)
      }));
    }

    return lesson;
  } catch (error) {
    console.error('Error generating phonics lesson:', error);
    return null;
  }
}

export async function generatePhonicsExercise(
  sound: string,
  difficulty: 'easy' | 'medium' | 'hard',
  learnerContext?: { age?: number }
): Promise<PhonicsExercise | null> {
  const age = learnerContext?.age || 10;
  const wordCount = difficulty === 'easy' ? 6 : difficulty === 'medium' ? 10 : 14;

  const prompt = `You are a phonics teacher for kids aged ${age}.

Create a sound recognition exercise for the "${sound}" sound:
- Difficulty: ${difficulty}
- ${wordCount} total words
- Half should contain the "${sound}" sound (correct words)
- Half should NOT contain the "${sound}" sound (distractors)
- Age-appropriate vocabulary

Format the response as JSON:
{
  "sound": "${sound}",
  "words": ["word1", "word2", ...],
  "correctWords": ["word1", "word3", ...],
  "distractors": ["word2", "word4", ...],
  "instructions": "Find words with the ${sound} sound"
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
    const exercise = JSON.parse(cleaned) as PhonicsExercise;

    // Clean all text fields
    exercise.sound = cleanMarkdown(exercise.sound || '');
    exercise.words = cleanStringArray(exercise.words || []);
    exercise.correctWords = cleanStringArray(exercise.correctWords || []);
    exercise.distractors = cleanStringArray(exercise.distractors || []);
    exercise.instructions = cleanMarkdown(exercise.instructions || '');

    return exercise;
  } catch (error) {
    console.error('Error generating phonics exercise:', error);
    return null;
  }
}

// Common phonics sounds for kids
export const PHONICS_SOUNDS = [
  // Consonant blends
  'sh', 'ch', 'th', 'ph', 'wh',
  'bl', 'cl', 'fl', 'gl', 'pl', 'sl',
  'br', 'cr', 'dr', 'fr', 'gr', 'pr', 'tr',
  'sc', 'sk', 'sm', 'sn', 'sp', 'st', 'sw',
  // Vowel sounds
  'ai', 'ay', 'ee', 'ea', 'ie', 'oa', 'ou', 'ow', 'ue', 'ui'
];

