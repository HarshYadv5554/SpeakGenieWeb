import React from 'react';
import { IoChevronBackOutline } from 'react-icons/io5';
import { LuLogOut } from 'react-icons/lu';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';

interface SettingsScreenProps {
  onBack?: () => void;
  onLogout?: () => void;
  onOpenPersonalInfo?: () => void;
  onOpenEnglishLevel?: () => void;
  onOpenNativeLanguage?: () => void;
  onOpenAlarmSettings?: () => void;
  onOpenMembership?: () => void;
}

const settingsSections = [
  {
    id: 'setting',
    title: 'Setting',
    items: [
      { id: 'personal-info', label: 'Personal Information', value: undefined },
      { id: 'english-level', label: 'English Level', value: undefined },
      { id: 'native-language', label: 'Native Language', value: undefined },
      { id: 'alarm-setting', label: 'Alarm Setting', value: undefined },
      { id: 'membership', label: 'Membership', value: undefined }
    ]
  },
  {
    id: 'contact',
    title: 'Contact',
    items: [
      { id: 'about', label: 'About', value: undefined },
      { id: 'faqs', label: 'FAQ’s', value: undefined },
      { id: 'contact-us', label: 'Contact Us', value: undefined }
    ]
  },
  {
    id: 'terms',
    title: 'Terms',
    items: [
      { id: 'terms-condition', label: 'Terms & Condition', value: undefined },
      { id: 'privacy-policy', label: 'Privacy Policy', value: undefined }
    ]
  }
];

const SettingsScreen: React.FC<SettingsScreenProps> = ({ onBack, onLogout, onOpenPersonalInfo, onOpenEnglishLevel, onOpenNativeLanguage, onOpenAlarmSettings, onOpenMembership }) => {
  const { isDarkMode, toggleDarkMode } = useTheme();
  const { userProfile } = useAuth();
  
  // Helper function to get English level display text
  const getEnglishLevelDisplay = () => {
    const level = userProfile?.englishLevel || 'beginner';
    return level.charAt(0).toUpperCase() + level.slice(1);
  };

  // Helper function to get native language display text
  const getNativeLanguageDisplay = () => {
    const languageMap: Record<string, string> = {
      'hindi': 'Hindi',
      'marathi': 'Marathi',
      'telugu': 'Telugu',
      'tamil': 'Tamil',
      'bengali': 'Bengali'
    };
    const language = userProfile?.nativeLanguage || 'hindi';
    return languageMap[language] || language.charAt(0).toUpperCase() + language.slice(1);
  };
  
  // Get dynamic value for each item
  const getItemValue = (itemId: string) => {
    if (itemId === 'english-level') {
      return getEnglishLevelDisplay();
    } else if (itemId === 'native-language') {
      return getNativeLanguageDisplay();
    }
    return undefined;
  };
  
  return (
    <div className="h-screen bg-white dark:bg-gray-900 flex flex-col w-full transition-colors duration-300">
      <div
        className="flex items-center px-4 pb-2 bg-white dark:bg-gray-900"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
      >
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-[#F5F7FA] dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300"
          aria-label="Back"
        >
          <IoChevronBackOutline size={18} />
        </button>
        <h1 className="flex-1 text-center text-base font-semibold text-[#2D1F3B] dark:text-white">Account Setting</h1>
        <div className="w-9" />
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-24">
        {settingsSections.map((section) => (
          <div key={section.id} className="mb-6">
            <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3">{section.title}</h2>
            <div className="rounded-3xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
              {section.items.map((item, index) => {
                const displayValue = getItemValue(item.id);
                return (
                  <button
                    key={item.id}
                    className={`w-full flex items-center justify-between px-5 py-4 text-left ${
                      index !== section.items.length - 1 ? 'border-b border-gray-100 dark:border-gray-700' : ''
                    }`}
                    onClick={() => {
                    if (item.id === 'personal-info') {
                      onOpenPersonalInfo?.();
                    } else if (item.id === 'english-level') {
                      onOpenEnglishLevel?.();
                    } else if (item.id === 'native-language') {
                      onOpenNativeLanguage?.();
                    } else if (item.id === 'alarm-setting') {
                      onOpenAlarmSettings?.();
                    } else if (item.id === 'membership') {
                      onOpenMembership?.();
                    } else if (item.id === 'terms-condition') {
                      window.open('https://speakgenie.com/terms.html', '_blank', 'noopener,noreferrer');
                    } else if (item.id === 'privacy-policy') {
                      window.open('https://speakgenie.com/privacy.html', '_blank', 'noopener,noreferrer');
                    } else if (item.id === 'contact-us') {
                      window.open('https://speakgenie.com/contact.html', '_blank', 'noopener,noreferrer');
                    } else if (item.id === 'about') {
                      window.open('https://speakgenie.com/about.html', '_blank', 'noopener,noreferrer');
                    } else if (item.id === 'faqs') {
                      window.open('https://speakgenie.com/#faq', '_blank', 'noopener,noreferrer');
                    }
                  }}
                >
                  <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{item.label}</span>
                  <div className="flex items-center space-x-2">
                    {displayValue && <span className="text-sm font-semibold text-[#16BF75] dark:text-green-400">{displayValue}</span>}
                    <span className="text-gray-300 dark:text-gray-600 text-xl">›</span>
                  </div>
                </button>
              );
              })}
            </div>
          </div>
        ))}

        <div className="rounded-3xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm mb-6 px-5 py-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-800 dark:text-gray-200">Dark Mode</span>
            <button
              onClick={toggleDarkMode}
              className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                isDarkMode ? 'bg-green-500' : 'bg-gray-200'
              }`}
              aria-label="Toggle dark mode"
            >
              <div
                className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-300 ${
                  isDarkMode ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-red-100 dark:border-red-900 bg-white dark:bg-gray-800 shadow-sm px-5 py-4">
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center space-x-2 text-[#EF5350] dark:text-red-400 font-semibold"
          >
            <LuLogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsScreen;

