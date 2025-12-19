import React, { useState } from 'react';
import { IoChevronBackOutline } from 'react-icons/io5';

interface LanguageSelectionProps {
  onLanguageSelected: (language: string) => void;
  onBack: () => void;
}

interface Language {
  id: string;
  label: string;
  native: string;
  flag?: string;
}

const languages: Language[] = [
  { id: 'hindi', label: 'Hindi', native: 'हिन्दी', flag: '🇮🇳' },
  { id: 'marathi', label: 'Marathi', native: 'मराठी', flag: '🇮🇳' },
  { id: 'kannada', label: 'Kannada', native: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { id: 'tamil', label: 'Tamil', native: 'தமிழ்', flag: '🇮🇳' },
  { id: 'bengali', label: 'Bengali', native: 'বাংলা', flag: '🇮🇳' },
  { id: 'telugu', label: 'Telugu', native: 'తెలుగు', flag: '🇮🇳' },
  { id: 'gujarati', label: 'Gujarati', native: 'ગુજરાતી', flag: '🇮🇳' },
  { id: 'punjabi', label: 'Punjabi', native: 'ਪੰਜਾਬੀ', flag: '🇮🇳' },
];

const LanguageSelection: React.FC<LanguageSelectionProps> = ({ onLanguageSelected, onBack }) => {
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');

  const handleLanguageSelect = (languageId: string) => {
    setSelectedLanguage(languageId);
  };

  const handleNext = () => {
    if (selectedLanguage) {
      onLanguageSelected(selectedLanguage);
    }
  };

  return (
    <div className="h-screen bg-white flex flex-col w-full">
      {/* Header with progress */}
      <div className="px-4 pt-12 pb-6 flex-shrink-0">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="p-2 hover:bg-white/50 rounded-full transition-colors duration-150 touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Go back"
          >
            <IoChevronBackOutline size={20} className="text-gray-700" />
          </button>
          
          {/* Progress indicator */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-1 bg-green-500 rounded-full"></div>
            <div className="w-8 h-1 bg-gray-300 rounded-full"></div>
            <div className="w-8 h-1 bg-gray-300 rounded-full"></div>
            <div className="w-8 h-1 bg-gray-300 rounded-full"></div>
          </div>
          
          <div className="text-green-500 font-semibold text-sm">1/4</div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 overflow-y-auto pb-[6rem]">
        <div className="p-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              What is your Native Language?
            </h2>
            {/*<p className="text-gray-600 text-sm">*/}
            {/*  Choose your preferred language for a personalized experience*/}
            {/*</p>*/}
          </div>

          <div className="space-y-3">
            {languages.map((language) => (
              <button
                key={language.id}
                onClick={() => handleLanguageSelect(language.id)}
                className={`w-full p-4 rounded-2xl border-2 text-left transition-all duration-200 touch-manipulation min-h-[56px] flex items-center ${
                  selectedLanguage === language.id
                    ? 'border-green-500 bg-green-50 shadow-md'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                }`}
                aria-label={`Select ${language.label}`}
              >
                <div className="flex items-center space-x-3 w-full">
                  {language.flag && (
                    <span className="text-2xl">{language.flag}</span>
                  )}
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-800 font-medium">
                        {language.label}
                      </span>
                      <span className="text-gray-600">
                        / {language.native}
                      </span>
                    </div>
                  </div>
                  {selectedLanguage === language.id && (
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Button */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg px-4 pb-6" style={{ paddingBottom: 'max(1.5rem, calc(1.5rem + env(safe-area-inset-bottom)))' }}>
        <button
          onClick={handleNext}
          disabled={!selectedLanguage}
          className="w-full bg-green-500 hover:bg-green-600 active:bg-green-700 disabled:bg-gray-300 disabled:text-gray-500 text-white font-bold py-4 px-6 rounded-2xl text-lg transition-all duration-200 shadow-lg active:scale-95 touch-manipulation min-h-[56px]"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default LanguageSelection;