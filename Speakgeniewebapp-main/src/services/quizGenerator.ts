import { sendGeminiChat } from './geminiClient';

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface QuizData {
  questions: QuizQuestion[];
  topic: string;
  level: string;
}

export interface LearnerContext {
  age?: number;
  grade?: string;
  englishLevel?: string;
  interests?: string[];
  nativeLanguage?: string;
  firstName?: string;
  gender?: string;
}

const buildLearnerProfilePrompt = (learner?: LearnerContext): string => {
  if (!learner) {
    return `Learner profile:
- Name: Learner
- Age: not provided (assume 10-12 years old)
- Grade/Class: middle school
- English Level: moderate
- Native Language: not specified
- Interests: not specified
Priority: keep content friendly for young learners even if harder level is requested.`;
  }

  const interestText = learner.interests?.length ? learner.interests.join(', ') : 'not specified';
  const name = learner.firstName ?? 'Learner';
  const ageText = learner.age ? `${learner.age} years` : 'not provided';
  const gradeText = learner.grade ?? 'not specified';
  const englishLevel = learner.englishLevel ?? 'not specified';
  const nativeLanguage = learner.nativeLanguage ?? 'not specified';
  const gender = learner.gender ?? 'not specified';

  return `Learner profile:
- Name: ${name}${learner.age ? '' : ' (use gender-neutral language)'}
- Age: ${ageText}
- Grade/Class: ${gradeText}
- English Level: ${englishLevel}
- Native Language: ${nativeLanguage}
- Gender: ${gender}
- Interests: ${interestText}
Priority: age and grade ALWAYS override the requested difficulty when adapting vocabulary or concepts.`;
};

export async function generateQuiz(topic: string, level: string, learnerContext?: LearnerContext): Promise<QuizData | null> {
  const learnerProfileBlock = buildLearnerProfilePrompt(learnerContext);
  const youngLearnerGuardrail = learnerContext?.age && learnerContext.age <= 10
    ? 'Keep questions short (max 18 words), use familiar day-to-day contexts, and avoid abstract topics.'
    : 'Use warm, encouraging language and stay classroom-appropriate.';

  const prompt = `You are a friendly ESL tutor designing a multiple-choice quiz for a child.

${learnerProfileBlock}

Quiz requirements:
- Topic focus: "${topic}"
- Requested difficulty: ${level.toLowerCase()}
- Age & grade take priority; if they conflict with the requested difficulty, choose the easier path so the learner never feels overwhelmed.
- Include real-life examples that could resonate with the learner's grade/age or listed interests.
- ${youngLearnerGuardrail}
- Avoid cultural references or idioms that would be unclear for the given age.
- Use positive, confidence-building phrasing.

Content rules:
- Create exactly 4 multiple-choice questions.
- Each question must include 4 answer options (A-D) with exactly one correct answer.
- Provide a short explanation (<=30 words) per question that re-teaches the concept clearly and factually. Focus on the educational content, not compliments or encouragement.
- Keep vocabulary and sentence length aligned with both the learner profile and the requested level.
- Explanations should be neutral and informative, explaining why the correct answer is right without adding phrases like "You are doing very well!" or similar compliments.

Format the response strictly as JSON:
{
  "questions": [
    {
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Encouraging explanation"
    }
  ]
}

Return ONLY the JSON. No prose.`;

  try {
    const response = await sendGeminiChat([], prompt);
    
    if (!response) {
      console.error('No response from Gemini API');
      return null;
    }

    // Parse the JSON response - model sometimes returns markdown or text around the JSON
    const extractJSON = (text: string): string | null => {
      if (!text) return null;
      // Try to extract code-fence JSON first
      const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
      if (fenceMatch && fenceMatch[1]) return fenceMatch[1].trim();

      // Otherwise try to find the first { and the last } and take that slice
      const first = text.indexOf('{');
      const last = text.lastIndexOf('}');
      if (first !== -1 && last !== -1 && last > first) {
        return text.slice(first, last + 1);
      }

      return null;
    };

    const cleaned = extractJSON(response) ?? response;
    let quizData;
    try {
      quizData = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error('Failed to parse quiz JSON. Raw response:', response);
      throw parseErr;
    }
    
    // Validate the structure
    if (!quizData.questions || !Array.isArray(quizData.questions)) {
      throw new Error('Invalid quiz structure');
    }

    // Validate each question
    for (const question of quizData.questions) {
      if (!question.question || !question.options || !Array.isArray(question.options) || 
          question.options.length !== 4 || typeof question.correctAnswer !== 'number' ||
          question.correctAnswer < 0 || question.correctAnswer > 3) {
        throw new Error('Invalid question structure');
      }
    }

    return {
      questions: quizData.questions,
      topic,
      level
    };
  } catch (error) {
    console.error('Error generating quiz:', error);
    return null;
  }
}

// Fallback quiz data in case API fails
export const getFallbackQuiz = (topic: string, level: string): QuizData => {
  const fallbackQuestions: QuizQuestion[] = [
    {
      question: `What is the primary purpose of ${topic}?`,
      options: [
        "To store information",
        "To process and analyze data",
        "To create content",
        "To manage resources"
      ],
      correctAnswer: 1,
      explanation: `${topic} is primarily used to process and analyze data effectively.`
    },
    {
      question: `Which technology is commonly used in ${topic}?`,
      options: [
        "Advanced tools",
        "Basic methods",
        "Simple techniques",
        "Traditional approaches"
      ],
      correctAnswer: 0,
      explanation: `${topic} commonly uses advanced tools for better results.`
    },
    {
      question: `What does ${topic} help achieve?`,
      options: [
        "Better understanding",
        "Faster processing",
        "Improved efficiency",
        "All of the above"
      ],
      correctAnswer: 3,
      explanation: `${topic} helps achieve better understanding, faster processing, and improved efficiency.`
    },
    {
      question: `Which is a key feature of ${topic}?`,
      options: [
        "Simplicity",
        "Complexity",
        "Flexibility",
        "Rigidity"
      ],
      correctAnswer: 2,
      explanation: `${topic} is known for its flexibility and adaptability.`
    }
  ];

  return {
    questions: fallbackQuestions,
    topic,
    level
  };
};
