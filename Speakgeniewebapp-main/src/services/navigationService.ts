/**
 * Navigation Service with Browser History API Integration
 * 
 * Manages the navigation stack and syncs with browser history without React Router.
 * Provides utilities for forward navigation, back navigation, and state validation.
 */

export type AppScreen =
  | 'learn'
  | 'home'
  | 'call'
  | 'profile'
  | 'ai-chatbot'
  | 'word-meaning'
  | 'word-games'
  | 'sentence-builder'
  | 'reading-comprehension'
  | 'story-creator'
  | 'phonics'
  | 'voice-settings'
  | 'fix-grammar'
  | 'roleplay'
  | 'report'
  | 'settings'
  | 'personal-info'
  | 'english-level'
  | 'native-language'
  | 'alarm-settings'
  | 'leaderboard'
  | 'call-doraemon'
  | 'call-shinchan'
  | 'call-spiderman'
  | 'call-virat-kohli'
  | 'call-shashi-tharoor'
  | 'call-fallback'
  | 'call-feedback'
  | 'audiobook'
  | 'stories'
  | 'stories-view-more'
  | 'video-recommendations'
  | 'membership'
  | 'membership-manage'
  | 'membership-profile'
  | 'payment'
  | 'payment-success'
  | 'customer-support'
  | 'quiz-generator'
  | 'all-ai-calls'
  | 'all-human-calls'
  | 'interactive-video-learning';

interface NavigationState {
  screen: AppScreen;
  timestamp: number;
  // Optional metadata for future enhancements (e.g., parameters, scroll position)
  metadata?: Record<string, unknown>;
}

interface NavigationOptions {
  replace?: boolean; // Replace current history entry instead of pushing
  skipHistory?: boolean; // Update screen without touching history (for internal transitions)
}

// Hub screens (main navigation destinations)
const HUB_SCREENS: Set<AppScreen> = new Set([
  'home',
  'learn',
  'call',
  'profile'
]);

// Screen parent mappings for logical back navigation
const SCREEN_PARENTS: Partial<Record<AppScreen, AppScreen>> = {
  // Learn sub-screens
  'ai-chatbot': 'learn',
  'roleplay': 'learn',
  'word-meaning': 'learn',
  'fix-grammar': 'learn',
  'quiz-generator': 'learn',
  
  // Home sub-screens
  'interactive-video-learning': 'home',
  
  // Profile sub-screens
  'report': 'profile',
  'settings': 'profile',
  'leaderboard': 'profile',
  'membership-profile': 'profile',
  
  // Settings sub-screens
  'personal-info': 'settings',
  'english-level': 'settings',
  'native-language': 'settings',
  'alarm-settings': 'settings',
  
  // Stories
  'stories-view-more': 'stories',
  
  // Membership flow
  'membership-manage': 'profile',
  'payment': 'membership',
  'payment-success': 'membership',
  
  // Call screens
  'call-feedback': 'home',
  'all-ai-calls': 'call',
  'all-human-calls': 'call',
  
  // Content
  'audiobook': 'home',
  'stories': 'home',
  'video-recommendations': 'home',
  
  // Customer support
  'customer-support': 'profile',
};

class NavigationService {
  private stack: NavigationState[] = [];
  private listeners: Set<(screen: AppScreen) => void> = new Set();
  private isHandlingPopState = false;

  constructor() {
    // Initialize with current history state if available
    if (typeof window !== 'undefined' && window.history.state?.screen) {
      this.stack = [{ 
        screen: window.history.state.screen, 
        timestamp: Date.now() 
      }];
    }
  }

  /**
   * Subscribe to navigation changes
   */
  subscribe(listener: (screen: AppScreen) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Notify all listeners of screen change
   */
  private notify(screen: AppScreen): void {
    this.listeners.forEach(listener => listener(screen));
  }

  /**
   * Get current screen from stack
   */
  getCurrentScreen(): AppScreen | null {
    return this.stack.length > 0 ? this.stack[this.stack.length - 1].screen : null;
  }

  /**
   * Get navigation stack for debugging
   */
  getStack(): readonly NavigationState[] {
    return [...this.stack];
  }

  /**
   * Check if we can navigate back
   */
  canGoBack(): boolean {
    // Can go back if there's more than one item in stack
    // or if we're not on a hub screen (will navigate to parent)
    if (this.stack.length > 1) return true;
    
    const current = this.getCurrentScreen();
    if (!current) return false;
    
    return !HUB_SCREENS.has(current);
  }

  /**
   * Navigate to a new screen
   */
  navigateTo(screen: AppScreen, options: NavigationOptions = {}): void {
    const { replace = false, skipHistory = false } = options;
    
    const state: NavigationState = {
      screen,
      timestamp: Date.now()
    };

    if (!skipHistory && typeof window !== 'undefined') {
      // Update browser history
      const url = this.getUrlForScreen(screen);
      
      if (replace) {
        window.history.replaceState(state, '', url);
        
        // Update stack (replace last entry)
        if (this.stack.length > 0) {
          this.stack[this.stack.length - 1] = state;
        } else {
          this.stack.push(state);
        }
      } else {
        window.history.pushState(state, '', url);
        
        // Add to stack
        this.stack.push(state);
      }
    } else if (!skipHistory) {
      // No browser history available, just update stack
      if (replace && this.stack.length > 0) {
        this.stack[this.stack.length - 1] = state;
      } else {
        this.stack.push(state);
      }
    }

    // Notify listeners
    this.notify(screen);
  }

  /**
   * Navigate back
   */
  goBack(): void {
    if (this.stack.length <= 1) {
      // At the bottom of stack, try to use logical parent
      const current = this.getCurrentScreen();
      if (current && SCREEN_PARENTS[current]) {
        this.navigateTo(SCREEN_PARENTS[current]!);
        return;
      }
      
      // On a hub screen with no stack, let browser handle it (will exit app)
      if (typeof window !== 'undefined' && current && HUB_SCREENS.has(current)) {
        window.history.back();
      }
      return;
    }

    // Remove current screen from stack
    this.stack.pop();
    
    // Navigate to previous screen
    const previous = this.stack[this.stack.length - 1];
    
    if (typeof window !== 'undefined' && !this.isHandlingPopState) {
      // Let browser history handle it
      window.history.back();
    } else {
      // Directly notify (we're already handling popstate)
      this.notify(previous.screen);
    }
  }

  /**
   * Handle browser popstate event
   */
  handlePopState(event: PopStateEvent): void {
    this.isHandlingPopState = true;
    
    try {
      const state = event.state as NavigationState | null;
      
      if (state?.screen) {
        // Validate screen
        if (this.isValidScreen(state.screen)) {
          // Sync our stack with history position
          this.syncStackWithHistory(state.screen);
          
          // Notify listeners
          this.notify(state.screen);
        } else {
          // Invalid screen, navigate to home
          console.warn('Invalid screen in history:', state.screen);
          this.navigateTo('home', { replace: true });
        }
      } else {
        // No state in history, navigate to home
        this.navigateTo('home', { replace: true });
      }
    } finally {
      this.isHandlingPopState = false;
    }
  }

  /**
   * Sync internal stack with history position
   */
  private syncStackWithHistory(screen: AppScreen): void {
    // Find the screen in our stack
    const index = this.stack.findIndex(s => s.screen === screen);
    
    if (index !== -1) {
      // Remove everything after this point
      this.stack = this.stack.slice(0, index + 1);
    } else {
      // Screen not in stack (shouldn't happen), rebuild
      this.stack = [{ screen, timestamp: Date.now() }];
    }
  }

  /**
   * Initialize history state (call on app mount)
   */
  initializeHistory(initialScreen: AppScreen): void {
    if (typeof window === 'undefined') return;

    const currentState = window.history.state;
    
    if (!currentState?.screen) {
      // No history state, initialize with current screen
      const state: NavigationState = {
        screen: initialScreen,
        timestamp: Date.now()
      };
      
      window.history.replaceState(state, '', this.getUrlForScreen(initialScreen));
      this.stack = [state];
    } else {
      // History state exists, sync our stack
      this.syncStackWithHistory(currentState.screen);
    }
  }

  /**
   * Clear navigation stack (e.g., on logout)
   */
  clearStack(): void {
    this.stack = [];
  }

  /**
   * Reset navigation to initial screen
   */
  reset(screen: AppScreen = 'home'): void {
    this.clearStack();
    this.navigateTo(screen, { replace: true });
  }

  /**
   * Get URL for a screen (for future deep linking support)
   */
  private getUrlForScreen(screen: AppScreen): string {
    // For now, use hash-based URLs for debugging
    // Can be enhanced to query params or path-based later
    return `#${screen}`;
  }

  /**
   * Validate if a screen value is valid
   */
  private isValidScreen(screen: string): screen is AppScreen {
    const validScreens: AppScreen[] = [
      'learn', 'home', 'call', 'profile', 'ai-chatbot', 'word-meaning',
      'word-games', 'sentence-builder', 'reading-comprehension', 'story-creator', 'phonics',
      'voice-settings', 'fix-grammar', 'roleplay', 'report', 'settings',
      'personal-info', 'english-level', 'native-language', 'alarm-settings', 'leaderboard',
      'call-doraemon', 'call-shinchan', 'call-spiderman', 'call-virat-kohli',
      'call-shashi-tharoor', 'call-fallback', 'call-feedback', 'audiobook',
      'stories', 'stories-view-more', 'video-recommendations', 'membership', 'membership-manage',
      'membership-profile', 'payment', 'payment-success', 'customer-support',
      'quiz-generator', 'all-ai-calls', 'all-human-calls', 'interactive-video-learning'
    ];
    
    return validScreens.includes(screen as AppScreen);
  }

  /**
   * Get parent screen for a given screen
   */
  getParentScreen(screen: AppScreen): AppScreen | null {
    return SCREEN_PARENTS[screen] || null;
  }

  /**
   * Check if a screen is a hub screen
   */
  isHubScreen(screen: AppScreen): boolean {
    return HUB_SCREENS.has(screen);
  }
}

// Export singleton instance
export const navigationService = new NavigationService();

// Export types
export type { NavigationState, NavigationOptions };
