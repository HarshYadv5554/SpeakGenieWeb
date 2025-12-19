import React, { useEffect, useRef, useState } from 'react';
import { X, Maximize2, Minimize2 } from 'lucide-react';

interface YouTubePlayerProps {
  /** YouTube video ID or embed URL */
  videoId: string;
  /** Whether the player is visible */
  isOpen: boolean;
  /** Callback when player should close */
  onClose: () => void;
  /** Whether to show in fullscreen mode */
  fullscreen?: boolean;
  /** Callback when fullscreen state changes */
  onFullscreenChange?: (isFullscreen: boolean) => void;
}

/**
 * YouTube iframe player component for in-app video playback
 */
const YouTubePlayer: React.FC<YouTubePlayerProps> = ({
  videoId,
  isOpen,
  onClose,
  fullscreen: _controlledFullscreen,
  onFullscreenChange,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Extract video ID from URL if needed
  const getVideoId = (idOrUrl: string): string => {
    // If it's already just an ID, return it
    if (!idOrUrl.includes('youtube.com') && !idOrUrl.includes('youtu.be')) {
      return idOrUrl;
    }

    // Extract from various YouTube URL formats
    const patterns = [
      /(?:youtube\.com\/embed\/|youtu\.be\/|youtube\.com\/watch\?v=)([^&\n?#]+)/,
      /youtube\.com\/embed\/([^&\n?#]+)/,
    ];

    for (const pattern of patterns) {
      const match = idOrUrl.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }

    return idOrUrl;
  };

  const actualVideoId = getVideoId(videoId);
  const embedUrl = `https://www.youtube.com/embed/${actualVideoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;

  // Handle fullscreen
  const toggleFullscreen = () => {
    const newFullscreen = !isFullscreen;
    setIsFullscreen(newFullscreen);
    onFullscreenChange?.(newFullscreen);

    if (containerRef.current) {
      if (newFullscreen) {
        if (containerRef.current.requestFullscreen) {
          containerRef.current.requestFullscreen();
        } else if ((containerRef.current as any).webkitRequestFullscreen) {
          (containerRef.current as any).webkitRequestFullscreen();
        } else if ((containerRef.current as any).mozRequestFullScreen) {
          (containerRef.current as any).mozRequestFullScreen();
        }
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          (document as any).webkitExitFullscreen();
        } else if ((document as any).mozCancelFullScreen) {
          (document as any).mozCancelFullScreen();
        }
      }
    }
  };

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement
      );
      setIsFullscreen(isCurrentlyFullscreen);
      onFullscreenChange?.(isCurrentlyFullscreen);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
    };
  }, [onFullscreenChange]);

  // Stop video when closing
  useEffect(() => {
    if (!isOpen && iframeRef.current) {
      // Send stop command to iframe
      iframeRef.current.src = iframeRef.current.src;
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 z-50 bg-black/95 flex items-center justify-center ${
        isFullscreen ? 'bg-black' : ''
      }`}
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
      onClick={(e) => {
        // Close when clicking on background (not on video or buttons)
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/70 hover:bg-black/90 active:bg-black text-white flex items-center justify-center transition-colors touch-manipulation"
        aria-label="Close video"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Fullscreen Toggle */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleFullscreen();
        }}
        className="absolute top-4 right-16 z-10 w-10 h-10 rounded-full bg-black/70 hover:bg-black/90 active:bg-black text-white flex items-center justify-center transition-colors touch-manipulation"
        aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
      >
        {isFullscreen ? (
          <Minimize2 className="w-5 h-5" />
        ) : (
          <Maximize2 className="w-5 h-5" />
        )}
      </button>

      {/* Video Container */}
      <div 
        className="w-full h-full flex items-center justify-center p-2 sm:p-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full max-w-6xl aspect-video bg-black rounded-lg overflow-hidden">
          <iframe
            ref={iframeRef}
            src={embedUrl}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
            title="YouTube video player"
            style={{ border: 'none' }}
          />
        </div>
      </div>
    </div>
  );
};

export default YouTubePlayer;

