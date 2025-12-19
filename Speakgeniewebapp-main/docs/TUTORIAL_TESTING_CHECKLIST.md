# Tutorial System - Testing & Deployment Checklist

## 🧪 Pre-Deployment Testing

### Unit Testing
- [ ] Test `tutorialService.getTutorialState()`
- [ ] Test `tutorialService.updateTutorialState()`
- [ ] Test `tutorialService.markSectionComplete()`
- [ ] Test `tutorialService.markSectionSkipped()`
- [ ] Test `tutorialService.resetTutorial()`
- [ ] Test `tutorialAnalytics.trackEvent()`
- [ ] Test `useTutorialRef()` hook
- [ ] Test `useTutorialTrigger()` hook

### Integration Testing
- [ ] Create new test account (< 7 days old)
- [ ] Verify tutorial auto-triggers on HomeScreen
- [ ] Complete entire home tutorial flow
- [ ] Test "Skip Tutorial" functionality
- [ ] Test "Back" button navigation
- [ ] Test "Continue" button progression
- [ ] Verify tutorial state saves to Firebase
- [ ] Close app and verify resume works
- [ ] Test with account > 7 days old (should not trigger)
- [ ] Test with completed tutorial status (should not trigger)

### UI/UX Testing
- [ ] Test on mobile device (< 640px)
- [ ] Test on tablet (640px - 1024px)
- [ ] Test on desktop (> 1024px)
- [ ] Verify spotlight highlights correct elements
- [ ] Verify tooltips position correctly
- [ ] Verify arrows point in correct direction
- [ ] Test dark mode appearance
- [ ] Test light mode appearance
- [ ] Verify animations work smoothly
- [ ] Test on iOS Safari
- [ ] Test on Android Chrome
- [ ] Test on desktop browsers

### Edge Cases
- [ ] Test with missing element (should fallback gracefully)
- [ ] Test with slow network (verify loading states)
- [ ] Test with offline mode (verify local storage)
- [ ] Test switching tabs mid-tutorial (should pause)
- [ ] Test navigating away and back (should resume)
- [ ] Test rapid clicking "Continue" button
- [ ] Test skipping then restarting tutorial
- [ ] Test with RTL language (if applicable)

### Analytics Testing
- [ ] Open browser console
- [ ] Complete a tutorial step
- [ ] Verify `tutorial_step_shown` event logged
- [ ] Verify `tutorial_step_completed` event logged
- [ ] Skip a tutorial
- [ ] Verify `tutorial_skipped` event logged
- [ ] Complete entire tutorial
- [ ] Verify `tutorial_done` event logged
- [ ] Check `tutorialAnalytics.getStoredEvents()` in console
- [ ] Verify events persist in localStorage

## 🔧 Firebase Configuration

### Firestore Setup
- [ ] Create `tutorial_state` collection in Firestore
- [ ] Add security rules for user-only access
- [ ] Test read access with authenticated user
- [ ] Test write access with authenticated user
- [ ] Test access denial for other users
- [ ] Verify indexes are created (if any warnings)

### Security Rules (Add to Firestore Rules)
```javascript
match /tutorial_state/{userId} {
  allow read, write: if request.auth != null && request.auth.uid == userId;
}
```

## ⚙️ Environment Configuration

### Development
- [ ] Add to `.env.development`:
```
VITE_ANALYTICS_ENDPOINT=http://localhost:3000/api
```

### Staging
- [ ] Add to `.env.staging`:
```
VITE_ANALYTICS_ENDPOINT=https://staging-api.speakgenie.com/api
```

### Production
- [ ] Add to `.env.production`:
```
VITE_ANALYTICS_ENDPOINT=https://api.speakgenie.com/api
```

## 📊 Analytics Dashboard Setup

### If Using Google Analytics
- [ ] Verify gtag is loaded
- [ ] Check Events in Google Analytics Real-Time
- [ ] Create custom event definitions for tutorial events
- [ ] Set up conversion goals

### If Using Custom Backend
- [ ] Implement `/api/analytics/tutorial` endpoint
- [ ] Test POST requests from frontend
- [ ] Verify data storage in database
- [ ] Create analytics dashboard queries

## 🚀 Deployment Steps

### Step 1: Code Review
- [ ] Review all tutorial files
- [ ] Check for console.log statements (remove for prod)
- [ ] Verify TypeScript compilation
- [ ] Run linter
- [ ] Fix all warnings

### Step 2: Build
- [ ] Run `npm run build`
- [ ] Check build output for errors
- [ ] Verify bundle size is acceptable
- [ ] Test production build locally

### Step 3: Deploy to Staging
- [ ] Deploy to staging environment
- [ ] Test entire tutorial flow
- [ ] Verify Firebase connection
- [ ] Check analytics events
- [ ] Test on multiple devices

### Step 4: QA Sign-off
- [ ] Product team review
- [ ] Design team review
- [ ] QA team approval
- [ ] Stakeholder demo

### Step 5: Production Deploy
- [ ] Deploy to production
- [ ] Monitor error logs
- [ ] Check Firebase usage
- [ ] Verify analytics data
- [ ] Test with real users

### Step 6: Post-Deploy Monitoring
- [ ] Monitor tutorial completion rates
- [ ] Check for error spikes
- [ ] Review user feedback
- [ ] Track skip rates
- [ ] Analyze drop-off points

## 📈 Success Metrics to Track

### Week 1
- [ ] Tutorial completion rate
- [ ] Average time to complete
- [ ] Skip rate
- [ ] Most skipped steps
- [ ] Resume rate

### Week 2-4
- [ ] Feature usage increase (calls, stories, etc.)
- [ ] User retention improvement
- [ ] Support ticket reduction
- [ ] User satisfaction scores

### Month 1-3
- [ ] Long-term engagement metrics
- [ ] Correlation between tutorial completion and retention
- [ ] A/B test results (if running tests)

## 🐛 Known Issues / Limitations

### Current Limitations
- [ ] Tutorial only available in English
- [ ] No keyboard navigation support
- [ ] Cannot customize tutorial per user segment
- [ ] No video tutorial embeds (planned for future)

### Planned Improvements
- [ ] Multi-language support
- [ ] Voice-guided tutorials
- [ ] Adaptive tutorial based on user behavior
- [ ] Tutorial replay option in settings

## 🆘 Rollback Plan

### If Issues Arise:
1. [ ] Disable tutorial auto-trigger with feature flag
2. [ ] Revert App.tsx changes if needed
3. [ ] Monitor Firebase for issues
4. [ ] Check error tracking dashboard
5. [ ] Communicate with users if needed

### Feature Flag (if implemented):
```typescript
const TUTORIAL_ENABLED = import.meta.env.VITE_TUTORIAL_ENABLED === 'true';

if (TUTORIAL_ENABLED) {
  useTutorialTrigger('home_tutorial');
}
```

## 📞 Support Contacts

### Internal
- **Developer**: [Your Name]
- **Product Manager**: [PM Name]
- **QA Lead**: [QA Name]
- **DevOps**: [DevOps Name]

### External
- **Firebase Support**: [Link]
- **Analytics Support**: [Link]

## ✅ Final Pre-Launch Checklist

- [ ] All unit tests passing
- [ ] All integration tests passing
- [ ] UI/UX approved
- [ ] Analytics configured
- [ ] Firebase rules deployed
- [ ] Documentation complete
- [ ] Training materials ready (if needed)
- [ ] Rollback plan documented
- [ ] Monitoring dashboards set up
- [ ] Stakeholder approval received

## 🎉 Launch Day Tasks

- [ ] Deploy to production
- [ ] Enable tutorial feature flag
- [ ] Monitor real-time analytics
- [ ] Watch error logs
- [ ] Be available for hot fixes
- [ ] Collect initial user feedback
- [ ] Celebrate successful launch! 🎊

---

**Last Updated**: November 30, 2025
**Status**: Ready for Testing
**Next Step**: Begin manual QA testing
