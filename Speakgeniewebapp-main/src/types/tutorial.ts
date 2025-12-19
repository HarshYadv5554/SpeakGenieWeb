/**
 * Tutorial Types and Interfaces
 * Defines the structure for the First-Time User Interactive Tutorial system
 */

export type TutorialSection = 
  | 'home_tutorial' 
  | 'story_tutorial' 
  | 'ai_call_tutorial'
  | 'learn_tutorial'
  | 'profile_tutorial';

export type TutorialStatus = 'not_started' | 'in_progress' | 'completed' | 'skipped';

export type TutorialType = 'spotlight' | 'tooltip' | 'arrow' | 'tap_guidance';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right' | 'center';

export type ArrowDirection = 'up' | 'down' | 'left' | 'right';

/**
 * Tutorial state stored in backend and local storage
 */
export interface TutorialState {
  home_tutorial: TutorialStatus;
  story_tutorial: TutorialStatus;
  ai_call_tutorial: TutorialStatus;
  learn_tutorial: TutorialStatus;
  profile_tutorial: TutorialStatus;
  currentStep?: string; // For resuming
  lastUpdated?: string;
}

/**
 * Individual tutorial step configuration
 */
export interface TutorialStep {
  id: string;
  section: TutorialSection;
  type: TutorialType;
  elementSelector?: string; // CSS selector for the element to highlight
  elementRef?: string; // Reference key for dynamic elements
  title?: string;
  message: string;
  tooltipPosition?: TooltipPosition;
  arrowDirection?: ArrowDirection;
  requiresInteraction?: boolean; // User must tap the highlighted element
  forcedNavigation?: string; // Navigate to another screen after this step
  navigationTarget?: string; // Screen to navigate to when element is tapped
  autoProgress?: boolean; // Auto-advance after a delay
  autoProgressDelay?: number; // Delay in ms
  highlightPadding?: number; // Extra padding around highlighted element
  onStepComplete?: () => void; // Callback when step completes
  skipOnMobile?: boolean; // Skip on mobile devices
  skipOnTablet?: boolean; // Skip on tablet devices
  showBackButton?: boolean; // Show/hide back button (default: true)
  showSkipButton?: boolean; // Show/hide skip button (default: true)
}

/**
 * Tutorial configuration for a complete section
 */
export interface TutorialConfig {
  section: TutorialSection;
  steps: TutorialStep[];
  welcomeMessage?: string;
  completionMessage?: string;
  showProgressBar?: boolean;
  allowSkip?: boolean;
  resumeEnabled?: boolean;
}

/**
 * Analytics event for tutorial tracking
 */
export interface TutorialAnalyticsEvent {
  eventType: 
    | 'tutorial_step_shown'
    | 'tutorial_step_completed'
    | 'tutorial_skipped'
    | 'tutorial_done'
    | 'tutorial_resumed'
    | 'first_story_open'
    | 'first_peer_call_join'
    | 'first_ai_call';
  section: TutorialSection;
  stepId?: string;
  timestamp: number;
  userId?: string;
}

/**
 * Tutorial context value
 */
export interface TutorialContextValue {
  tutorialState: TutorialState | null;
  currentSection: TutorialSection | null;
  currentStepIndex: number;
  isActive: boolean;
  isTutorialEligible: boolean; // Is user eligible for tutorial (account < 7 days)
  
  // Actions
  startTutorial: (section: TutorialSection) => void;
  nextStep: () => void;
  previousStep: () => void;
  setStepIndex: (index: number) => void; // Add this
  skipTutorial: () => void;
  completeTutorial: (continueToSection?: TutorialSection) => void;
  pauseTutorial: () => void;
  resumeTutorial: () => void;
  markStepComplete: (stepId: string) => void;
  
  // State queries
  getTutorialStatus: (section: TutorialSection) => TutorialStatus;
  getCurrentStep: () => TutorialStep | null;
  getTotalSteps: () => number;
  getProgress: () => number; // 0-100
  
  // Utilities
  refreshTutorialState: () => Promise<void>;
  registerElementRef: (refKey: string, element: HTMLElement | null) => void;
  getElementByRef: (refKey: string) => HTMLElement | null;
}

/**
 * User eligibility check result
 */
export interface TutorialEligibility {
  isEligible: boolean;
  reason?: 'new_account' | 'incomplete_tutorial' | 'both' | 'not_eligible';
  accountAgeDays?: number;
  incompleteSections?: TutorialSection[];
}

/**
 * Tutorial API endpoints
 */
export interface TutorialAPI {
  getTutorialState: (userId: string) => Promise<TutorialState>;
  updateTutorialState: (userId: string, state: Partial<TutorialState>) => Promise<void>;
  markSectionComplete: (userId: string, section: TutorialSection) => Promise<void>;
  markSectionSkipped: (userId: string, section: TutorialSection) => Promise<void>;
  resetTutorial: (userId: string) => Promise<void>;
}

/**
 * Spotlight highlight configuration
 */
export interface SpotlightConfig {
  element: HTMLElement;
  padding?: number;
  borderRadius?: number;
  animate?: boolean;
  glowColor?: string;
}

/**
 * Tooltip configuration
 */
export interface TooltipConfig {
  title?: string;
  message: string;
  position: TooltipPosition;
  showArrow?: boolean;
  arrowDirection?: ArrowDirection;
  showContinueButton?: boolean;
  showSkipButton?: boolean;
  showProgress?: boolean;
  currentStep?: number;
  totalSteps?: number;
}
