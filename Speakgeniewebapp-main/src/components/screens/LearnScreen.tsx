import React from 'react';
import BottomNavigation from '../BottomNavigation';
import { IoChevronBackOutline } from 'react-icons/io5';
import { BookOpen, Gamepad2, PenTool, BookText, Sparkles, Volume2 } from 'lucide-react';
import { getAssetUrl } from '../../utils/assetUrl';

interface LearnCard {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  img?: string;
  action?: 'word-meaning' | 'word-games' | 'sentence-builder' | 'reading-comprehension' | 'story-creator' | 'phonics' | 'ai-chatbot' | 'roleplay' | 'fix-grammar' | 'quiz-generator';
  category: 'vocabulary' | 'grammar' | 'practice' | 'speaking';
  difficulty?: 'easy' | 'medium' | 'hard';
  color: string;
  coverImage?: string; // Pexels/Unsplash image URL
}

const cards: LearnCard[] = [
  // Speaking Practice - Moved to top
  {
    id: 9,
    title: 'Practice Chat',
    description: 'Chat with AI',
    icon: <Volume2 className="w-6 h-6" />,
    img: getAssetUrl('images/learnscreen/chat bot.png'),
    action: 'ai-chatbot',
    category: 'speaking',
    color: 'from-cyan-500 to-cyan-600',
    coverImage: getAssetUrl('images/learnscreen/coverimages/Practice Chat.jpg')
  },
  {
    id: 10,
    title: 'Roleplay',
    description: 'Practice conversations',
    icon: <Sparkles className="w-6 h-6" />,
    img: getAssetUrl('images/learnscreen/Role play.png'),
    action: 'roleplay',
    category: 'speaking',
    color: 'from-yellow-500 to-yellow-600',
    coverImage: getAssetUrl('images/learnscreen/coverimages/roleplay.jpg')
  },
  
  // Vocabulary Building
  {
    id: 1,
    title: 'Word Meaning',
    description: 'Learn words & meanings',
    icon: <BookOpen className="w-6 h-6" />,
    img: getAssetUrl('images/learnscreen/Meaning.png'),
    action: 'word-meaning',
    category: 'vocabulary',
    color: 'from-blue-500 to-blue-600',
    coverImage: getAssetUrl('images/learnscreen/coverimages/wordmeaning.jpg')
  },
  {
    id: 2,
    title: 'Word Games',
    description: 'Puzzles & word games',
    icon: <Gamepad2 className="w-6 h-6" />,
    action: 'word-games',
    category: 'vocabulary',
    difficulty: 'medium',
    color: 'from-purple-500 to-purple-600',
    coverImage: getAssetUrl('images/learnscreen/coverimages/word games.jpg')
  },
  {
    id: 3,
    title: 'Phonics & Sounds',
    description: 'Letter sounds practice',
    icon: <Volume2 className="w-6 h-6" />,
    action: 'phonics',
    category: 'vocabulary',
    difficulty: 'easy',
    color: 'from-pink-500 to-pink-600',
    coverImage: getAssetUrl('images/learnscreen/coverimages/Phonics & Sounds.jpg')
  },
  
  // Grammar & Writing
  {
    id: 4,
    title: 'Sentence Builder',
    description: 'Build sentences',
    icon: <PenTool className="w-6 h-6" />,
    action: 'sentence-builder',
    category: 'grammar',
    difficulty: 'medium',
    color: 'from-green-500 to-green-600',
    coverImage: getAssetUrl('images/learnscreen/coverimages/Sentence Builder.jpg')
  },
  {
    id: 5,
    title: 'Fix Grammar',
    description: 'Practice grammar',
    icon: <BookOpen className="w-6 h-6" />,
    img: getAssetUrl('images/learnscreen/Grammer.png'),
    action: 'fix-grammar',
    category: 'grammar',
    color: 'from-orange-500 to-orange-600',
    coverImage: getAssetUrl('images/learnscreen/coverimages/fix grammer.jpg')
  },
  {
    id: 6,
    title: 'Story Creator',
    description: 'Write stories',
    icon: <Sparkles className="w-6 h-6" />,
    action: 'story-creator',
    category: 'grammar',
    difficulty: 'hard',
    color: 'from-indigo-500 to-indigo-600',
    coverImage: getAssetUrl('images/learnscreen/coverimages/Story Creator.jpg')
  },
  
  // Practice & Games
  {
    id: 7,
    title: 'Reading Comprehension',
    description: 'Read & answer',
    icon: <BookText className="w-6 h-6" />,
    action: 'reading-comprehension',
    category: 'practice',
    difficulty: 'medium',
    color: 'from-teal-500 to-teal-600',
    coverImage: getAssetUrl('images/learnscreen/coverimages/Reading Comprehension.jpg')
  },
  {
    id: 8,
    title: 'Quiz Generator',
    description: 'Create quizzes',
    icon: <Gamepad2 className="w-6 h-6" />,
    img: 'images/learnscreen/quiz generator.png',
    action: 'quiz-generator',
    category: 'practice',
    color: 'from-red-500 to-red-600',
    coverImage: getAssetUrl('images/learnscreen/coverimages/Quiz Generato.jpg')
  }
];

interface LearnScreenProps {
  onNavigate?: (screen: 'home' | 'learn' | 'call' | 'profile') => void;
  onOpenAIChatbot?: () => void;
  onOpenFixGrammar?: () => void;
  onOpenRoleplay?: () => void;
  onOpenWordMeaning?: () => void;
  onOpenQuizGenerator?: () => void;
  onOpenWordGames?: () => void;
  onOpenSentenceBuilder?: () => void;
  onOpenReadingComprehension?: () => void;
  onOpenStoryCreator?: () => void;
  onOpenPhonics?: () => void;
}

const LearnScreen: React.FC<LearnScreenProps> = ({
  onNavigate,
  onOpenAIChatbot,
  onOpenFixGrammar,
  onOpenRoleplay,
  onOpenWordMeaning,
  onOpenQuizGenerator,
  onOpenWordGames,
  onOpenSentenceBuilder,
  onOpenReadingComprehension,
  onOpenStoryCreator,
  onOpenPhonics
}) => {
  const handleCardClick = (card: LearnCard) => {
    switch (card.action) {
      case 'word-meaning':
        onOpenWordMeaning?.();
        break;
      case 'word-games':
        onOpenWordGames?.();
        break;
      case 'sentence-builder':
        onOpenSentenceBuilder?.();
        break;
      case 'reading-comprehension':
        onOpenReadingComprehension?.();
        break;
      case 'story-creator':
        onOpenStoryCreator?.();
        break;
      case 'phonics':
        onOpenPhonics?.();
        break;
      case 'ai-chatbot':
        onOpenAIChatbot?.();
        break;
      case 'roleplay':
        onOpenRoleplay?.();
        break;
      case 'fix-grammar':
        onOpenFixGrammar?.();
        break;
      case 'quiz-generator':
        onOpenQuizGenerator?.();
        break;
    }
  };

  return (
    <div className="h-screen bg-green-500 dark:bg-gray-900 flex flex-col w-full transition-colors duration-300">
      {/* Header */}
      <div 
        className="flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm"
        style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
      >
        <button
          onClick={() => onNavigate?.('home')}
          aria-label="Back"
          className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
        >
          <IoChevronBackOutline size={20} />
        </button>

        <div className="flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-green-600 dark:text-green-400" />
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Learn English</h1>
        </div>

        <div className="w-10" />
      </div>

      {/* Content - Scrollable */}
      <div 
        className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 py-6 scrollbar-hide" 
        style={{ paddingBottom: 'max(7rem, calc(7rem + env(safe-area-inset-bottom)))' }}
      >
        {/* All Cards Grid */}
        <div className="grid grid-cols-2 gap-5">
          {cards.map((card) => (
            <button
              key={card.id}
              onClick={() => handleCardClick(card)}
              className="group relative overflow-hidden rounded-2xl bg-white dark:bg-gray-800 shadow-md hover:shadow-xl transition-all duration-300 active:scale-95 text-left h-48 flex flex-col"
            >
              {/* Cover Image - Full coverage */}
              {card.coverImage && (
                <div className="absolute inset-0">
                  <img 
                    src={card.coverImage} 
                    alt="" 
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              )}

              {/* Footer Label - Title Only, overlays image */}
              <div className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm px-4 py-2.5 rounded-b-2xl">
                <h3 className="text-sm font-bold text-gray-900 dark:text-white text-center line-clamp-1">
                  {card.title}
                </h3>
              </div>

              {/* Hover Gradient Overlay */}
              <div className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none`} />
            </button>
          ))}
        </div>
        <br />
        <br />
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation 
        activeTab="learn"
        onTabChange={(tabId) => {
          if (onNavigate && (tabId === 'home' || tabId === 'learn' || tabId === 'call' || tabId === 'profile')) {
            onNavigate(tabId);
          }
        }}
      />
    </div>
  );
};

export default LearnScreen;
