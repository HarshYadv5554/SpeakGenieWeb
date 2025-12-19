import { useEffect, useState, useRef, useMemo } from 'react';

export type AvataaarsConfig = {
  avatarStyle?: string;
  topType?: string;
  accessoriesType?: string;
  hairColor?: string;
  facialHairType?: string;
  clotheType?: string;
  clotheColor?: string;
  eyeType?: string;
  eyebrowType?: string;
  mouthType?: string;
  skinColor?: string;
};

interface AvataaarsImageProps {
  config: AvataaarsConfig;
  style?: React.CSSProperties;
  className?: string;
  isSpeaking?: boolean; // New prop for animation
}

function buildUrl(cfg: AvataaarsConfig): string {
  const p = new URLSearchParams({
    avatarStyle: cfg.avatarStyle || 'Circle',
    topType: cfg.topType || 'LongHairMiaWallace',
    accessoriesType: cfg.accessoriesType || 'Blank',
    hairColor: cfg.hairColor || 'BrownDark',
    facialHairType: cfg.facialHairType || 'Blank',
    clotheType: cfg.clotheType || 'Hoodie',
    clotheColor: cfg.clotheColor || 'PastelBlue',
    eyeType: cfg.eyeType || 'Happy',
    eyebrowType: cfg.eyebrowType || 'Default',
    mouthType: cfg.mouthType || 'Smile',
    skinColor: cfg.skinColor || 'Light',
  });
  return `https://avataaars.io/?${p.toString()}`;
}

const AvataaarsImage = ({ config, style, className, isSpeaking = false }: AvataaarsImageProps) => {
  const [blink, setBlink] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const blinkTimer = useRef<number | null>(null);
  const mouthTimer = useRef<number | null>(null);
  const isSpeakingRef = useRef(false);

  // Build base config (without animation) - memoized to avoid recreating
  const baseConfig: AvataaarsConfig = useMemo(() => ({
    ...config,
    eyeType: config.eyeType || 'Happy',
    mouthType: config.mouthType || 'Smile',
  }), [config]);
  
  const baseUrl = useMemo(() => buildUrl(baseConfig), [baseConfig]);

  // Natural blinking animation (continuous)
  useEffect(() => {
    const blinkLoop = () => {
      setBlink(true);
      setTimeout(() => {
        setBlink(false);
      }, 150); // Blink duration
      const nextBlink = Math.random() * 2000 + 2500; // Random interval: 2.5-4.5 seconds
      blinkTimer.current = window.setTimeout(blinkLoop, nextBlink);
    };
    // Start first blink after 1.5 seconds
    blinkTimer.current = window.setTimeout(blinkLoop, 1500);
    
    return () => {
      if (blinkTimer.current) {
        window.clearTimeout(blinkTimer.current);
        blinkTimer.current = null;
      }
    };
  }, []);

  // Mouth animation during TTS - smooth, natural talking animation
  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    if (isSpeaking) {
      let frame = 0;
      // Smooth animation targeting 4-5 cycles per second (natural talking speed)
      // Each cycle = open + close, so ~200ms per cycle = 5 cycles/sec
      const animate = () => {
        // Check current speaking state via ref (avoids closure issues)
        if (!isSpeakingRef.current) {
          setMouthOpen(false);
          return;
        }
        
        // Alternate between open and closed mouth
        setMouthOpen(frame % 2 === 0);
        frame++;
        
        // Schedule next frame (~200ms = 5 cycles per second)
        // Add slight random variation (180-220ms) for more natural movement
        const delay = 180 + Math.random() * 40;
        mouthTimer.current = window.setTimeout(animate, delay);
      };
      
      // Start animation immediately
      animate();
    } else {
      // Stop animation and reset to closed mouth
      if (mouthTimer.current) {
        window.clearTimeout(mouthTimer.current);
        mouthTimer.current = null;
      }
      setMouthOpen(false);
    }
    
    return () => {
      if (mouthTimer.current) {
        window.clearTimeout(mouthTimer.current);
        mouthTimer.current = null;
      }
    };
  }, [isSpeaking]);

  // Update image source when animation states change
  useEffect(() => {
    // Build config with animated states
    const originalMouthType = baseConfig.mouthType || 'Smile';
    const originalEyeType = baseConfig.eyeType || 'Happy';
    
    const animatedConfig: AvataaarsConfig = {
      ...baseConfig,
      // Blinking: change eyeType to 'Close' when blinking
      eyeType: blink ? 'Close' : originalEyeType,
      // Speaking: alternate between original mouth and open mouth during speech
      // Use 'Tongue' for open mouth (more expressive) or 'Surprised' for wider open
      mouthType: isSpeaking && mouthOpen 
        ? 'Tongue' // Open mouth with tongue during speech (more natural)
        : originalMouthType,
    };

    const newUrl = buildUrl(animatedConfig);
    // Only update if URL changed to avoid unnecessary reloads
    if (newUrl !== imageSrc) {
      setIsLoading(true);
      setImageSrc(newUrl);
    }
  }, [blink, mouthOpen, isSpeaking, baseConfig, imageSrc]);

  // Initialize with base URL on mount
  useEffect(() => {
    if (!imageSrc) {
      setImageSrc(baseUrl);
    }
  }, [baseUrl, imageSrc]);

  // Ensure we always have a valid src
  const displaySrc = imageSrc || baseUrl;
  
  // Handle image load errors - fallback to base config
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const img = e.currentTarget;
    // If current image fails and it's not the base URL, try base URL
    if (img.src !== baseUrl && !img.src.includes('eyeType=Close') && !img.src.includes('mouthType=Tongue')) {
      img.src = baseUrl;
      setImageSrc(baseUrl);
    }
    setIsLoading(false);
  };

  const handleImageLoad = () => {
    setIsLoading(false);
  };
  
  return (
    <img 
      src={displaySrc} 
      alt="Avatar" 
      style={{
        ...style,
        opacity: isLoading ? 0.8 : 1,
        transition: 'opacity 0.2s ease-in-out'
      }} 
      className={className}
      onError={handleImageError}
      onLoad={handleImageLoad}
    />
  );
};

export default AvataaarsImage;


