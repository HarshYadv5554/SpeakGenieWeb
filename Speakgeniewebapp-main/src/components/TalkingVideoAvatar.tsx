import React, { useEffect, useRef, useState } from 'react';

interface TalkingVideoAvatarProps {
  /** Video source path (relative to public directory) */
  videoSrc: string;
  /** Whether the AI is currently speaking */
  isSpeaking: boolean;
  /** CSS styles */
  style?: React.CSSProperties;
  /** CSS class name */
  className?: string;
  /** Fallback image source if video fails to load */
  fallbackImageSrc?: string;
}

/**
 * TalkingVideoAvatar Component
 * 
 * Simple video avatar that plays when AI is speaking and pauses when not.
 * Designed for character-specific talking animations (e.g., Doraemon).
 */
const TalkingVideoAvatar: React.FC<TalkingVideoAvatarProps> = ({
  videoSrc,
  isSpeaking,
  style,
  className,
  fallbackImageSrc,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const wasSpeakingRef = useRef(false);
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [testMode, setTestMode] = useState(false);

  // Handle video load events
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadedData = () => {
      console.log('[TalkingVideoAvatar] Video loaded successfully:', videoSrc);
      setIsLoaded(true);
      setHasError(false);
    };

    const handleError = () => {
      console.error('[TalkingVideoAvatar] Video failed to load:', videoSrc);
      setHasError(true);
      setIsLoaded(false);
    };

    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('error', handleError);
    };
  }, [videoSrc]);

  // Test mode: play video once when loaded (for testing without AI speaking)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || hasError || !isLoaded) return;

    // Test mode: auto-play once when video loads (for testing)
    if (!testMode && isLoaded) {
      console.log('[TalkingVideoAvatar] Test mode: playing video once to test');
      setTestMode(true);
      video.currentTime = 0;
      video.play().then(() => {
        console.log('[TalkingVideoAvatar] Test: Video playing successfully!');
        // Pause after 3 seconds for testing
        setTimeout(() => {
          video.pause();
          console.log('[TalkingVideoAvatar] Test: Video paused after 3 seconds');
        }, 3000);
      }).catch((error) => {
        console.warn('[TalkingVideoAvatar] Test: Failed to play video:', error);
      });
    }
  }, [isLoaded, hasError, testMode]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || hasError || !isLoaded) return;

    // When AI starts speaking, play the video
    if (isSpeaking && !wasSpeakingRef.current) {
      console.log('[TalkingVideoAvatar] AI started speaking - playing video');
      video.currentTime = 0; // Reset to start for seamless loop
      video.play().catch((error) => {
        console.warn('[TalkingVideoAvatar] Failed to play video:', error);
      });
    }
    // When AI stops speaking, pause the video
    else if (!isSpeaking && wasSpeakingRef.current) {
      console.log('[TalkingVideoAvatar] AI stopped speaking - pausing video');
      video.pause();
    }

    wasSpeakingRef.current = isSpeaking;
  }, [isSpeaking, hasError, isLoaded]);

  // Handle video end event to loop if needed
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleEnded = () => {
      if (isSpeaking) {
        video.currentTime = 0;
        video.play().catch((error) => {
          console.warn('[TalkingVideoAvatar] Failed to loop video:', error);
        });
      }
    };

    video.addEventListener('ended', handleEnded);
    return () => {
      video.removeEventListener('ended', handleEnded);
    };
  }, [isSpeaking]);

  // If video failed to load and we have a fallback image, show it
  if (hasError && fallbackImageSrc) {
    console.log('[TalkingVideoAvatar] Using fallback image:', fallbackImageSrc);
    return (
      <img
        src={fallbackImageSrc}
        alt="Avatar"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          ...style,
        }}
        className={className}
      />
    );
  }

  // If video failed and no fallback, show error message
  if (hasError) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f3f4f6',
          color: '#6b7280',
          fontSize: '0.75rem',
          textAlign: 'center',
          padding: '1rem',
          ...style,
        }}
        className={className}
      >
        <div>
          <div>视频未找到</div>
          <div style={{ fontSize: '0.65rem', marginTop: '0.25rem', opacity: 0.7 }}>
            {videoSrc}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <video
        ref={videoRef}
        src={videoSrc}
        loop
        muted
        playsInline
        preload="auto"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          backgroundColor: '#f3f4f6', // Show background while loading
          ...style,
        }}
        className={className}
      />
      {/* Test button - only show in development */}
      {import.meta.env.DEV && (
        <button
          onClick={() => {
            const video = videoRef.current;
            if (video) {
              if (video.paused) {
                console.log('[TalkingVideoAvatar] Manual test: Playing video');
                video.currentTime = 0;
                video.play();
              } else {
                console.log('[TalkingVideoAvatar] Manual test: Pausing video');
                video.pause();
              }
            }
          }}
          style={{
            position: 'absolute',
            bottom: '8px',
            right: '8px',
            padding: '4px 8px',
            fontSize: '10px',
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            zIndex: 10,
          }}
          title="点击测试视频播放/暂停"
        >
          测试
        </button>
      )}
    </div>
  );
};

export default React.memo(TalkingVideoAvatar);

