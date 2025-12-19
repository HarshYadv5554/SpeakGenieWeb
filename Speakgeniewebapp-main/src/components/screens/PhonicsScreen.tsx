import React, { useState } from 'react';
import { IoChevronBackOutline } from 'react-icons/io5';
import { Volume2, Loader2, Trophy, RotateCcw, CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import { generatePhonicsLesson, generatePhonicsExercise, PHONICS_SOUNDS, type PhonicsLesson, type PhonicsExercise } from '../../services/phonicsService';
import { useAuth } from '../../contexts/AuthContext';
import { awardPhonicsXP } from '../../services/xpService';

interface PhonicsScreenProps {
  onBack: () => void;
}

type Difficulty = 'easy' | 'medium' | 'hard';
type GameState = 'select' | 'loading' | 'lesson' | 'exercise' | 'completed';

const PhonicsScreen: React.FC<PhonicsScreenProps> = ({ onBack }) => {
  const { user, userProfile, refreshUserProfile } = useAuth();
  const [gameState, setGameState] = useState<GameState>('select');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('easy');
  const [selectedSound, setSelectedSound] = useState<string>('');
  const [lesson, setLesson] = useState<PhonicsLesson | null>(null);
  const [exercise, setExercise] = useState<PhonicsExercise | null>(null);
  const [, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userSelections, setUserSelections] = useState<Set<string>>(new Set());
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);

  const speakWord = (word: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.lang = 'en-US';
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    }
  };

  const startLesson = async () => {
    if (!selectedSound) {
      setError('Please select a sound first');
      return;
    }

    setLoading(true);
    setError(null);
    setGameState('loading');
    setUserSelections(new Set());
    setShowResults(false);
    setScore(0);

    try {
      const learnerContext = {
        age: userProfile?.age ? parseInt(userProfile.age) : undefined,
        grade: userProfile?.grade
      };

      const data = await generatePhonicsLesson(selectedSound, selectedDifficulty, learnerContext);
      
      if (data) {
        setLesson(data);
        setGameState('lesson');
      } else {
        setError('Failed to generate lesson. Please try again.');
        setGameState('select');
      }
    } catch (err) {
      console.error('Error generating lesson:', err);
      setError('Something went wrong. Please try again.');
      setGameState('select');
    } finally {
      setLoading(false);
    }
  };

  const startExercise = async () => {
    if (!selectedSound) {
      setError('Please select a sound first');
      return;
    }

    setLoading(true);
    setError(null);
    setGameState('loading');
    setUserSelections(new Set());
    setShowResults(false);
    setScore(0);

    try {
      const learnerContext = {
        age: userProfile?.age ? parseInt(userProfile.age) : undefined
      };

      const data = await generatePhonicsExercise(selectedSound, selectedDifficulty, learnerContext);
      
      if (data) {
        setExercise(data);
        setGameState('exercise');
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

  const toggleWord = (word: string) => {
    if (showResults) return;
    
    setUserSelections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(word)) {
        newSet.delete(word);
      } else {
        newSet.add(word);
      }
      return newSet;
    });
  };

  const checkExercise = () => {
    if (!exercise) return;

    let correct = 0;

    exercise.correctWords.forEach(word => {
      if (userSelections.has(word)) {
        correct++;
      }
    });

    // Check for incorrect selections (distractors)
    exercise.distractors.forEach(word => {
      if (userSelections.has(word)) {
        // Don't count as correct, but don't penalize either
      }
    });

    setScore(correct);
    setShowResults(true);
    setGameState('completed');

    // Award XP
    if (user?.uid && correct > 0) {
      const baseXP = 10;
      const exerciseXP = correct * 5;
      const totalXP = baseXP + exerciseXP;
      setXpEarned(totalXP);
      awardPhonicsXP(user.uid, correct, exercise.sound).then(() => {
        refreshUserProfile();
      });
    }
  };

  const resetGame = () => {
    setGameState('select');
    setLesson(null);
    setExercise(null);
    setSelectedSound('');
    setUserSelections(new Set());
    setShowResults(false);
    setScore(0);
    setXpEarned(0);
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-pink-50 to-white dark:from-gray-900 dark:to-gray-800 w-full">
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
          <Volume2 className="w-5 h-5 text-pink-600 dark:text-pink-400" />
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Phonics & Sounds</h1>
        </div>
        <div className="w-10" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6" style={{ paddingBottom: 'max(2rem, calc(2rem + env(safe-area-inset-bottom)))' }}>
        {gameState === 'select' && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">🔊 Learn Sounds</h2>
            </div>

            {/* Sound Selection */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">🔊 Sound</h3>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-64 overflow-y-auto p-2">
                {PHONICS_SOUNDS.map((sound) => (
                  <button
                    key={sound}
                    onClick={() => setSelectedSound(sound)}
                    className={`p-3 rounded-lg border-2 transition-all text-sm font-semibold ${
                      selectedSound === sound
                        ? 'border-pink-500 bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300'
                        : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {sound}
                  </button>
                ))}
              </div>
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
                        ? 'border-pink-500 bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300'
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

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-4 mb-12">
              <button
                onClick={startLesson}
                disabled={!selectedSound}
                className="py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Learn Lesson
              </button>
              <button
                onClick={startExercise}
                disabled={!selectedSound}
                className="py-3 bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Practice Exercise
              </button>
            </div>

            {error && (
              <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm">
                {error}
              </div>
            )}
          </div>
        )}

        {gameState === 'loading' && (
          <div className="flex flex-col items-center justify-center h-full bg-pink-50/50 dark:bg-gray-900/50">
            <Loader2 className="w-16 h-16 text-pink-500 dark:text-pink-400 animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-300">Generating lesson...</p>
          </div>
        )}

        {gameState === 'lesson' && lesson && (
          <div className="max-w-2xl mx-auto">
            {/* Lesson Header */}
            <div className="mb-6 p-4 bg-gradient-to-r from-pink-500 to-pink-600 rounded-2xl text-white">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-2xl font-bold">{lesson.soundName}</h2>
                <button
                  onClick={resetGame}
                  className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-all"
                  aria-label="Reset"
                >
                  <RotateCcw size={20} />
                </button>
              </div>
              <div className="text-sm opacity-90">Sound: /{lesson.sound}/</div>
            </div>

            {/* Words */}
            <div className="space-y-4">
              {lesson.words.map((wordData, index) => (
                <div key={index} className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">{wordData.word}</div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">{wordData.phonetic}</div>
                    </div>
                    <button
                      onClick={() => speakWord(wordData.word)}
                      className="p-2 bg-pink-100 dark:bg-pink-900/30 rounded-lg hover:bg-pink-200 dark:hover:bg-pink-900/50 transition-all"
                      aria-label="Pronounce word"
                    >
                      <Volume2 size={20} className="text-pink-600 dark:text-pink-400" />
                    </button>
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 italic">"{wordData.example}"</div>
                </div>
              ))}
            </div>

            {/* Practice Button */}
            <button
              onClick={startExercise}
              className="w-full mt-6 py-3 bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all active:scale-95"
            >
              Practice Exercise
            </button>
          </div>
        )}

        {gameState === 'exercise' && exercise && (
          <div className="max-w-2xl mx-auto">
            {/* Exercise Header */}
            <div className="mb-6 p-4 bg-gradient-to-r from-pink-500 to-pink-600 rounded-2xl text-white">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-bold">/{exercise.sound}/ Sound</h2>
                <button
                  onClick={resetGame}
                  className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-all"
                  aria-label="Reset"
                >
                  <RotateCcw size={20} />
                </button>
              </div>
            </div>

            {/* Words Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
              {exercise.words.map((word, index) => {
                const isCorrect = exercise.correctWords.includes(word);
                const isSelected = userSelections.has(word);
                const showResult = showResults;

                return (
                  <button
                    key={index}
                    onClick={() => toggleWord(word)}
                    disabled={showResult}
                    className={`p-4 rounded-xl border-2 transition-all font-semibold ${
                      showResult
                        ? isCorrect
                          ? 'border-green-500 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                          : 'border-red-500 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                        : isSelected
                        ? 'border-pink-500 bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300'
                        : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-pink-300 dark:hover:border-pink-600'
                    }`}
                  >
                    {word}
                    {showResult && isCorrect && isSelected && (
                      <CheckCircle2 size={16} className="inline-block ml-2" />
                    )}
                    {showResult && isCorrect && !isSelected && (
                      <XCircle size={16} className="inline-block ml-2" />
                    )}
                  </button>
                );
              })}
            </div>

            {!showResults && (
              <button
                onClick={checkExercise}
                disabled={userSelections.size === 0}
                className="w-full py-3 bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Check Answers
              </button>
            )}
          </div>
        )}

        {gameState === 'completed' && exercise && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center p-8 bg-gradient-to-br from-pink-500 to-pink-600 rounded-2xl text-white mb-6">
              <Trophy className="w-16 h-16 mx-auto mb-4" />
              <h2 className="text-3xl font-bold mb-2">Great Job! 🎉</h2>
              <div className="text-2xl font-semibold mb-4">
                Score: {score} / {exercise.correctWords.length}
              </div>
              {xpEarned > 0 && (
                <div className="flex items-center justify-center gap-2 text-lg">
                  <Sparkles size={20} />
                  <span>+{xpEarned} XP Earned!</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={resetGame}
                className="py-3 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
              >
                New Lesson
              </button>
              <button
                onClick={startExercise}
                className="py-3 bg-gradient-to-r from-pink-500 to-pink-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                Practice Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PhonicsScreen;
