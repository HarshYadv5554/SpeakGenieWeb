import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import type { TutorialState, TutorialSection, TutorialAPI } from '../types/tutorial';

/**
 *  Service
 * Handles all backend interactions for tutorial state management
 * Tutorial state is stored as a field in the user document: users/{userId}/tutorialState
 */

// Cache for tutorial state to prevent unnecessary reads
const tutorialStateCache = new Map<string, { state: TutorialState; timestamp: number }>();
const CACHE_TTL = 5000; // 5 seconds

// Debounce timer for updates
let updateTimer: ReturnType<typeof setTimeout> | null = null;
const pendingUpdates = new Map<string, Partial<TutorialState>>();

/**
 * Get default tutorial state
 */
const getDefaultTutorialState = (): TutorialState => ({
  home_tutorial: 'not_started',
  story_tutorial: 'not_started',
  ai_call_tutorial: 'not_started',
  learn_tutorial: 'not_started',
  profile_tutorial: 'not_started',
  lastUpdated: new Date().toISOString()
});

/**
 * Get tutorial state for a user with caching
 */
const getTutorialState = async (userId: string): Promise<TutorialState> => {
  try {
    // Check cache first
    const cached = tutorialStateCache.get(userId);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return cached.state;
    }

    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const userData = userSnap.data();
      if (userData.tutorialState) {
        const state = userData.tutorialState as TutorialState;
        // Update cache
        tutorialStateCache.set(userId, { state, timestamp: Date.now() });
        return state;
      } else {
        // No tutorial state in Firebase - initialize fresh state
        console.log('[Tutorial Service] No tutorialState in Firebase, initializing fresh state');
        
        const defaultState = getDefaultTutorialState();
        await updateDoc(userRef, { tutorialState: defaultState });
        tutorialStateCache.set(userId, { state: defaultState, timestamp: Date.now() });
        return defaultState;
      }
    } else {
      // User document doesn't exist - return default state
      console.warn('[Tutorial Service] User document not found');
      return getDefaultTutorialState();
    }
  } catch (error) {
    console.error('Error getting tutorial state:', error);
    // Return cached state if available, otherwise default
    const cached = tutorialStateCache.get(userId);
    return cached ? cached.state : getDefaultTutorialState();
  }
};

/**
 * Retry helper for Firestore operations
 */
const retryOperation = async <T>(
  operation: () => Promise<T>,
  maxRetries = 3,
  delay = 1000
): Promise<T> => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      console.warn(`Retry ${i + 1}/${maxRetries} after error:`, error);
      await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
    }
  }
  throw new Error('Max retries reached');
};

/**
 * Flush pending updates immediately
 */
const flushPendingUpdates = async (): Promise<void> => {
  if (updateTimer) {
    clearTimeout(updateTimer);
    updateTimer = null;
  }

  const updates = Array.from(pendingUpdates.entries());
  pendingUpdates.clear();

  await Promise.all(
    updates.map(([userId, state]) => updateTutorialStateImmediate(userId, state))
  );
};

/**
 * Update tutorial state immediately (no debounce)
 */
const updateTutorialStateImmediate = async (
  userId: string,
  state: Partial<TutorialState>
): Promise<void> => {
  const updateData = {
    ...state,
    lastUpdated: new Date().toISOString()
  };

  try {
    const userRef = doc(db, 'users', userId);
    
    // Get current state and merge with update
    const currentState = await getTutorialState(userId);
    const newState = { ...currentState, ...updateData };
    
    await retryOperation(async () => {
      await updateDoc(userRef, { tutorialState: newState });
    });

    // Update cache immediately
    tutorialStateCache.set(userId, { state: newState, timestamp: Date.now() });
    
    console.log('[Tutorial Service] State updated:', newState);
  } catch (error) {
    console.error('Could not update tutorial state in Firestore:', error);
    throw error;
  }
};

/**
 * Update tutorial state with debouncing
 */
const updateTutorialState = async (
  userId: string,
  state: Partial<TutorialState>
): Promise<void> => {
  // Merge with any pending updates for this user
  const existing = pendingUpdates.get(userId) || {};
  pendingUpdates.set(userId, { ...existing, ...state });

  // Clear existing timer
  if (updateTimer) {
    clearTimeout(updateTimer);
  }

  // Set new timer to flush after 500ms of inactivity
  updateTimer = setTimeout(() => flushPendingUpdates(), 500);
};

/**
 * Mark a section as completed - saves immediately
 */
const markSectionComplete = async (
  userId: string,
  section: TutorialSection
): Promise<void> => {
  try {
    // Flush any pending updates first
    await flushPendingUpdates();

    const userRef = doc(db, 'users', userId);
    const currentState = await getTutorialState(userId);
    const newState = {
      ...currentState,
      [section]: 'completed' as const,
      lastUpdated: new Date().toISOString()
    };
    // Remove currentStep field
    delete newState.currentStep;
    
    await retryOperation(async () => {
      await updateDoc(userRef, { tutorialState: newState });
    });

    // Update cache
    tutorialStateCache.set(userId, { state: newState, timestamp: Date.now() });
    
    console.log('[Tutorial Service] Section completed:', section);
  } catch (error) {
    console.error('Could not mark section complete:', error);
    throw error;
  }
};

/**
 * Mark a section as skipped - saves immediately
 */
const markSectionSkipped = async (
  userId: string,
  section: TutorialSection
): Promise<void> => {
  // Flush pending updates first
  await flushPendingUpdates();
  
  await updateTutorialStateImmediate(userId, {
    [section]: 'skipped',
    currentStep: undefined // Clear saved step
  });
};

/**
 * Reset tutorial (admin/debug function)
 */
const resetTutorial = async (userId: string): Promise<void> => {
  const defaultState = getDefaultTutorialState();
  try {
    const userRef = doc(db, 'users', userId);
    await retryOperation(async () => {
      await updateDoc(userRef, { tutorialState: defaultState });
    });
    
    // Clear cache
    tutorialStateCache.delete(userId);
  } catch (error) {
    console.error('Could not reset tutorial state in Firestore:', error);
    throw error;
  }
};

/**
 * Check if user should see tutorial
 * Returns true if account is < 7 days old OR any tutorial is incomplete
 */
const shouldShowTutorial = async (
  userId: string,
  accountCreatedAt: Date
): Promise<boolean> => {
  // Check account age
  const accountAgeDays = (Date.now() - accountCreatedAt.getTime()) / (1000 * 60 * 60 * 24);
  const isNewAccount = accountAgeDays < 7;

  // Check tutorial state
  const state = await getTutorialState(userId);
  const hasIncompleteTutorial = Object.values(state).some(
    status => status === 'not_started' || status === 'in_progress'
  );

  return isNewAccount || hasIncompleteTutorial;
};

/**
 * Get sections that need tutorial
 */
const getIncompleteSections = async (userId: string): Promise<TutorialSection[]> => {
  const state = await getTutorialState(userId);
  const incompleteSections: TutorialSection[] = [];

  (Object.keys(state) as (keyof TutorialState)[]).forEach(key => {
    if (
      key !== 'currentStep' &&
      key !== 'lastUpdated' &&
      (state[key] === 'not_started' || state[key] === 'in_progress')
    ) {
      incompleteSections.push(key as TutorialSection);
    }
  });

  return incompleteSections;
};

export const tutorialService: TutorialAPI & {
  shouldShowTutorial: typeof shouldShowTutorial;
  getIncompleteSections: typeof getIncompleteSections;
  flushPendingUpdates: typeof flushPendingUpdates;
} = {
  getTutorialState,
  updateTutorialState,
  markSectionComplete,
  markSectionSkipped,
  resetTutorial,
  shouldShowTutorial,
  getIncompleteSections,
  flushPendingUpdates
};
