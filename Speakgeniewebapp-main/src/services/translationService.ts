/**
 * Translation service using Gemini API via backend proxy
 * Supports Hindi, Marathi, Gujarati, Telugu
 */

import { generateContent } from './geminiProxy';

export type SupportedLanguage = 'hindi' | 'marathi' | 'gujarati' | 'telugu' | 'english';

interface LanguageInfo {
  code: string;
  name: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: Record<SupportedLanguage, LanguageInfo> = {
  hindi: { code: 'hi', name: 'Hindi', nativeName: 'हिंदी' },
  marathi: { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  gujarati: { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
  telugu: { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  english: { code: 'en', name: 'English', nativeName: 'English' }
};

/**
 * Translate text to target language using Gemini
 */
export async function translateText(
  text: string,
  targetLanguage: SupportedLanguage
): Promise<string | null> {
  if (targetLanguage === 'english' || !text.trim()) {
    return text;
  }

  const langInfo = SUPPORTED_LANGUAGES[targetLanguage];
  const prompt = `Translate the following English text to ${langInfo.name} (${langInfo.nativeName}). 
Only return the translation, nothing else. Keep the same meaning and tone. 
If the text is already in ${langInfo.name}, return it as is.

Text to translate: "${text}"`;

  try {
    const translatedText = await generateContent({
      prompt,
      model: 'models/gemini-2.5-flash',
    });
    
    return translatedText;
  } catch (error) {
    console.error('[Translation] Translation failed:', error);
    return null;
  }
}

/**
 * Translate multiple messages at once (batch translation)
 */
export async function translateMessages(
  messages: Array<{ text: string; id?: string }>,
  targetLanguage: SupportedLanguage
): Promise<Map<string, string>> {
  const translationMap = new Map<string, string>();

  if (targetLanguage === 'english') {
    messages.forEach(msg => {
      if (msg.id) translationMap.set(msg.id, msg.text);
    });
    return translationMap;
  }

  // Translate all messages in parallel
  const translationPromises = messages.map(async (msg) => {
    const translated = await translateText(msg.text, targetLanguage);
    return { id: msg.id || '', original: msg.text, translated: translated || msg.text };
  });

  const results = await Promise.all(translationPromises);
  results.forEach(result => {
    if (result.id) {
      translationMap.set(result.id, result.translated);
    }
  });

  return translationMap;
}

