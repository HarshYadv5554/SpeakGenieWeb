import React, { useState, useEffect } from 'react';
import { getAssetUrl } from '../../utils/assetUrl';

interface OnboardingProps {
  onComplete: () => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [currentScreen, setCurrentScreen] = useState(0);

  useEffect(() => {
    // Show first screen for 2 seconds, then switch to second screen
    const timer = setTimeout(() => {
      setCurrentScreen(1);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const FirstScreen = () => (
    <div className="h-screen bg-gradient-to-b from-green-400 to-green-500 flex flex-col items-center justify-center px-4 relative overflow-hidden w-full">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-green-400 via-green-500 to-emerald-600"></div>
      
      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center w-full">
        {/* Logo */}
        <div className="mb-12">
          <img 
            src={getAssetUrl('images/on boarding.png')} 
            alt="SpeakGenie Robot" 
            className="w-32 h-32 object-contain mx-auto sm:w-40 sm:h-40"
          />
        </div>
        
        {/* Main Text */}
        <div className="text-white w-full">
          
          
          {/* Subtitle */}
          <div className="flex items-center justify-center space-x-2 text-lg px-4 sm:text-xl">
            <span>✨</span>
            <span className="font-medium">AI English Personal Tutor</span>
            <span>✨</span>
          </div>
        </div>
      </div>
    </div>
  );

  const SecondScreen = () => (
    <div className="h-screen bg-gradient-to-br from-pink-50 via-blue-50 to-yellow-50 flex flex-col items-center justify-center px-4 relative overflow-hidden w-full">
      {/* Floating decorative elements - optimized for mobile */}
      <div className="absolute top-16 left-4 w-3 h-3 bg-yellow-400 rounded transform rotate-45 sm:left-6 sm:w-4 sm:h-4"></div>
      <div className="absolute top-20 right-6 w-2 h-5 bg-blue-400 rounded sm:right-8 sm:w-3 sm:h-6"></div>
      <div className="absolute bottom-40 left-3 w-3 h-3 bg-red-400 rounded sm:left-4 sm:w-4 sm:h-4"></div>
      <div className="absolute bottom-32 right-4 w-2 h-2 bg-yellow-400 rounded-full sm:right-6 sm:w-3 sm:h-3"></div>
      <div className="absolute top-1/4 left-2 w-1.5 h-1.5 bg-blue-500 rounded-full sm:left-3 sm:w-2 sm:h-2"></div>
      <div className="absolute bottom-1/4 right-3 w-1.5 h-1.5 bg-red-500 rounded-full sm:right-4 sm:w-2 sm:h-2"></div>
      
      {/* Main Content */}
      <div className="text-center w-full max-w-xs mx-auto relative z-10 flex flex-col items-center py-4 sm:py-6">
        {/* Top Robot Character with Hello bubble */}
        <div className="relative">
          <div className="flex justify-center -mt-2 mb-1">
            <img 
              src={getAssetUrl('images/image 382.png')} 
              alt="Robot Character" 
              className="w-36 h-36 object-contain sm:w-36 sm:h-36"
            />
          </div>
          
        </div>

        

        {/* Bottom Character */}
        <div className="mt-2">
          <img 
            src={getAssetUrl('images/Group 427320987.png')} 
            alt="Character" 
            className="w-30 h-46 object-contain "
          />
          
        </div>

        {/* Description */}
        <p className="text-gray-600 text-xs mb-4 leading-relaxed px-2 sm:text-sm sm:mb-6">
          Play games, take challenges, &<br />
          master English at your own pace
        </p>

        {/* Buttons */}
        <div className="space-y-3 w-full">
          <button 
            onClick={onComplete}
            className="w-full bg-green-500 hover:bg-green-600 active:bg-green-700 text-white font-bold py-4 px-6 rounded-2xl text-lg transition-all duration-200 shadow-lg active:scale-95 touch-manipulation min-h-[44px]"
            aria-label="Get Started"
          >
            Get Started
          </button>
          
          <button 
            onClick={onComplete}
            className="w-full border-2 border-green-500 text-green-500 hover:bg-green-50 active:bg-green-100 font-bold py-4 px-6 rounded-2xl text-lg transition-all duration-200 active:scale-95 touch-manipulation min-h-[44px]"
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

export default Onboarding;