import React, { useState } from 'react';
import { Languages, ChevronDown } from 'lucide-react';
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '../services/translationService';

interface LanguageSelectorProps {
  selectedLanguage: SupportedLanguage;
  onLanguageChange: (language: SupportedLanguage) => void;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ selectedLanguage, onLanguageChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const languages: SupportedLanguage[] = ['english', 'hindi', 'marathi', 'gujarati', 'telugu'];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-1 text-xs font-semibold focus:outline-none hover:opacity-80 transition-opacity"
        aria-label="Change language"
      >
        <Languages size={16} strokeWidth={2.2} />
        {isOpen && (
          <ChevronDown size={12} className="transition-transform" />
        )}
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50 overflow-hidden" style={{ right: 0, left: 'auto' }}>
            <div className="py-1">
              {languages.map((lang) => {
                const langInfo = SUPPORTED_LANGUAGES[lang];
                const isSelected = selectedLanguage === lang;
                return (
                  <button
                    key={lang}
                    onClick={() => {
                      onLanguageChange(lang);
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-green-50 transition-colors flex items-center justify-between ${
                      isSelected ? 'bg-green-50 text-green-600 font-semibold' : 'text-gray-700'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span>{langInfo.nativeName}</span>
                      <span className="text-xs text-gray-500">({langInfo.name})</span>
                    </div>
                    {isSelected && (
                      <span className="text-green-600">✓</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default LanguageSelector;

