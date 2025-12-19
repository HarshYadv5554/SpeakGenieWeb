import React, { useMemo, useState } from 'react';
import { X, Volume2, Check, Star } from 'lucide-react';
import { useXP } from '../../hooks/useXP';

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

interface QuizScreenProps {
  questions: QuizQuestion[];
  onBack: () => void;
  onComplete: (score: number, total: number) => void;
}

const optionBadges = ['A', 'B', 'C', 'D'];

const QuizScreen: React.FC<QuizScreenProps> = ({ questions, onBack, onComplete }) => {
  const { awardQuiz } = useXP();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [isCorrect, setIsCorrect] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  // Clean up overly positive language from explanations when answer is wrong
  const cleanExplanation = (explanation: string, correct: boolean): string => {
    if (correct) return explanation;
    
    // Remove common overly positive phrases (with surrounding punctuation/whitespace)
    const positivePhrases = [
      /\s*[.,;]?\s*you are doing very well!?\s*/gi,
      /\s*[.,;]?\s*you're doing great!?\s*/gi,
      /\s*[.,;]?\s*keep it up!?\s*/gi,
      /\s*[.,;]?\s*well done!?\s*/gi,
      /\s*[.,;]?\s*excellent!?\s*/gi,
      /\s*[.,;]?\s*great job!?\s*/gi,
      /\s*[.,;]?\s*you're on the right track!?\s*/gi,
      /\s*[.,;]?\s*keep going!?\s*/gi,
      /\s*[.,;]?\s*you are doing well!?\s*/gi,
      /\s*[.,;]?\s*you're doing well!?\s*/gi
    ];
    
    let cleaned = explanation;
    positivePhrases.forEach(phrase => {
      cleaned = cleaned.replace(phrase, ' ').trim();
    });
    
    // Clean up multiple spaces and trailing punctuation
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
    cleaned = cleaned.replace(/[.,;]\s*$/, '');
    
    return cleaned || explanation; // Fallback to original if cleaning removes everything
  };

  const progressPercent = useMemo(() => {
    const answeredCount = showResult ? currentQuestionIndex + 1 : currentQuestionIndex;
    return ((answeredCount) / questions.length) * 100;
  }, [currentQuestionIndex, questions.length, showResult]);

  const handleAnswerSelect = async (answerIndex: number) => {
    if (showResult) return;

    setSelectedAnswer(answerIndex);
    const correct = answerIndex === currentQuestion.correctAnswer;
    setIsCorrect(correct);

    if (correct) {
      setScore(prev => prev + 1);
      // Award 1 XP only for correct answers
      await awardQuiz(1, 'Standalone Quiz');
    }

    setShowResult(true);
  };

  const handleNext = () => {
    if (isLastQuestion) {
      onComplete(score, questions.length);
      return;
    }

    setCurrentQuestionIndex(prev => prev + 1);
    setSelectedAnswer(null);
    setShowResult(false);
    setIsCorrect(false);
  };

  return (
    <div className="h-screen bg-gradient-to-b from-[#F3FBF6] to-white dark:from-gray-900 dark:to-gray-950 flex flex-col w-full overflow-hidden transition-colors duration-300">
      <div className="flex flex-col flex-1 w-full max-w-md mx-auto min-h-0">
        {/* Header */}
        <div
          className="px-4 pt-6 pb-4 flex-shrink-0"
          style={{ paddingTop: 'max(1.2rem, env(safe-area-inset-top))' }}
        >
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="w-10 h-10 rounded-full bg-white dark:bg-gray-800/70 text-gray-600 dark:text-gray-200 shadow-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="text-right">
              <p className="text-xs text-gray-400">Score</p>
              <p className="text-lg font-semibold text-green-600 dark:text-green-400">{score}/{questions.length}</p>
            </div>
          </div>

          <div className="mt-4 bg-white dark:bg-gray-900/70 rounded-2xl p-4 shadow-sm border border-white/0 dark:border-gray-800">
            <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-2">
              <span>Question {currentQuestionIndex + 1}</span>
              <span>{questions.length} total</span>
            </div>
            <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-green-400 to-emerald-500 transition-all duration-500"
                style={{ width: `${Math.min(progressPercent, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Question & Options */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 pb-4" style={{ WebkitOverflowScrolling: 'touch' }}>
          <div className="bg-white dark:bg-gray-900/80 rounded-3xl p-5 shadow-lg border border-white/0 dark:border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-50 text-green-700 text-xs font-semibold">
              <Star className="w-4 h-4" />
              Keep going!
            </div>
            <button className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-200 flex items-center justify-center">
              <Volume2 className="w-5 h-5" />
            </button>
          </div>

          <h2 className="text-xl font-bold text-gray-900 dark:text-white leading-snug">
            {currentQuestion.question}
          </h2>
          </div>

          <div className="mt-6 space-y-3">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedAnswer === index;
            const isCorrectAnswer = index === currentQuestion.correctAnswer;
            const showCorrect = showResult && isCorrectAnswer;
            const showIncorrect = showResult && isSelected && !isCorrectAnswer;
            const showCorrectSelected = showResult && isSelected && isCorrectAnswer;

            return (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                disabled={showResult}
                className={`w-full rounded-2xl border p-4 flex items-start gap-3 text-left transition-all ${
                  showCorrect
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/30 shadow-sm'
                    : showIncorrect
                    ? 'border-amber-400 bg-amber-50 dark:bg-amber-900/20 shadow-sm'
                    : isSelected
                    ? 'border-green-400 bg-green-50 dark:bg-green-900/20'
                    : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/60 hover:border-green-200'
                } ${showResult ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'}`}
              >
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-semibold ${
                  showCorrect
                    ? 'bg-green-600 text-white'
                    : showIncorrect
                    ? 'bg-amber-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-200'
                }`}>
                  {optionBadges[index] ?? '?'}
                </div>
                <div className="flex-1">
                  <p className="text-base text-gray-900 dark:text-gray-100 font-medium">{option}</p>
                  {showCorrectSelected && (
                    <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-green-600">
                      <Check className="w-3 h-3" /> Great choice!
                    </div>
                  )}
                  {showIncorrect && (
                    <p className="mt-2 text-xs font-semibold text-amber-600">Not quite right.</p>
                  )}
                </div>
              </button>
            );
          })}
          {showResult && currentQuestion.explanation && (
            <div
              className={`mt-5 rounded-3xl p-4 border text-sm leading-relaxed ${
                isCorrect
                  ? 'bg-green-50 border-green-200 text-green-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              <p className="font-semibold mb-1">{isCorrect ? 'Why it is correct' : 'Quick tip'}</p>
              <p>{cleanExplanation(currentQuestion.explanation, isCorrect)}</p>
            </div>
          )}
          <div className="h-40" /> {/* Spacer for fixed footer */}
        </div>
      </div>
      </div>

      {/* Footer */}
      <div
        className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-gray-950/95 backdrop-blur border-t border-white/60 dark:border-gray-800"
        style={{ paddingBottom: 'max(4rem, calc(1rem + env(safe-area-inset-bottom)))', paddingTop: '1rem' }}
      >
        <div className="px-4 w-full max-w-md mx-auto flex items-center gap-3">
          <div className="flex-1">
            <p className="text-xs uppercase tracking-wide text-gray-400 font-semibold mb-1">Next step</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {showResult ? (isLastQuestion ? 'Finish quiz' : 'Move to next question') : 'Choose an answer to continue'}
            </p>
          </div>
          <button
            onClick={handleNext}
            disabled={!showResult}
            className="min-w-[120px] py-3 px-6 bg-green-600 text-white font-semibold text-base rounded-2xl disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed hover:bg-green-500 active:scale-[0.99] transition-all shadow-md"
          >
            {isLastQuestion ? 'Finish' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizScreen;

