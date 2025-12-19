import React, { useMemo, useState } from 'react';
import { ArrowLeft, Sparkles, Target, Lightbulb } from 'lucide-react';

interface QuizCreationScreenProps {
  onBack: () => void;
  onGenerateQuiz: (topic: string, level: string) => void;
}

type QuizLevel = 'Easy' | 'Medium' | 'Hard';

const suggestedTopics = ['My Best Friend', 'Cricket Basics', 'Solar System', 'Healthy Habits', 'Animals & Birds', 'School Picnic'];

const levelDetails: Record<QuizLevel, { title: string; description: string; gradient: string; accent: string; icon: React.ReactNode }> = {
  Easy: {
    title: 'Easy',
    description: 'Short sentences & gentle vocabulary.',
    gradient: 'from-green-50 to-white',
    accent: 'text-green-600',
    icon: <Lightbulb className="w-5 h-5 text-green-500" />
  },
  Medium: {
    title: 'Medium',
    description: 'Everyday situations with detail.',
    gradient: 'from-amber-50 to-white',
    accent: 'text-amber-600',
    icon: <Sparkles className="w-5 h-5 text-amber-500" />
  },
  Hard: {
    title: 'Hard',
    description: 'Longer thinking and tricky choices.',
    gradient: 'from-purple-50 to-white',
    accent: 'text-purple-600',
    icon: <Target className="w-5 h-5 text-purple-500" />
  }
};

const QuizCreationScreen: React.FC<QuizCreationScreenProps> = ({ onBack, onGenerateQuiz }) => {
  const [topic, setTopic] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<QuizLevel>('Medium');

  const handleGenerate = () => {
    if (topic.trim()) {
      onGenerateQuiz(topic.trim(), selectedLevel);
    }
  };

  const topicPlaceholder = useMemo(() => {
    if (!topic) {
      return 'e.g. “My school day” or “Planets in space”';
    }
    return topic;
  }, [topic]);

  return (
    <div className="h-screen bg-gradient-to-b from-[#F7FCF9] via-white to-white dark:from-gray-900 dark:via-gray-900 dark:to-gray-950 flex flex-col w-full overflow-hidden transition-colors duration-300">
      {/* Header */}
      <div className="px-4 sm:px-6 pt-5 pb-3 flex-shrink-0" style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top))' }}>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-green-700 dark:text-green-300 bg-white dark:bg-gray-800/70 rounded-full px-3 py-2 shadow-sm hover:-translate-x-0.5 transition-transform"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 sm:px-6 space-y-4" style={{ WebkitOverflowScrolling: 'touch' }}>
        <section className="w-full max-w-md mx-auto bg-white/95 dark:bg-gray-800/70 rounded-3xl p-5 shadow-md ring-1 ring-black/5 dark:ring-white/10">
          <p className="text-xs uppercase tracking-[0.2em] text-green-500 font-semibold mb-2">Learn tab</p>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white leading-tight">
            Craft a custom quiz
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
            Pick a topic, choose difficulty, and we will build four fun questions instantly.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-50 text-green-700">
              <Sparkles className="w-4 h-4" /> AI Powered
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 dark:bg-gray-700 dark:text-gray-200">
              4 Questions
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-100 dark:bg-gray-700 dark:text-gray-200">
              Instant play
            </span>
          </div>
        </section>

        {/* Topic Input */}
        <section className="bg-white dark:bg-gray-900/80 rounded-3xl p-5 shadow-sm ring-1 ring-black/5 dark:ring-white/10 w-full max-w-md mx-auto">
          <p className="text-xs font-semibold text-green-600 uppercase tracking-wide mb-1">Step 1</p>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Choose a topic</h2>
          <div className="relative">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={topicPlaceholder}
              className="w-full px-5 py-4 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white rounded-2xl border border-gray-200 dark:border-gray-700 focus:ring-4 focus:ring-green-100 dark:focus:ring-green-900/40 focus:border-green-400 outline-none text-base"
            />
            <div className="absolute inset-y-0 right-4 flex items-center text-xs text-gray-400">{topic.trim().length}/60</div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {suggestedTopics.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setTopic(suggestion)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  topic === suggestion
                    ? 'bg-green-600 text-white shadow'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </section>

        {/* Level Selection */}
        <section className="bg-white dark:bg-gray-900/80 rounded-3xl p-5 shadow-sm ring-1 ring-black/5 dark:ring-white/10 w-full max-w-md mx-auto">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Step 2</p>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Pick a challenge level</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
            {(['Easy', 'Medium', 'Hard'] as QuizLevel[]).map((level) => {
              const meta = levelDetails[level];
              const isSelected = selectedLevel === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSelectedLevel(level)}
                  className={`rounded-2xl border p-4 text-left transition-all bg-gradient-to-br ${meta.gradient} ${
                    isSelected
                      ? 'border-transparent shadow-lg ring-2 ring-green-200 dark:ring-green-500/40 scale-[1.02]'
                      : 'border-gray-200 dark:border-gray-700 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-semibold ${meta.accent}`}>{meta.title}</span>
                    {meta.icon}
                  </div>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{meta.description}</p>
                  {isSelected && (
                    <span className="mt-3 inline-flex items-center text-xs font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
                      Selected
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Preview / Tips */}
        <section className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-3xl p-5 text-white shadow-lg w-full max-w-md mx-auto mb-6">
          <p className="text-sm font-semibold uppercase tracking-wide opacity-80">What you'll get</p>
          <h3 className="text-xl font-bold mt-1">Friendly quiz with instant feedback</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="mt-1 w-2 h-2 rounded-full bg-white" />
              Bite-sized explanations for every answer.
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 w-2 h-2 rounded-full bg-white" />
              Tone automatically matches the learner profile.
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 w-2 h-2 rounded-full bg-white" />
              Ready-to-play quiz inside the Learn tab.
            </li>
          </ul>
        </section>
      </div>

      {/* Generate Button */}
      <div
        className="px-4 sm:px-6 pt-4 pb-4 bg-white/95 dark:bg-gray-950/95 backdrop-blur border-t border-white/70 dark:border-gray-800 flex-shrink-0"
        style={{ paddingBottom: 'max(4rem, calc(1rem + env(safe-area-inset-bottom)))' }}
      >
        <div className="w-full max-w-md mx-auto">
          <button
            onClick={handleGenerate}
            disabled={!topic.trim()}
            className="w-full py-4 bg-green-600 text-white font-semibold text-base rounded-2xl disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed hover:bg-green-500 active:scale-[0.99] transition-all shadow-lg"
          >
            Generate Quiz
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizCreationScreen;

