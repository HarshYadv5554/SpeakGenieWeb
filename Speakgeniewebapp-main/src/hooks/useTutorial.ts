import { useEffect, useRef } from 'react';
import { useTutorial } from '../contexts/TutorialContext';
import type { TutorialSection } from '../types/tutorial';

/**
 * Hook to register an element for tutorial highlighting
 * 
 * @param refKey - Unique key to identify this element
 * @param enabled - Whether to register (useful for conditional rendering)
 * 
 * @example
 * const profileRef = useTutorialRef('profile-avatar');
 * return <img ref={profileRef} src={avatar} alt="Profile" />;
 */
export const useTutorialRef = (refKey: string, enabled: boolean = true) => {
  const { registerElementRef } = useTutorial();
  const elementRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (enabled && elementRef.current) {
      registerElementRef(refKey, elementRef.current);
    }

    return () => {
      if (enabled) {
        registerElementRef(refKey, null);
      }
    };
  }, [refKey, enabled, registerElementRef]);

  return elementRef;
};

/**
 * Hook to trigger tutorial on mount
 * 
 * @param section - Tutorial section to start
 * @param condition - Optional condition to check before starting
 * 
 * @example
 * useTutorialTrigger('home_tutorial', userIsNew);
 */
export const useTutorialTrigger = (
  section: TutorialSection,
  condition: boolean = true
) => {
  const { startTutorial, getTutorialStatus, isTutorialEligible, isActive } = useTutorial();
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    console.log('[Tutorial Trigger]', section, '- condition:', condition, 'eligible:', isTutorialEligible, 'hasTriggered:', hasTriggeredRef.current, 'isActive:', isActive);
    
    // Only trigger once and when eligible
    if (hasTriggeredRef.current) {
      console.log('[Tutorial Trigger]', section, '- already triggered, skipping');
      return;
    }

    // Don't trigger if a tutorial is already active
    if (isActive) {
      console.log('[Tutorial Trigger]', section, '- tutorial already active, skipping');
      return;
    }

    if (condition && isTutorialEligible) {
      const status = getTutorialStatus(section);
      console.log('[Tutorial Trigger]', section, '- status:', status);
      
      // Only start if not completed or skipped
      if (status === 'not_started') {
        console.log('[Tutorial Trigger]', section, '- will start in 800ms');
        
        // Delay to ensure DOM is ready and state is settled
        const timer = setTimeout(() => {
          // Only set triggered flag right before starting to prevent race conditions
          if (!hasTriggeredRef.current) {
            hasTriggeredRef.current = true;
            console.log('[Tutorial Trigger]', section, '- calling startTutorial now');
            startTutorial(section);
          }
        }, 800);

        return () => clearTimeout(timer);
      } else {
        console.log('[Tutorial Trigger]', section, '- not starting, status is:', status);
      }
    }
  }, [section, condition, isTutorialEligible, startTutorial, getTutorialStatus]);
};
