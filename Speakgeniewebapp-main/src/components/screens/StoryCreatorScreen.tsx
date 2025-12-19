import React, { useState } from 'react';
import { IoChevronBackOutline } from 'react-icons/io5';
import { Sparkles, Loader2, Trophy, RotateCcw, CheckCircle2, Sparkles as SparklesIcon, Wand2 } from 'lucide-react';
import { generateStoryPrompt, getStoryFeedback, type StoryPrompt, type StoryFeedback } from '../../services/storyCreatorService';
import { useAuth } from '../../contexts/AuthContext';
import { awardStoryCreatorXP } from '../../services/xpService';

interface StoryCreatorScreenProps {
  onBack: () => void;
}

type Difficulty = 'easy' | 'medium' | 'hard';
type GameState = 'select' | 'loading' | 'writing' | 'reviewing' | 'completed';

const StoryCreatorScreen: React.FC<StoryCreatorScreenProps> = ({ onBack }) => {
  const { user, userProfile, refreshUserProfile } = useAuth();
  const [gameState, setGameState] = useState<GameState>('select');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('easy');
  const [prompt, setPrompt] = useState<StoryPrompt | null>(null);
  const [storyText, setStoryText] = useState('');
  const [feedback, setFeedback] = useState<StoryFeedback | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [xpEarned, setXpEarned] = useState(0);

  const startWriting = async () => {
    setLoading(true);
    setError(null);
    setGameState('loading');
    setStoryText('');
    setFeedback(null);

    try {
      const learnerContext = {
        age: userProfile?.age ? parseInt(userProfile.age) : undefined,
        interests: userProfile?.interests
      };

      const data = await generateStoryPrompt(selectedDifficulty, undefined, learnerContext);
      
      if (data) {
        setPrompt(data);
        setGameState('writing');
      } else {
        setError('Failed to generate prompt. Please try again.');
        setGameState('select');
      }
    } catch (err) {
      console.error('Error generating prompt:', err);
      setError('Something went wrong. Please try again.');
      setGameState('select');
    } finally {
      setLoading(false);
    }
  };

  const handleGetFeedback = async () => {
    if (!storyText.trim()) return;

    setLoading(true);
    setGameState('reviewing');

    try {
      const learnerContext = {
        age: userProfile?.age ? parseInt(userProfile.age) : undefined,
        grade: userProfile?.grade
      };

      const result = await getStoryFeedback(storyText, learnerContext);
      
      if (result) {
        setFeedback(result);
        
        // Award XP based on word count
        if (user?.uid) {
          const wordCount = storyText.trim().split(/\s+/).length;
          const xp = 20 + Math.floor(wordCount / 50);
          setXpEarned(xp);
          await awardStoryCreatorXP(user.uid, wordCount);
          await refreshUserProfile();
        }

        setGameState('completed');
      } else {
        setError('Failed to get feedback. Please try again.');
        setGameState('writing');
      }
    } catch (err) {
      console.error('Error getting feedback:', err);
      setError('Something went wrong. Please try again.');
      setGameState('writing');
    } finally {
      setLoading(false);
    }
  };

  const resetGame = () => {
    setGameState('select');
    setPrompt(null);
    setStoryText('');
    setFeedback(null);
    setXpEarned(0);
  };

  const wordCount = storyText.trim().split(/\s+/).filter(word => word.length > 0).length;

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-indigo-50 to-white dark:from-gray-900 dark:to-gray-800 w-full">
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
          <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Story Creator</h1>
        </div>
        <div className="w-10" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6" style={{ paddingBottom: 'max(2rem, calc(2rem + env(safe-area-inset-bottom)))' }}>
        {gameState === 'select' && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">✨ Write Story</h2>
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
                        ? 'border-indigo-500 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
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
              onClick={startWriting}
              className="w-full py-4 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all active:scale-95"
            >
              Start Writing
            </button>

            {error && (
              <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-400 text-sm">
                {error}
              </div>
            )}
          </div>
        )}

        {gameState === 'loading' && (
          <div className="flex flex-col items-center justify-center h-full bg-indigo-50/50 dark:bg-gray-900/50">
            <Loader2 className="w-16 h-16 text-indigo-500 dark:text-indigo-400 animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-300">Creating your story prompt...</p>
          </div>
        )}

        {gameState === 'writing' && prompt && (
          <div className="max-w-2xl mx-auto">
            {/* Prompt Header */}
            <div className="mb-6 p-4 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-2xl text-white">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xl font-bold">{prompt.title}</h2>
                <button
                  onClick={resetGame}
                  className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-all"
                  aria-label="Reset"
                >
                  <RotateCcw size={20} />
                </button>
              </div>
              <div className="text-sm opacity-90 capitalize">{selectedDifficulty} Level</div>
            </div>

            {/* Story Prompt */}
            <div className="mb-6 p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-xl">
              <div className="text-gray-900 dark:text-white font-semibold mb-2">{prompt.prompt}</div>
            </div>

            {/* Story Details */}
            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
              <div className="text-sm space-y-2">
                <div><span className="font-semibold text-blue-700 dark:text-blue-300">👥</span> {prompt.characters.join(', ')}</div>
                <div><span className="font-semibold text-blue-700 dark:text-blue-300">📍</span> {prompt.setting}</div>
              </div>
            </div>

            {/* Opening Sentence */}
            {prompt.beginning && (
              <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl">
                <div className="text-gray-900 dark:text-white italic text-sm">📝 {prompt.beginning}</div>
              </div>
            )}

            {/* Word Suggestions */}
            {prompt.wordSuggestions && prompt.wordSuggestions.length > 0 && (
              <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
                <div className="text-sm font-semibold text-green-700 dark:text-green-300 mb-2">💡 Words:</div>
                <div className="flex flex-wrap gap-2">
                  {prompt.wordSuggestions.map((word, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-white dark:bg-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600"
                    >
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Story Textarea */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                ✍️ Write:
              </label>
              <textarea
                value={storyText}
                onChange={(e) => setStoryText(e.target.value)}
                placeholder="Start writing your amazing story here..."
                rows={12}
                className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:border-indigo-500 focus:outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
              />
              <div className="mt-2 text-sm text-gray-500 dark:text-gray-400 text-right">
                {wordCount} words
              </div>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleGetFeedback}
              disabled={!storyText.trim() || loading}
              className="w-full py-3 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mb-12"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Getting Feedback...</span>
                </>
              ) : (
                <>
                  <Wand2 size={20} />
                  <span>Get Feedback</span>
                </>
              )}
            </button>
          </div>
        )}

        {gameState === 'reviewing' && (
          <div className="flex flex-col items-center justify-center h-full bg-indigo-50/50 dark:bg-gray-900/50">
            <Loader2 className="w-16 h-16 text-indigo-500 dark:text-indigo-400 animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-300">Reviewing your story...</p>
          </div>
        )}

        {gameState === 'completed' && feedback && (
          <div className="max-w-2xl mx-auto">
            {/* Results Header */}
            <div className="mb-6 p-6 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl text-white text-center">
              <Trophy className="w-16 h-16 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Story Complete! 🎉</h2>
              {xpEarned > 0 && (
                <div className="flex items-center justify-center gap-2 text-lg">
                  <SparklesIcon size={20} />
                  <span>+{xpEarned} XP Earned!</span>
                </div>
              )}
            </div>

            {/* Scores */}
            <div className="mb-6 grid grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl text-center">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{feedback.vocabularyScore}/10</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Vocabulary</div>
              </div>
              <div className="p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-xl text-center">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{feedback.creativityScore}/10</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Creativity</div>
              </div>
            </div>

            {/* Strengths */}
            {feedback.strengths && feedback.strengths.length > 0 && (
              <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
                <div className="text-sm font-semibold text-green-700 dark:text-green-300 mb-2 flex items-center gap-2">
                  <CheckCircle2 size={16} />
                  What You Did Well:
                </div>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  {feedback.strengths.map((strength, index) => (
                    <li key={index} className="text-sm">{strength}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Suggestions */}
            {feedback.suggestions && feedback.suggestions.length > 0 && (
              <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl">
                <div className="text-sm font-semibold text-yellow-700 dark:text-yellow-300 mb-2">💡 Suggestions:</div>
                <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
                  {feedback.suggestions.map((suggestion, index) => (
                    <li key={index} className="text-sm">{suggestion}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Grammar Errors */}
            {feedback.grammarErrors && feedback.grammarErrors.length > 0 && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                <div className="text-sm font-semibold text-red-700 dark:text-red-300 mb-2">Grammar Corrections:</div>
                <ul className="space-y-2">
                  {feedback.grammarErrors.map((error, index) => (
                    <li key={index} className="text-sm text-gray-700 dark:text-gray-300">
                      <span className="font-semibold">"{error.sentence}"</span>
                      <div className="text-red-600 dark:text-red-400 mt-1">{error.issue}</div>
                      <div className="text-green-600 dark:text-green-400 mt-1">→ {error.suggestion}</div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Overall Feedback */}
            <div className="mb-6 p-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-xl">
              <div className="text-sm font-semibold text-indigo-700 dark:text-indigo-300 mb-2">Overall Feedback:</div>
              <div className="text-gray-700 dark:text-gray-300">{feedback.overallFeedback}</div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-4 mb-12">
              <button
                onClick={resetGame}
                className="py-3 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
              >
                New Story
              </button>
              <button
                onClick={startWriting}
                className="py-3 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                Write Another
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StoryCreatorScreen;
