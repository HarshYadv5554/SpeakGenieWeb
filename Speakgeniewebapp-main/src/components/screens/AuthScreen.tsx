import React, { useState } from 'react';
import PhoneAuth from '../auth/PhoneAuth';
import WelcomeScreen from './WelcomeScreen';
import LanguageSelection from './LanguageSelection';

interface AuthScreenProps {
  onAuthSuccess: (isNewUser: boolean, fromGetStarted?: boolean) => void;
}

type AuthStep = 'welcome' | 'language' | 'phone';

const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess }) => {
  const [currentStep, setCurrentStep] = useState<AuthStep>('welcome');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [fromGetStarted, setFromGetStarted] = useState<boolean>(false);

  const handleGetStarted = () => {
    setFromGetStarted(true);
    setCurrentStep('language');
  };

  const handleLogin = () => {
    setFromGetStarted(false);
    setCurrentStep('phone');
  };

  const handleLanguageSelected = (language: string) => {
    setSelectedLanguage(language);
    setCurrentStep('phone');
  };

  const handleBackToWelcome = () => {
    setFromGetStarted(false);
    setCurrentStep('welcome');
  };

  const handleBackToLanguage = () => {
    setCurrentStep('language');
  };

  switch (currentStep) {
    case 'welcome':
      return (
        <WelcomeScreen 
          onGetStarted={handleGetStarted}
          onLogin={handleLogin}
        />
      );
    
    case 'language':
      return (
        <LanguageSelection 
          onLanguageSelected={handleLanguageSelected}
          onBack={handleBackToWelcome}
        />
      );
    
    case 'phone':
      return (
        <PhoneAuth 
          onSuccess={(isNewUserFlag) => onAuthSuccess(isNewUserFlag, fromGetStarted)}
          onBack={selectedLanguage ? handleBackToLanguage : handleBackToWelcome}
        />
      );
    
    default:
      return (
        <WelcomeScreen 
          onGetStarted={handleGetStarted}
          onLogin={handleLogin}
        />
      );
  }
};

export default AuthScreen;