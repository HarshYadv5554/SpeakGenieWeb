/**
 * Word Games Service
 * Generates interactive word games using Gemini API
 */

import { sendGeminiChat } from './geminiClient';
import type { LearnerContext } from './quizGenerator';
import { cleanMarkdown, cleanStringArray } from '../utils/textCleaner';

export type WordGameType = 'crossword' | 'wordsearch' | 'anagram' | 'wordmatch';

export interface WordGameData {
  type: WordGameType;
  difficulty: 'easy' | 'medium' | 'hard';
  words?: string[]; // For crossword and wordsearch
  clues?: string[]; // For crossword
  grid?: string[][]; // For wordsearch
  anagrams?: Array<{ scrambled: string; answer: string; hint: string }>; // For anagram
  matches?: Array<{ word: string; definition: string }>; // For word match
  theme?: string;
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
Priority: age and grade ALWAYS override the requested difficulty when adapting vocabulary.`;
};

export async function generateWordGame(
  type: WordGameType,
  difficulty: 'easy' | 'medium' | 'hard',
  learnerContext?: LearnerContext
): Promise<WordGameData | null> {
  const learnerProfileBlock = buildLearnerProfilePrompt(learnerContext);
  
  const wordCount = difficulty === 'easy' ? 8 : difficulty === 'medium' ? 12 : 16;
  const wordLength = difficulty === 'easy' ? '4-6 letters' : difficulty === 'medium' ? '5-8 letters' : '6-10 letters';

  let prompt = '';

  switch (type) {
    case 'crossword':
      prompt = `You are a friendly ESL tutor creating a crossword puzzle for a child.

${learnerProfileBlock}

Create a crossword puzzle with:
- Difficulty: ${difficulty}
- ${wordCount} words
- Word length: ${wordLength}
- Age-appropriate vocabulary
- Simple, clear clues (one sentence each)
- Theme: Choose a fun theme (animals, food, school, hobbies, etc.)

Format the response as JSON:
{
  "words": ["word1", "word2", ...],
  "clues": ["Clue for word1", "Clue for word2", ...],
  "theme": "Theme name"
}

Return ONLY the JSON. No prose.`;
      break;

    case 'wordsearch':
      prompt = `You are a friendly ESL tutor creating a word search puzzle for a child.

${learnerProfileBlock}

Create a word search puzzle with:
- Difficulty: ${difficulty}
- ${wordCount} words
- Word length: ${wordLength}
- Age-appropriate vocabulary
- Theme: Choose a fun theme (animals, food, school, hobbies, etc.)

Format the response as JSON:
{
  "words": ["word1", "word2", ...],
  "theme": "Theme name"
}

Return ONLY the JSON. No prose.`;
      break;

    case 'anagram':
      prompt = `You are a friendly ESL tutor creating anagram puzzles for a child.

${learnerProfileBlock}

Create anagram puzzles with:
- Difficulty: ${difficulty}
- ${wordCount} words
- Word length: ${wordLength}
- Age-appropriate vocabulary
- Each word should have a helpful hint

Format the response as JSON:
{
  "anagrams": [
    {"scrambled": "scrambled letters", "answer": "correct word", "hint": "Helpful hint"},
    ...
  ],
  "theme": "Theme name"
}

Return ONLY the JSON. No prose.`;
      break;

    case 'wordmatch':
      prompt = `You are a friendly ESL tutor creating a word matching game for a child.

${learnerProfileBlock}

Create word-definition pairs with:
- Difficulty: ${difficulty}
- ${wordCount} words
- Word length: ${wordLength}
- Age-appropriate vocabulary
- Simple, clear definitions (one sentence each)

Format the response as JSON:
{
  "matches": [
    {"word": "word1", "definition": "Simple definition"},
    {"word": "word2", "definition": "Simple definition"},
    ...
  ],
  "theme": "Theme name"
}

Return ONLY the JSON. No prose.`;
      break;
  }

  try {
    const response = await sendGeminiChat([], prompt);
    
    if (!response) {
      console.error('No response from Gemini API');
      return null;
    }

    // Extract JSON from response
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
    let gameData;
    try {
      gameData = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error('Failed to parse word game JSON:', parseErr);
      return null;
    }

    // Build the game data structure
    const result: WordGameData = {
      type,
      difficulty,
      theme: gameData.theme || 'General',
    };

    if (type === 'crossword') {
      result.words = cleanStringArray(gameData.words || []);
      result.clues = cleanStringArray(gameData.clues || []);
    } else if (type === 'wordsearch') {
      result.words = cleanStringArray(gameData.words || []);
    } else if (type === 'anagram') {
      result.anagrams = (gameData.anagrams || []).map((a: any) => ({
        scrambled: cleanMarkdown(a.scrambled || ''),
        answer: cleanMarkdown(a.answer || ''),
        hint: cleanMarkdown(a.hint || '')
      }));
      // Extract words from anagrams for consistency
      result.words = result.anagrams?.map(a => a.answer) || [];
    } else if (type === 'wordmatch') {
      result.matches = (gameData.matches || []).map((m: any) => ({
        word: cleanMarkdown(m.word || ''),
        definition: cleanMarkdown(m.definition || '')
      }));
      // Extract words from matches for consistency
      result.words = result.matches?.map(m => m.word) || [];
    }
    
    // Clean theme
    if (result.theme) {
      result.theme = cleanMarkdown(result.theme);
    }

    return result;
  } catch (error) {
    console.error('Error generating word game:', error);
    return null;
  }
}

