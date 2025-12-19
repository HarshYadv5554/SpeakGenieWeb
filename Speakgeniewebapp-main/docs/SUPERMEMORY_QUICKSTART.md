# 🚀 Supermemory Quick Start Guide

## Get Started in 5 Minutes

### Step 1: Get Your API Key (2 mins)

1. Visit **https://supermemory.ai/**
2. Click "Try for Free" or "Sign Up"
3. Navigate to Dashboard → API Keys
4. Copy your API key

**Free Tier Includes:**
- 1M tokens processed
- 10K search queries  
- Email support
- Perfect for testing!

### Step 2: Add to Environment Variables (1 min)

Create or update your `.env` file:

```env
VITE_SUPERMEMORY_API_KEY=sm_your_actual_api_key_here
VITE_SUPERMEMORY_BASE_URL=https://api.supermemory.ai/v1
```

**Important**: Restart your dev server after adding these!

### Step 3: Test the Dashboard (2 mins)

Add the Learner Dashboard to your app navigation:

```typescript
// In src/App.tsx, add to your renderScreen() switch:

case 'learner-dashboard':
  return <LearnerDashboard onBack={() => navigateTo('profile')} />;
```

Then navigate to the dashboard from your profile or settings:

```typescript
// Add a button somewhere in your app:
<button onClick={() => navigateTo('learner-dashboard')}>
  View Learning Dashboard
</button>
```

### Step 4: Use Memory-Enhanced AI Calls

Replace standard AI call with memory-enhanced version:

```typescript
// Before:
<AICallScreen characterId="doraemon" onBack={...} />

// After:
<AICallScreenWithMemory characterId="doraemon" onBack={...} />
```

### Step 5: Test It! 🎉

1. Start your app: `npm run dev`
2. Complete an AI call with a character
3. Navigate to the Learner Dashboard
4. See your learning data tracked!

## 📊 What You'll See

After a few AI calls, you'll see:
- **Vocabulary Growth**: Words learned automatically tracked
- **Confidence Metrics**: Speaking confidence measured
- **Progress Reports**: Weekly/monthly summaries
- **Personalized Challenges**: Custom goals generated
- **Conversation History**: AI remembers past chats!

## 🛠️ Common Issues

### "API Key Invalid"
- Double-check your API key in `.env`
- Make sure it starts with `sm_`
- Restart dev server after changing `.env`

### "No Data Showing"
- You need to complete at least 1 AI call first
- Make sure user is logged in
- Check browser console for errors

### "Loading Forever"
- Check internet connection
- Verify Supermemory API status: https://status.supermemory.ai/
- Check if API key has credits remaining

## 🎯 Next Steps

### Add Progress Reports to Profile
```typescript
import { useProgressReport } from '../hooks/useSupermemory';

function ProfileReportSection() {
  const { user } = useAuth();
  const { report, loading } = useProgressReport(user.uid, 7);
  
  if (loading) return <div>Loading...</div>;
  
  return (
    <div>
      <h3>This Week</h3>
      <p>Sessions: {report.summary.totalSessions}</p>
      <p>New Words: {report.summary.vocabularyGrowth}</p>
      <p>XP Gained: {report.summary.totalMinutes * 10}</p>
    </div>
  );
}
```

### Show Personalized Greeting
```typescript
import { getPersonalizedGreeting } from '../services/supermemoryIntegration';

const [greeting, setGreeting] = useState('');

useEffect(() => {
  getPersonalizedGreeting(userId, characterId, characterName, childName)
    .then(setGreeting);
}, []);

return <h1>{greeting}</h1>;
```

### Generate Adaptive Lessons
```typescript
import { usePersonalizedLesson } from '../hooks/useSupermemory';

function LessonGenerator() {
  const { user } = useAuth();
  const { lesson, generateLesson } = usePersonalizedLesson(user.uid);
  
  return (
    <button onClick={() => generateLesson('intermediate', [], 30)}>
      Generate My Lesson
    </button>
  );
}
```

## 📖 Full Documentation

For complete documentation, see:
- `src/services/SUPERMEMORY_README.md` - Full API docs
- `SUPERMEMORY_IMPLEMENTATION_SUMMARY.md` - Implementation details

## 💬 Support

- **Supermemory API**: https://supermemory.ai/docs
- **Discord**: Join Supermemory community
- **Email**: support@supermemory.ai

## 🎉 You're All Set!

Your app now has:
✅ Long-term learner memory  
✅ Personalized curriculum generation  
✅ Progress tracking & reports  
✅ Memory-enhanced AI conversations  
✅ Beautiful dashboard UI  

Happy building! 🚀

