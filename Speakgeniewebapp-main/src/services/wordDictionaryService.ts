/**
 * Word Dictionary Service
 * Fetches word meanings, definitions, synonyms, examples, and grammar information
 * Uses Free Dictionary API (https://dictionaryapi.dev/)
 */

export interface WordDefinition {
  word: string;
  phonetic?: string;
  phonetics?: Array<{
    text?: string;
    audio?: string;
    sourceUrl?: string;
    license?: {
      name: string;
      url: string;
    };
  }>;
  meanings: Array<{
    partOfSpeech: string;
    definitions: Array<{
      definition: string;
      synonyms: string[];
      antonyms: string[];
      example?: string;
    }>;
    synonyms: string[];
    antonyms: string[];
  }>;
  license?: {
    name: string;
    url: string;
  };
  sourceUrls?: string[];
}

export interface WordInfo {
  word: string;
  phonetic?: string;
  audioUrl?: string;
  definitions: Array<{
    partOfSpeech: string;
    definition: string;
    example?: string;
  }>;
  synonyms: string[];
  antonyms: string[];
  allExamples: string[];
  grammarInfo?: {
    partOfSpeech: string;
    forms?: {
      singular?: string;
      plural?: string;
      past?: string;
      pastParticiple?: string;
      presentParticiple?: string;
      thirdPerson?: string;
    };
  };
}

/**
 * Fetch word information from Free Dictionary API
 */
export async function fetchWordInfo(word: string): Promise<WordInfo | null> {
  if (!word || word.trim().length === 0) {
    return null;
  }

  const cleanWord = word.trim().toLowerCase();
  
  try {
    const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleanWord)}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        return null; // Word not found
      }
      throw new Error(`API error: ${response.status}`);
    }

    const data: WordDefinition[] = await response.json();
    
    if (!data || data.length === 0) {
      return null;
    }

    const wordData = data[0];
    
    // Extract all definitions
    const definitions: WordInfo['definitions'] = [];
    const allSynonyms = new Set<string>();
    const allAntonyms = new Set<string>();
    const allExamples = new Set<string>();
    let primaryPartOfSpeech = '';

    wordData.meanings.forEach((meaning) => {
      if (!primaryPartOfSpeech) {
        primaryPartOfSpeech = meaning.partOfSpeech;
      }

      meaning.definitions.forEach((def) => {
        definitions.push({
          partOfSpeech: meaning.partOfSpeech,
          definition: def.definition,
          example: def.example,
        });

        if (def.example) {
          allExamples.add(def.example);
        }

        def.synonyms.forEach(syn => allSynonyms.add(syn));
        def.antonyms.forEach(ant => allAntonyms.add(ant));
      });

      meaning.synonyms.forEach(syn => allSynonyms.add(syn));
      meaning.antonyms.forEach(ant => allAntonyms.add(ant));
    });

    // Find audio URL
    let audioUrl: string | undefined;
    if (wordData.phonetics && wordData.phonetics.length > 0) {
      const phoneticWithAudio = wordData.phonetics.find(p => p.audio);
      if (phoneticWithAudio?.audio) {
        audioUrl = phoneticWithAudio.audio;
      }
    }

    // Extract grammar info
    const grammarInfo: WordInfo['grammarInfo'] = {
      partOfSpeech: primaryPartOfSpeech,
    };

    return {
      word: wordData.word,
      phonetic: wordData.phonetic || wordData.phonetics?.[0]?.text,
      audioUrl,
      definitions,
      synonyms: Array.from(allSynonyms).slice(0, 10), // Limit to 10 synonyms
      antonyms: Array.from(allAntonyms).slice(0, 10), // Limit to 10 antonyms
      allExamples: Array.from(allExamples).slice(0, 5), // Limit to 5 examples
      grammarInfo,
    };
  } catch (error) {
    console.error('[WordDictionary] Error fetching word info:', error);
    return null;
  }
}

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

/**
 * Curated word lists by difficulty level
 * Easy: Simple, common words (ages 6-9)
 * Medium: Moderate complexity (ages 10-13)
 * Hard: Advanced vocabulary (ages 14+)
 */
const DISCOVERY_WORDS: Record<DifficultyLevel, string[]> = {
  easy: [
    'happy', 'brave', 'kind', 'smart', 'funny', 'strong', 'quick', 'bright',
    'calm', 'clean', 'clear', 'cool', 'fast', 'fresh', 'great', 'green',
    'happy', 'heavy', 'light', 'loud', 'nice', 'quiet', 'sharp', 'smooth',
    'soft', 'sweet', 'tall', 'warm', 'wise', 'young', 'active', 'amazing',
    'beautiful', 'careful', 'cheerful', 'colorful', 'creative', 'curious',
    'energetic', 'excited', 'friendly', 'generous', 'helpful', 'honest',
    'joyful', 'lively', 'peaceful', 'powerful', 'precious', 'proud',
    'reliable', 'respectful', 'skillful', 'successful', 'thoughtful', 'wonderful'
  ],
  medium: [
    'adventure', 'brilliant', 'challenge', 'discover', 'elegant', 'fantastic',
    'grateful', 'harmony', 'imagine', 'journey', 'kindness', 'laughter',
    'magnificent', 'mystery', 'optimistic', 'passionate', 'quality', 'respect',
    'strength', 'treasure', 'unique', 'victory', 'wisdom', 'wonder',
    'ambitious', 'confident', 'courageous', 'determined', 'diligent', 'eloquent',
    'excellent', 'fascinating', 'graceful', 'inspiring', 'intelligent', 'knowledgeable',
    'loyal', 'meticulous', 'noble', 'organized', 'patient', 'persistent',
    'resourceful', 'sincere', 'talented', 'understanding', 'valuable', 'versatile',
    'wholesome', 'zealous', 'achievement', 'aspiration', 'dedication', 'excellence'
  ],
  hard: [
    'eloquent', 'resilient', 'innovate', 'abundance', 'benevolent', 'ephemeral',
    'meticulous', 'pragmatic', 'ambiguous', 'ubiquitous', 'serendipity', 'ephemeral',
    'perspicacious', 'magnanimous', 'quintessential', 'sophisticated', 'articulate',
    'comprehensive', 'diligent', 'eminent', 'formidable', 'gregarious', 'hierarchy',
    'idiosyncrasy', 'juxtapose', 'kaleidoscope', 'labyrinth', 'melancholy', 'nostalgia',
    'obsequious', 'paradigm', 'quintessence', 'resilience', 'serendipitous', 'tranquil',
    'ubiquitous', 'venerable', 'whimsical', 'xenophobia', 'zealot', 'acumen',
    'benevolence', 'cacophony', 'dichotomy', 'ephemeral', 'fastidious', 'gregarious',
    'hegemony', 'idiosyncratic', 'juxtaposition', 'kaleidoscopic', 'laconic', 'mellifluous',
    'nefarious', 'obsequious', 'paradigmatic', 'quintessential', 'recalcitrant', 'serendipity',
    'taciturn', 'ubiquitous', 'venerable', 'winsome', 'xenial', 'zealous', 'abstruse',
    'bombastic', 'circumspect', 'dilatory', 'ebullient', 'facetious', 'garrulous'
  ]
};

/**
 * Get random word suggestions for discovery based on difficulty level
 */
export function getRandomDiscoveryWords(level: DifficultyLevel = 'medium', count: number = 6): string[] {
  const words = DISCOVERY_WORDS[level];
  const shuffled = [...words].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/**
 * Get word of the day based on difficulty level
 */
export function getWordOfTheDay(level: DifficultyLevel = 'medium'): string {
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
  const words = DISCOVERY_WORDS[level];
  return words[dayOfYear % words.length];
}

/**
 * Get difficulty level description
 */
export function getDifficultyDescription(level: DifficultyLevel): string {
  switch (level) {
    case 'easy':
      return 'Simple words for beginners (Ages 6-9)';
    case 'medium':
      return 'Moderate words for intermediate learners (Ages 10-13)';
    case 'hard':
      return 'Advanced words for expert learners (Ages 14+)';
  }
}

/**
 * Get difficulty level color
 */
export function getDifficultyColor(level: DifficultyLevel): string {
  switch (level) {
    case 'easy':
      return 'green';
    case 'medium':
      return 'yellow';
    case 'hard':
      return 'red';
  }
}

