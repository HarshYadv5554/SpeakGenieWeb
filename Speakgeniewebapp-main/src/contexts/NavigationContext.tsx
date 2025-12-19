/**
 * Navigation Context
 * 
 * Provides navigation functionality to all components via React Context.
 * Integrates with navigationService to sync browser history with app state.
 */

import React, { createContext, useContext, useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { navigationService } from '../services/navigationService';
import type { AppScreen } from '../services/navigationService';

interface NavigationContextValue {
  currentScreen: AppScreen;
  previousScreen: AppScreen | null;
  navigateTo: (screen: AppScreen, options?: { replace?: boolean }) => void;
  goBack: () => void;
  canGoBack: () => boolean;
  setPreviousScreen: (screen: AppScreen) => void; // For special cases like voice-settings
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

interface NavigationProviderProps {
  children: React.ReactNode;
  initialScreen?: AppScreen;
  onScreenChange?: (screen: AppScreen) => void;
}

export function NavigationProvider({
  children,
  initialScreen = 'home',
  onScreenChange
}: NavigationProviderProps) {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>(initialScreen);
  const [previousScreen, setPreviousScreenState] = useState<AppScreen | null>(null);
  const isInitialized = useRef(false);

  // Initialize history on mount
  useEffect(() => {
    if (!isInitialized.current) {
      navigationService.initializeHistory(initialScreen);
      isInitialized.current = true;
    }
  }, [initialScreen]);

  // Subscribe to navigation changes
  useEffect(() => {
    const unsubscribe = navigationService.subscribe((screen: AppScreen) => {
      setCurrentScreen(screen);

      // Call external handler if provided
      if (onScreenChange) {
        onScreenChange(screen);
      }
    });

    return unsubscribe;
  }, [onScreenChange]);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      navigationService.handlePopState(event);
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Navigation functions
  const navigateTo = useCallback((screen: AppScreen, options?: { replace?: boolean }) => {
    // Store previous screen before navigation
    const current = navigationService.getCurrentScreen();
    if (current && current !== screen) {
      setPreviousScreenState(current);
    }

    navigationService.navigateTo(screen, options);
  }, []);

  const goBack = useCallback(() => {
    navigationService.goBack();
  }, []);

  const canGoBack = useCallback(() => {
    return navigationService.canGoBack();
  }, []);

  const setPreviousScreen = useCallback((screen: AppScreen) => {
    setPreviousScreenState(screen);
  }, []);

  // Memoize context value to prevent unnecessary re-renders
  const value = useMemo<NavigationContextValue>(() => ({
    currentScreen,
    previousScreen,
    navigateTo,
    goBack,
    canGoBack,
    setPreviousScreen
  }), [currentScreen, previousScreen, navigateTo, goBack, canGoBack, setPreviousScreen]);

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
}

/**
 * Hook to access navigation context
 */
export function useNavigation(): NavigationContextValue {
  const context = useContext(NavigationContext);

  if (!context) {
    throw new Error('useNavigation must be used within NavigationProvider');
  }

  return context;
}

// Export context for advanced use cases
export { NavigationContext };
