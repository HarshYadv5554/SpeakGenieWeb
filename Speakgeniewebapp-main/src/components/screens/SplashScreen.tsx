import React, { useEffect } from 'react';
import { getAssetUrl } from '../../utils/assetUrl';

interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="h-screen bg-gradient-to-b from-green-400 to-green-500 flex items-center justify-center relative overflow-hidden">
      {/* Floating light elements for animation */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-white/30 rounded-full animate-pulse"></div>
        <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-white/40 rounded-full animate-ping" style={{ animationDelay: '0.5s' }}></div>
        <div className="absolute bottom-1/3 left-1/3 w-1.5 h-1.5 bg-white/20 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-1/4 right-1/3 w-1 h-1 bg-white/30 rounded-full animate-ping" style={{ animationDelay: '1.5s' }}></div>
        <div className="absolute top-1/2 left-1/6 w-1 h-1 bg-white/25 rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-2/3 right-1/6 w-1.5 h-1.5 bg-white/35 rounded-full animate-ping" style={{ animationDelay: '2.5s' }}></div>
      </div>

      {/* Main logo with gentle float animation */}
      <div className="relative z-10 flex flex-col items-center">
                  <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center animate-bounce">
          <img 
            src={getAssetUrl('images/on boarding.png')} 
            alt="SpeakGenie Logo" 
            className="w-48 h-48 object-contain sm:w-56 sm:h-56 drop-shadow-lg"
          />
        </div>
        
        {/* Optional loading indicator */}
        <div className="mt-8 flex space-x-1">
          <div className="w-2 h-2 bg-white/60 rounded-full animate-pulse"></div>
          <div className="w-2 h-2 bg-white/60 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-2 h-2 bg-white/60 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
        </div>
      </div>


    </div>
  );
};

export default SplashScreen;