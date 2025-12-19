import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Phone, PhoneOff, Settings, Play } from 'lucide-react';
import { IoChevronBackOutline } from 'react-icons/io5';
import { useAICall } from '../../hooks/useAICall';
import {
  getScenarioById,
  roleplayLevels
} from '../../data/roleplay';
import type {
  RoleplayCard,
  RoleplayCardStatus,
  RoleplayScenario
} from '../../data/roleplay';

interface RoleplayScreenProps {
  onBack?: () => void;
  onOpenSettings?: () => void;
}

const RoleplayScreen: React.FC<RoleplayScreenProps> = ({ onBack, onOpenSettings }) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [fontWeight, setFontWeight] = useState<'normal' | 'semibold' | 'bold'>('normal');

  const selectedScenario: RoleplayScenario | undefined = useMemo(() => {
    if (!selectedScenarioId) {
      return undefined;
    }
    return getScenarioById(selectedScenarioId);
  }, [selectedScenarioId]);

  // Use the same AI call system as AI Chatbot - only initialize when scenario is selected
  const {
    isActive,
    callStatus,
    conversation,
    userTranscript,
    assistantTranscript,
    startCall,
    endCall,
  } = useAICall({
    roleName: selectedScenario?.title || 'Roleplay Character',
    roleInstruction: selectedScenario?.roleInstruction || 
      'You are a friendly character in a roleplay scenario. Keep responses short (under 60 words), simple, and conversational for kids. Stay in character throughout the conversation and continue the roleplay naturally.',
    voiceName: selectedScenario?.voiceName || 'Zephyr',
    languageLevelHint: 'Medium',
  });

  // Auto-scroll to bottom when conversation updates
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTo({ 
        top: listRef.current.scrollHeight, 
        behavior: 'smooth' 
      });
    }
  }, [conversation, userTranscript, assistantTranscript]);

  // Load font settings
  useEffect(() => {
    const loadFontSettings = () => {
      const storedFontSize = localStorage.getItem('sg_font_size');
      if (storedFontSize) setFontSize(storedFontSize as 'small' | 'medium' | 'large');
      const storedFontWeight = localStorage.getItem('sg_font_weight');
      if (storedFontWeight) setFontWeight(storedFontWeight as 'normal' | 'semibold' | 'bold');
    };
    loadFontSettings();
    window.addEventListener('storage', loadFontSettings);
    return () => window.removeEventListener('storage', loadFontSettings);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isActive) {
        endCall();
      }
    };
  }, []);

  const handleCardPress = (card: RoleplayCard) => {
    if (card.status === 'locked') {
      // All cards are now available, but keeping this for future use
      return;
    }

    const scenario = getScenarioById(card.id);
    if (scenario) {
      setSelectedScenarioId(card.id);
      setHasStarted(false); // Reset to intro screen
      return;
    }

    console.warn(`No scenario found for card ${card.id}`);
  };

  const handleBackAction = () => {
    if (selectedScenario && isActive) {
      endCall();
      setHasStarted(false);
    }
    if (selectedScenario) {
      setSelectedScenarioId(null);
      setHasStarted(false);
    } else {
      onBack?.();
    }
  };

  const handleConnectionToggle = () => {
    if (!isActive) {
      // Connect
      setHasStarted(true);
      startCall();
    } else {
      // Disconnect
      endCall();
      setHasStarted(false);
    }
  };

  // Determine status badge text
  const getStatusText = () => {
    switch (callStatus) {
      case 'connecting':
        return 'Connecting...';
      case 'listening':
        return 'Listening';
      case 'thinking':
        return 'Thinking...';
      case 'speaking':
        return 'Speaking';
      default:
        return 'Ready';
    }
  };

  const getStatusColor = () => {
    switch (callStatus) {
      case 'listening':
        return 'bg-green-500';
      case 'thinking':
        return 'bg-yellow-500';
      case 'speaking':
        return 'bg-blue-500';
      default:
        return 'bg-gray-400';
    }
  };

  const getFontSizeClass = () => {
    switch (fontSize) {
      case 'small': return 'text-xs';
      case 'large': return 'text-base';
      default: return 'text-sm';
    }
  };

  const getFontWeightClass = () => {
    switch (fontWeight) {
      case 'semibold': return 'font-semibold';
      case 'bold': return 'font-bold';
      default: return 'font-normal';
    }
  };

  const renderStatusBadge = (status: RoleplayCardStatus) => {
    if (status === 'completed') {
      return (
        <span className="absolute top-2 right-2 w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs shadow-sm z-10">
          ✓
        </span>
      );
    }

    if (status === 'available') {
      return (
        <span className="absolute bottom-2 right-2 w-10 h-10 bg-white border-2 border-green-500 rounded-full flex items-center justify-center shadow-md z-10 group hover:bg-green-50 transition-colors duration-200">
          <Play className="w-4 h-4 text-green-500 fill-green-500 ml-0.5 group-hover:scale-110 transition-transform duration-200" />
        </span>
      );
    }

    return (
      <span className="absolute bottom-2 right-2 w-10 h-10 bg-white/70 rounded-full flex items-center justify-center text-gray-400 shadow-inner z-10">
        🔒
      </span>
    );
  };

  const isInConversationView = Boolean(selectedScenario);

  const renderHeaderTitle = () => {
    if (selectedScenario) {
      return selectedScenario.title;
    }
    return 'Roleplay';
  };



  const renderCardGrid = () => (
    <div className="flex-1 overflow-y-scroll [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-4 py-4 touch-pan-y" style={{ paddingBottom: 'max(7rem, calc(7rem + env(safe-area-inset-bottom)))', WebkitOverflowScrolling: 'touch' }}>
      <div className="space-y-8 pb-4">
        {roleplayLevels.map((level) => (
          <div key={level.level} className="space-y-4">
            {/* Level Header */}
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-500 flex items-center justify-center shadow-md">
                  <span className="text-white font-bold text-base">{level.level}</span>
                </div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Level {level.level}</h2>
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                {level.cards.filter(c => c.status === 'completed').length}/{level.cards.length} completed
              </div>
            </div>
            {/* Level Cards Grid */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {level.cards.map((card) => (
                  <button
                    key={card.id}
                    onClick={() => handleCardPress(card)}
                    className={`relative rounded-2xl overflow-hidden shadow-lg transition-transform duration-150 touch-manipulation focus:outline-none focus:ring-2 focus:ring-green-500/40 ${
                      card.status === 'locked'
                        ? 'opacity-60 cursor-not-allowed'
                        : 'active:scale-95 hover:shadow-xl'
                    }`}
                    aria-label={`Open ${card.title}`}
                    disabled={card.status === 'locked'}
                  >
                    {/* Cover Image */}
                    {card.coverImage ? (
                      <div className="relative h-40 w-full overflow-hidden">
                        <img
                          src={card.coverImage}
                          alt={card.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                        <div className="absolute bottom-2 left-2 right-2">
                          <h3 className={`text-sm font-bold text-white leading-tight ${card.status === 'locked' ? 'opacity-50' : ''}`}>
                            {card.title}
                          </h3>
                        </div>
                        {renderStatusBadge(card.status)}
                      </div>
                    ) : (
                      <div className={`h-40 w-full p-4 flex flex-col justify-between ${
                        card.status === 'locked'
                          ? 'bg-gray-100'
                          : 'bg-gradient-to-br from-green-50 to-blue-50'
                      }`}>
                        <h3 className={`text-sm font-semibold leading-tight ${card.status === 'locked' ? 'text-gray-400' : 'text-gray-900'}`}>
                          {card.title}
                        </h3>
                        {renderStatusBadge(card.status)}
                      </div>
                    )}
                  </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderConversation = () => {
    if (!selectedScenario) {
      return null;
    }

    return (
      <div className="flex flex-col flex-1 bg-[#F7FBF9] dark:bg-gray-900 w-full overflow-hidden">

        {/* Intro Screen - shown when not connected */}
        {!hasStarted && (
          <div className="flex-1 flex flex-col items-center justify-center px-8">
            {/* Cover Image */}
            {selectedScenario.coverImage && (
              <div className="w-full max-w-sm rounded-2xl overflow-hidden shadow-lg mb-6">
                <img
                  src={selectedScenario.coverImage}
                  alt={selectedScenario.title}
                  className="w-full h-48 object-cover"
                />
              </div>
            )}

            {/* Bot Avatar - Scenario Specific */}
            <div className="w-40 h-40 rounded-full bg-gradient-to-br from-[#DEF6E9] to-[#C2EED8] p-2 shadow-lg flex items-center justify-center mb-6">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-6xl">
                {selectedScenario.emoji}
              </div>
            </div>

            {/* Intro Text */}
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3 text-center">
              {selectedScenario.title}
            </h2>
            <p className="text-base text-gray-600 dark:text-gray-400 text-center leading-relaxed mb-2 max-w-sm">
              {selectedScenario.hint || 'Get ready to practice English in this fun scenario!'}
            </p>
            {selectedScenario.emoji && (
              <p className="text-4xl mb-8">{selectedScenario.emoji}</p>
            )}

            {/* Connect Button */}
            <button
              onClick={handleConnectionToggle}
              className="w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 shadow-xl bg-gradient-to-br from-[#27CD7C] to-[#1CBF73] hover:scale-105"
            >
              <Phone size={36} className="text-white" strokeWidth={2.5} />
            </button>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-4 font-medium">
              Tap to Start Roleplay
            </p>
          </div>
        )}

        {/* Chat Interface - shown when connected */}
        {hasStarted && (
          <>
            {/* Chat Messages Area */}
            <div 
              ref={listRef} 
              className="flex-1 overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-5 pt-2 pb-4"
            >
              {/* Bot Avatar and Status - Scenario Specific */}
              <div className="flex flex-col items-center mb-6">
                <div className={`w-40 h-40 rounded-full bg-gradient-to-br from-[#DEF6E9] to-[#C2EED8] p-1.5 shadow-inner flex items-center justify-center transition-transform duration-300 ${
                  callStatus === 'speaking' ? 'scale-110' : 'scale-100'
                }`}>
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-5xl">
                    {selectedScenario.emoji}
                  </div>
                </div>

                {/* Status Badge */}
                <div className={`mt-3 px-4 py-1.5 rounded-full ${getStatusColor()} text-white text-xs font-semibold`}>
                  {getStatusText()}
                </div>
              </div>

              {/* Welcome Message */}
              {conversation.length === 0 && !userTranscript && !assistantTranscript && selectedScenario.messages.length > 0 && (
                <div className="flex justify-start mb-4">
                  <div className="flex-shrink-0 mr-3">
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-white border border-green-100 flex items-center justify-center">
                      <span className="text-2xl">{selectedScenario.emoji}</span>
                    </div>
                  </div>
                  <div className={`max-w-[75%] px-4 py-3 rounded-3xl ${getFontSizeClass()} leading-relaxed shadow-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-green-100 dark:border-gray-700`}>
                    <p className={`whitespace-pre-line ${getFontWeightClass()}`}>
                      {selectedScenario.messages[0]?.text || 'Hello! Let\'s start the roleplay!'}
                    </p>
                  </div>
                </div>
              )}

              {/* Conversation Messages */}
              {conversation.map((message, index) => (
                <div 
                  key={index} 
                  className={`flex ${message.speaker === 'assistant' ? 'justify-start' : 'justify-end'} mb-4`}
                >
                  {message.speaker === 'assistant' && (
                    <div className="flex-shrink-0 mr-3">
                      <div className="w-9 h-9 rounded-full overflow-hidden bg-white border border-green-100 flex items-center justify-center">
                        <span className="text-xl">{selectedScenario.emoji}</span>
                      </div>
                    </div>
                  )}

                  <div
                    className={`max-w-[75%] px-4 py-3 rounded-3xl ${getFontSizeClass()} leading-relaxed shadow-sm ${
                      message.speaker === 'assistant'
                        ? 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-green-100 dark:border-gray-700'
                        : 'bg-[#8CD090] dark:bg-green-600 text-white'
                    }`}
                  >
                    <p className={`whitespace-pre-line ${getFontWeightClass()}`}>{message.text}</p>
                  </div>
                </div>
              ))}

              {/* Interim Transcripts (what's being said right now) */}
              {userTranscript && (
                <div className="flex justify-end mb-4 opacity-70">
                  <div className={`max-w-[75%] px-4 py-3 rounded-3xl ${getFontSizeClass()} leading-relaxed shadow-sm bg-[#8CD090] dark:bg-green-600 text-white border-2 border-dashed border-green-400 dark:border-green-500`}>
                    <p className={`whitespace-pre-line italic ${getFontWeightClass()}`}>{userTranscript}</p>
                  </div>
                </div>
              )}

              {assistantTranscript && (
                <div className="flex justify-start mb-4 opacity-70">
                  <div className="flex-shrink-0 mr-3">
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-white dark:bg-gray-800 border border-green-100 dark:border-gray-700 flex items-center justify-center">
                      <span className="text-xl">{selectedScenario.emoji}</span>
                    </div>
                  </div>
                  <div className={`max-w-[75%] px-4 py-3 rounded-3xl ${getFontSizeClass()} leading-relaxed shadow-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-2 border-dashed border-blue-300 dark:border-blue-500`}>
                    <p className={`whitespace-pre-line italic ${getFontWeightClass()}`}>{assistantTranscript}</p>
                  </div>
                </div>
              )}

              {/* Hint Button */}
              {selectedScenario.hint && (
                <div className="flex justify-end mt-4">
                  <button className="px-4 py-2 rounded-2xl border border-dashed border-gray-300 dark:border-gray-600 text-xs font-semibold text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 shadow-sm flex items-center space-x-2 hover:bg-gray-50 dark:hover:bg-gray-700">
                    <span className="w-5 h-5 rounded-full bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 flex items-center justify-center text-xs font-bold text-gray-500 dark:text-gray-400">i</span>
                    <span>Show Hint</span>
                  </button>
                </div>
              )}
            </div>

            {/* Bottom Controls */}
            <div 
              className="px-5 pt-4 pb-6 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800" 
              style={{ 
                paddingBottom: 'max(1.5rem, calc(1.5rem + env(safe-area-inset-bottom)))',
              }}
            >
              <div className="flex items-center justify-center space-x-4">
                {/* Connect/Disconnect Button */}
                <button
                  onClick={handleConnectionToggle}
                  className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg ${
                    isActive
                      ? 'bg-gradient-to-br from-red-500 to-red-600'
                      : 'bg-gradient-to-br from-[#27CD7C] to-[#1CBF73]'
                  }`}
                  title={isActive ? 'Disconnect' : 'Connect'}
                >
                  {isActive ? (
                    <PhoneOff size={28} className="text-white" strokeWidth={2.2} />
                  ) : (
                    <Phone size={28} className="text-white" strokeWidth={2.2} />
                  )}
                </button>
              </div>

              {/* Instruction Text */}
              <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-3">
                {!isActive 
                  ? 'Connecting...' 
                  : 'Speak naturally - I\'m listening!'}
              </p>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="h-screen bg-gradient-to-b from-green-50 via-white to-white dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 flex flex-col w-full relative transition-colors duration-300">
      {/* Header - Only show when not in conversation view or show for both */}
      <div
        className="flex items-center justify-between px-4 pb-2 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex-shrink-0"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
      >
        <button
          onClick={handleBackAction}
          aria-label="Back"
          className="w-9 h-9 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 active:scale-95 transition-all duration-150"
        >
          <IoChevronBackOutline size={18} />
        </button>

        <h1 className="text-gray-900 dark:text-white text-base font-semibold">{renderHeaderTitle()}</h1>

        <button
          onClick={onOpenSettings}
          aria-label="Roleplay settings"
          className="w-9 h-9 rounded-full flex items-center justify-center text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
        >
          <Settings size={18} />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {isInConversationView ? renderConversation() : renderCardGrid()}
      </div>
    </div>
  );
};

export default RoleplayScreen;
