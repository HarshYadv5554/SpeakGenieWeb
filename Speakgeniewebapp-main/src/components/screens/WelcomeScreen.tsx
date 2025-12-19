import React, { useState, useEffect } from 'react';
import { getAssetUrl } from '../../utils/assetUrl';

// Declare custom element for TypeScript
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'dotlottie-wc': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        src?: string;
        autoplay?: boolean;
        loop?: boolean;
        style?: React.CSSProperties;
      };
    }
  }
}

interface WelcomeProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

const WelcomeScreen: React.FC<WelcomeProps> = ({ onGetStarted, onLogin }) => {
  const [currentScreen, setCurrentScreen] = useState(0);

  // Load Lottie web component script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/@lottiefiles/dotlottie-wc@0.8.5/dist/dotlottie-wc.js';
    script.type = 'module';
    document.head.appendChild(script);

    return () => {
      // Cleanup script on unmount
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  useEffect(() => {
    // Show first screen for 2 seconds, then switch to second screen
    const timer = setTimeout(() => {
      setCurrentScreen(1);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const FirstScreen = () => (
    <div className="h-screen bg-gradient-to-b from-green-400 to-green-500 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 relative overflow-hidden w-full">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-green-400 via-green-500 to-emerald-600"></div>
      
      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center w-full">
        {/* Logo */}
        <div className="mb-12 sm:mb-16 lg:mb-20">
          <img 
            src={getAssetUrl('images/on boarding.png')} 
            alt="SpeakGenie Robot" 
            className="w-64 h-64 sm:w-40 sm:h-40 lg:w-48 lg:h-48 object-contain mx-auto"
          />
        </div>
        
        {/* Main Text */}
         {/*<div className="text-white w-full">
          
          
          
          <div className="flex items-center justify-center space-x-2 text-lg sm:text-xl lg:text-2xl px-4">
            <span>✨</span>
            <span className="font-medium">AI English Personal Tutor</span>
            <span>✨</span>
          </div>
        </div>*/}
      </div>

      {/* Bottom Recognition Image */}
      <div className="absolute bottom-12 left-0 right-0 z-10 bg-white w-full py-4">
        <img 
          src={getAssetUrl('images/2Xs.png')} 
          alt="Recognized by" 
          className="w-full h-auto object-contain px-4"
          style={{ maxHeight: '100px' }}
        />
      </div>
    </div>
  );

  const SecondScreen = () => (
    <div className="h-screen bg-gradient-to-br from-pink-50 via-blue-50 to-yellow-50 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 relative overflow-hidden w-full">
      {/* Floating decorative elements - optimized for mobile */}
      <div className="absolute top-16 left-4 w-3 h-3 bg-yellow-400 rounded transform rotate-45 sm:left-6 sm:w-4 sm:h-4"></div>
      <div className="absolute top-20 right-6 w-2 h-5 bg-blue-400 rounded sm:right-8 sm:w-3 sm:h-6"></div>
      <div className="absolute bottom-40 left-3 w-3 h-3 bg-red-400 rounded sm:left-4 sm:w-4 sm:h-4"></div>
      <div className="absolute bottom-32 right-4 w-2 h-2 bg-yellow-400 rounded-full sm:right-6 sm:w-3 sm:h-3"></div>
      <div className="absolute top-1/4 left-2 w-1.5 h-1.5 bg-blue-500 rounded-full sm:left-3 sm:w-2 sm:h-2"></div>
      <div className="absolute bottom-1/4 right-3 w-1.5 h-1.5 bg-red-500 rounded-full sm:right-4 sm:w-2 sm:h-2"></div>
      
      {/* Main Content */}
      <div className="text-center w-full max-w-xs sm:max-w-sm lg:max-w-md mx-auto relative z-10 flex flex-col items-center py-4 sm:py-6 lg:py-8 -mt-28">
        {/* Top Robot Character with Hello bubble */}
        <div className="relative">
          <div className="flex justify-center -mt-2 -mb-4">
            {/* @ts-ignore */}
            <dotlottie-wc 
              src="https://lottie.host/25892413-b002-414d-8079-68384d46022f/fJwpEb7b49.lottie"
              autoplay
              loop
              style={{ width: '300px', height: '300px' }}
            />
          </div>
        </div>

        {/* Bottom Character */}
        <div className="-mt-24">
          <img 
            src={getAssetUrl('images/Group 427320987.png')} 
            alt="Character" 
            className="w-30 h-46 sm:w-30 sm:h-46 lg:w-30 lg:h-46 object-contain"
          />
          
        </div>

        {/* Description */}
        <p className="text-gray-600 text-xs sm:text-sm lg:text-base mb-4 sm:mb-6 lg:mb-8 leading-relaxed px-2">
          Play games, take challenges, &<br />
          master English at your own pace
        </p>

        {/* Buttons */}
        <div className="space-y-3 sm:space-y-1 lg:space-y-3 w-full">
          <button 
            onClick={onGetStarted}
            className="w-full bg-green-500 hover:bg-green-600 active:bg-green-700 text-white font-bold py-4 sm:py-5 lg:py-6 px-6 sm:px-8 lg:px-10 rounded-2xl text-lg sm:text-xl lg:text-2xl transition-all duration-200 shadow-lg active:scale-95 touch-manipulation min-h-[44px]"
            aria-label="Get Started"
          >
            Get Started
          </button>
          
          <button 
            onClick={onLogin}
            className="w-full border-2 border-green-500 text-green-500 hover:bg-green-50 active:bg-green-100 font-bold py-4 sm:py-5 lg:py-6 px-6 sm:px-8 lg:px-10 rounded-2xl text-lg sm:text-xl lg:text-2xl transition-all duration-200 active:scale-95 touch-manipulation min-h-[44px] mb-24"
            aria-label="Login"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative">
      {currentScreen === 0 ? <FirstScreen /> : <SecondScreen />}
    </div>
  );
};

export default WelcomeScreen;