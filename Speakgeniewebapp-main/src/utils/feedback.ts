import type { SpeechTranscriptionResult } from './speechTranscriber';
import { sendGeminiChat, type GeminiChatMessage } from '../services/geminiClient';
import { doc, setDoc, collection, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/config';
import { updateSpeakingStats } from '../services/speakingStatsService';
import { updateProgressStats } from '../services/progressStatsService';
import { generateContent } from '../services/geminiProxy';

const STORAGE_NAMESPACE = 'speakgenie:call-feedback';
const MAX_HISTORY_ENTRIES = 25;

export interface SentenceFeedback {
  sentence: string;
  isCorrect: boolean;
  feedback: string;
  correctedVersion?: string;
  issues?: string[]; // e.g., ["grammar", "pronunciation", "vocabulary"]
}

export interface CallFeedback {
  id: string;
  transcript: string;
  durationSeconds: number;
  createdAt: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  homework: string[];
  sentiment: 'encouraging' | 'neutral' | 'concerned';
  scores: {
    fluency: number;
    pronunciation: number;
    vocabulary: number;
    confidence: number;
    overall: number;
  };
  sentenceFeedback?: SentenceFeedback[]; // NEW: Sentence-by-sentence analysis
}

const toJSONSafe = (input: string): any => {
  try {
    return JSON.parse(input);
  } catch (error) {
    const jsonMatch = input.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (innerError) {
        console.warn('[feedback] Failed to parse JSON from Gemini response:', innerError);
      }
    }
    return null;
  }
};

const clampScore = (value: number) => Math.max(1, Math.min(10, Math.round(value)));

const fallbackAnalysis = (transcript: string, durationSeconds: number): CallFeedback => {
  const words = transcript ? transcript.split(/\s+/).filter(Boolean) : [];
  const fillerWords = words.filter(word => ['um', 'uh', 'like', 'you know'].includes(word.toLowerCase()));
  const longSentences = transcript.split(/[.!?]/).filter(sentence => sentence.trim().length > 120);

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (words.length > 60) {
    strengths.push('You spoke for a good duration, showing comfort with longer conversations.');
  } else {
    improvements.push('Try speaking for longer stretches to build endurance and express complete thoughts.');
  }

  if (fillerWords.length <= 3) {
    strengths.push('Minimal use of filler words helped keep your speech clear.');
  } else {
    improvements.push('Reduce filler words like "um" or "like" to sound more confident.');
  }

  if (longSentences.length > 2) {
    improvements.push('Break long sentences into shorter parts to keep sentences easy to follow.');
  }

  if (!transcript) {
    improvements.push('Speak up during the call so your coach can guide you.');
  }

  const wordRate = durationSeconds ? words.length / (durationSeconds / 60) : words.length;
  if (wordRate > 130) {
    improvements.push('Slow down slightly to help listeners catch every word.');
  } else if (wordRate > 80) {
    strengths.push('Your pacing was comfortable for a casual conversation.');
  }

  const baseScore = transcript ? Math.min(10, 4 + strengths.length - improvements.length / 2) : 3;

  return {
    id: crypto.randomUUID?.() ?? `feedback-${Date.now()}`,
    transcript,
    durationSeconds,
    createdAt: Date.now(),
    summary: transcript
      ? 'Good effort! Focus on clarity and structure to make your message shine.'
      : 'We could not capture your speech. Try speaking a bit louder next time.',
    strengths,
    improvements,
    homework: [
      'Record yourself reading a short story and listen for filler words.',
      'Practice answering a daily question using clear, short sentences.',
    ],
    sentiment: 'encouraging',
    scores: {
      fluency: clampScore(baseScore),
      pronunciation: clampScore(baseScore - 1),
      vocabulary: clampScore(baseScore + 1),
      confidence: clampScore(baseScore),
      overall: clampScore(baseScore),
    },
    sentenceFeedback: [], // No detailed sentence feedback in fallback mode
  };
};

const buildPrompt = (transcript: string, durationSeconds: number) => `You are "SpeakGenie AI Coach", a friendly English speaking teacher guiding a middle school learner.

Analyze the student's speaking transcript below. Provide feedback in JSON with this exact shape:

{
  "summary": string,
  "strengths": string[],
  "improvements": string[],
  "homework": string[],
  "scores": {
    "fluency": number (1-10),
    "pronunciation": number (1-10),
    "vocabulary": number (1-10),
    "confidence": number (1-10),
    "overall": number (1-10)
  },
  "sentiment": "encouraging" | "neutral" | "concerned",
  "sentenceFeedback": [
    {
      "sentence": "the original sentence from transcript",
      "isCorrect": boolean,
      "feedback": "brief explanation of what was good or wrong",
      "correctedVersion": "the corrected sentence (only if isCorrect is false)",
      "issues": ["grammar" | "pronunciation" | "vocabulary" | "structure"]
    }
  ]
}

Guidelines:
- Be positive but honest.
- Mention at most 3 strengths and 3 improvements.
- **sentenceFeedback**: Analyze EVERY sentence in the transcript. For each sentence:
  - If correct: Mark isCorrect=true, explain what was good
  - If incorrect: Mark isCorrect=false, provide correctedVersion and list specific issues
  - Keep feedback concise (max 20 words per sentence)
- Focus on actionable advice, not just describing what was said.
- Homework items should be actionable speaking drills.
- Consider the call length of ${durationSeconds} seconds.
- Keep general feedback sentences concise, no more than 18 words each.

Transcript:
"""${transcript || 'No transcript captured'}"""`;

export const generateFeedbackFromGemini = async (
  transcript: string,
  durationSeconds: number,
): Promise<CallFeedback> => {
  // Check if transcript is empty or too short
  const cleanTranscript = transcript?.trim() || '';
  if (!cleanTranscript || cleanTranscript.length < 10) {
    console.warn('[feedback] No meaningful audio captured. Returning zero scores.');
    return {
      id: crypto.randomUUID?.() ?? `feedback-${Date.now()}`,
      transcript: '',
      durationSeconds,
      createdAt: Date.now(),
      summary: 'No audio was captured during this call. Please check your microphone and try again.',
      strengths: [],
      improvements: ['Ensure your microphone is working and you have granted microphone permissions.'],
      homework: [],
      sentiment: 'concerned',
      scores: {
        fluency: 0,
        pronunciation: 0,
        vocabulary: 0,
        confidence: 0,
        overall: 0,
      },
      sentenceFeedback: [],
    };
  }

  try {
    const prompt = buildPrompt(transcript, durationSeconds);
    const text = await generateContent({
      prompt,
      model: 'models/gemini-2.5-flash',
    });

    if (!text) {
      return fallbackAnalysis(transcript, durationSeconds);
    }

    const parsed = toJSONSafe(text);
    if (!parsed) {
      return fallbackAnalysis(transcript, durationSeconds);
    }

    const id = crypto.randomUUID?.() ?? `feedback-${Date.now()}`;

    return {
      id,
      transcript,
      durationSeconds,
      createdAt: Date.now(),
      summary: parsed.summary ?? 'Great effort! Keep practicing to build confidence.',
      strengths: parsed.strengths ?? [],
      improvements: parsed.improvements ?? [],
      homework: parsed.homework ?? [],
      sentiment: parsed.sentiment ?? 'encouraging',
      scores: {
        fluency: clampScore(parsed.scores?.fluency ?? 6),
        pronunciation: clampScore(parsed.scores?.pronunciation ?? 6),
        vocabulary: clampScore(parsed.scores?.vocabulary ?? 6),
        confidence: clampScore(parsed.scores?.confidence ?? 6),
        overall: clampScore(parsed.scores?.overall ?? 6),
      },
      sentenceFeedback: parsed.sentenceFeedback ?? [],
    };
  } catch (error) {
    console.error('[feedback] Gemini API request failed:', error);
    return fallbackAnalysis(transcript, durationSeconds);
  }
};

const userStorageKey = (userId: string) => `${STORAGE_NAMESPACE}:${userId}`;

export const loadFeedbackHistory = (userId: string): CallFeedback[] => {
  try {
    const raw = localStorage.getItem(userStorageKey(userId));
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as CallFeedback[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('[feedback] Failed to parse stored feedback:', error);
    return [];
  }
};

export const persistFeedbackHistory = (userId: string, entries: CallFeedback[]) => {
  try {
    localStorage.setItem(userStorageKey(userId), JSON.stringify(entries));
  } catch (error) {
    console.error('[feedback] Failed to persist feedback:', error);
  }
};

export const saveFeedbackResult = async (userId: string, result: CallFeedback): Promise<CallFeedback[]> => {
  // Don't save to Firestore if no audio was captured (all scores are 0)
  const hasAudio = result.scores.overall > 0 || result.transcript.trim().length > 0;
  
  try {
    if (hasAudio) {
      // Save to Firestore subcollection only if audio was captured
      const feedbackRef = doc(collection(db, 'users', userId, 'callFeedback'));
      await setDoc(feedbackRef, {
        ...result,
        createdAt: Timestamp.fromMillis(result.createdAt)
      });
      console.log('[feedback] Saved feedback to Firestore:', feedbackRef.id);
    } else {
      console.log('[feedback] Skipping Firestore save - no audio captured');
    }

    // Also save to localStorage for backward compatibility (will be cleaned up by cleanup script)
    const current = loadFeedbackHistory(userId);
    const updated = [result, ...current].slice(0, MAX_HISTORY_ENTRIES);
    persistFeedbackHistory(userId, updated);

    return updated;
  } catch (error) {
    console.error('[feedback] Failed to save feedback to Firestore:', error);
    // Fallback to localStorage only
    const current = loadFeedbackHistory(userId);
    const updated = [result, ...current].slice(0, MAX_HISTORY_ENTRIES);
    persistFeedbackHistory(userId, updated);
    return updated;
  }
};

export const createFeedbackFromTranscription = async (
  userId: string,
  transcription: SpeechTranscriptionResult,
  callType: 'ai_call' | 'p2p_call' = 'ai_call'
): Promise<{ feedback: CallFeedback; history: CallFeedback[] }> => {
  const durationSeconds = transcription.endedAt && transcription.startedAt
    ? Math.max(1, Math.round((transcription.endedAt - transcription.startedAt) / 1000))
    : 0;

  const feedback = await generateFeedbackFromGemini(transcription.transcript, durationSeconds);
  const history = await saveFeedbackResult(userId, feedback);

  // Only update stats if audio was captured
  const hasAudio = feedback.scores.overall > 0;
  if (hasAudio) {
    try {
      await updateSpeakingStats(userId);
      await updateProgressStats(userId, callType);
      console.log('[feedback] Updated speaking and progress stats');
    } catch (error) {
      console.error('[feedback] Failed to update stats:', error);
    }
  } else {
    console.log('[feedback] Skipping stats update - no audio captured');
  }

  return { feedback, history };
};

export const createEnhancedFeedbackFromP2PCall = async (
  userId: string,
  transcription: SpeechTranscriptionResult,
  enableAIAnalysis: boolean = true,
  callType: 'ai_call' | 'p2p_call' = 'p2p_call'
): Promise<{ feedback: CallFeedback; history: CallFeedback[] }> => {
  const durationSeconds = transcription.endedAt && transcription.startedAt
    ? Math.max(1, Math.round((transcription.endedAt - transcription.startedAt) / 1000))
    : 0;

  let enhancedTranscript = transcription.transcript;
  
  // If AI analysis is enabled, enhance the transcript with AI conversation analysis
  if (enableAIAnalysis && transcription.transcript) {
    try {
      const aiAnalysis = await generateAIConversationAnalysis(transcription.transcript);
      if (aiAnalysis) {
        enhancedTranscript = `${transcription.transcript}\n\n[AI Conversation Analysis]\n${aiAnalysis}`;
      }
    } catch (error) {
      console.warn('[Feedback] AI conversation analysis failed, using original transcript:', error);
    }
  }

  const feedback = await generateFeedbackFromGemini(enhancedTranscript, durationSeconds);
  const history = await saveFeedbackResult(userId, feedback);

  // Only update stats if audio was captured
  const hasAudio = feedback.scores.overall > 0;
  if (hasAudio) {
    try {
      await updateSpeakingStats(userId);
      await updateProgressStats(userId, callType);
      console.log(`[feedback] Updated speaking and progress stats for ${callType}`);
    } catch (error) {
      console.error('[feedback] Failed to update stats:', error);
    }
  } else {
    console.log('[feedback] Skipping stats update - no audio captured');
  }

  return { feedback, history };
};

const generateAIConversationAnalysis = async (transcript: string): Promise<string | null> => {
  if (!transcript.trim()) {
    return null;
  }

  try {
    const analysisPrompt = `You are an AI conversation analyst. Analyze this P2P conversation transcript and provide insights about:
1. Communication patterns
2. Speaking engagement levels
3. Conversation flow quality
4. Areas where participants could improve their speaking skills

Keep the analysis concise and educational, focusing on speaking skill development.

Transcript:
"""${transcript}"""

Provide analysis in a structured format.`;

    const conversation: GeminiChatMessage[] = [
      { role: 'user', content: analysisPrompt }
    ];

    const response = await sendGeminiChat(conversation, 'You are an expert in analyzing conversations for language learning.');
    return response || null;
  } catch (error) {
    console.error('[Feedback] Failed to generate AI conversation analysis:', error);
    return null;
  }
};
