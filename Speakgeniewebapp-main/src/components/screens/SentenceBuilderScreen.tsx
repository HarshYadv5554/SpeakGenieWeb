import React, { useState } from 'react';
import { IoChevronBackOutline } from 'react-icons/io5';
import { PenTool, Loader2, CheckCircle2, XCircle, Sparkles, ArrowRight } from 'lucide-react';
import { generateSentenceBuilderExercise, validateSentence, type SentenceBuilderExercise, type SentenceValidation } from '../../services/sentenceBuilderService';
import { useAuth } from '../../contexts/AuthContext';
import { awardSentenceBuilderXP } from '../../services/xpService';

interface SentenceBuilderScreenProps {
  onBack: () => void;
}

type Difficulty = 'easy' | 'medium' | 'hard';
type GameState = 'select' | 'loading' | 'playing' | 'validating' | 'completed';

const SentenceBuilderScreen: React.FC<SentenceBuilderScreenProps> = ({ onBack }) => {
  const { user, userProfile, refreshUserProfile } = useAuth();
  const [gameState, setGameState] = useState<GameState>('select');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('easy');
  const [exercise, setExercise] = useState<SentenceBuilderExercise | null>(null);
  const [userSentence, setUserSentence] = useState('');
  const [validation, setValidation] = useState<SentenceValidation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [totalExercises, setTotalExercises] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);

  const startExercise = async () => {
    setLoading(true);
    setError(null);
    setGameState('loading');
    setUserSentence('');
    setValidation(null);

    try {
      const learnerContext = {
        age: userProfile?.age ? parseInt(userProfile.age) : undefined,
        grade: userProfile?.grade
      };

      const data = await generateSentenceBuilderExercise(selectedDifficulty, undefined, learnerContext);
      
      if (data) {
        setExercise(data);
        setGameState('playing');
        setTotalExercises(prev => prev + 1);
      } else {
        setError('Failed to generate exercise. Please try again.');
        setGameState('select');
      }
    } catch (err) {
      console.error('Error generating exercise:', err);
      setError('Something went wrong. Please try again.');
      setGameState('select');
    } finally {
      setLoading(false);
    }
  };

  const handleValidate = async () => {
    if (!userSentence.trim()) return;

    setGameState('validating');
    setLoading(true);

    try {
      const learnerContext = {
        age: userProfile?.age ? parseInt(userProfile.age) : undefined,
        grade: userProfile?.grade,
        englishLevel: userProfile?.englishLevel
      };

      const result = await validateSentence(userSentence, learnerContext);
      
      if (result) {
        setValidation(result);
        if (result.isValid) {
          setScore(prev => prev + 1);
          // Award XP
          if (user?.uid) {
            const xp = 5;
            setXpEarned(prev => prev + xp);
            await awardSentenceBuilderXP(user.uid, 1);
            await refreshUserProfile();
          }
        }
        setGameState('completed');
      } else {
        setError('Failed to validate sentence. Please try again.');
        setGameState('playing');
      }
    } catch (err) {
      console.error('Error validating sentence:', err);
      setError('Something went wrong. Please try again.');
      setGameState('playing');
    } finally {
      setLoading(false);
    }
  };

  const nextExercise = () => {
    setExercise(null);
    setUserSentence('');
    setValidation(null);
    setGameState('select');
  };

  const resetGame = () => {
    setGameState('select');
    setExercise(null);
    setUserSentence('');
    setValidation(null);
    setScore(0);
    setTotalExercises(0);
    setXpEarned(0);
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-green-50 to-white dark:from-gray-900 dark:to-gray-800 w-full">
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
          <PenTool className="w-5 h-5 text-green-600 dark:text-green-400" />
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Sentence Builder</h1>
        </div>
        <div className="w-10" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6" style={{ paddingBottom: 'max(2rem, calc(2rem + env(safe-area-inset-bottom)))' }}>
        {gameState === 'select' && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">✍️ Build Sentences</h2>
            </div>

            {/* Score Display */}
            {totalExercises > 0 && (
              <div className="mb-6 p-4 bg-gradient-to-r from-green-500 to-green-600 rounded-xl text-white text-center">
                <div className="text-2xl font-bold mb-1">Score: {score} / {totalExercises}</div>
                {xpEarned > 0 && (
                  <div className="flex items-center justify-center gap-2 text-sm opacity-90">
                    <Sparkles size={16} />
                    <span>+{xpEarned} XP Earned</span>
                  </div>
                )}
              </div>
            )}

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
                        ? 'border-green-500 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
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
              onClick={startExercise}
              className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all active:scale-95"
            >
              Start Exercise
            </button>

            {error && (
              <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm">
                {error}
              </div>
            )}
          </div>
        )}

        {gameState === 'loading' && (
          <div className="flex flex-col items-center justify-center h-full bg-green-50/50 dark:bg-gray-900/50">
            <Loader2 className="w-16 h-16 text-green-500 dark:text-green-400 animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-300">Generating exercise...</p>
          </div>
        )}

        {gameState === 'playing' && exercise && (
          <div className="max-w-2xl mx-auto">
            {/* Exercise Header */}
            <div className="mb-6 p-4 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl text-white">
              <h2 className="text-xl font-bold mb-2">Build a Sentence</h2>
              <div className="text-sm opacity-90 capitalize">{selectedDifficulty} Level</div>
            </div>

            {/* Grammar Rule */}
            {exercise.grammarRule && (
              <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                <div className="text-gray-700 dark:text-gray-300 text-sm">📚 {exercise.grammarRule}</div>
              </div>
            )}

            {/* Words to Arrange */}
            <div className="mb-6">
              <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">🔤 Words:</div>
              <div className="flex flex-wrap gap-2">
                {exercise.words.map((word, index) => (
                  <div
                    key={index}
                    className="px-4 py-2 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white font-semibold"
                  >
                    {word}
                  </div>
                ))}
              </div>
            </div>

            {/* Hint */}
            {exercise.hint && (
              <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl">
                <div className="text-gray-700 dark:text-gray-300 text-sm">💡 {exercise.hint}</div>
              </div>
            )}

            {/* Sentence Input */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                ✍️ Write:
              </label>
              <textarea
                value={userSentence}
                onChange={(e) => setUserSentence(e.target.value)}
                placeholder="Type the sentence using the words above..."
                rows={3}
                className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:border-green-500 focus:outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
              />
            </div>

            {/* Validate Button */}
            <button
              onClick={handleValidate}
              disabled={!userSentence.trim() || loading}
              className="w-full py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mb-12"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Validating...</span>
                </>
              ) : (
                <>
                  <span>Check Sentence</span>
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </div>
        )}

        {gameState === 'validating' && (
          <div className="flex flex-col items-center justify-center h-full bg-green-50/50 dark:bg-gray-900/50">
            <Loader2 className="w-16 h-16 text-green-500 dark:text-green-400 animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-300">Checking your sentence...</p>
          </div>
        )}

        {gameState === 'completed' && validation && (
          <div className="max-w-2xl mx-auto">
            {/* Results */}
            <div className={`mb-6 p-6 rounded-2xl ${
              validation.isValid
                ? 'bg-gradient-to-br from-green-500 to-green-600 text-white'
                : 'bg-gradient-to-br from-orange-500 to-orange-600 text-white'
            }`}>
              <div className="text-center">
                {validation.isValid ? (
                  <>
                    <CheckCircle2 className="w-16 h-16 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Great Job! ✅</h2>
                    <p className="text-lg opacity-90">{validation.feedback}</p>
                  </>
                ) : (
                  <>
                    <XCircle className="w-16 h-16 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Almost There!</h2>
                    <p className="text-lg opacity-90">{validation.feedback}</p>
                  </>
                )}
              </div>
            </div>

            {/* Corrected Sentence */}
            {validation.correctedSentence && (
              <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                <div className="text-sm font-semibold text-blue-700 dark:text-blue-300 mb-2">Corrected Sentence:</div>
                <div className="text-gray-900 dark:text-white font-semibold">{validation.correctedSentence}</div>
              </div>
            )}

            {/* Grammar Rules */}
            {validation.grammarRules && validation.grammarRules.length > 0 && (
              <div className="mb-6 p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-xl">
                <div className="text-sm font-semibold text-purple-700 dark:text-purple-300 mb-2">Grammar Rules:</div>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  {validation.grammarRules.map((rule, index) => (
                    <li key={index} className="text-sm">{rule}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Errors */}
            {validation.errors && validation.errors.length > 0 && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                <div className="text-sm font-semibold text-red-700 dark:text-red-300 mb-2">Errors Found:</div>
                <ul className="space-y-2">
                  {validation.errors.map((error, index) => (
                    <li key={index} className="text-sm text-gray-700 dark:text-gray-300">
                      <span className="font-semibold">"{error.word}"</span>: {error.issue}
                      {error.suggestion && (
                        <span className="text-green-600 dark:text-green-400"> → {error.suggestion}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* XP Earned */}
            {validation.isValid && xpEarned > 0 && (
              <div className="mb-6 p-4 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-xl text-center">
                <div className="flex items-center justify-center gap-2 text-white font-semibold">
                  <Sparkles size={20} />
                  <span>+{xpEarned} XP Earned!</span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-4 mb-12">
              <button
                onClick={resetGame}
                className="py-3 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
              >
                Reset
              </button>
              <button
                onClick={nextExercise}
                className="py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
              >
                <span>Next Exercise</span>
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SentenceBuilderScreen;
