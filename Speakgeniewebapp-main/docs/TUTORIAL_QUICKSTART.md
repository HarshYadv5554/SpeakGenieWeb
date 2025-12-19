# Tutorial System - Quick Start Guide

## ✅ What's Been Implemented

The First-Time User Interactive Tutorial system is now fully integrated into SpeakGenie. Here's what's ready to use:

### Core Components

✅ **TutorialContext** - Global state management for tutorials
✅ **TutorialOverlay** - Interactive overlay with spotlight, tooltips, and arrows
✅ **Tutorial Services** - Backend integration with Firestore
✅ **Analytics** - Track tutorial interactions and milestones
✅ **HomeScreen Integration** - Complete tutorial for the home screen

### Files Created

```
src/
├── types/tutorial.ts                    # TypeScript types
├── contexts/TutorialContext.tsx         # State management
├── components/TutorialOverlay.tsx       # Main UI component
├── hooks/useTutorial.ts                 # Helper hooks
├── services/
│   ├── tutorialService.ts              # Backend API
│   └── tutorialAnalytics.ts            # Analytics tracking
├── config/tutorialConfig.ts            # Tutorial definitions
└── documentation/TUTORIAL_SYSTEM.md    # Full documentation
```

### Integration Points

✅ App.tsx - TutorialProvider wraps the app
✅ HomeScreen.tsx - Elements registered with tutorial refs
✅ BottomNavigation.tsx - Added data attributes for targeting

## 🚀 How to Use

### For New Users

The tutorial will automatically trigger when:
- User account is less than 7 days old
- OR any tutorial section is incomplete

No additional setup needed!

### Manual Testing

To test the tutorial system:

1. **Reset your tutorial state** (in browser console):
```javascript
// Get your user ID from Firebase Auth
const userId = 'your-user-id';

// Import the service
import { tutorialService } from './services/tutorialService';

// Reset
await tutorialService.resetTutorial(userId);

// Reload the page
location.reload();
```

2. **Or create a new test account** - tutorials will auto-trigger

3. **Or use the tutorial context manually**:
```tsx
const { startTutorial } = useTutorial();
startTutorial('home_tutorial');
```

## 📋 Tutorial Sections Available

### 1. Home Tutorial ✅ IMPLEMENTED
- Welcome message
- Profile avatar
- XP progress bar
- Gems & PRO badge
- Peer Calls shortcut
- Stories shortcut
- AI Calls shortcut
- Audio Stories section
- Practice with Humans
- Practice with AI
- Bottom navigation

### 2. Peer Call Tutorial ✅ CONFIGURED
- Join & Start Call button

### 3. Story Tutorial ✅ CONFIGURED
- First story card

### 4. AI Call Tutorial ✅ CONFIGURED
- Doraemon character
- Spider-Man character

### 5-6. Learn & Profile Tutorials
- Configured but need screen integration

## 🎯 Next Steps

### To Add Tutorial to a New Screen:

1. **Import the hooks**:
```tsx
import { useTutorialRef, useTutorialTrigger } from '../../hooks/useTutorial';
```

2. **Register elements**:
```tsx
const myElementRef = useTutorialRef('my-element-key');

return (
  <button ref={myElementRef as React.RefObject<HTMLButtonElement>}>
    Click Me
  </button>
);
```

3. **Trigger the tutorial**:
```tsx
useTutorialTrigger('my_tutorial_section');
```

4. **Configure steps** in `src/config/tutorialConfig.ts`

## 🎨 Customization

### Change Highlight Color

Edit `TutorialOverlay.tsx`:
```tsx
boxShadow: '0 0 0 4px rgba(39, 205, 124, 0.5)' // Green
// Change to:
boxShadow: '0 0 0 4px rgba(59, 130, 246, 0.5)' // Blue
```

### Adjust Tutorial Messages

Edit `src/config/tutorialConfig.ts`:
```tsx
{
  id: 'home_welcome',
  message: 'Your custom welcome message here!',
  ...
}
```

### Enable/Disable Skipping

In tutorial config:
```tsx
{
  section: 'home_tutorial',
  allowSkip: false, // Users cannot skip
  ...
}
```

## 📊 Analytics Dashboard

View tutorial analytics in browser console:

```javascript
import { tutorialAnalytics } from './services/tutorialAnalytics';

// Get all stored events
const events = tutorialAnalytics.getStoredEvents();
console.table(events);

// Clear events
tutorialAnalytics.clearStoredEvents();
```

## 🔧 Configuration

### Backend Environment Variables

Add to `.env`:
```
VITE_ANALYTICS_ENDPOINT=https://your-analytics-api.com
```

### Firebase Rules

Update Firestore rules to allow tutorial_state access:

```javascript
match /tutorial_state/{userId} {
  allow read, write: if request.auth != null && request.auth.uid == userId;
}
```

## 🐛 Troubleshooting

### Tutorial Not Showing?

1. **Check eligibility**:
```tsx
const { isTutorialEligible } = useTutorial();
console.log('Eligible:', isTutorialEligible);
```

2. **Check account age**:
```javascript
const creationTime = firebase.auth().currentUser.metadata.creationTime;
const ageDays = (Date.now() - new Date(creationTime)) / (1000*60*60*24);
console.log('Account age:', ageDays, 'days');
```

3. **Check tutorial state**:
```tsx
const { getTutorialStatus } = useTutorial();
console.log('Status:', getTutorialStatus('home_tutorial'));
```

### Element Not Highlighting?

1. Verify ref is attached correctly
2. Check element is rendered (not conditionally hidden)
3. Try using data attribute instead:
```tsx
<button data-tutorial-id="my-button">Click</button>
```

### Tooltip Positioned Incorrectly?

Adjust position in config:
```tsx
tooltipPosition: 'top', // Try: 'bottom', 'left', 'right', 'center'
```

## 📱 Mobile Testing

Test on different screen sizes:
- Mobile: 375px width
- Tablet: 768px width
- Desktop: 1440px width

The tutorial automatically adapts to screen size.

## 🎓 Best Practices

### DO ✅
- Keep messages short (1-2 sentences)
- Use clear, actionable language
- Test on multiple devices
- Provide skip option
- Track completion rates

### DON'T ❌
- Overload users with too many steps
- Use technical jargon
- Block critical functionality
- Make tutorials mandatory for all users
- Skip testing edge cases

## 📞 Support

- **Full Documentation**: `documentation/TUTORIAL_SYSTEM.md`
- **Example Integration**: `src/components/screens/HomeScreen.tsx`
- **Tutorial Config**: `src/config/tutorialConfig.ts`

## 🎉 Summary

The tutorial system is **production-ready** and will automatically guide new users through SpeakGenie's features. It includes:

- ✅ Automatic triggering for eligible users
- ✅ Beautiful spotlight UI with animations
- ✅ Backend state persistence
- ✅ Analytics tracking
- ✅ Resume functionality
- ✅ Mobile-responsive design
- ✅ Dark mode support
- ✅ Skip and navigation controls

**The tutorial will appear automatically for new users when they open the app!**
