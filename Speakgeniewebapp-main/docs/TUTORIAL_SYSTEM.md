# First-Time User Interactive Tutorial System

## Overview

The SpeakGenie tutorial system provides an interactive, game-style walkthrough for new users. It uses spotlight highlights, tooltips, arrows, and tap guidance to introduce users to key features.

**Storage:** Tutorial state is stored in the `tutorialState` field of the user's document (`users/{userId}/tutorialState`), with localStorage as fallback for offline access.

## Features

- ✨ **Spotlight Highlighting** - Dims background and highlights specific UI elements
- 💬 **Tooltips** - Contextual messages with customizable positioning
- ➡️ **Arrows** - Visual pointers to guide attention
- 👆 **Tap Guidance** - Require users to interact with specific elements
- 📊 **Progress Tracking** - Save tutorial state and resume later
- 📈 **Analytics** - Track tutorial interactions and completion
- 🎯 **Auto-trigger** - Show tutorial for eligible users (account < 7 days OR incomplete tutorials)

## Architecture

```
src/
├── types/
│   └── tutorial.ts                 # TypeScript interfaces and types
├── contexts/
│   └── TutorialContext.tsx         # Global state management
├── components/
│   └── TutorialOverlay.tsx         # Main overlay component
├── hooks/
│   └── useTutorial.ts              # Custom hooks for easy integration
├── services/
│   ├── tutorialService.ts          # Backend API integration
│   └── tutorialAnalytics.ts        # Analytics tracking
└── config/
    └── tutorialConfig.ts           # Tutorial step configurations
```

## Getting Started

### 1. Setup (Already Done)

The tutorial system is already integrated into the app via `TutorialProvider` in `App.tsx`:

```tsx
<TutorialProvider>
  <AppContent />
  <TutorialOverlay />
</TutorialProvider>
```

### 2. Using in Components

#### Register Elements for Highlighting

Use the `useTutorialRef` hook to register elements:

```tsx
import { useTutorialRef } from '../../hooks/useTutorial';

function MyComponent() {
  const myElementRef = useTutorialRef('my-element-id');
  
  return (
    <button ref={myElementRef as React.RefObject<HTMLButtonElement>}>
      Click Me
    </button>
  );
}
```

#### Trigger Tutorial

Use the `useTutorialTrigger` hook to auto-start tutorials:

```tsx
import { useTutorialTrigger } from '../../hooks/useTutorial';

function HomeScreen() {
  // Automatically start home tutorial for eligible users
  useTutorialTrigger('home_tutorial');
  
  return <div>...</div>;
}
```

#### Manual Control

Use the `useTutorial` context directly for advanced control:

```tsx
import { useTutorial } from '../../contexts/TutorialContext';

function MyComponent() {
  const {
    startTutorial,
    nextStep,
    skipTutorial,
    isActive,
    currentStepIndex
  } = useTutorial();
  
  return (
    <button onClick={() => startTutorial('home_tutorial')}>
      Start Tutorial
    </button>
  );
}
```

## Tutorial Configuration

### Creating Tutorial Steps

Define tutorial steps in `src/config/tutorialConfig.ts`:

```tsx
export const myTutorialConfig: TutorialConfig = {
  section: 'my_tutorial',
  welcomeMessage: 'Welcome! Let me show you around.',
  completionMessage: 'Great job! You\'re all set.',
  showProgressBar: true,
  allowSkip: true,
  resumeEnabled: true,
  steps: [
    {
      id: 'step_1',
      section: 'my_tutorial',
      type: 'spotlight',
      elementRef: 'my-button',
      title: 'This is a Button',
      message: 'Click this button to perform an action.',
      tooltipPosition: 'bottom',
      arrowDirection: 'up',
      highlightPadding: 10
    },
    {
      id: 'step_2',
      section: 'my_tutorial',
      type: 'tap_guidance',
      elementRef: 'next-button',
      title: 'Try It!',
      message: 'Tap the highlighted button to continue.',
      tooltipPosition: 'top',
      requiresInteraction: true
    }
  ]
};
```

### Step Types

- **`spotlight`** - Highlight an element with a dark overlay
- **`tooltip`** - Show a message without highlighting
- **`arrow`** - Point to an element with an animated arrow
- **`tap_guidance`** - Require user to tap the highlighted element

### Tooltip Positions

- `top`, `bottom`, `left`, `right`, `center`

### Arrow Directions

- `up`, `down`, `left`, `right`

## Tutorial State Management

### Backend Storage

Tutorial state is stored in the user's Firestore document as a field (`users/{userId}/tutorialState`):

```typescript
// User document structure
{
  firstName: "John",
  phoneNumber: "+1234567890",
  // ... other user fields
  tutorialState: {
    home_tutorial: 'completed',
    peer_call_tutorial: 'not_started',
    story_tutorial: 'in_progress',
    ai_call_tutorial: 'skipped',
    currentStep: 'home_step_3',
    lastUpdated: '2025-11-30T...'
  }
}
```

**Fallback:** If Firestore is unavailable or permissions are missing, the tutorial state is stored in localStorage with key `tutorial_state_{userId}`.

### Status Values

- `not_started` - Tutorial not yet begun
- `in_progress` - Currently in progress
- `completed` - Successfully finished
- `skipped` - User skipped the tutorial

### API Methods

```typescript
// Get tutorial state
const state = await tutorialService.getTutorialState(userId);

// Update state
await tutorialService.updateTutorialState(userId, {
  home_tutorial: 'in_progress',
  currentStep: 'step_2'
});

// Mark complete
await tutorialService.markSectionComplete(userId, 'home_tutorial');

// Mark skipped
await tutorialService.markSectionSkipped(userId, 'home_tutorial');

// Reset (for testing)
await tutorialService.resetTutorial(userId);
```

## User Eligibility

A user is eligible for tutorials if:

1. **Account age < 7 days** OR
2. **Any tutorial status != `completed` or `skipped`**

The system automatically checks eligibility and shows tutorials accordingly.

## Analytics

### Tracked Events

- `tutorial_step_shown` - When a step is displayed
- `tutorial_step_completed` - When a step is completed
- `tutorial_skipped` - When user skips
- `tutorial_done` - When tutorial completes
- `tutorial_resumed` - When user resumes
- `first_story_open` - First time opening a story
- `first_peer_call_join` - First peer call
- `first_ai_call` - First AI call

### Usage

```typescript
import { tutorialAnalytics } from '../services/tutorialAnalytics';

// Track custom milestone
tutorialAnalytics.trackMilestone('first_story_open', userId);

// Get stored events (debugging)
const events = tutorialAnalytics.getStoredEvents();
```

## Customization

### Styling

The tutorial overlay uses Tailwind CSS and can be customized in `TutorialOverlay.tsx`:

- Spotlight color: `rgba(0, 0, 0, 0.75)` (dark overlay)
- Highlight glow: `rgba(39, 205, 124, 0.5)` (green)
- Tooltip: `bg-white dark:bg-gray-800`

### Animation

Animations are defined with CSS classes:

- `animate-pulse` - Highlight pulsing
- `animate-bounce` - Arrow bouncing
- `animate-fade-in` - Tooltip fade in

### Timing

```typescript
// Auto-progress delay
autoProgressDelay: 3000 // 3 seconds

// Scroll behavior
element.scrollIntoView({ 
  behavior: 'smooth', 
  block: 'center' 
});
```

## Tutorial Flow Examples

### Home Screen Tutorial

1. Welcome overlay
2. Profile avatar highlight
3. XP progress explanation
4. Gems & PRO badge
5. Peer Calls shortcut
6. Stories shortcut
7. AI Calls shortcut
8. Audio Stories section
9. Practice with Humans section
10. Practice with AI section
11. Bottom navigation tabs (Home, Learn, Call, Profile)
12. Completion message

### Peer Call Tutorial

1. Navigate to peer call screen
2. Highlight "Join & Start Call" button
3. Require user to tap (tap guidance)
4. Return to home screen
5. Completion

## Best Practices

### 1. Keep Steps Short

Each step should focus on ONE element or concept.

❌ Bad:
```typescript
message: 'This is your profile where you can change settings, view progress, and manage your account.'
```

✅ Good:
```typescript
message: 'Tap here to view your profile and settings.'
```

### 2. Use Clear Element References

Always use descriptive reference keys:

❌ Bad: `elementRef: 'btn1'`

✅ Good: `elementRef: 'peer-calls-shortcut'`

### 3. Test on Different Screen Sizes

Ensure tooltips position correctly on:
- Mobile (< 640px)
- Tablet (640px - 1024px)
- Desktop (> 1024px)

### 4. Handle Missing Elements

The system gracefully handles missing elements:

```typescript
if (!element && currentStep.elementSelector) {
  element = document.querySelector(currentStep.elementSelector);
}
```

### 5. Progressive Disclosure

Show advanced features later in the tutorial:

1. Start with core features (Calls, Stories)
2. Then show secondary features (Leaderboard, Settings)
3. End with tips and tricks

## Troubleshooting

### Tutorial Not Showing

1. Check user eligibility:
```typescript
const { isTutorialEligible } = useTutorial();
console.log('Eligible:', isTutorialEligible);
```

2. Check tutorial state:
```typescript
const status = getTutorialStatus('home_tutorial');
console.log('Status:', status);
```

3. Verify element registration:
```typescript
const element = getElementByRef('my-element');
console.log('Element found:', !!element);
```

### Element Not Highlighting

1. Ensure ref is attached:
```tsx
<button ref={myRef as React.RefObject<HTMLButtonElement>}>
```

2. Check element is in DOM:
```typescript
console.log(document.querySelector('[data-tutorial-id="my-id"]'));
```

3. Verify timing (element may not be rendered yet):
```typescript
useTutorialTrigger('home_tutorial', isDataLoaded);
```

### Tooltip Positioning Issues

Adjust tooltip position in config:

```typescript
tooltipPosition: 'top', // Try different positions
highlightPadding: 20,   // Increase padding
```

## Testing

### Manual Testing

1. Reset tutorial state:
```typescript
await tutorialService.resetTutorial(userId);
```

2. Clear local storage:
```javascript
localStorage.removeItem('tutorial_analytics_events');
```

3. Create test account with recent creation date

### Automated Testing

```typescript
// Test tutorial trigger
it('should start tutorial for new users', () => {
  const { result } = renderHook(() => useTutorial());
  act(() => {
    result.current.startTutorial('home_tutorial');
  });
  expect(result.current.isActive).toBe(true);
});
```

## Performance

### Lazy Loading

Tutorial components are loaded on-demand:

```typescript
const TutorialOverlay = lazy(() => import('./components/TutorialOverlay'));
```

### Memory Management

Element refs are cleaned up automatically:

```typescript
useEffect(() => {
  registerElementRef(refKey, element);
  return () => registerElementRef(refKey, null);
}, [refKey]);
```

## Future Enhancements

### Planned Features

- [ ] Video tutorials embedded in steps
- [ ] Voice-guided tutorials (TTS)
- [ ] Adaptive tutorials based on user behavior
- [ ] A/B testing different tutorial flows
- [ ] Gamification (badges for completing tutorials)
- [ ] Multi-language support
- [ ] Keyboard navigation support
- [ ] Tutorial replay from settings

### Extensibility

Add new tutorial sections by:

1. Define config in `tutorialConfig.ts`
2. Add section to `TutorialSection` type
3. Update default state in `tutorialService.ts`
4. Add trigger in component

## Support

For issues or questions:
- Check existing tutorial configs in `src/config/tutorialConfig.ts`
- Review HomeScreen integration for examples
- Consult this README for API details

## License

Part of SpeakGenie application. All rights reserved.
