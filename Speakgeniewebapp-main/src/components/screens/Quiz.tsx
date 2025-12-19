import React, { useMemo, useState } from 'react';
import QuizCreationScreen from './QuizCreationScreen';
import QuizScreen from './QuizScreen';
import { generateQuiz, getFallbackQuiz } from '../../services/quizGenerator';
import type { LearnerContext, QuizData } from '../../services/quizGenerator';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigation } from '../../contexts/NavigationContext';

interface QuizProps {
  onBack: () => void;
}

type QuizState = 'creation' | 'quiz' | 'completed';

const Quiz: React.FC<QuizProps> = ({ onBack }) => {
  const { userProfile } = useAuth();
  const { navigateTo } = useNavigation();
  const [currentState, setCurrentState] = useState<QuizState>('creation');
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const learnerContext = useMemo<LearnerContext | undefined>(() => {
    if (!userProfile) return undefined;

    const parsedAgeFromField = userProfile.age ? parseInt(userProfile.age, 10) : undefined;
    const birthYearNumber = userProfile.birthYear ? parseInt(userProfile.birthYear, 10) : undefined;
    const computedAgeFromBirthYear = birthYearNumber
      ? new Date().getFullYear() - birthYearNumber
      : undefined;

    const resolvedAge = !Number.isNaN(parsedAgeFromField ?? NaN)
      ? parsedAgeFromField
      : !Number.isNaN(computedAgeFromBirthYear ?? NaN)
        ? computedAgeFromBirthYear
        : undefined;

    return {
      age: resolvedAge,
      grade: userProfile.grade,
      englishLevel: userProfile.englishLevel,
      interests: userProfile.interests,
      nativeLanguage: userProfile.nativeLanguage,
      firstName: userProfile.firstName,
      gender: userProfile.gender
    };
  }, [userProfile]);

  const handleGenerateQuiz = async (topic: string, level: string) => {
    setIsGenerating(true);
    setError(null);

    try {
      // Try to generate quiz with Gemini API
      const generatedQuiz = await generateQuiz(topic, level, learnerContext);
      
      if (generatedQuiz) {
        setQuizData(generatedQuiz);
        setCurrentState('quiz');
      } else {
        // Fallback to default quiz if API fails
        console.warn('API generation failed, using fallback quiz');
        const fallbackQuiz = getFallbackQuiz(topic, level);
        setQuizData(fallbackQuiz);
        setCurrentState('quiz');
      }
    } catch (err) {
      console.error('Error generating quiz:', err);
      setError('Failed to generate quiz. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuizComplete = (score: number, total: number) => {
    console.log(`Quiz completed! Score: ${score}/${total}`);
    // You can add completion logic here (save score, show results, etc.)
    setCurrentState('completed');
  };

  const handleViewVideos = () => {
    navigateTo('video-recommendations');
  };

  const handleBackToCreation = () => {
    setCurrentState('creation');
    setQuizData(null);
    setError(null);
  };

  const handleBackToHome = () => {
    onBack();
  };

  if (currentState === 'creation') {
    return (
      <div className="relative">
        {isGenerating && (
          <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto mb-4"></div>
              <p className="text-gray-600">Generating quiz...</p>
            </div>
          </div>
        )}
        <QuizCreationScreen 
          onBack={handleBackToHome}
          onGenerateQuiz={handleGenerateQuiz}
        />
        {error && (
          <div className="absolute bottom-4 left-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}
      </div>
    );
  }

  if (currentState === 'quiz' && quizData) {
    return (
      <QuizScreen
        questions={quizData.questions}
        onBack={handleBackToCreation}
        onComplete={handleQuizComplete}
      />
    );
  }

  if (currentState === 'completed') {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex flex-col items-center justify-center p-6 transition-colors duration-300">
        <div className="text-center max-w-md w-full">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Quiz Completed!</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Great job on completing the quiz!</p>
          <div className="space-y-3">
            <button
              onClick={handleViewVideos}
              className="w-full py-3 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Watch Learning Videos
            </button>
            <button
              onClick={handleBackToCreation}
              className="w-full py-3 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-bold rounded-lg hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors"
            >
              Create New Quiz
            </button>
            <button
              onClick={handleBackToHome}
              className="w-full py-3 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default Quiz;

