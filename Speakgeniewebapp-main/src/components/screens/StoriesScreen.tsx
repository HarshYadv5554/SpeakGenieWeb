import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, Play, Clock, BookOpen } from 'lucide-react';
import { getUserAge, getAgeGroup, getStoriesByAgeGroup } from '../../data/audioStories';
import type { AudioStory } from '../../data/audioStories';
import { loadStoryScript, getAudioDuration, formatDuration } from '../../services/audioStoryService';
import { getQuizForStory } from '../../data/audioStoryQuizzes';
import { useAuth } from '../../contexts/AuthContext';
import AudioStoryPlayer from './AudioStoryPlayer';
import AudioStoryQuiz from './AudioStoryQuiz';

interface StoriesScreenProps {
  onBack: () => void;
  onNavigate?: (screen: 'stories-view-more') => void;
}

const StoriesScreen: React.FC<StoriesScreenProps> = ({ onBack, onNavigate }) => {
  const { userProfile } = useAuth();
  const [selectedStory, setSelectedStory] = useState<AudioStory | null>(null);
  const [storyScript, setStoryScript] = useState<string>('');
  const [isLoadingScript, setIsLoadingScript] = useState(false);
  const [durations, setDurations] = useState<Map<string, number>>(new Map());
  const [showQuiz, setShowQuiz] = useState(false);

  // Calculate user's age and filter stories
  const filteredStories = useMemo(() => {
    const userAge = getUserAge(userProfile?.birthYear);
    const ageGroup = getAgeGroup(userAge);
    return getStoriesByAgeGroup(ageGroup);
  }, [userProfile?.birthYear]);

  // Load durations for filtered stories
  useEffect(() => {
    const loadDurations = async () => {
      const durationMap = new Map<string, number>();
      for (const story of filteredStories) {
        try {
          const duration = await getAudioDuration(story.audioPath);
          durationMap.set(story.id, duration);
        } catch (error) {
          console.error(`Failed to load duration for ${story.id}:`, error);
        }
      }
      setDurations(durationMap);
    };
    loadDurations();
  }, [filteredStories]);

  const handleStorySelect = async (story: AudioStory) => {
    setIsLoadingScript(true);
    try {
      const script = await loadStoryScript(story.scriptPath);
      setStoryScript(script);
      setSelectedStory(story);
    } catch (error) {
      console.error('Error loading story script:', error);
      // Still allow playing even if script fails to load
      setStoryScript('Script not available');
      setSelectedStory(story);
    } finally {
      setIsLoadingScript(false);
    }
  };

  const handleBackFromPlayer = () => {
    setSelectedStory(null);
    setStoryScript('');
    setShowQuiz(false);
  };

  const handleQuizClick = () => {
    setShowQuiz(true);
  };

  const handleBackFromQuiz = () => {
    setShowQuiz(false);
  };

  // Show quiz if quiz is selected
  if (showQuiz && selectedStory) {
    const quiz = getQuizForStory(selectedStory.id);
    if (quiz) {
      return (
        <AudioStoryQuiz
          questions={quiz.questions}
          storyTitle={selectedStory.title}
          onBack={handleBackFromQuiz}
        />
      );
    } else {
      // If quiz doesn't exist, go back to player
      setShowQuiz(false);
    }
  }

  // Show player if story is selected
  if (selectedStory && storyScript && !showQuiz) {
    const quiz = getQuizForStory(selectedStory.id);
    return (
      <AudioStoryPlayer
        onBack={handleBackFromPlayer}
        story={selectedStory}
        script={storyScript}
        onQuizClick={quiz ? handleQuizClick : undefined}
      />
    );
  }

  return (
    <div className="h-screen bg-[#F9FBFF] dark:bg-gray-900 flex flex-col w-full transition-colors duration-300">
      {/* Header */}
      <div
        className="flex items-center justify-between px-3 sm:px-4 pb-3 sm:pb-4 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800"
        style={{ paddingTop: 'max(1rem, calc(1rem + env(safe-area-inset-top)))' }}
      >
        <button
          onClick={onBack}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 flex items-center justify-center text-gray-700 dark:text-gray-300 transition-all active:scale-95"
          aria-label="Go back"
        >
          <ChevronLeft className="w-5 h-5 sm:w-4 sm:h-4" />
        </button>
        <h1 className="text-sm sm:text-base md:text-lg font-semibold text-gray-900 dark:text-white">Story Audio Book</h1>
        <div className="w-8 sm:w-9" />
      </div>

      {/* Content */}
      <div
        className="flex-1 overflow-y-auto px-3 sm:px-4 py-4 sm:py-6"
        style={{ paddingBottom: 'max(5rem, calc(5rem + env(safe-area-inset-bottom)))' }}
      >
        <div className="mb-4 sm:mb-6 flex items-center justify-between">
          <div className="text-center flex-1">
            <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm">Choose a story to begin your adventure</p>
          </div>
          {onNavigate && (
            <button
              onClick={() => onNavigate('stories-view-more')}
              className="ml-4 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-gradient-to-r from-[#16BF75] to-[#0EA669] hover:from-[#0EA669] hover:to-[#16BF75] text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 sm:gap-2 transition-all duration-200 hover:scale-105 active:scale-95 shadow-md"
            >
              <BookOpen className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">View More</span>
              <span className="sm:hidden">More</span>
            </button>
          )}
        </div>

        {filteredStories.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base mb-4">
              No stories available for your age group.
            </p>
            {onNavigate && (
              <button
                onClick={() => onNavigate('stories-view-more')}
                className="px-4 py-2 rounded-full bg-gradient-to-r from-[#16BF75] to-[#0EA669] text-white text-sm font-semibold hover:from-[#0EA669] hover:to-[#16BF75] transition-all duration-200"
              >
                View All Stories
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
            {filteredStories.map((story) => {
            const duration = durations.get(story.id);
            const isLoading = isLoadingScript && selectedStory?.id === story.id;

            return (
              <div
                key={story.id}
                onClick={() => !isLoading && handleStorySelect(story)}
                className="bg-white dark:bg-gray-800 rounded-2xl sm:rounded-3xl border border-gray-100 dark:border-gray-700 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer group overflow-hidden"
              >
                {/* Cover Image */}
                <div className="w-full bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-3 sm:p-4" style={{ aspectRatio: '3/4' }}>
                  <img
                    src={story.coverImage}
                    alt={story.title}
                    className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                    onLoad={() => {
                      console.log('Image loaded successfully:', story.title, story.coverImage);
                    }}
                    onError={(e) => {
                      console.error('Image failed to load:', story.title, story.coverImage);
                      console.error('Current src:', (e.target as HTMLImageElement).src);
                      const target = e.target as HTMLImageElement;
                      // Try to reload with absolute path
                      const absolutePath = window.location.origin + story.coverImage;
                      console.log('Trying absolute path:', absolutePath);
                      target.src = absolutePath;
                    }}
                  />
                </div>

                {/* Story Info */}
                <div className="p-2 sm:p-3">
                  <h3 className="text-xs sm:text-sm md:text-base font-bold text-gray-900 dark:text-white mb-1 line-clamp-2">{story.title}</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 leading-snug mb-2">{story.description}</p>

                  <div className="flex items-center justify-between">
                    {duration ? (
                      <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                        <Clock className="w-3 h-3" />
                        <span className="font-medium">{formatDuration(duration)}</span>
                      </div>
                    ) : (
                      <div className="text-xs text-gray-400 dark:text-gray-500">...</div>
                    )}
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-[#16BF75] dark:border-green-400 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-r from-[#16BF75] to-[#0EA669] flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300">
                        <Play className="w-3 h-3 sm:w-4 sm:h-4 text-white fill-current ml-0.5" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          </div>
        )}
      </div>
    </div>
  );
};

export default StoriesScreen;
