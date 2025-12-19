import React, { useMemo, useState, useEffect, useRef } from 'react';
import { Phone, PhoneOff, Settings, Volume2 } from 'lucide-react';
import { IoChevronBackOutline } from 'react-icons/io5';
import { useAICall } from '../../hooks/useAICall';

interface FixGrammarProps {
  onBack: () => void;
  onOpenSettings?: () => void;
}

interface Question {
  id: string;
  prompt: string;
  hasAudio?: boolean;
}

const FixGrammar: React.FC<FixGrammarProps> = ({ onBack, onOpenSettings }) => {
  const listRef = useRef<HTMLDivElement | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [questionsAsked, setQuestionsAsked] = useState(0);
  const [showGrammarRules, setShowGrammarRules] = useState(false);
  const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [fontWeight, setFontWeight] = useState<'normal' | 'semibold' | 'bold'>('normal');

  const questionPrompts = useMemo<Question[]>(() => ([
    {
      id: 'q1',
      prompt: 'What\'s the difference between "He is running" and "He runs"?',
      hasAudio: true
    },
    {
      id: 'q2',
      prompt: 'Is the sentence "She don\'t like coffee" correct? If not, why?',
      hasAudio: true
    }
  ]), []);

  const grammarRules = [
    { rule: "Subject-Verb Agreement", example: "He runs (not He run)" },
    { rule: "Past Tense", example: "I went (not I goed)" },
    { rule: "Articles", example: "A cat, the cat (not cat)" },
    { rule: "Plurals", example: "Books (not book)" }
  ];

  // Use the same AI call system as AI Chatbot and Roleplay
  const {
    isActive,
    callStatus,
    conversation,
    userTranscript,
    assistantTranscript,
    startCall,
    endCall,
  } = useAICall({
    roleName: 'Grammar Assistant',
    roleInstruction: 
      'You are an expert English grammar tutor for kids aged 8-14. ' +
      'Give SHORT, CONCISE answers (2-3 sentences max). ' +
      'No symbols, tables, or formatting. Just clear, simple explanations that sound natural when spoken. ' +
      'Be encouraging, patient, and brief. Help kids understand grammar rules in a fun way.',
    voiceName: 'Fenrir', // Confident, clear voice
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

  // Track questions asked from conversation
  useEffect(() => {
    const userMessages = conversation.filter(m => m.speaker === 'user').length;
    setQuestionsAsked(userMessages);
  }, [conversation]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isActive) {
        endCall();
      }
    };
  }, []);

  // Handle connect/disconnect button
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

  // Handle quick question prompts
  const handleQuickQuestion = async (_prompt: string) => {
    if (!hasStarted) {
      setHasStarted(true);
      await startCall();
      // Wait a bit for connection
      setTimeout(() => {
        // The question will be handled by the user speaking it
      }, 1000);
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

  return (
    <div className="flex flex-col h-screen bg-[#F7FBF9] dark:bg-gray-900 w-full transition-colors duration-300">
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 pb-2 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
      >
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
          aria-label="Back to Learn Screen"
        >
          <IoChevronBackOutline size={18} />
        </button>

        <h1 className="text-base font-semibold text-gray-900 dark:text-white">Fix Grammar</h1>

        <button
          onClick={onOpenSettings}
          className="w-9 h-9 rounded-full bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
          aria-label="Fix grammar settings"
        >
          <Settings size={18} />
        </button>
      </div>

      {/* Intro Screen - shown when not connected */}
      {!hasStarted && (
        <div className="flex-1 overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-5 pt-4 pb-4">
          {/* Grammar Illustration */}
          <div className="flex justify-center mb-4">
            <div className="w-full max-w-sm rounded-2xl overflow-hidden shadow-lg border border-gray-100">
              <img
                src="https://images.pexels.com/photos/267669/pexels-photo-267669.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="Fix Grammar Illustration"
                className="w-full h-48 object-cover"
              />
            </div>
          </div>

          {/* Intro Text */}
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3 text-center">
            Fix Grammar
          </h2>
          <p className="text-base text-gray-600 dark:text-gray-400 text-center leading-relaxed mb-6 max-w-sm mx-auto">
            Connect with your Grammar Assistant. 
            Get help with English grammar questions and corrections!
          </p>

          {/* Progress Tracker */}
          <div className="mb-4 bg-gradient-to-r from-[#E3F9ED] to-[#E6F9FF] rounded-xl p-3">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold text-gray-800">Progress</span>
              <span className="text-xs text-gray-600">{questionsAsked} questions</span>
            </div>
            <div className="w-full bg-white/60 rounded-full h-1.5">
              <div 
                className="bg-gradient-to-r from-[#16BF75] to-[#14a865] h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (questionsAsked * 20))}%` }}
              ></div>
            </div>
          </div>

          {/* Grammar Rules Toggle */}
          <div className="mb-4">
            <button
              onClick={() => setShowGrammarRules(!showGrammarRules)}
              className="w-full bg-white border border-gray-200 rounded-xl p-2.5 flex items-center justify-between hover:shadow-sm transition-all duration-200"
            >
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 bg-gradient-to-r from-[#16BF75] to-[#14a865] rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">📚</span>
                </div>
                <div className="text-left">
                  <h3 className="text-xs font-semibold text-gray-800">Grammar Rules</h3>
                </div>
              </div>
              <span className="text-[#16BF75] text-base font-bold">{showGrammarRules ? '−' : '+'}</span>
            </button>
          </div>

          {/* Grammar Rules Panel */}
          {showGrammarRules && (
            <div className="mb-4 bg-white border border-gray-200 rounded-xl p-3 shadow-sm">
              <div className="space-y-2">
                {grammarRules.map((rule, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <div className="w-5 h-5 bg-[#E3F9ED] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-[#16BF75] font-bold text-[10px]">{index + 1}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-medium text-gray-800">{rule.rule}</p>
                      <p className="text-[10px] text-gray-600 mt-0.5">{rule.example}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Grammar Questions */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Quick Questions</h3>
            <div className="grid grid-cols-1 gap-2">
              {questionPrompts.map((question) => (
                <button
                  key={question.id}
                  onClick={() => handleQuickQuestion(question.prompt)}
                  className="w-full rounded-xl border border-gray-200 bg-white shadow-sm px-3 py-2.5 flex items-center justify-between hover:shadow-md hover:border-[#16BF75]/30 transition-all duration-200"
                >
                  <span className="text-left text-xs text-gray-800 leading-relaxed pr-2">
                    {question.prompt}
                  </span>
                  {question.hasAudio && (
                    <span className="w-8 h-8 rounded-full bg-[#E3F9ED] border border-[#16BF75]/30 flex items-center justify-center text-[#16BF75] flex-shrink-0">
                      <Volume2 size={16} strokeWidth={2.3} />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Connect Button */}
          <div className="flex flex-col items-center mb-8">
            <button
              onClick={handleConnectionToggle}
              className="w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 shadow-xl bg-gradient-to-br from-[#27CD7C] to-[#1CBF73] hover:scale-105"
            >
              <Phone size={36} className="text-white" strokeWidth={2.5} />
            </button>
            <p className="text-sm text-gray-500 mt-4 font-medium">
              Tap to Connect
            </p>
          </div>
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
            {/* Status Badge */}
            <div className="flex flex-col items-center mb-4">
              <div className={`px-4 py-1.5 rounded-full ${getStatusColor()} text-white text-xs font-semibold`}>
                {getStatusText()}
              </div>
            </div>

            {/* Welcome Message */}
            {conversation.length === 0 && !userTranscript && !assistantTranscript && (
              <div className="flex justify-start mb-4">
                <div className="flex-shrink-0 mr-3">
                  <div className="w-9 h-9 rounded-full overflow-hidden bg-white border border-green-100 flex items-center justify-center">
                    <span className="text-[#16BF75] font-bold text-lg">G</span>
                  </div>
                </div>
                <div className={`max-w-[75%] px-4 py-3 rounded-3xl ${getFontSizeClass()} leading-relaxed shadow-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-green-100 dark:border-gray-700`}>
                  <p className={`whitespace-pre-line ${getFontWeightClass()}`}>
                    Hello! I'm your Grammar Assistant.{'\n'}I can help you with English grammar questions, correct your sentences, and explain grammar rules. What would you like to know?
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
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-white dark:bg-gray-800 border border-green-100 dark:border-gray-700 flex items-center justify-center">
                      <span className="text-[#16BF75] dark:text-green-400 font-bold text-lg">G</span>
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
                    <span className="text-[#16BF75] dark:text-green-400 font-bold text-lg">G</span>
                  </div>
                </div>
                <div className={`max-w-[75%] px-4 py-3 rounded-3xl ${getFontSizeClass()} leading-relaxed shadow-sm bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-2 border-dashed border-blue-300 dark:border-blue-500`}>
                  <p className={`whitespace-pre-line italic ${getFontWeightClass()}`}>{assistantTranscript}</p>
                </div>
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

export default FixGrammar;
