import React, { useState } from 'react';
import { X, Check, Trophy } from 'lucide-react';
import { useXP } from '../../hooks/useXP';
import type { QuizQuestion } from '../../data/audioStoryQuizzes';

interface AudioStoryQuizProps {
  questions: QuizQuestion[];
  storyTitle: string;
  onBack: () => void;
}

const AudioStoryQuiz: React.FC<AudioStoryQuizProps> = ({ questions, storyTitle, onBack }) => {
  const { awardQuiz } = useXP();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>(new Array(questions.length).fill(-1));
  const [showResult, setShowResult] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const currentSelectedAnswer = selectedAnswers[currentQuestionIndex];

  const handleAnswerSelect = (answerIndex: number) => {
    if (showResult || isSubmitted) return;

    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentSelectedAnswer === -1) return; // Must select an answer

    if (isLastQuestion) {
      // Calculate final score
      calculateScore();
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
      setShowResult(false);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
      setShowResult(false);
    }
  };

  const calculateScore = () => {
    let correctCount = 0;
    questions.forEach((question, index) => {
      if (selectedAnswers[index] === question.correctAnswer) {
        correctCount++;
      }
    });
    setScore(correctCount);
    setShowResult(true);
    setIsSubmitted(true);
    
    // Award XP for all questions answered (7 questions = 7 XP)
    // Based on calculateQuizXP: 1 XP per question answered
    awardQuiz(questions.length, storyTitle).catch(error => {
      console.error('Failed to award quiz XP:', error);
    });
  };

  const handleSubmit = () => {
    // Check if all questions are answered
    const allAnswered = selectedAnswers.every(answer => answer !== -1);
    if (!allAnswered) {
      alert('Please answer all questions before submitting.');
      return;
    }
    calculateScore();
  };

  const getProgressPercentage = () => {
    return ((currentQuestionIndex + 1) / questions.length) * 100;
  };

  if (showResult && isSubmitted) {
    const percentage = Math.round((score / questions.length) * 100);
    const isExcellent = percentage >= 80;
    const isGood = percentage >= 60;

    return (
      <div className="h-screen bg-gradient-to-b from-green-50 via-white to-white dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex flex-col w-full relative transition-colors duration-300">
        {/* Header */}
        <div
          className="flex items-center justify-between px-4 pb-2 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex-shrink-0"
          style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
        >
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 active:scale-95 transition-all duration-150"
          >
            <X className="w-5 h-5" />
          </button>
          <h1 className="text-gray-900 dark:text-white text-base font-semibold">Quiz Results</h1>
          <div className="w-9 h-9" /> {/* Spacer */}
        </div>

        {/* Results Content */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
          {/* Trophy Icon */}
          <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 ${
            isExcellent ? 'bg-gradient-to-br from-yellow-400 to-yellow-500' :
            isGood ? 'bg-gradient-to-br from-green-400 to-green-500' :
            'bg-gradient-to-br from-blue-400 to-blue-500'
          }`}>
            <Trophy className="w-12 h-12 text-white" />
          </div>

          {/* Score Display */}
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {score} / {questions.length}
          </h2>
          <p className="text-2xl font-semibold text-gray-600 dark:text-gray-400 mb-6">
            {percentage}%
          </p>

          {/* Message */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 mb-6 w-full max-w-sm">
            <p className="text-center text-gray-700 dark:text-gray-200 text-base leading-relaxed">
              {isExcellent 
                ? 'Excellent! You understood the story very well! 🌟'
                : isGood
                ? 'Good job! You understood most of the story! 👍'
                : 'Keep practicing! Try listening to the story again. 💪'
              }
            </p>
          </div>

          {/* XP Earned */}
          <div className="bg-green-50 dark:bg-green-900/30 rounded-xl px-6 py-4 mb-6 border border-green-100 dark:border-green-800">
            <p className="text-sm text-gray-600 dark:text-gray-300 text-center">
              <span className="font-semibold text-green-600 dark:text-green-400">+{questions.length} XP</span> earned for completing the quiz!
            </p>
          </div>

          {/* Back Button */}
          <button
            onClick={onBack}
            className="w-full max-w-sm py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-95"
          >
            Back to Story
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gradient-to-b from-green-50 via-white to-white dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex flex-col w-full relative transition-colors duration-300">
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 pb-2 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex-shrink-0"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
      >
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 active:scale-95 transition-all duration-150"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="flex-1 text-center px-4">
          <h1 className="text-gray-900 dark:text-white text-sm font-semibold">{storyTitle}</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">Question {currentQuestionIndex + 1} of {questions.length}</p>
        </div>
        <div className="w-9 h-9" /> {/* Spacer */}
      </div>

      {/* Progress Bar */}
      <div className="h-1 bg-gray-200 dark:bg-gray-700">
        <div
          className="h-full bg-gradient-to-r from-green-500 to-emerald-600 transition-all duration-300"
          style={{ width: `${getProgressPercentage()}%` }}
        />
      </div>

      {/* Question Content */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-8 leading-relaxed">
          {currentQuestion.question}
        </h2>

        {/* Answer Options */}
        <div className="space-y-3 pb-24">
          {currentQuestion.options.map((option, index) => {
            const isSelected = currentSelectedAnswer === index;

            return (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                disabled={isSubmitted}
                className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                  isSelected
                    ? 'bg-green-50 dark:bg-green-900/30 border-green-500 dark:border-green-600 shadow-md'
                    : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600'
                } ${isSubmitted ? 'cursor-default' : 'cursor-pointer active:scale-98'}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-gray-800 dark:text-gray-200 font-medium text-base">{option}</span>
                  {isSelected && (
                    <div className="w-6 h-6 bg-green-500 dark:bg-green-600 rounded-full flex items-center justify-center flex-shrink-0 ml-3">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Navigation */}
      <div
        className="bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 px-4 py-4 flex items-center justify-between"
        style={{ paddingBottom: 'max(3rem, calc(1rem + env(safe-area-inset-bottom)))' }}
      >
        <button
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
          className="px-6 py-3 rounded-xl border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-all active:scale-95"
        >
          Previous
        </button>

        {isLastQuestion ? (
          <button
            onClick={handleSubmit}
            disabled={currentSelectedAnswer === -1 || isSubmitted}
            className="flex-1 ml-4 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all active:scale-95"
          >
            Submit Quiz
          </button>
        ) : (
          <button
            onClick={handleNext}
            disabled={currentSelectedAnswer === -1}
            className="flex-1 ml-4 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all active:scale-95"
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
};

export default AudioStoryQuiz;

