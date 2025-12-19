# Browser Back Button Support Implementation

## Overview

This document describes the implementation of proper browser back button support for the SpeakGenie web app. The solution integrates the native History API with the existing React state machine, enabling users to navigate backward through their in-app journey using browser controls (back button, swipe gestures, keyboard shortcuts) without using React Router.

## Architecture

### Core Components

1. **`navigationService.ts`** - Singleton service managing the navigation stack and browser history integration
2. **`NavigationContext.tsx`** - React Context providing navigation functions app-wide
3. **`App.tsx`** - Updated to use NavigationProvider and replace state-based navigation

### How It Works

#### Navigation Stack Management

The `navigationService` maintains an internal stack of visited screens:

```typescript
interface NavigationState {
  screen: AppScreen;
  timestamp: number;
  metadata?: Record<string, unknown>;
}
```

Each navigation action (`navigateTo`) adds to this stack and syncs with browser history using `window.history.pushState`.

#### Browser History Sync

**Forward Navigation:**
- When `navigateTo(screen)` is called:
  1. Creates a `NavigationState` object
  2. Calls `window.history.pushState(state, '', url)`
  3. Adds state to internal stack
  4. Notifies React components via subscription

**Back Navigation:**
- When user presses browser back:
  1. Browser fires `popstate` event
  2. `navigationService.handlePopState()` processes the event
  3. Syncs internal stack with history position
  4. Notifies React components to update UI

**Special Cases:**
- Uses `replaceState` for auth/onboarding completion to prevent returning
- Implements logical parent fallback when stack is empty
- Validates screen values from history state

## Usage

### In Components

Screens can now use the navigation context instead of props:

```typescript
import { useNavigation } from '../../contexts/NavigationContext';

const MyScreen = ({ onBack }) => {
  const { goBack, navigateTo, canGoBack } = useNavigation();
  
  const handleBack = () => {
    if (onBack) {
      onBack(); // Legacy support
    } else {
      goBack(); // Use context
    }
  };
  
  return (
    <button onClick={handleBack}>Back</button>
  );
};
```

### Navigation Functions

**`navigateTo(screen, options?)`**
- Navigate to a new screen
- Options:
  - `replace?: boolean` - Replace current history entry instead of pushing
  
```typescript
navigateTo('learn'); // Push new screen
navigateTo('home', { replace: true }); // Replace current
```

**`goBack()`**
- Navigate to previous screen in stack
- Falls back to logical parent if stack is empty
- Exits app on hub screens when appropriate

```typescript
goBack(); // Go to previous screen
```

**`canGoBack()`**
- Check if back navigation is available
- Useful for conditional UI rendering

```typescript
const showBackButton = canGoBack();
```

## Screen Hierarchy

The navigation service understands logical screen relationships:

### Hub Screens (Main Navigation)
- `home`
- `learn`
- `call`
- `profile`

### Parent-Child Relationships

```
home
├── stories
│   └── stories-view-more
├── audiobook
└── character calls (doraemon, shinchan, etc.)

learn
├── ai-chatbot
├── roleplay
├── word-meaning
├── fix-grammar
└── quiz-generator

profile
├── report
├── settings
│   ├── personal-info
│   ├── english-level
│   └── native-language
├── leaderboard
└── membership flows

call
├── all-ai-calls
└── all-human-calls
```

## Special Cases

### Voice Settings

Voice settings can be accessed from multiple screens. The app preserves the originating screen:

```typescript
// Before navigating to voice-settings
setPreviousScreen('roleplay');
navigateTo('voice-settings');

// In VoiceSettings component
<VoiceSettings onBack={() => 
  previousScreen ? navigateTo(previousScreen) : navigateTo('learn')
} />
```

### Auth & Onboarding

Auth and onboarding screens use `replace: true` to prevent users from navigating back into completed flows:

```typescript
// After onboarding completion
navigateTo('home', { replace: true });
```

### Membership Flow

`MembershipFlow` has internal state management for its sub-screens (plan, payment, success, manage). The flow handles its own navigation internally while respecting the external navigation context.

### Auto-Navigation

Some screens automatically navigate after completion:

```typescript
// CallFeedbackScreen navigates to home after feedback submission
// This is handled by the component's internal logic
```

## URL Scheme

Currently using hash-based URLs for debugging and future deep linking:

- `#home` - Home screen
- `#learn` - Learn screen
- `#ai-chatbot` - AI Chatbot
- etc.

### Future Enhancement: Deep Linking

The architecture supports full deep linking. To enable:

1. Update `getUrlForScreen()` in `navigationService.ts`
2. Add URL parsing on app initialization
3. Validate and restore screen state from URL parameters

Example:
```
/?screen=ai-chatbot
/?screen=call-doraemon
/?screen=stories&category=creativity
```

## Testing

### Manual Testing Checklist

- [ ] Browser back button navigates to previous screen
- [ ] Browser forward button works after going back
- [ ] Back button on hub screens exits app or shows toast
- [ ] Voice settings returns to correct originating screen
- [ ] Auth flow prevents back navigation after completion
- [ ] Onboarding flow prevents back navigation after completion
- [ ] Character call screens navigate back correctly
- [ ] Membership flow handles internal/external navigation
- [ ] Bottom navigation works with browser history
- [ ] Page refresh maintains or safely resets state
- [ ] Multiple tabs maintain independent history
- [ ] Invalid history states gracefully fallback to home

### Edge Cases Handled

1. **Empty History State** - Falls back to home screen
2. **Invalid Screen Value** - Validates and redirects to home
3. **Stack Desync** - Rebuilds stack from current position
4. **Logical Parents** - Uses parent mapping when stack is empty
5. **Auth State Changes** - Clears navigation on logout
6. **Multiple Tabs** - Each tab maintains independent history

## Migration Guide

### For Developers Adding New Screens

1. Add screen to `AppScreen` type in `navigationService.ts`
2. Add parent mapping in `SCREEN_PARENTS` if applicable
3. Use `navigateTo()` instead of `setCurrentScreen()`
4. Optionally use `useNavigation()` hook in component

### Legacy Prop Support

Components can accept both `onBack` props (legacy) and use `useNavigation()`:

```typescript
const MyScreen = ({ onBack }) => {
  const { goBack } = useNavigation();
  
  const handleBack = onBack || goBack;
  
  return <button onClick={handleBack}>Back</button>;
};
```

This ensures backward compatibility during gradual migration.

## Performance Considerations

- Navigation stack is kept in memory (lightweight)
- History API operations are synchronous
- No full page reloads
- Lazy-loaded screens remain lazy
- Minimal overhead on navigation events

## Browser Compatibility

Uses standard History API available in all modern browsers:
- Chrome/Edge 5+
- Firefox 4+
- Safari 5+
- All mobile browsers

## Limitations & Future Work

### Current Limitations

1. No persistence of navigation stack across full page reload
2. No URL-based deep linking (hash only for debugging)
3. No navigation state restoration after refresh
4. No analytics integration for navigation events

### Planned Enhancements

1. **Deep Linking Support**
   - Parse URL on load to restore specific screen
   - Handle external links to specific app screens
   - Share links to specific content

2. **Double-Back-to-Exit**
   - Mobile-like UX on hub screens
   - Show toast "Press back again to exit"
   - Timeout after 2 seconds

3. **Navigation Analytics**
   - Track navigation events (back, forward, direct)
   - Measure screen transition times
   - Identify navigation patterns

4. **State Persistence**
   - Save navigation stack to sessionStorage
   - Restore stack on page refresh
   - Preserve screen-specific state

5. **Navigation Guards**
   - Confirm navigation away from unsaved changes
   - Block navigation during async operations
   - Custom validation before screen transitions

## Troubleshooting

### Browser back doesn't work

**Check:**
- NavigationProvider is wrapping AppContent
- Navigation context is initialized
- popstate listener is attached

### Screen shows wrong content after back

**Check:**
- Screen state is properly reset in useEffect
- No stale closures capturing old state
- Component properly responds to currentScreen changes

### History gets out of sync

**Check:**
- Not mixing direct `window.history` calls with navigationService
- All navigation uses `navigateTo()` or `goBack()`
- No manual `setCurrentScreen()` calls remaining

## Support

For questions or issues:
1. Check this documentation
2. Review `navigationService.ts` implementation
3. Test in browser dev tools (Application → Storage → Session Storage)
4. Check console for navigation warnings

## Credits

Implemented by: GitHub Copilot  
Date: November 18, 2025  
Version: 1.0.0
