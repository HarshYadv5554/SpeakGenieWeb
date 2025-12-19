/**
 * Browser-based Speech Recognition and Synthesis utilities
 * 
 * @deprecated This service is being phased out in favor of Gemini Live API (geminiLiveCall.ts)
 * which handles speech recognition and synthesis natively with superior quality.
 * 
 * Uses Web Speech API for real-time STT and TTS
 */

/**
 * Synthesize speech from text using Web Speech API
 */
export interface SpeechSynthesisOptions {
  voicePreference?: 'female' | 'male';
  onStart?: () => void;
  onBoundary?: (info: { charIndex: number; name?: string; charLength?: number; elapsedTime?: number }) => void;
  onEnd?: () => void;
}

function getPreferredLocale(): string {
  const stored = localStorage.getItem('sg_voice');
  switch (stored) {
    case 'us-english':
      return 'en-US';
    case 'british-english':
      return 'en-GB';
    case 'australian-english':
      return 'en-AU';
    case 'indian-english':
    default:
      return 'en-IN';
  }
}

function getPreferredRate(): number {
  const speed = localStorage.getItem('sg_speed');
  return speed === 'slow' ? 0.85 : 0.95;
}

function getPreferredGender(): 'female' | 'male' {
  const g = (localStorage.getItem('sg_voice_gender') || 'female').toLowerCase();
  return g === 'male' ? 'male' : 'female';
}

function getCustomRate(): number | undefined {
  const r = localStorage.getItem('sg_tts_rate');
  if (!r) return undefined;
  const num = Number(r);
  return isFinite(num) && num > 0.5 && num <= 2 ? num : undefined;
}

function getCustomPitch(): number | undefined {
  const p = localStorage.getItem('sg_tts_pitch');
  if (!p) return undefined;
  const num = Number(p);
  return isFinite(num) && num > 0.5 && num <= 2 ? num : undefined;
}

export async function synthesizeSpeechBrowser(text: string, voicePreference?: 'female' | 'male', opts?: SpeechSynthesisOptions): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!('speechSynthesis' in window)) {
      reject(new Error('Speech synthesis not supported in this browser'));
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const locale = getPreferredLocale();
    const desiredGender: 'female' | 'male' = (opts?.voicePreference ?? voicePreference) || getPreferredGender();
    
    // Prefer a voice matching the selected locale
    let selectedVoice = voices.find(v => {
      const name = (v.name || '').toLowerCase();
      const matchLocale = v.lang?.toLowerCase().startsWith(locale.toLowerCase());
      if (!matchLocale) return false;
      if (desiredGender === 'female') {
        return /(female|zira|samantha|victoria|serena|karen|nia)/i.test(name);
      }
      return /(male|david|daniel|alex|fred|mike|george)/i.test(name);
    });
    
    // Fall back to any English voice
    if (!selectedVoice) {
      selectedVoice = voices.find(v => v.lang?.toLowerCase().startsWith(locale.toLowerCase()));
    }
    if (!selectedVoice) {
      selectedVoice = voices.find(v => v.lang?.toLowerCase().startsWith('en'));
    }
    
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    
    const customRate = getCustomRate();
    const customPitch = getCustomPitch();
    utterance.lang = locale;
    utterance.rate = customRate ?? getPreferredRate();
    utterance.pitch = customPitch ?? (desiredGender === 'female' ? 1.1 : 1.0);
    
    utterance.onstart = () => {
      try { opts?.onStart?.(); } catch {}
    };
    utterance.onboundary = (event: any) => {
      try {
        opts?.onBoundary?.({
          charIndex: event.charIndex,
          name: event.name,
          charLength: event.charLength,
          elapsedTime: event.elapsedTime,
        });
      } catch {}
    };
    utterance.onend = () => {
      try { opts?.onEnd?.(); } catch {}
      resolve();
    };
    utterance.onerror = (event) => {
      console.error('[BrowserSpeech] Synthesis error:', event);
      reject(new Error(`Speech synthesis failed: ${event.error}`));
    };
    
    window.speechSynthesis.speak(utterance);
  });
}

export function stopAllSpeech(): void {
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {}
}
