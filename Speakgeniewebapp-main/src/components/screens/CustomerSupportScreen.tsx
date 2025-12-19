import React, { useState } from 'react';
import { ChevronLeft, MessageCircle, Mic, Brain, Shield, Clock, Users, Sparkles, ChevronRight, User, GraduationCap, Headphones, BookOpen, Zap } from 'lucide-react';
import { ChatWindow } from '../../src support/components/ChatWindow';
import type { UserProfile } from '../../src support/types';

interface CustomerSupportScreenProps {
  onBack: () => void;
}

const CustomerSupportScreen: React.FC<CustomerSupportScreenProps> = ({ onBack }) => {
  const [userProfile, setUserProfile] = useState<UserProfile>({
    id: '1',
    name: 'User',
    type: 'parent',
    preferences: {
      voiceEnabled: true,
      accent: 'indian',
      language: 'english'
    }
  });

  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleUserTypeChange = (type: 'parent' | 'kid') => {
    setUserProfile(prev => ({
      ...prev,
      type,
      preferences: {
        ...prev.preferences,
        accent: type === 'kid' ? 'indian' : prev.preferences.accent
      }
    }));
  };

  const handleLanguageChange = (language: string) => {
    setUserProfile(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        language
      }
    }));
  };

  const supportCategories = [
    {
      id: 'features',
      title: 'Features & Pricing',
      subtitle: 'Learn about our plans',
      icon: Sparkles,
      iconColor: '#1B74E4',
      iconBg: '#E6F4FF'
    },
    {
      id: 'account',
      title: 'Account Help',
      subtitle: 'Manage your settings',
      icon: Shield,
      iconColor: '#19C472',
      iconBg: '#E3F9ED'
    },
    {
      id: 'technical',
      title: 'Technical Support',
      subtitle: 'Fix issues quickly',
      icon: Brain,
      iconColor: '#9B59B6',
      iconBg: '#F3E5F5'
    },
    {
      id: 'howto',
      title: 'How to Use',
      subtitle: 'Get started guide',
      icon: BookOpen,
      iconColor: '#FF8A3D',
      iconBg: '#FFEAD3'
    }
  ];

  const supportFeatures = [
    { icon: MessageCircle, label: 'AI Chat', background: '#E6F4FF', valueColor: '#1B74E4', labelColor: '#1B74E4' },
    { icon: Mic, label: 'Voice Support', background: '#E3F9ED', valueColor: '#19C472', labelColor: '#19C472' },
    { icon: Clock, label: '24/7 Available', background: '#FFF4D9', valueColor: '#F4A11D', labelColor: '#F4A11D' },
    { icon: Users, label: 'Human Help', background: '#FFE6F4', valueColor: '#F0649A', labelColor: '#F0649A' }
  ];

  return (
    <div className="h-screen bg-[#F9FBFF] dark:bg-gray-900 flex flex-col w-full relative transition-colors duration-300">
      {/* Header */}
      <div
        className="flex items-center justify-between px-6 pb-2 bg-[#F9FBFF] dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
      >
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
          aria-label="Go back"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 flex justify-center">
          <h1 className="text-base font-semibold text-gray-900 dark:text-white text-center">Customer Support</h1>
        </div>
        <div className="w-9" />
      </div>

      {/* Content */}
      <div
        className="px-6 pb-28 overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex-1"
        style={{ paddingBottom: 'max(7.5rem, calc(7.5rem + env(safe-area-inset-bottom)))' }}
      >
        {/* Welcome Section */}
        <div className="flex flex-col items-center text-center mt-6">
          <div className="relative w-28 h-28 mb-4">
            <div className="absolute inset-0 rounded-full bg-[#E3F9ED] dark:bg-green-900/30" />
            <div className="absolute inset-1 rounded-full bg-white dark:bg-gray-800 shadow-[0_10px_25px_rgba(25,196,114,0.15)] flex items-center justify-center">
              <MessageCircle className="w-14 h-14 text-[#19C472] dark:text-green-400" />
            </div>
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">How can we help you?</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Get instant support for all your questions</p>
        </div>

        {/* User Type Selection */}
        <div className="rounded-[32px] bg-white dark:bg-gray-800 border border-[#EEF1F5] dark:border-gray-700 shadow-[0px_12px_24px_rgba(82,98,120,0.08)] p-6 mb-6">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4 text-center">I am a...</h3>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleUserTypeChange('parent')}
              className={`rounded-[20px] p-4 transition-all duration-200 border-2 ${
                userProfile.type === 'parent'
                  ? 'border-[#19C472] bg-[#E3F9ED] dark:bg-green-900/30'
                  : 'border-[#EEF1F5] dark:border-gray-700 bg-white dark:bg-gray-900'
              }`}
            >
              <User className={`w-8 h-8 mx-auto mb-2 ${userProfile.type === 'parent' ? 'text-[#19C472] dark:text-green-400' : 'text-gray-400'}`} />
              <div className={`font-semibold text-sm ${userProfile.type === 'parent' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>Parent</div>
              <div className={`text-xs mt-1 ${userProfile.type === 'parent' ? 'text-gray-600 dark:text-gray-300' : 'text-gray-400 dark:text-gray-500'}`}>Manage learning</div>
            </button>
            <button
              onClick={() => handleUserTypeChange('kid')}
              className={`rounded-[20px] p-4 transition-all duration-200 border-2 ${
                userProfile.type === 'kid'
                  ? 'border-[#19C472] bg-[#E3F9ED] dark:bg-green-900/30'
                  : 'border-[#EEF1F5] dark:border-gray-700 bg-white dark:bg-gray-900'
              }`}
            >
              <GraduationCap className={`w-8 h-8 mx-auto mb-2 ${userProfile.type === 'kid' ? 'text-[#19C472] dark:text-green-400' : 'text-gray-400'}`} />
              <div className={`font-semibold text-sm ${userProfile.type === 'kid' ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>Student</div>
              <div className={`text-xs mt-1 ${userProfile.type === 'kid' ? 'text-gray-600 dark:text-gray-300' : 'text-gray-400 dark:text-gray-500'}`}>Get help</div>
            </button>
          </div>
        </div>

        {/* Support Features Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {supportFeatures.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="rounded-[28px] p-5 shadow-[0px_18px_30px_rgba(86,110,155,0.15)] flex"
                style={{ backgroundColor: feature.background }}
              >
                <div className="flex flex-col items-center justify-center w-full text-center">
                  <div className="w-12 h-12 rounded-[18px] bg-white/80 backdrop-blur flex items-center justify-center shadow-[0px_10px_20px_rgba(73,115,170,0.15)] mb-2">
                    <Icon className="w-6 h-6" style={{ color: feature.valueColor }} />
                  </div>
                  <div className="text-sm font-semibold" style={{ color: feature.labelColor }}>
                    {feature.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Start Chat Button */}
        <div className="mb-6">
          <button
            onClick={() => setIsChatOpen(true)}
            className="w-full flex items-center justify-between rounded-[30px] px-6 py-5 shadow-[0px_12px_24px_rgba(82,98,120,0.08)] border border-[#EEF1F5] transition-all duration-200 hover:shadow-[0px_16px_32px_rgba(82,98,120,0.12)]"
            style={{ background: 'linear-gradient(135deg, #19C472 0%, #16B06A 100%)' }}
          >
            <div className="flex items-center gap-4">
              <span className="w-14 h-14 rounded-2xl flex items-center justify-center bg-white/20 backdrop-blur">
                <MessageCircle className="w-7 h-7 text-white" />
              </span>
              <div className="text-left">
                <div className="text-base font-bold text-white">Start Chat Support</div>
                <div className="text-xs text-white/80 mt-1">Get instant AI-powered help</div>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-white/80" />
          </button>
        </div>

        {/* Support Categories */}
        <div className="rounded-[30px] bg-white dark:bg-gray-800 border border-[#EEF1F5] dark:border-gray-700 shadow-[0px_12px_24px_rgba(82,98,120,0.08)] overflow-hidden mb-6">
          {supportCategories.map((category, index) => {
            const Icon = category.icon;
            return (
              <button
                key={category.id}
                onClick={() => setIsChatOpen(true)}
                className={`w-full flex items-center justify-between px-5 py-4 transition-colors duration-150 hover:bg-gray-50 dark:hover:bg-gray-700 ${
                  index !== supportCategories.length - 1 ? 'border-b border-[#EEF1F5] dark:border-gray-700' : ''
                }`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className="w-12 h-12 rounded-2xl flex items-center justify-center"
                    style={{ backgroundColor: category.iconBg, color: category.iconColor }}
                  >
                    <Icon className="w-6 h-6" />
                  </span>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">{category.title}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{category.subtitle}</div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#C7CBD4] dark:text-gray-600" />
              </button>
            );
          })}
        </div>

        {/* Info Card */}
        <div className="rounded-[32px] bg-white dark:bg-gray-800 border border-[#EEF1F5] dark:border-gray-700 shadow-[0px_12px_24px_rgba(82,98,120,0.08)] p-6">
          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-[#E3F9ED] dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-6 h-6 text-[#19C472] dark:text-green-400" />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-1">AI-Powered Support</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Get instant answers about SpeakGenie features, pricing, technical issues, and more with our intelligent chatbot.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#EEF1F5] dark:border-gray-700">
            <div className="text-center">
              <Zap className="w-6 h-6 text-[#F4A11D] dark:text-yellow-400 mx-auto mb-1" />
              <div className="text-xs text-gray-500 dark:text-gray-400">Instant</div>
            </div>
            <div className="text-center">
              <Headphones className="w-6 h-6 text-[#1B74E4] dark:text-blue-400 mx-auto mb-1" />
              <div className="text-xs text-gray-500 dark:text-gray-400">Voice Ready</div>
            </div>
            <div className="text-center">
              <Shield className="w-6 h-6 text-[#19C472] dark:text-green-400 mx-auto mb-1" />
              <div className="text-xs text-gray-500 dark:text-gray-400">Safe & Secure</div>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Window */}
      {isChatOpen && (
        <ChatWindow
          userProfile={userProfile}
          isOpen={isChatOpen}
          onToggle={() => setIsChatOpen(!isChatOpen)}
          onLanguageChange={handleLanguageChange}
        />
      )}
    </div>
  );
};

export default CustomerSupportScreen;
