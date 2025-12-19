import type { TutorialAnalyticsEvent } from '../types/tutorial';

/**
 * Tutorial Analytics Service
 * Tracks tutorial interactions for analytics
 */

/**
 * Track tutorial event
 * In production, this would send to your analytics service (e.g., Firebase Analytics, Mixpanel, etc.)
 */
const trackEvent = (event: TutorialAnalyticsEvent): void => {
  try {
    // Log to console for debugging
    console.log('[Tutorial Analytics]', event);

    // Send to Firebase Analytics if available
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', event.eventType, {
        event_category: 'tutorial',
        event_label: event.section,
        step_id: event.stepId,
        user_id: event.userId,
        timestamp: event.timestamp
      });
    }

    // Send to custom analytics endpoint
    sendToAnalyticsBackend(event);

    // Store in local storage for offline tracking
    storeEventLocally(event);
  } catch (error) {
    console.error('Error tracking tutorial event:', error);
  }
};

/**
 * Send event to backend analytics
 */
const sendToAnalyticsBackend = async (event: TutorialAnalyticsEvent): Promise<void> => {
  try {
    // In production, replace with your actual analytics endpoint
    const endpoint = '/api/analytics/tutorial';
    
    // Only send if endpoint is configured
    if (import.meta.env.VITE_ANALYTICS_ENDPOINT) {
      await fetch(import.meta.env.VITE_ANALYTICS_ENDPOINT + endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(event)
      });
    }
  } catch (error) {
    console.error('Error sending to analytics backend:', error);
  }
};

/**
 * Store event locally for offline tracking and debugging
 */
const storeEventLocally = (event: TutorialAnalyticsEvent): void => {
  try {
    const key = 'tutorial_analytics_events';
    const stored = localStorage.getItem(key);
    const events: TutorialAnalyticsEvent[] = stored ? JSON.parse(stored) : [];
    
    events.push(event);
    
    // Keep only last 100 events
    if (events.length > 100) {
      events.shift();
    }
    
    localStorage.setItem(key, JSON.stringify(events));
  } catch (error) {
    console.error('Error storing event locally:', error);
  }
};

/**
 * Get locally stored events (for debugging)
 */
const getStoredEvents = (): TutorialAnalyticsEvent[] => {
  try {
    const stored = localStorage.getItem('tutorial_analytics_events');
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error getting stored events:', error);
    return [];
  }
};

/**
 * Clear locally stored events
 */
const clearStoredEvents = (): void => {
  try {
    localStorage.removeItem('tutorial_analytics_events');
  } catch (error) {
    console.error('Error clearing stored events:', error);
  }
};

/**
 * Batch send stored events
 */
const batchSendStoredEvents = async (): Promise<void> => {
  const events = getStoredEvents();
  
  if (events.length === 0) return;
  
  try {
    // In production, send to your analytics service
    console.log(`Batch sending ${events.length} tutorial events`);
    
    // Clear after successful send
    clearStoredEvents();
  } catch (error) {
    console.error('Error batch sending events:', error);
  }
};

/**
 * Track specific tutorial milestones
 */
const trackMilestone = (
  milestone: 'first_story_open' | 'first_peer_call_join' | 'first_ai_call',
  userId?: string
): void => {
  trackEvent({
    eventType: milestone,
    section: 'home_tutorial', // Default section
    timestamp: Date.now(),
    userId
  });
};

/**
 * Track tutorial completion time
 */
const trackCompletionTime = (
  section: string,
  startTime: number,
  endTime: number
): void => {
  const duration = endTime - startTime;
  
  console.log(`[Tutorial Analytics] ${section} completed in ${duration}ms`);
  
  // Track custom metric
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', 'timing_complete', {
      name: 'tutorial_completion',
      value: duration,
      event_category: 'tutorial',
      event_label: section
    });
  }
};

/**
 * Track tutorial navigation to ensure state is saved
 */
const trackNavigation = (
  fromSection: string,
  toSection: string,
  currentStep?: number,
  userId?: string
): void => {
  console.log(`[Tutorial Analytics] Navigation: ${fromSection} -> ${toSection}, step: ${currentStep}`);
  
  trackEvent({
    eventType: 'tutorial_navigation' as any,
    section: fromSection,
    stepId: currentStep,
    timestamp: Date.now(),
    userId
  } as TutorialAnalyticsEvent);
};

/**
 * Track state persistence
 */
const trackStatePersistence = (
  section: string,
  success: boolean,
  error?: string,
  userId?: string
): void => {
  console.log(`[Tutorial Analytics] State persistence ${success ? 'success' : 'failed'}:`, section, error);
  
  trackEvent({
    eventType: 'tutorial_state_persistence' as any,
    section,
    timestamp: Date.now(),
    userId
  } as TutorialAnalyticsEvent);
};

export const tutorialAnalytics = {
  trackEvent,
  trackMilestone,
  trackCompletionTime,
  trackNavigation,
  trackStatePersistence,
  getStoredEvents,
  clearStoredEvents,
  batchSendStoredEvents
};
