import type { TutorialConfig } from '../types/tutorial';

/**
 * Home Screen Tutorial Configuration
 * Step-by-step tutorial matching the actual HomeScreen UI
 */
export const homeTutorialConfig: TutorialConfig = {
  section: 'home_tutorial',
  welcomeMessage: '👋 Welcome to SpeakGenie! Let me show you how to use the app.',
  completionMessage: '🎉 You\'re all set! Start exploring and have fun learning English.',
  showProgressBar: true,
  allowSkip: true,
  resumeEnabled: true,
  steps: [
    {
      id: 'home_welcome',
      section: 'home_tutorial',
      type: 'spotlight',
      elementRef: 'home-profile-card',
      title: '👋 Welcome to SpeakGenie!',
      message: 'Welcome to SpeakGenie! Let me show you how to use the app and get the most out of your English learning journey.',
      tooltipPosition: 'center',
      highlightPadding: 12
    },
    {
      id: 'home_profile_avatar',
      section: 'home_tutorial',
      type: 'spotlight',
      elementRef: 'profile-avatar',
      title: 'Your Profile',
      message: 'Here\'s your profile. Tap anytime to change your avatar or settings.',
      tooltipPosition: 'bottom',
      highlightPadding: 8
    },
    {
      id: 'home_xp_progress',
      section: 'home_tutorial',
      type: 'spotlight',
      elementRef: 'xp-progress',
      title: 'XP Progress',
      message: 'This is your XP. You level up by completing activities like calls, stories, and quizzes!',
      tooltipPosition: 'bottom',
      highlightPadding: 8
    },
    {
      id: 'home_gems_pro',
      section: 'home_tutorial',
      type: 'spotlight',
      elementRef: 'gems-pro-badge',
      title: 'Gems & PRO',
      message: 'Gems unlock premium content. PRO gives unlimited access to all features.',
      tooltipPosition: 'bottom',
      highlightPadding: 8
    },
    {
      id: 'home_peer_calls',
      section: 'home_tutorial',
      type: 'tap_guidance',
      elementRef: 'peer-calls-shortcut',
      title: 'Peer Calls',
      message: 'Here you can talk with real students like you. Tap this icon to see how peer calls work!',
      tooltipPosition: 'bottom',
      requiresInteraction: true,
      highlightPadding: 10,
      navigationTarget: 'call'
    },
    {
      id: 'peer_join_button',
      section: 'home_tutorial',
      type: 'spotlight',
      elementRef: 'peer-join-call-btn',
      title: 'Start Live Practice',
      message: 'Tap here to start practicing with someone right now.',
      tooltipPosition: 'top',
      highlightPadding: 10,
      showBackButton: true,
      showSkipButton: false
    },
    {
      id: 'home_stories',
      section: 'home_tutorial',
      type: 'spotlight',
      elementRef: 'stories-shortcut',
      title: 'Audio Stories',
      message: 'These are your speaking and listening stories. Tap any story to start listening and practicing.',
      tooltipPosition: 'bottom',
      highlightPadding: 10
    },
    {
      id: 'home_ai_calls',
      section: 'home_tutorial',
      type: 'spotlight',
      elementRef: 'ai-calls-shortcut',
      title: 'AI Calls',
      message: 'Practice speaking with AI characters! Choose your favorite and start a conversation.',
      tooltipPosition: 'bottom',
      highlightPadding: 10
    },
    {
      id: 'home_audio_stories_section',
      section: 'home_tutorial',
      type: 'spotlight',
      elementRef: 'audio-stories-section',
      title: 'Story Collection',
      message: 'Browse through age-appropriate stories designed to improve your listening and speaking skills.',
      tooltipPosition: 'top',
      highlightPadding: 12
    },
    {
      id: 'home_practice_humans',
      section: 'home_tutorial',
      type: 'spotlight',
      elementRef: 'practice-humans-section',
      title: 'Practice with Humans',
      message: 'Join live practice rooms with real partners. Choose a topic and start speaking!',
      tooltipPosition: 'top',
      highlightPadding: 12
    },
    {
      id: 'home_practice_ai',
      section: 'home_tutorial',
      type: 'spotlight',
      elementRef: 'practice-ai-section',
      title: 'Practice with AI',
      message: 'Choose any character like Doraemon or Spider-Man and start speaking instantly!',
      tooltipPosition: 'top',
      highlightPadding: 12
    },
    {
      id: 'home_bottom_nav',
      section: 'home_tutorial',
      type: 'spotlight',
      elementRef: 'bottom-nav-home',
      title: 'Navigation',
      message: 'This is your Home tab. Use the bottom navigation to explore different sections.',
      tooltipPosition: 'top',
      highlightPadding: 8
    },
    {
      id: 'home_bottom_nav_learn',
      section: 'home_tutorial',
      type: 'spotlight',
      elementRef: 'bottom-nav-learn',
      title: 'Learn Tab',
      message: 'Go here to learn stories, lessons, and complete tasks to improve your English.',
      tooltipPosition: 'top',
      highlightPadding: 8
    },
    {
      id: 'home_bottom_nav_call',
      section: 'home_tutorial',
      type: 'spotlight',
      elementRef: 'bottom-nav-call',
      title: 'Call Tab',
      message: 'Start practice calls from here. Connect with peers or AI characters instantly!',
      tooltipPosition: 'top',
      highlightPadding: 8
    },
    {
      id: 'home_bottom_nav_profile',
      section: 'home_tutorial',
      type: 'spotlight',
      elementRef: 'bottom-nav-profile',
      title: 'Profile Tab',
      message: 'View your account details, settings, progress, and achievements here.',
      tooltipPosition: 'top',
      highlightPadding: 8
    }
  ]
};



/**
 * Stories Tutorial Configuration
 */
export const storyTutorialConfig: TutorialConfig = {
  section: 'story_tutorial',
  welcomeMessage: 'Discover how to enjoy audio stories!',
  completionMessage: 'Perfect! Start listening and learning.',
  showProgressBar: true,
  allowSkip: true,
  steps: [
    {
      id: 'story_first_card',
      section: 'story_tutorial',
      type: 'spotlight',
      elementRef: 'first-story-card',
      title: 'Choose a Story',
      message: 'Tap a story to listen and practice speaking. Stories are tailored to your age and level.',
      tooltipPosition: 'bottom',
      arrowDirection: 'up',
      highlightPadding: 10
    }
  ]
};

/**
 * AI Calls Tutorial Configuration
 */
export const aiCallTutorialConfig: TutorialConfig = {
  section: 'ai_call_tutorial',
  welcomeMessage: 'Learn how to talk with AI characters!',
  completionMessage: 'Awesome! Choose your favorite character and start chatting.',
  showProgressBar: true,
  allowSkip: true,
  steps: [
    {
      id: 'ai_doraemon_card',
      section: 'ai_call_tutorial',
      type: 'spotlight',
      elementRef: 'ai-character-doraemon',
      title: 'AI Characters',
      message: 'Here you can talk with AI characters like Doraemon! They\'ll help you practice English in a fun way.',
      tooltipPosition: 'bottom',
      arrowDirection: 'up',
      highlightPadding: 10
    },
    {
      id: 'ai_spiderman_card',
      section: 'ai_call_tutorial',
      type: 'spotlight',
      elementRef: 'ai-character-spiderman',
      title: 'Choose Your Hero',
      message: 'Or choose your favourite hero to practice English. Each character has a unique personality!',
      tooltipPosition: 'bottom',
      arrowDirection: 'up',
      highlightPadding: 10
    }
  ]
};

/**
 * Get tutorial config by section
 */
export const getTutorialConfig = (section: string): TutorialConfig | null => {
  switch (section) {
    case 'home_tutorial':
      return homeTutorialConfig;
    case 'story_tutorial':
      return storyTutorialConfig;
    case 'ai_call_tutorial':
      return aiCallTutorialConfig;
    default:
      return null;
  }
};
