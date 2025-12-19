import LiveAvatar, { type AvatarConfig } from './LiveAvatar';
import AvataaarsImage, { type AvataaarsConfig } from './AvataaarsImage';

interface AnimatedAvatarProps {
  isSpeaking: boolean;
  liveAvatarConfig?: AvatarConfig;
  avataaarsConfig?: AvataaarsConfig;
  style?: React.CSSProperties;
  className?: string;
}

/**
 * Animated Avatar wrapper - uses LiveAvatar (with built-in animations) or AvataaarsImage
 * - LiveAvatar: Has built-in blinking eyes and animated mouth during TTS
 * - AvataaarsImage: Uses CSS animations only (no overlays)
 */
const AnimatedAvatar: React.FC<AnimatedAvatarProps> = ({ 
  isSpeaking, 
  liveAvatarConfig, 
  avataaarsConfig,
  style,
  className 
}) => {
  // If Avataaars is configured, show with animated states (blinking eyes, open mouth during TTS)
  if (avataaarsConfig) {
    return (
      <AvataaarsImage 
        config={avataaarsConfig}
        isSpeaking={isSpeaking}
        style={style}
        className={className}
      />
    );
  }

  // Use LiveAvatar with customizations - it has built-in animations
  return (
    <div style={style}>
      <LiveAvatar 
        isSpeaking={isSpeaking} 
        config={liveAvatarConfig}
      />
    </div>
  );
};

export default AnimatedAvatar;

