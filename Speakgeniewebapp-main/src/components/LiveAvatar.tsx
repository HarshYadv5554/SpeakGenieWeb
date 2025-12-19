import { useEffect, useRef, useState } from 'react';

export type AvatarEyeType = 'Default' | 'Happy';
export type AvatarMouthType = 'Default' | 'Smile';
export interface AvatarConfig {
  hairColor?: string; // CSS color
  skinColorLight?: string; // inner gradient
  skinColorDark?: string; // outer gradient
  eyeType?: AvatarEyeType;
  mouthType?: AvatarMouthType;
}

interface LiveAvatarProps {
  isSpeaking: boolean;
  config?: AvatarConfig;
}

// Simple SVG avatar with blinking eyes, animated mouth and subtle head tilt
const LiveAvatar = ({ isSpeaking, config }: LiveAvatarProps) => {
  const [blink, setBlink] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [tilt, setTilt] = useState<'left' | 'right' | 'none'>('none');
  const blinkTimer = useRef<number | null>(null);
  const mouthTimer = useRef<number | null>(null);
  const tiltTimer = useRef<number | null>(null);

  useEffect(() => {
    const loop = () => {
      setBlink(true);
      setTimeout(() => setBlink(false), 150); // Blink duration
      const next = Math.random() * 2000 + 2500; // Random interval: 2.5-4.5 seconds
      blinkTimer.current = window.setTimeout(loop, next);
    };
    // Start first blink after 1.5 seconds
    blinkTimer.current = window.setTimeout(loop, 1500);
    return () => { if (blinkTimer.current) window.clearTimeout(blinkTimer.current); };
  }, []);

  const isSpeakingRef = useRef(false);
  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    if (isSpeaking) {
      let i = 0;
      // Smooth mouth animation during TTS (4-5 cycles per second for natural talking)
      const animateMouth = () => {
        if (!isSpeakingRef.current) {
          setMouthOpen(false);
          return;
        }
        setMouthOpen(i % 2 === 0);
        i++;
        // Add slight random variation (180-220ms) for more natural movement
        const delay = 180 + Math.random() * 40;
        mouthTimer.current = window.setTimeout(animateMouth, delay);
      };
      animateMouth();
      
      // Subtle head tilt for more human-like movement
      const animateTilt = () => {
        if (!isSpeakingRef.current) return;
        setTilt(Math.random() > 0.5 ? 'left' : 'right');
        setTimeout(() => {
          if (isSpeakingRef.current) setTilt('none');
        }, 300);
        tiltTimer.current = window.setTimeout(animateTilt, 1000);
      };
      animateTilt();
    } else {
      if (mouthTimer.current) { window.clearTimeout(mouthTimer.current); mouthTimer.current = null; }
      if (tiltTimer.current) { window.clearTimeout(tiltTimer.current); tiltTimer.current = null; }
      setMouthOpen(false);
      setTilt('none');
    }
    return () => {
      if (mouthTimer.current) { window.clearTimeout(mouthTimer.current); mouthTimer.current = null; }
      if (tiltTimer.current) { window.clearTimeout(tiltTimer.current); tiltTimer.current = null; }
    };
  }, [isSpeaking]);

  const rotate = tilt === 'left' ? -4 : tilt === 'right' ? 4 : 0;
  const hair = config?.hairColor ?? '#333';
  const skinLight = config?.skinColorLight ?? '#FFE7D6';
  const skinDark = config?.skinColorDark ?? '#F6C8A9';
  const eyeType = config?.eyeType ?? 'Default';
  const baseMouth = config?.mouthType ?? 'Default';

  return (
    <svg viewBox="0 0 120 120" className="w-full h-full" style={{ transform: `rotate(${rotate}deg)` }}>
      <defs>
        <radialGradient id="skin" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor={skinLight} />
          <stop offset="100%" stopColor={skinDark} />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="46" fill="url(#skin)" />
      {blink ? (
        <>
          <rect x="38" y="54" width="14" height="2" rx="1" fill="#333" />
          <rect x="68" y="54" width="14" height="2" rx="1" fill="#333" />
        </>
      ) : (
        <>
          {eyeType === 'Happy' ? (
            <>
              <path d="M41 56 Q45 52 49 56" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round" />
              <path d="M71 56 Q75 52 79 56" stroke="#333" strokeWidth="3" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="45" cy="56" r="4" fill="#333" />
              <circle cx="75" cy="56" r="4" fill="#333" />
            </>
          )}
        </>
      )}
      {mouthOpen ? (
        // Open mouth during speaking - more animated
        <ellipse cx="60" cy="78" rx="12" ry="8" fill="#CC3C3C" opacity="0.9" />
      ) : (
        (baseMouth === 'Smile' ? (
          <path d="M45 78 Q60 86 75 78" stroke="#CC3C3C" strokeWidth="4" fill="none" strokeLinecap="round" />
        ) : (
          <path d="M48 78 H72" stroke="#CC3C3C" strokeWidth="3" fill="none" strokeLinecap="round" />
        ))
      )}
      <path d="M20 50 Q60 20 100 50" stroke={hair} strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  );
};

export default LiveAvatar;


