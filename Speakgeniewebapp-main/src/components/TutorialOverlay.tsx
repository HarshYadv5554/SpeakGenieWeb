import React, { useEffect, useState, useRef } from 'react';
import { useTutorial } from '../contexts/TutorialContext';
import { getTutorialConfig } from '../config/tutorialConfig';
import type { TooltipPosition, ArrowDirection } from '../types/tutorial';

interface TutorialOverlayProps {
  onNavigate?: (screen: any) => void;
}

/**
 * TutorialOverlay Component
 * Renders the interactive tutorial with spotlight, tooltip, and arrow
 */
const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ onNavigate }) => {
  const {
    isActive,
    getCurrentStep,
    getTotalSteps,
    currentStepIndex,
    currentSection,
    nextStep,
    previousStep,
    setStepIndex,
    skipTutorial,
    getElementByRef
  } = useTutorial();

  const [highlightedElement, setHighlightedElement] = useState<HTMLElement | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [spotlightRect, setSpotlightRect] = useState<DOMRect | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const currentStep = getCurrentStep();
  const totalSteps = getTotalSteps();
  const progress = ((currentStepIndex + 1) / totalSteps) * 100;

  /**
   * Get the screen for a given step
   */
  const getStepScreen = (step: any) => {
    if (step?.id === 'peer_join_button') {
      return 'call';
    }
    return 'home';
  };

  /**
   * Find and highlight the target element
   */
  useEffect(() => {
    if (!isActive || !currentStep) {
      setHighlightedElement(null);
      setSpotlightRect(null);
      return;
    }

    // For center-positioned tooltips, we don't need to find an element
    if (currentStep.tooltipPosition === 'center') {
      setHighlightedElement(null);
      setSpotlightRect(null);
      calculateTooltipPosition(new DOMRect(0, 0, 0, 0), 'center');
      return;
    }

    // Clear previous spotlight immediately to prevent overlap
    setHighlightedElement(null);
    setSpotlightRect(null);

    // Shorter delay for smoother transitions
    const delay = currentStep.id === 'peer_join_button' ? 100 : 50;
    
    // Delay to ensure DOM is ready
    const timer = setTimeout(() => {
      let element: HTMLElement | null = null;

      // Try to get element by ref first
      if (currentStep.elementRef) {
        element = getElementByRef(currentStep.elementRef);
      }

      // Fallback to selector
      if (!element && currentStep.elementSelector) {
        element = document.querySelector(currentStep.elementSelector);
      }

      if (element) {
        setHighlightedElement(element);
        
        // Scroll to element with smooth behavior
        element.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
          inline: 'center'
        });

        // Use requestAnimationFrame for smoother position updates
        requestAnimationFrame(() => {
          setTimeout(() => {
            const rect = element!.getBoundingClientRect();
            setSpotlightRect(rect);
            calculateTooltipPosition(rect, currentStep.tooltipPosition || 'bottom');
          }, 300);
        });
      } else {
        console.warn('[Tutorial] Element not found:', currentStep.elementRef || currentStep.elementSelector);
        
        // Retry for cross-screen navigation steps
        if (currentStep.id === 'peer_join_button') {
          console.log('[Tutorial] Retrying to find peer_join_button...');
          setTimeout(() => {
            const retryElement = getElementByRef(currentStep.elementRef!);
            if (retryElement) {
              console.log('[Tutorial] Found peer_join_button on retry');
              setHighlightedElement(retryElement);
              const rect = retryElement.getBoundingClientRect();
              setSpotlightRect(rect);
              calculateTooltipPosition(rect, currentStep.tooltipPosition || 'bottom');
            }
          }, 500);
        }
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [isActive, currentStep, getElementByRef]);

  /**
   * Calculate tooltip position based on highlighted element
   */
  const calculateTooltipPosition = (rect: DOMRect, position: TooltipPosition) => {
    const tooltipWidth = Math.min(380, window.innerWidth - 48);
    const tooltipHeight = 300; // Estimated height
    const gap = 80; // Increased gap to prevent arrow overlap with tooltip

    let top = 0;
    let left = 0;

    switch (position) {
      case 'top':
        top = rect.top - tooltipHeight - gap;
        left = rect.left + rect.width / 2 - tooltipWidth / 2;
        break;
      case 'bottom':
        top = rect.bottom + gap;
        left = rect.left + rect.width / 2 - tooltipWidth / 2;
        break;
      case 'left':
        top = rect.top + rect.height / 2 - tooltipHeight / 2;
        left = rect.left - tooltipWidth - gap;
        break;
      case 'right':
        top = rect.top + rect.height / 2 - tooltipHeight / 2;
        left = rect.right + gap;
        break;
      case 'center':
        top = window.innerHeight / 2 - tooltipHeight / 2;
        left = window.innerWidth / 2 - tooltipWidth / 2;
        break;
    }

    // Clamp to viewport with safe margins (but not for center position)
    if (position !== 'center') {
      const margin = 24;
      top = Math.max(margin, Math.min(top, window.innerHeight - tooltipHeight - margin));
      left = Math.max(margin, Math.min(left, window.innerWidth - tooltipWidth - margin));
    }

    setTooltipPosition({ top, left });
  };

  /**
   * Handle element click for tap guidance
   */
  const handleElementClick = (e: MouseEvent) => {
    if (!currentStep?.requiresInteraction) return;

    const target = e.target as HTMLElement;
    if (highlightedElement?.contains(target)) {
      // Don't prevent default - let the click go through naturally
      // e.stopPropagation();
      // e.preventDefault();
      
      // Navigate if navigationTarget is specified
      if (currentStep.navigationTarget && onNavigate) {
        const navTarget = currentStep.navigationTarget;
        // Small delay to let the click animation complete
        setTimeout(() => {
          onNavigate(navTarget);
          // Advance to next step after navigation
          setTimeout(() => {
            nextStep();
          }, 100);
        }, 50);
      } else {
        // No navigation, just advance
        nextStep();
      }
    }
  };

  /**
   * Add click listener for tap guidance
   */
  useEffect(() => {
    if (currentStep?.requiresInteraction && highlightedElement) {
      document.addEventListener('click', handleElementClick, true);
      return () => document.removeEventListener('click', handleElementClick, true);
    }
  }, [currentStep, highlightedElement]);

  /**
   * Handle auto-progress
   */
  useEffect(() => {
    if (currentStep?.autoProgress && currentStep.autoProgressDelay) {
      const timer = setTimeout(() => {
        nextStep();
      }, currentStep.autoProgressDelay);
      return () => clearTimeout(timer);
    }
  }, [currentStep, nextStep]);

  /**
   * Update positions on scroll/resize to keep overlay stable
   */
  useEffect(() => {
    if (!highlightedElement || !currentStep) return;

    const updatePositions = () => {
      const rect = highlightedElement.getBoundingClientRect();
      setSpotlightRect(rect);
      calculateTooltipPosition(rect, currentStep.tooltipPosition || 'bottom');
    };

    // Throttle updates
    let timeoutId: NodeJS.Timeout;
    const handleUpdate = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(updatePositions, 100);
    };

    window.addEventListener('scroll', handleUpdate, true);
    window.addEventListener('resize', handleUpdate);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('scroll', handleUpdate, true);
      window.removeEventListener('resize', handleUpdate);
    };
  }, [highlightedElement, currentStep]);

  if (!isActive || !currentStep) {
    return null;
  }

  const padding = currentStep.highlightPadding || 8;

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[9999] pointer-events-none"
      style={{ isolation: 'isolate' }}
    >
      {/* Dark overlay with cut-out spotlight */}
      <svg
        className="absolute inset-0 w-full h-full"
        style={{ 
          zIndex: 9999,
          pointerEvents: currentStep.requiresInteraction ? 'none' : 'auto'
        }}
      >
        <defs>
          <mask id="spotlight-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {spotlightRect && currentStep.tooltipPosition !== 'center' && (
              <rect
                x={spotlightRect.left - padding}
                y={spotlightRect.top - padding}
                width={spotlightRect.width + padding * 2}
                height={spotlightRect.height + padding * 2}
                rx={currentStep.highlightPadding ? 16 : 12}
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(0, 0, 0, 0.85)"
          mask="url(#spotlight-mask)"
        />
      </svg>

      {/* Glowing highlight around element */}
      {spotlightRect && currentStep.tooltipPosition !== 'center' && (
        <div
          className="absolute pointer-events-none"
          style={{
            top: spotlightRect.top - padding,
            left: spotlightRect.left - padding,
            width: spotlightRect.width + padding * 2,
            height: spotlightRect.height + padding * 2,
            borderRadius: currentStep.highlightPadding ? '20px' : '16px',
            boxShadow: '0 0 0 3px rgba(16, 185, 129, 0.6), 0 0 0 6px rgba(16, 185, 129, 0.4), 0 0 30px 8px rgba(16, 185, 129, 0.5), 0 0 50px 12px rgba(5, 150, 105, 0.3)',
            border: '3px solid rgb(16, 185, 129)',
            background: 'radial-gradient(circle at center, rgba(16, 185, 129, 0.1) 0%, transparent 70%)',
            animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            zIndex: 10000
          }}
        />
      )}

      {/* Arrow pointing from element towards tooltip */}
      {spotlightRect && currentStep.tooltipPosition && currentStep.tooltipPosition !== 'center' && (
        <div
          className="absolute pointer-events-none transition-all duration-300"
          style={{
            ...getArrowPosition(spotlightRect, getArrowDirectionFromTooltip(currentStep.tooltipPosition), padding),
            zIndex: 10003
          }}
        >
          <Arrow direction={getArrowDirectionFromTooltip(currentStep.tooltipPosition)} />
        </div>
      )}

      {/* Tooltip */}
      <div
        className="absolute pointer-events-auto bg-gradient-to-br from-white via-white to-emerald-50 dark:from-gray-800 dark:via-gray-800 dark:to-emerald-950 rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.4)] border-2 border-emerald-500/20 p-5 sm:p-6 w-[calc(100vw-32px)] sm:max-w-sm animate-fade-in transition-all duration-200"
        style={{
          top: tooltipPosition.top,
          left: tooltipPosition.left,
          zIndex: 10002
        }}
      >
        {/* Progress bar */}
        <div className="mb-4">
          <div className="flex justify-between text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-2">
            <span>Step {currentStepIndex + 1} of {totalSteps}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-gradient-to-r from-gray-200 to-gray-100 dark:from-gray-700 dark:to-gray-600 rounded-full overflow-hidden shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 transition-all duration-500 ease-out shadow-lg"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Content */}
        {currentStep.title && (
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            {currentStep.title}
          </h3>
        )}
        <p className="text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
          {currentStep.message}
        </p>

        {/* Interaction prompt */}
        {currentStep.requiresInteraction && (
          <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
            <p className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">
              👆 Tap the highlighted area to continue
            </p>
          </div>
        )}

        {/* Action buttons - show even during interaction if back button is enabled */}
        {(!currentStep.requiresInteraction || (currentStepIndex > 0 && currentStep.showBackButton !== false)) && (
          <div className="flex gap-3">
            {currentStepIndex > 0 && (currentStep.showBackButton !== false) && (
              <button
                onClick={() => {
                  const targetIndex = currentStepIndex - 1;
                  // Get the config to access steps
                  const config = currentSection ? getTutorialConfig(currentSection) : null;
                  if (config && targetIndex >= 0) {
                    const targetStep = config.steps[targetIndex];
                    const currentScreen = getStepScreen(currentStep);
                    const targetScreen = getStepScreen(targetStep);
                    
                    if (currentScreen !== targetScreen && onNavigate) {
                      // Navigate to target screen first
                      onNavigate(targetScreen);
                      // Wait for navigation, then set step index
                      setTimeout(() => {
                        setStepIndex(targetIndex);
                      }, 300);
                    } else {
                      // Same screen, just go to previous step
                      previousStep();
                    }
                  }
                }}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all font-medium border border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
              >
                Back
              </button>
            )}
            {!currentStep.requiresInteraction && (currentStep.showSkipButton !== false) && (
              <button
                onClick={skipTutorial}
                className="px-4 py-2 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-xl transition-all font-medium border border-emerald-300 dark:border-emerald-700 hover:border-emerald-400 dark:hover:border-emerald-600"
              >
                Skip Tutorial
              </button>
            )}
            {!currentStep.requiresInteraction && (
              <button
                onClick={async () => {
                  // Special handling for peer_join_button step - navigate back to home
                  if (currentStep.id === 'peer_join_button' && onNavigate) {
                    onNavigate('home');
                    // Give time for navigation to complete before advancing step
                    setTimeout(() => {
                      nextStep();
                    }, 300);
                  } else {
                    // Check if this is the last step
                    if (currentStepIndex === totalSteps - 1) {
                      // This is the finish button - let nextStep handle completion
                      nextStep();
                    } else {
                      nextStep();
                    }
                  }
                }}
                className="flex-1 px-6 py-2.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
              >
                {currentStep.id === 'peer_join_button' ? 'Got it' : (currentStepIndex === totalSteps - 1 ? 'Finish' : 'Continue')}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Get arrow direction based on tooltip position
 * Arrow should point FROM element TO tooltip
 */
const getArrowDirectionFromTooltip = (tooltipPosition: TooltipPosition): ArrowDirection => {
  switch (tooltipPosition) {
    case 'top':
      return 'up';      // Arrow points up from element to tooltip above
    case 'bottom':
      return 'down';    // Arrow points down from element to tooltip below
    case 'left':
      return 'left';    // Arrow points left from element to tooltip on left
    case 'right':
      return 'right';   // Arrow points right from element to tooltip on right
    default:
      return 'down';
  }
};

/**
 * Get arrow position based on direction
 */
const getArrowPosition = (
  rect: DOMRect,
  direction: ArrowDirection,
  padding: number
): React.CSSProperties => {
  const arrowSize = 40;
  const gap = 20; // Increased gap to position arrow in the middle between element and tooltip

  switch (direction) {
    case 'up':
      return {
        top: rect.top - padding - arrowSize - gap,
        left: rect.left + rect.width / 2 - arrowSize / 2
      };
    case 'down':
      return {
        top: rect.bottom + padding + gap,
        left: rect.left + rect.width / 2 - arrowSize / 2
      };
    case 'left':
      return {
        top: rect.top + rect.height / 2 - arrowSize / 2,
        left: rect.left - padding - arrowSize - gap
      };
    case 'right':
      return {
        top: rect.top + rect.height / 2 - arrowSize / 2,
        left: rect.right + padding + gap
      };
  }
};

/**
 * Arrow component
 */
const Arrow: React.FC<{ direction: ArrowDirection }> = ({ direction }) => {
  const rotations = {
    up: 0,
    right: 90,
    down: 180,
    left: 270
  };

  const animations = {
    up: 'animate-bounce-vertical',
    down: 'animate-bounce-vertical',
    left: 'animate-bounce-horizontal',
    right: 'animate-bounce-horizontal'
  };

  return (
    <div
      className={`w-10 h-10 ${animations[direction]}`}
      style={{ 
        transform: `rotate(${rotations[direction]}deg)`,
        transformOrigin: 'center',
        filter: 'drop-shadow(0 4px 12px rgba(16, 185, 129, 0.6))'
      }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="url(#arrowGradient)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <defs>
          <linearGradient id="arrowGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgb(16, 185, 129)" />
            <stop offset="100%" stopColor="rgb(5, 150, 105)" />
          </linearGradient>
        </defs>
        <path d="M12 5v14M5 12l7-7 7 7" />
      </svg>
    </div>
  );
};

export default TutorialOverlay;
