import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import { tutorialService } from '../services/tutorialService.ts';
import { tutorialAnalytics } from '../services/tutorialAnalytics.ts';
import { getTutorialConfig } from '../config/tutorialConfig';
import type {
  TutorialContextValue,
  TutorialSection,
  TutorialState,
  TutorialStatus,
  TutorialStep
} from '../types/tutorial';

const TutorialContext = createContext<TutorialContextValue | undefined>(undefined);

export const useTutorial = () => {
  const context = useContext(TutorialContext);
  if (!context) {
    throw new Error('useTutorial must be used within TutorialProvider');
  }
  return context;
};

interface TutorialProviderProps {
  children: React.ReactNode;
}

export const TutorialProvider: React.FC<TutorialProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [tutorialState, setTutorialState] = useState<TutorialState | null>(null);
  const [currentSection, setCurrentSection] = useState<TutorialSection | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isTutorialEligible, setIsTutorialEligible] = useState(false);
  
  // Store refs to DOM elements for dynamic highlighting
  const elementRefsMap = useRef<Map<string, HTMLElement>>(new Map());
  
  // Flag to prevent auto-resume during completion
  const isCompletingRef = useRef(false);

  /**
   * Load tutorial state from backend
   */
  const refreshTutorialState = useCallback(async () => {
    if (!user) return;

    try {
      console.log('[Tutorial] Loading tutorial state for user:', user.uid);
      const state = await tutorialService.getTutorialState(user.uid);
      console.log('[Tutorial] Tutorial state loaded:', state);
      setTutorialState(state);

      // Check eligibility inline
      const validSections: TutorialSection[] = [
        'home_tutorial',
        'story_tutorial',
        'ai_call_tutorial',
        'learn_tutorial',
        'profile_tutorial'
      ];
      
      const hasIncompleteTutorials = validSections.some(section => 
        state[section] !== 'completed' && state[section] !== 'skipped'
      );

      console.log('[Tutorial] Eligibility - hasIncompleteTutorials:', hasIncompleteTutorials);
      setIsTutorialEligible(hasIncompleteTutorials);
    } catch (error) {
      console.error('Failed to load tutorial state:', error);
    }
  }, [user]);

  /**
   * Initialize tutorial state on mount
   */
  useEffect(() => {
    if (user) {
      refreshTutorialState();
    }
  }, [user, refreshTutorialState]);

  /**
   * Auto-resume incomplete tutorials on mount
   */
  useEffect(() => {
    if (!user || !tutorialState) return;

    // Don't auto-resume if tutorial is already active or being completed
    if (isActive || isCompletingRef.current) return;

    // Check for in_progress tutorials and resume them
    const validSections: TutorialSection[] = [
      'home_tutorial',
      'story_tutorial',
      'ai_call_tutorial',
      'learn_tutorial',
      'profile_tutorial'
    ];

    const inProgressSection = validSections.find(
      section => tutorialState[section] === 'in_progress'
    );

    if (inProgressSection) {
      console.log('[Tutorial] Auto-resuming incomplete tutorial:', inProgressSection);
      
      const config = getTutorialConfig(inProgressSection);
      if (config) {
        // Find the saved step or start from beginning
        let stepIndex = 0;
        if (tutorialState.currentStep) {
          const savedStepIndex = config.steps.findIndex(
            step => step.id === tutorialState.currentStep
          );
          if (savedStepIndex >= 0) {
            stepIndex = savedStepIndex;
          }
        }

        setCurrentSection(inProgressSection);
        setCurrentStepIndex(stepIndex);
        setIsActive(true);

        console.log('[Tutorial] Resumed at step:', stepIndex, config.steps[stepIndex]?.id);
      }
    }
  }, [user, tutorialState, isActive]);

  /**
   * Start tutorial for a specific section
   */
  const startTutorial = useCallback((section: TutorialSection) => {
    console.log('[Tutorial] startTutorial called for section:', section);
    // Load config for this section
    const config = getTutorialConfig(section);
    if (!config) {
      console.error(`No config found for section: ${section}`);
      return;
    }

    console.log('[Tutorial] Starting tutorial - config found, steps:', config.steps.length);
    setCurrentSection(section);
    setCurrentStepIndex(0);
    setIsActive(true);

    // Update backend state
    if (user) {
      tutorialService.updateTutorialState(user.uid, {
        [section]: 'in_progress'
      });
    }

    // Track analytics
    tutorialAnalytics.trackEvent({
      eventType: 'tutorial_step_shown',
      section,
      stepId: config.steps[0]?.id,
      timestamp: Date.now(),
      userId: user?.uid
    });
  }, [user]);

  /**
   * Move to next step
   */
  const nextStep = useCallback(() => {
    if (!currentSection) return;
    
    const config = getTutorialConfig(currentSection);
    if (!config) return;

    const currentStep = config.steps[currentStepIndex];
    
    // Track completion of current step
    if (currentStep) {
      tutorialAnalytics.trackEvent({
        eventType: 'tutorial_step_completed',
        section: currentSection,
        stepId: currentStep.id,
        timestamp: Date.now(),
        userId: user?.uid
      });
    }

    // Check if we're on the last step - if so, complete the tutorial
    if (currentStepIndex >= config.steps.length - 1) {
      completeTutorial();
      return;
    }

    const nextIndex = currentStepIndex + 1;
    setCurrentStepIndex(nextIndex);

    // Track next step shown
    const nextStepData = config.steps[nextIndex];
    if (nextStepData) {
      // Save progress to backend
      if (user) {
        tutorialService.updateTutorialState(user.uid, {
          currentStep: nextStepData.id
        });
      }

      tutorialAnalytics.trackEvent({
        eventType: 'tutorial_step_shown',
        section: currentSection,
        stepId: nextStepData.id,
        timestamp: Date.now(),
        userId: user?.uid
      });
    }
  }, [currentSection, currentStepIndex, user]);

  /**
   * Move to previous step
   */
  const previousStep = useCallback(() => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  }, [currentStepIndex]);

  /**
   * Set step index directly
   */
  const setStepIndex = useCallback((index: number) => {
    const config = currentSection ? getTutorialConfig(currentSection) : null;
    if (config && index >= 0 && index < config.steps.length) {
      setCurrentStepIndex(index);
    }
  }, [currentSection]);

  /**
   * Skip entire tutorial (marks as completed)
   */
  const skipTutorial = useCallback(async () => {
    if (!currentSection) return;

    const config = getTutorialConfig(currentSection);
    const skippedSection = currentSection;

    // Set completing flag to prevent auto-resume
    isCompletingRef.current = true;

    // Update local state immediately to prevent auto-resume from triggering
    setIsActive(false);
    setCurrentSection(null);
    setCurrentStepIndex(0);

    // Update local tutorialState immediately to prevent race condition
    if (tutorialState) {
      setTutorialState({
        ...tutorialState,
        [skippedSection]: 'completed',
        currentStep: undefined
      });
    }

    // Mark as completed in backend (not skipped)
    if (user) {
      await tutorialService.markSectionComplete(user.uid, skippedSection);
    }

    // Track analytics
    tutorialAnalytics.trackEvent({
      eventType: 'tutorial_skipped',
      section: skippedSection,
      stepId: config?.steps[currentStepIndex]?.id,
      timestamp: Date.now(),
      userId: user?.uid
    });

    // Refresh state after marking complete
    await refreshTutorialState();

    // Clear completing flag
    isCompletingRef.current = false;
  }, [currentSection, user, currentStepIndex, tutorialState, refreshTutorialState]);

  /**
   * Complete tutorial
   */
  const completeTutorial = useCallback(async (continueToSection?: TutorialSection) => {
    if (!currentSection) return;

    // Set completing flag to prevent auto-resume
    isCompletingRef.current = true;

    // Update local state immediately to prevent auto-resume from triggering
    const completedSection = currentSection;
    setIsActive(false);
    setCurrentSection(null);
    setCurrentStepIndex(0);

    // Update local tutorialState immediately to prevent race condition
    if (tutorialState) {
      setTutorialState({
        ...tutorialState,
        [completedSection]: 'completed',
        currentStep: undefined
      });
    }

    // Mark as completed in backend
    if (user) {
      await tutorialService.markSectionComplete(user.uid, completedSection);
    }

    // Track analytics
    tutorialAnalytics.trackEvent({
      eventType: 'tutorial_done',
      section: completedSection,
      timestamp: Date.now(),
      userId: user?.uid
    });

    // Refresh state after marking complete
    await refreshTutorialState();

    // Clear completing flag after all operations are done
    isCompletingRef.current = false;

    // Continue to next section if specified
    if (continueToSection) {
      setTimeout(() => {
        setCurrentSection(continueToSection);
        setCurrentStepIndex(0);
        setIsActive(true);
        
        // Update backend state
        if (user) {
          tutorialService.updateTutorialState(user.uid, {
            [continueToSection]: 'in_progress'
          });
        }
      }, 300);
    }
  }, [currentSection, user, tutorialState, refreshTutorialState]);

  /**
   * Pause tutorial (save state)
   */
  const pauseTutorial = useCallback(() => {
    if (!currentSection) return;

    const config = getTutorialConfig(currentSection);
    if (!config) return;

    setIsActive(false);

    // Save current step
    const currentStep = config.steps[currentStepIndex];
    if (user && currentStep) {
      tutorialService.updateTutorialState(user.uid, {
        currentStep: currentStep.id
      });
    }
  }, [currentSection, user, currentStepIndex]);

  /**
   * Resume tutorial
   */
  const resumeTutorial = useCallback(() => {
    if (!currentSection) return;

    const config = getTutorialConfig(currentSection);
    if (!config) return;

    setIsActive(true);

    tutorialAnalytics.trackEvent({
      eventType: 'tutorial_resumed',
      section: currentSection,
      stepId: config.steps[currentStepIndex]?.id,
      timestamp: Date.now(),
      userId: user?.uid
    });
  }, [currentSection, user, currentStepIndex]);

  /**
   * Mark specific step as complete
   */
  const markStepComplete = useCallback((stepId: string) => {
    if (!currentSection) return;
    
    const config = getTutorialConfig(currentSection);
    if (!config) return;

    const stepIndex = config.steps.findIndex(step => step.id === stepId);
    if (stepIndex !== -1 && stepIndex === currentStepIndex) {
      nextStep();
    }
  }, [currentSection, currentStepIndex, nextStep]);

  /**
   * Get tutorial status for a section
   */
  const getTutorialStatus = useCallback((section: TutorialSection): TutorialStatus => {
    return tutorialState?.[section] || 'not_started';
  }, [tutorialState]);

  /**
   * Get current step
   */
  const getCurrentStep = useCallback((): TutorialStep | null => {
    if (!currentSection) return null;
    
    const config = getTutorialConfig(currentSection);
    if (!config) return null;

    return config.steps[currentStepIndex] || null;
  }, [currentSection, currentStepIndex]);

  /**
   * Get total steps
   */
  const getTotalSteps = useCallback((): number => {
    if (!currentSection) return 0;
    
    const config = getTutorialConfig(currentSection);
    return config?.steps.length || 0;
  }, [currentSection]);

  /**
   * Get progress percentage
   */
  const getProgress = useCallback((): number => {
    const totalSteps = getTotalSteps();
    if (totalSteps === 0) return 0;
    return Math.round((currentStepIndex / totalSteps) * 100);
  }, [currentStepIndex, getTotalSteps]);

  /**
   * Register element reference for highlighting
   */
  const registerElementRef = useCallback((refKey: string, element: HTMLElement | null) => {
    if (element) {
      elementRefsMap.current.set(refKey, element);
    } else {
      elementRefsMap.current.delete(refKey);
    }
  }, []);

  /**
   * Get element by reference key
   */
  const getElementByRef = useCallback((refKey: string): HTMLElement | null => {
    // First try to get from ref map
    const element = elementRefsMap.current.get(refKey);
    if (element) return element;

    // Fallback to data attribute selector
    const dataElement = document.querySelector(`[data-tutorial-id="${refKey}"]`) as HTMLElement;
    if (dataElement) return dataElement;

    return null;
  }, []);

  const contextValue: TutorialContextValue = {
    tutorialState,
    currentSection,
    currentStepIndex,
    isActive,
    isTutorialEligible,
    startTutorial,
    nextStep,
    previousStep,
    setStepIndex,
    skipTutorial,
    completeTutorial,
    pauseTutorial,
    resumeTutorial,
    markStepComplete,
    getTutorialStatus,
    getCurrentStep,
    getTotalSteps,
    getProgress,
    refreshTutorialState,
    registerElementRef,
    getElementByRef
  };

  return (
    <TutorialContext.Provider value={contextValue}>
      {children}
    </TutorialContext.Provider>
  );
};
