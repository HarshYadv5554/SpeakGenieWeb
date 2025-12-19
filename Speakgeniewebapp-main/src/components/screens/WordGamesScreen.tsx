import React, { useState } from 'react';
import { IoChevronBackOutline } from 'react-icons/io5';
import { Gamepad2, Loader2, Trophy, RotateCcw, CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import { generateWordGame, type WordGameData, type WordGameType } from '../../services/wordGamesService';
import { useAuth } from '../../contexts/AuthContext';
import { awardWordGameXP } from '../../services/xpService';

interface WordGamesScreenProps {
  onBack: () => void;
}

type Difficulty = 'easy' | 'medium' | 'hard';
type GameState = 'select' | 'loading' | 'playing' | 'completed';

const WordGamesScreen: React.FC<WordGamesScreenProps> = ({ onBack }) => {
  const { user, userProfile, refreshUserProfile } = useAuth();
  const [gameState, setGameState] = useState<GameState>('select');
  const [selectedGameType, setSelectedGameType] = useState<WordGameType | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('easy');
  const [gameData, setGameData] = useState<WordGameData | null>(null);
  const [, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);

  const gameTypes: Array<{ type: WordGameType; name: string; icon: string; color: string }> = [
    { type: 'crossword', name: 'Crossword', icon: '🔤', color: 'from-blue-500 to-blue-600' },
    { type: 'wordsearch', name: 'Word Search', icon: '🔍', color: 'from-purple-500 to-purple-600' },
    { type: 'anagram', name: 'Anagrams', icon: '🔀', color: 'from-pink-500 to-pink-600' },
    { type: 'wordmatch', name: 'Word Match', icon: '🔗', color: 'from-green-500 to-green-600' }
  ];

  const startGame = async () => {
    if (!selectedGameType) return;
    
    setLoading(true);
    setError(null);
    setGameState('loading');
    setScore(0);
    setUserAnswers({});
    setShowResults(false);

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

      const data = await generateWordGame(selectedGameType, selectedDifficulty, learnerContext);
      
      if (data) {
        setGameData(data);
        setGameState('playing');
      } else {
        setError('Failed to generate game. Please try again.');
        setGameState('select');
      }
    } catch (err) {
      console.error('Error generating game:', err);
      setError('Something went wrong. Please try again.');
      setGameState('select');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (key: string, answer: string) => {
    setUserAnswers(prev => ({ ...prev, [key]: answer }));
  };

  const checkAnswers = () => {
    if (!gameData) return;

    let correct = 0;

    if (gameData.type === 'anagram' && gameData.anagrams) {
      gameData.anagrams.forEach((anagram, index) => {
        if (userAnswers[`anagram-${index}`]?.toLowerCase().trim() === anagram.answer.toLowerCase().trim()) {
          correct++;
        }
      });
    } else if (gameData.type === 'wordmatch' && gameData.matches) {
      gameData.matches.forEach((match, index) => {
        const userAnswer = userAnswers[`match-${index}`];
        if (userAnswer && userAnswer.toLowerCase().trim() === match.word.toLowerCase().trim()) {
          correct++;
        }
      });
    } else if (gameData.type === 'crossword' && gameData.words && gameData.clues) {
      gameData.words.forEach((word, index) => {
        if (userAnswers[`crossword-${index}`]?.toLowerCase().trim() === word.toLowerCase().trim()) {
          correct++;
        }
      });
    } else if (gameData.type === 'wordsearch' && gameData.words) {
      gameData.words.forEach((word, index) => {
        if (userAnswers[`wordsearch-${index}`]?.toLowerCase().trim() === word.toLowerCase().trim()) {
          correct++;
        }
      });
    }

    setScore(correct);
    setShowResults(true);
    // total is used implicitly in the score display

    // Award XP
    if (user?.uid && correct > 0) {
      const xp = 10 + Math.floor(correct / 5);
      setXpEarned(xp);
      awardWordGameXP(user.uid, gameData.type, correct).then(() => {
        refreshUserProfile();
      });
    }

    setGameState('completed');
  };

  const resetGame = () => {
    setGameState('select');
    setGameData(null);
    setSelectedGameType(null);
    setScore(0);
    setXpEarned(0);
    setUserAnswers({});
    setShowResults(false);
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-purple-50 to-white dark:from-gray-900 dark:to-gray-800 w-full">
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
          <Gamepad2 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Word Games</h1>
        </div>
        <div className="w-10" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6" style={{ paddingBottom: 'max(2rem, calc(2rem + env(safe-area-inset-bottom)))' }}>
        {gameState === 'select' && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">🎮 Choose Game</h2>
            </div>

            {/* Game Types */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              {gameTypes.map((game) => (
                <button
                  key={game.type}
                  onClick={() => setSelectedGameType(game.type)}
                  className={`p-4 rounded-2xl border-2 transition-all ${
                    selectedGameType === game.type
                      ? `border-purple-500 bg-gradient-to-br ${game.color} text-white shadow-lg scale-105`
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-purple-300 dark:hover:border-purple-600'
                  }`}
                >
                  <div className="text-4xl mb-2">{game.icon}</div>
                  <div className="font-semibold text-sm">{game.name}</div>
                </button>
              ))}
            </div>

            {/* Difficulty Selection */}
            {selectedGameType && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">⭐ Level</h3>
                <div className="grid grid-cols-3 gap-3">
                  {(['easy', 'medium', 'hard'] as Difficulty[]).map((difficulty) => (
                    <button
                      key={difficulty}
                      onClick={() => setSelectedDifficulty(difficulty)}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        selectedDifficulty === difficulty
                          ? 'border-purple-500 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300'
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
            )}

            {/* Start Button */}
            {selectedGameType && (
              <button
                onClick={startGame}
                className="w-full py-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all active:scale-95"
              >
                Start Game
              </button>
            )}

            {error && (
              <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm">
                {error}
              </div>
            )}
          </div>
        )}

        {gameState === 'loading' && (
          <div className="flex flex-col items-center justify-center h-full bg-purple-50/50 dark:bg-gray-900/50">
            <Loader2 className="w-16 h-16 text-purple-500 dark:text-purple-400 animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-300">Generating your game...</p>
          </div>
        )}

        {gameState === 'playing' && gameData && (
          <div className="max-w-2xl mx-auto">
            {/* Game Header */}
            <div className="mb-6 p-4 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold mb-1">{gameData.theme || 'Word Game'}</h2>
                  <p className="text-sm opacity-90 capitalize">{selectedDifficulty} Level</p>
                </div>
                <button
                  onClick={resetGame}
                  className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-all"
                  aria-label="Reset game"
                >
                  <RotateCcw size={20} />
                </button>
              </div>
            </div>

            {/* Anagram Game */}
            {gameData.type === 'anagram' && gameData.anagrams && (
              <div className="space-y-4">
                {gameData.anagrams.map((anagram, index) => (
                  <div key={index} className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                    <div className="mb-3">
                      <div className="text-2xl font-bold text-gray-900 dark:text-white tracking-wider">
                        {anagram.scrambled.toUpperCase()}
                      </div>
                    </div>
                    {anagram.hint && (
                      <div className="mb-3 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                        <div className="text-sm text-gray-700 dark:text-gray-300">💡 {anagram.hint}</div>
                      </div>
                    )}
                    <input
                      type="text"
                      value={userAnswers[`anagram-${index}`] || ''}
                      onChange={(e) => handleAnswer(`anagram-${index}`, e.target.value)}
                      placeholder="Type your answer..."
                      className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:border-purple-500 focus:outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                    {showResults && (
                      <div className="mt-2 flex items-center gap-2">
                        {userAnswers[`anagram-${index}`]?.toLowerCase().trim() === anagram.answer.toLowerCase().trim() ? (
                          <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                            <CheckCircle2 size={16} />
                            <span className="text-sm">Correct! Answer: {anagram.answer}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                            <XCircle size={16} />
                            <span className="text-sm">Answer: {anagram.answer}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                {!showResults && (
                  <button
                    onClick={checkAnswers}
                    className="w-full py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all active:scale-95 mb-12"
                  >
                    Check Answers
                  </button>
                )}
              </div>
            )}

            {/* Word Match Game */}
            {gameData.type === 'wordmatch' && gameData.matches && (
              <div className="space-y-4">
                {gameData.matches.map((match, index) => (
                  <div key={index} className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                    <div className="mb-3">
                      <div className="text-gray-900 dark:text-white font-semibold">{match.definition}</div>
                    </div>
                    <input
                      type="text"
                      value={userAnswers[`match-${index}`] || ''}
                      onChange={(e) => handleAnswer(`match-${index}`, e.target.value)}
                      placeholder="Type the word..."
                      className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:border-purple-500 focus:outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                    {showResults && (
                      <div className="mt-2 flex items-center gap-2">
                        {userAnswers[`match-${index}`]?.toLowerCase().trim() === match.word.toLowerCase().trim() ? (
                          <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                            <CheckCircle2 size={16} />
                            <span className="text-sm">Correct! Word: {match.word}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                            <XCircle size={16} />
                            <span className="text-sm">Word: {match.word}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                {!showResults && (
                  <button
                    onClick={checkAnswers}
                    className="w-full py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all active:scale-95 mb-12"
                  >
                    Check Answers
                  </button>
                )}
              </div>
            )}

            {/* Crossword Game */}
            {gameData.type === 'crossword' && gameData.words && gameData.clues && (
              <div className="space-y-4">
                {gameData.clues.map((clue, index) => (
                  <div key={index} className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                    <div className="mb-3">
                      <div className="text-gray-900 dark:text-white font-semibold">{index + 1}. {clue}</div>
                    </div>
                    <input
                      type="text"
                      value={userAnswers[`crossword-${index}`] || ''}
                      onChange={(e) => handleAnswer(`crossword-${index}`, e.target.value)}
                      placeholder="Type your answer..."
                      className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:border-purple-500 focus:outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                    {showResults && (
                      <div className="mt-2 flex items-center gap-2">
                        {userAnswers[`crossword-${index}`]?.toLowerCase().trim() === gameData.words![index].toLowerCase().trim() ? (
                          <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                            <CheckCircle2 size={16} />
                            <span className="text-sm">Correct!</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                            <XCircle size={16} />
                            <span className="text-sm">Answer: {gameData.words?.[index] || ''}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                {!showResults && (
                  <button
                    onClick={checkAnswers}
                    className="w-full py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all active:scale-95 mb-12"
                  >
                    Check Answers
                  </button>
                )}
              </div>
            )}

            {/* Word Search Game */}
            {gameData.type === 'wordsearch' && gameData.words && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {gameData.words.map((word, index) => (
                    <div key={index} className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-center text-sm font-semibold text-gray-700 dark:text-gray-300">
                      {word}
                    </div>
                  ))}
                </div>
                {gameData.words.map((word, index) => (
                  <div key={index} className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                    <div className="mb-2">
                      <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">{word}</div>
                    </div>
                    <input
                      type="text"
                      value={userAnswers[`wordsearch-${index}`] || ''}
                      onChange={(e) => handleAnswer(`wordsearch-${index}`, e.target.value)}
                      placeholder="Type when you find it..."
                      className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:border-purple-500 focus:outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                    {showResults && (
                      <div className="mt-2 flex items-center gap-2">
                        {userAnswers[`wordsearch-${index}`]?.toLowerCase().trim() === word.toLowerCase().trim() ? (
                          <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                            <CheckCircle2 size={16} />
                            <span className="text-sm">Found!</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                            <XCircle size={16} />
                            <span className="text-sm">Not found</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                {!showResults && (
                  <button
                    onClick={checkAnswers}
                    className="w-full py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all active:scale-95 mb-12"
                  >
                    Check Answers
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {gameState === 'completed' && gameData && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center p-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl text-white mb-6">
              <Trophy className="w-16 h-16 mx-auto mb-4" />
              <h2 className="text-3xl font-bold mb-2">Game Complete!</h2>
              <div className="text-2xl font-semibold mb-4">
                Score: {score} / {gameData.type === 'anagram' ? (gameData.anagrams?.length || 0) : gameData.type === 'wordmatch' ? (gameData.matches?.length || 0) : (gameData.words?.length || 0)}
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
                New Game
              </button>
              <button
                onClick={startGame}
                className="py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WordGamesScreen;
