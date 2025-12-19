import React, { useState, useEffect } from 'react';
import { RefreshCw, Play } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { getVideoRecommendations, type VideoRecommendation } from '../../services/videoRecommendationService';
import YouTubePlayer from '../YouTubePlayer';

interface VideoRecommendationsProps {
  onBack?: () => void;
}

const VideoRecommendations: React.FC<VideoRecommendationsProps> = ({ onBack }) => {
  const { userProfile } = useAuth();
  const [videos, setVideos] = useState<VideoRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<VideoRecommendation | null>(null);

  const fetchVideos = async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      // Pass refreshMode=true when refreshing to get different videos
      const result = await getVideoRecommendations(userProfile, isRefresh);
      if (result.error) {
        setError(result.error);
        setVideos([]);
      } else if (result.videos.length === 0) {
        setError('No videos found. Please check your YouTube API key configuration.');
        setVideos([]);
      } else {
        setVideos(result.videos);
        setError(null);
      }
    } catch (err: any) {
      console.error('Error fetching video recommendations:', err);
      setError(`Failed to load video recommendations: ${err.message || 'Unknown error'}`);
      setVideos([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const handleRefresh = () => {
    fetchVideos(true);
  };

  // Extract video ID from embed URL or watch URL
  const extractVideoId = (video: VideoRecommendation): string => {
    // Try embed URL first
    if (video.embedUrl) {
      const embedMatch = video.embedUrl.match(/\/embed\/([^?&#]+)/);
      if (embedMatch && embedMatch[1]) {
        return embedMatch[1];
      }
    }
    
    // Try watch URL
    if (video.watchUrl) {
      const watchMatch = video.watchUrl.match(/[?&]v=([^&]+)/);
      if (watchMatch && watchMatch[1]) {
        return watchMatch[1];
      }
    }
    
    // Fallback: try to extract from any YouTube URL
    const urlMatch = (video.embedUrl || video.watchUrl || '').match(/(?:youtube\.com\/embed\/|youtu\.be\/|youtube\.com\/watch\?v=)([^&\n?#]+)/);
    if (urlMatch && urlMatch[1]) {
      return urlMatch[1];
    }
    
    return '';
  };

  const handleVideoClick = (video: VideoRecommendation) => {
    setSelectedVideo(video);
  };

  const handleClosePlayer = () => {
    setSelectedVideo(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-400 to-green-500 dark:from-gray-800 dark:to-gray-900 flex flex-col items-center justify-center p-6 transition-colors duration-300">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-lg font-medium">Loading video recommendations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gradient-to-b from-green-400 to-green-500 dark:from-gray-800 dark:to-gray-900 flex flex-col w-full overflow-hidden transition-colors duration-300">
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 sm:px-6 pb-4 pt-4 flex-shrink-0"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
      >
        {onBack && (
          <button
            onClick={onBack}
            className="w-9 h-9 rounded-full border border-white/40 flex items-center justify-center text-white touch-manipulation active:scale-95 transition-transform duration-150"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        )}
        {!onBack && <div className="w-9" />}

        <h1 className="text-white text-base sm:text-lg font-semibold">Video Recommendations</h1>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="w-9 h-9 rounded-full border border-white/40 flex items-center justify-center text-white touch-manipulation active:scale-95 transition-transform duration-150 disabled:opacity-50"
          aria-label="Refresh videos"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Content - Scrollable */}
      <div 
        className="flex-1 overflow-y-auto overflow-x-hidden px-4 sm:px-6 pb-6 min-h-0" 
        style={{ 
          paddingBottom: 'max(2rem, calc(2rem + env(safe-area-inset-bottom)))',
          WebkitOverflowScrolling: 'touch'
        }}
      >
        {error ? (
          <div className="bg-white/95 dark:bg-gray-800/95 rounded-3xl p-6 shadow-lg max-w-md mx-auto mt-4">
            <p className="text-red-600 dark:text-red-400 text-center mb-4">{error}</p>
            <button
              onClick={handleRefresh}
              className="w-full py-3 bg-green-600 text-white font-semibold rounded-2xl hover:bg-green-500 active:scale-[0.99] transition-all"
            >
              Try Again
            </button>
          </div>
        ) : videos.length === 0 ? (
          <div className="bg-white/95 dark:bg-gray-800/95 rounded-3xl p-6 shadow-lg max-w-md mx-auto mt-4 text-center">
            <p className="text-gray-600 dark:text-gray-300 mb-4">No videos available at the moment.</p>
            <button
              onClick={handleRefresh}
              className="w-full py-3 bg-green-600 text-white font-semibold rounded-2xl hover:bg-green-500 active:scale-[0.99] transition-all"
            >
              Refresh
            </button>
          </div>
        ) : (
          <div className="space-y-4 max-w-2xl mx-auto py-2">
            <div className="bg-white/95 dark:bg-gray-800/95 rounded-3xl p-5 shadow-lg">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                Improve Your English
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Watch these videos to build your vocabulary and practice spoken English. 
                Content is tailored to your age and level.
              </p>
            </div>

            {videos.map((video, index) => (
              <div
                key={index}
                className="bg-white/95 dark:bg-gray-800/95 rounded-3xl overflow-hidden shadow-lg"
              >
                {/* Thumbnail - Clickable */}
                <button
                  onClick={() => handleVideoClick(video)}
                  className="relative aspect-video bg-gray-200 dark:bg-gray-700 w-full cursor-pointer group"
                >
                  {video.thumbnailUrl ? (
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Play className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-white/90 rounded-full p-4">
                      <Play className="w-8 h-8 text-green-600 fill-green-600" />
                    </div>
                  </div>
                </button>

                {/* Video Info */}
                <div className="p-4">
                  <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                    {video.title}
                  </h3>
                  {video.channelTitle && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                      {video.channelTitle}
                    </p>
                  )}
                  <button
                    onClick={() => handleVideoClick(video)}
                    className="w-full py-3 bg-green-600 text-white font-semibold rounded-2xl hover:bg-green-500 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    Play Video
                  </button>
                </div>
              </div>
            ))}
            
            {/* Bottom spacing for better scroll experience */}
            <div className="h-4" />
          </div>
        )}
      </div>

      {/* YouTube Player Modal */}
      {selectedVideo && (
        <YouTubePlayer
          videoId={extractVideoId(selectedVideo)}
          isOpen={!!selectedVideo}
          onClose={handleClosePlayer}
        />
      )}
    </div>
  );
};

export default VideoRecommendations;

