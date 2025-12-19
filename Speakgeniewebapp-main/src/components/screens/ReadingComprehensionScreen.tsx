import React, { useState } from 'react';
import { IoChevronBackOutline } from 'react-icons/io5';
import { BookText, Loader2, Trophy, RotateCcw, CheckCircle2, XCircle, Sparkles, ArrowRight } from 'lucide-react';
import { generateReadingStory, type ReadingStory } from '../../services/readingComprehensionService';
import { useAuth } from '../../contexts/AuthContext';
import { awardReadingComprehensionXP } from '../../services/xpService';

interface ReadingComprehensionScreenProps {
  onBack: () => void;
}

type Difficulty = 'easy' | 'medium' | 'hard';
type GameState = 'select' | 'loading' | 'reading' | 'answering' | 'completed';

const ReadingComprehensionScreen: React.FC<ReadingComprehensionScreenProps> = ({ onBack }) => {
  const { user, userProfile, refreshUserProfile } = useAuth();
  const [gameState, setGameState] = useState<GameState>('select');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('easy');
  const [story, setStory] = useState<ReadingStory | null>(null);
  const [, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);

  const startStory = async () => {
    setLoading(true);
    setError(null);
    setGameState('loading');
    setUserAnswers({});
    setShowResults(false);
    setScore(0);

    try {
      const learnerContext = {
        age: userProfile?.age ? parseInt(userProfile.age) : undefined,
        grade: userProfile?.grade,
        englishLevel: userProfile?.englishLevel,
        interests: userProfile?.interests,
        firstName: userProfile?.firstName,
        gender: userProfile?.gender,
        nativeLanguage: userProfile?.nativeLanguage
      };

      const data = await generateReadingStory(selectedDifficulty, undefined, learnerContext);
      
      if (data) {
        setStory(data);
        setGameState('reading');
      } else {
        setError('Failed to generate story. Please try again.');
        setGameState('select');
      }
    } catch (err) {
      console.error('Error generating story:', err);
      setError('Something went wrong. Please try again.');
      setGameState('select');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionIndex: number, answerIndex: number) => {
    setUserAnswers(prev => ({ ...prev, [questionIndex]: answerIndex }));
  };

  const checkAnswers = () => {
    if (!story) return;

    let correct = 0;
    story.questions.forEach((question, index) => {
      if (userAnswers[index] === question.correctAnswer) {
        correct++;
      }
    });

    setScore(correct);
    setShowResults(true);
    setGameState('completed');

    // Award XP
    if (user?.uid && correct > 0) {
      const baseXP = 15;
      const answerXP = correct * 5;
      const totalXP = baseXP + answerXP;
      setXpEarned(totalXP);
      awardReadingComprehensionXP(user.uid, correct, story.title).then(() => {
        refreshUserProfile();
      });
    }
  };

  const resetGame = () => {
    setGameState('select');
    setStory(null);
    setUserAnswers({});
    setShowResults(false);
    setScore(0);
    setXpEarned(0);
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-teal-50 to-white dark:from-gray-900 dark:to-gray-800 w-full">
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
      >
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
        >
          <IoChevronBackOutline size={20} />
        </button>
        <div className="flex items-center gap-2">
          <BookText className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Reading Comprehension</h1>
        </div>
        <div className="w-10" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6" style={{ paddingBottom: 'max(2rem, calc(2rem + env(safe-area-inset-bottom)))' }}>
        {gameState === 'select' && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">📖 Read Story</h2>
            </div>

            {/* Difficulty Selection */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">⭐ Level</h3>
              <div className="grid grid-cols-3 gap-3">
                {(['easy', 'medium', 'hard'] as Difficulty[]).map((difficulty) => (
                  <button
                    key={difficulty}
                    onClick={() => setSelectedDifficulty(difficulty)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      selectedDifficulty === difficulty
                        ? 'border-teal-500 bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300'
                        : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <div className="font-semibold capitalize mb-1">{difficulty}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {difficulty === 'easy' ? '⭐' : difficulty === 'medium' ? '⭐⭐' : '⭐⭐⭐'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Start Button */}
            <button
              onClick={startStory}
              className="w-full py-4 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all active:scale-95"
            >
              Start Reading
            </button>

            {error && (
              <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm">
                {error}
              </div>
            )}
          </div>
        )}

        {gameState === 'loading' && (
          <div className="flex flex-col items-center justify-center h-full bg-teal-50/50 dark:bg-gray-900/50">
            <Loader2 className="w-16 h-16 text-teal-500 dark:text-teal-400 animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-300">Generating your story...</p>
          </div>
        )}

        {gameState === 'reading' && story && (
          <div className="max-w-2xl mx-auto">
            {/* Story Header */}
            <div className="mb-6 p-4 bg-gradient-to-r from-teal-500 to-teal-600 rounded-2xl text-white">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-bold">{story.title}</h2>
                <button
                  onClick={resetGame}
                  className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-all"
                  aria-label="Reset"
                >
                  <RotateCcw size={20} />
                </button>
              </div>
              <div className="text-sm opacity-90 capitalize">{selectedDifficulty} Level • {story.estimatedReadingTime} min read</div>
            </div>

            {/* Vocabulary */}
            {story.vocabulary && story.vocabulary.length > 0 && (
              <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                <div className="text-sm font-semibold text-blue-700 dark:text-blue-300 mb-2">📚 Words:</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {story.vocabulary.map((vocab, index) => (
                    <div key={index} className="text-sm">
                      <span className="font-semibold text-gray-900 dark:text-white">{vocab.word}:</span>
                      <span className="text-gray-600 dark:text-gray-400 ml-1">{vocab.definition}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Story Content */}
            <div className="mb-6 p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <div className="text-gray-900 dark:text-white leading-relaxed whitespace-pre-line">
                  {story.content}
                </div>
              </div>
            </div>

            {/* Continue Button */}
            <button
              onClick={() => setGameState('answering')}
              className="w-full py-3 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 mb-12"
            >
              <span>Continue to Questions</span>
              <ArrowRight size={20} />
            </button>
          </div>
        )}

        {gameState === 'answering' && story && (
          <div className="max-w-2xl mx-auto">
            <div className="mb-6 p-4 bg-gradient-to-r from-teal-500 to-teal-600 rounded-2xl text-white text-center">
              <h2 className="text-xl font-bold mb-1">❓ Answer Questions</h2>
            </div>

            <div className="space-y-6">
              {story.questions.map((question, qIndex) => (
                <div key={qIndex} className="p-5 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                  <div className="mb-4">
                    <div className="text-lg font-semibold text-gray-900 dark:text-white">{qIndex + 1}. {question.question}</div>
                  </div>

                  <div className="space-y-2">
                    {question.options.map((option, oIndex) => (
                      <button
                        key={oIndex}
                        onClick={() => handleAnswer(qIndex, oIndex)}
                        className={`w-full p-3 text-left rounded-lg border-2 transition-all ${
                          userAnswers[qIndex] === oIndex
                            ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300'
                            : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:border-teal-300 dark:hover:border-teal-600'
                        }`}
                      >
                        <span className="font-semibold mr-2">{String.fromCharCode(65 + oIndex)}.</span>
                        {option}
                      </button>
                    ))}
                  </div>

                  {showResults && (
                    <div className="mt-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                      {userAnswers[qIndex] === question.correctAnswer ? (
                        <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                          <CheckCircle2 size={20} />
                          <span className="font-semibold">Correct!</span>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                            <XCircle size={20} />
                            <span className="font-semibold">Incorrect</span>
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Correct answer: <span className="font-semibold">{String.fromCharCode(65 + question.correctAnswer)}. {question.options[question.correctAnswer]}</span>
                          </div>
                        </div>
                      )}
                      {question.explanation && (
                        <div className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                          <span className="font-semibold">Explanation:</span> {question.explanation}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {!showResults && (
              <button
                onClick={checkAnswers}
                className="w-full mt-6 py-3 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all active:scale-95 mb-12"
              >
                Check Answers
              </button>
            )}
          </div>
        )}

        {gameState === 'completed' && story && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center p-8 bg-gradient-to-br from-teal-500 to-teal-600 rounded-2xl text-white mb-6">
              <Trophy className="w-16 h-16 mx-auto mb-4" />
              <h2 className="text-3xl font-bold mb-2">Great Reading! 📚</h2>
              <div className="text-2xl font-semibold mb-4">
                Score: {score} / {story.questions.length}
              </div>
              {xpEarned > 0 && (
                <div className="flex items-center justify-center gap-2 text-lg">
                  <Sparkles size={20} />
                  <span>+{xpEarned} XP Earned!</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-12">
              <button
                onClick={resetGame}
                className="py-3 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
              >
                New Story
              </button>
              <button
                onClick={startStory}
                className="py-3 bg-gradient-to-r from-teal-500 to-teal-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                Read Another
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReadingComprehensionScreen;
