# SpeakGenie Firebase Database Schema

**Last Updated:** November 14, 2025  
**Database:** Cloud Firestore  
**Project:** gen-lang-client-0562683658

---

## Table of Contents

1. [Collections Overview](#collections-overview)
2. [Users Collection](#users-collection)
3. [Payment Plan Collection](#payment-plan-collection)
4. [Call Sessions Collection](#call-sessions-collection)
5. [Waiting Room Collection](#waiting-room-collection)
6. [Call Feedback Subcollection](#call-feedback-subcollection)
7. [Access Patterns](#access-patterns)
8. [Migration Notes](#migration-notes)

---

## Collections Overview

```
firestore/
├── users/                          # User profiles and activity data
│   └── {uid}/                      # Document per user
│       └── callFeedback/           # Subcollection (PLANNED)
│           └── {callId}/           # Document per call
├── payment_plan/                   # Membership/subscription data
│   └── {uid}/                      # Document per user
├── call_sessions/                  # Active P2P call metadata
│   └── {sessionId}/                # Document per call session
└── waiting-room/                   # P2P matchmaking queue
    └── {entryId}/                  # Document per waiting user
```

---

## Users Collection

**Path:** `users/{uid}`  
**Document ID:** Firebase Auth UID (string)  
**Access:** Read on login, Write on profile updates/activity completion

### Complete Schema

```typescript
{
  // ========================================
  // BASIC PROFILE (Onboarding Data)
  // ========================================

  firstName: string;                    // User's first name
  phoneNumber: string;                  // Phone number from Firebase Auth (E.164 format)
  schoolName: string;                   // School name
  schoolBoard: string;                  // "CBSE" | "ICSE" | "State Board" | "IB" | "IGCSE" | "Other"
  grade: string;                        // "Pre-KG" | "LKG" | "UKG" | "1st" ... "12th"
  gender: 'male' | 'female' | 'other'; // Gender
  birthYear: string;                    // 4-digit year (e.g., "2010")
  avatar?: string;                      // Avatar image URL (optional)

  // App State
  hasCompletedOnboarding: boolean;      // Gates access to main app (false → shows onboarding)
  createdAt: Timestamp;                 // Account creation timestamp (serverTimestamp)

  // ========================================
  // TIME TRACKING
  // ========================================

  totalTimeMs: number;                  // Total foreground time in milliseconds
                                        // Updated every 10 seconds by appTimeTracker service

  // ========================================
  // XP SYSTEM (Fully Implemented)
  // ========================================

  xp: {
    total: number;                      // Total lifetime XP (sum of all earned XP)
    level: number;                      // Current level: floor(total/100) + 1
    currentLevelXP: number;             // XP within current level (0-99)
    nextLevelXP: number;                // XP needed for next level (always 100)
    lastUpdated: Timestamp;             // Last XP update timestamp (serverTimestamp)
  };

  xpBreakdown: {
    aiCalling: number;                  // XP from AI character calls
    p2pCalling: number;                 // XP from peer-to-peer calls
    audioStories: number;               // XP from audio story listening
    quizzes: number;                    // XP from quiz questions answered
    other: number;                      // XP from other activities
  };

  weeklyXP: Record<string, number>;     // Weekly XP tracking for leaderboard
                                        // Key: YYYY-MM-DD (week start date, Sunday)
                                        // Value: XP earned that week
                                        // Example: { "2025-11-10": 150, "2025-11-17": 85 }
                                        // Resets every Sunday (server time)

  activityHistory: Array<{              // Last 100 activities (FIFO queue)
    type: 'ai_call' | 'p2p_call' | 'audio_story' | 'quiz' | 'other';
    xpEarned: number;                   // XP earned from this activity
    duration?: number;                  // Duration in seconds (for time-based activities)
    questionsAnswered?: number;         // Number of questions (for quizzes)
    timestamp: number;                  // Activity timestamp (Date.now())
    activityDetails: {                  // Activity-specific metadata
      characterName?: string;           // AI character name (e.g., "Doraemon")
      storyId?: string;                 // Story ID for audio stories
      quizTopic?: string;               // Quiz topic name
      callDuration?: number;            // Call duration in seconds
    };
  }>;

  // ----------------------------------------
  // activityHistory FIFO Limit Enforcement
  // ----------------------------------------
  //
  // **Implementation:** Client-side truncation in xpService.ts
  // See: src/services/xpService.ts (saveXPToFirestore function, lines ~238-240)
  //
  // **Current Behavior:**
  // - Uses a read-modify-write pattern: reads current history, appends new entry, 
  //   trims to MAX_ACTIVITY_HISTORY (100), then writes back
  // - When history.length < 100: uses arrayUnion() for atomic append
  // - When history.length >= 100: replaces entire array with trimmed version
  //
  // **Concurrency Warning:**
  // The current implementation does NOT use Firestore transactions, which creates
  // a race condition when multiple activities complete simultaneously (e.g., rapid
  // quiz completions or concurrent sessions). This can cause:
  // - Lost activity entries (last-write-wins)
  // - Array exceeding 100 entries temporarily
  //
  // **Recommended Fix (TODO):**
  // Use a Firestore transaction for atomic read-modify-write:
  // ```typescript
  // import { runTransaction } from 'firebase/firestore';
  // 
  // await runTransaction(db, async (transaction) => {
  //   const userDoc = await transaction.get(userRef);
  //   const currentHistory = userDoc.data()?.activityHistory || [];
  //   const newHistory = [...currentHistory, activityEntry].slice(-MAX_ACTIVITY_HISTORY);
  //   transaction.update(userRef, { activityHistory: newHistory, /* ...other fields */ });
  // });
  // ```
  //
  // **Alternative: Server-Side (Cloud Function):**
  // A Cloud Function with onWrite trigger at users/{uid} could enforce the limit:
  // - Trigger path: users/{uid}
  // - Behavior: Read activityHistory, if length > 100, trim to latest 100, write back
  // - Note: arrayUnion alone is insufficient for truncation; full array replacement required
  //
  // **Document Size Considerations:**
  // - Max Firestore document size: 1MB
  // - Each activity entry: ~200-500 bytes
  // - 100 entries × 500 bytes = ~50KB (well under limit)
  // - Limit of 100 is primarily for query performance and memory efficiency

  // ========================================
  // SPEAKING PERFORMANCE (PLANNED - Currently dummy data)
  // ========================================

  speakingStats?: {
    // Aggregated from call feedback
    overallAccuracy: number;            // 0-100% (average of all call feedback overall scores)

    averageScores: {                    // Average across all calls
      fluency: number;                  // 1-10 (speech flow, pauses)
      pronunciation: number;            // 1-10 (clarity, accent)
      vocabulary: number;               // 1-10 (word choice, variety)
      confidence: number;               // 1-10 (hesitation, assertiveness)
      overall: number;                  // 1-10 (holistic score)
    };

    totalCallsCompleted: number;        // Count of AI + P2P calls with feedback
    totalCallDuration: number;          // Sum of all call durations in seconds
    lastCallDate: Timestamp;            // Most recent call timestamp

    // Category-specific scores (for ReportScreen)
    // Uses same 1-10 scale as averageScores and call feedback for consistency
    categoryScores: {
      vocabulary: number;               // 1-10 (derived from call feedback)
      grammar: number;                  // 1-10 (derived from call feedback)
      pronunciation: number;            // 1-10 (derived from call feedback)
      listening: number;                // 1-10 (derived from call feedback)
    };
  };

  // ========================================
  // PROGRESS TRACKING (PLANNED)
  // ========================================

  progressStats?: {
    curriculumProgress: number;         // 0-100% (percentage of completed activities)

    completedActivities: {              // Breakdown by activity type
      aiCalls: number;                  // Count of completed AI calls
      p2pCalls: number;                 // Count of completed P2P calls
      audioStories: number;             // Count of completed audio stories
      quizzes: number;                  // Count of completed quizzes
      roleplayScenarios: number;        // Count of completed roleplay scenarios
    };

    // Streaks
    currentStreak: number;              // Current consecutive days active
    longestStreak: number;              // Longest consecutive days active (all-time)
    lastActiveDate: Timestamp;          // Last day user was active

    // Milestones
    milestones: Array<{
      id: string;                       // Milestone ID (e.g., "first_call", "10_calls")
      name: string;                     // Display name (e.g., "First Call Completed")
      completedAt: Timestamp;           // When milestone was achieved
    }>;
  };

  // ========================================
  // CALL FEEDBACK SUMMARY (PLANNED)
  // ========================================

  callFeedbackSummary?: {
    totalFeedbacksReceived: number;     // Count of call feedbacks generated
    latestFeedbackId: string;           // Reference to latest callFeedback subcollection doc
    averageSentiment: 'encouraging' | 'neutral' | 'concerned';
  };

  // ========================================
  // DEPRECATED FIELDS (Keep for backward compatibility)
  // ========================================

  name?: string;                        // DEPRECATED: Use firstName instead
  age?: string;                         // DEPRECATED: Use birthYear instead
  level?: string;                       // DEPRECATED: Use xp.level instead
  interests?: string[];                 // DEPRECATED: Not used
  experienceCounter?: number;           // DEPRECATED: Not used
}
```

### Access Patterns

| Field                    | Read Frequency         | Write Frequency      | Access Location                                           |
| ------------------------ | ---------------------- | -------------------- | --------------------------------------------------------- |
| `firstName`, `avatar`    | Every page load        | Onboarding only      | `AuthContext.tsx` (userProfile cache)                     |
| `hasCompletedOnboarding` | App startup            | Onboarding only      | `App.tsx`, `AuthContext.tsx`                              |
| `xp.*`                   | Every screen           | After each activity  | `ProfileScreen.tsx`, `LeaderboardScreen.tsx`, XP services |
| `xpBreakdown.*`          | Profile screen only    | After each activity  | `ProfileScreen.tsx`, `xpService.ts`                       |
| `activityHistory`        | Profile screen only    | After each activity  | `ProfileScreen.tsx`, `xpService.ts`                       |
| `totalTimeMs`            | Profile screen only    | Every 10 seconds     | `ProfileScreen.tsx`, `appTimeTracker.ts`                  |
| `speakingStats.*`        | Profile/Report screens | After each call      | `ProfileScreen.tsx`, `ReportScreen.tsx` (PLANNED)         |
| `progressStats.*`        | Profile screen only    | Daily/after activity | `ProfileScreen.tsx` (PLANNED)                             |

### Write Operations

```typescript
// Initial user creation (onboarding)
setDoc(userRef, {
  firstName: "...",
  phoneNumber: "...",
  hasCompletedOnboarding: true,
  createdAt: serverTimestamp(),
  xp: { total: 0, level: 1, currentLevelXP: 0, nextLevelXP: 100 },
  xpBreakdown: {
    aiCalling: 0,
    p2pCalling: 0,
    audioStories: 0,
    quizzes: 0,
    other: 0,
  },
  activityHistory: [],
  totalTimeMs: 0,
});

// XP update (after activity)
updateDoc(userRef, {
  "xp.total": increment(xpToAward),
  "xp.level": newLevel,
  "xp.currentLevelXP": newCurrentLevelXP,
  "xp.lastUpdated": serverTimestamp(),
  "xpBreakdown.aiCalling": increment(xpToAward), // or p2pCalling, audioStories, etc.
  activityHistory: arrayUnion(newActivity),
});

// Time tracking update (every 10 seconds)
updateDoc(userRef, {
  totalTimeMs: increment(10000),
});
```

---

## Payment Plan Collection

**Path:** `payment_plan/{uid}`  
**Document ID:** Firebase Auth UID (string)  
**Access:** Read on app load, Write on payment completion

### Schema

```typescript
{
  plan: "active" | "expiring" | "free"; // Current membership status

  history: Array<{
    amount: number; // Payment amount (e.g., 499)
    date: Timestamp; // Payment date
    method: string; // Payment method (e.g., "razorpay")
    plan_type: string; // Plan type (e.g., "premium")
    status: string; // Payment status (e.g., "success")
  }>;
}
```

### Access Patterns

| Field     | Read Frequency    | Write Frequency    | Access Location                           |
| --------- | ----------------- | ------------------ | ----------------------------------------- |
| `plan`    | Every app load    | Payment completion | `MembershipFlow.tsx`, `ProfileScreen.tsx` |
| `history` | Membership screen | Payment completion | `MembershipManageScreen.tsx`              |

---

## Call Sessions Collection

**Path:** `call_sessions/{sessionId}`  
**Document ID:** Auto-generated (Firestore)  
**Access:** Real-time listener during P2P calls

### Schema

```typescript
{
  participants: string[];              // Array of 2 UIDs [uid1, uid2]
  createdAt: Timestamp;                // Session creation timestamp
  status: 'waiting' | 'active' | 'ended';

  // WebRTC signaling data
  offers: Record<string, any>;         // SDP offers by UID
  answers: Record<string, any>;        // SDP answers by UID
  iceCandidates: Record<string, Array<any>>; // ICE candidates by UID
}
```

### Access Patterns

| Operation          | Frequency         | Access Location                       |
| ------------------ | ----------------- | ------------------------------------- |
| Create session     | Once per P2P call | `CallScreen.tsx`, `sessionManager.ts` |
| Real-time listener | During call       | `CallScreen.tsx` (WebRTC signaling)   |
| Delete session     | Call end          | `CallScreen.tsx` (cleanup)            |

---

## Waiting Room Collection

**Path:** `waiting-room/{entryId}`  
**Document ID:** Auto-generated (Firestore)  
**Access:** Real-time listener during matchmaking

### Schema

```typescript
{
  userId: string;                      // Firebase Auth UID
  name: string;                        // User's first name
  timestamp: Timestamp;                // Entry timestamp (serverTimestamp)
  status: 'waiting' | 'matched';       // Matchmaking status
  matchedWith?: string;                // UID of matched user (if matched)
}
```

### Access Patterns

| Operation          | Frequency                   | Access Location  |
| ------------------ | --------------------------- | ---------------- |
| Add entry          | Start of P2P call search    | `CallScreen.tsx` |
| Real-time listener | During search (45s timeout) | `CallScreen.tsx` |
| Delete entry       | Match found or timeout      | `CallScreen.tsx` |

**Matchmaking Logic:**

1. User A enters waiting room
2. User A listens for existing entries (excluding self)
3. If match found: both users update `matchedWith` and proceed to call
4. If no match after 45 seconds: fallback to AI call

---

## Call Feedback Subcollection

**Path:** `users/{uid}/callFeedback/{callId}`  
**Status:** PLANNED (currently stored in localStorage)  
**Document ID:** Auto-generated (Firestore) or timestamp-based

### Schema

```typescript
{
  id: string;                          // Call feedback ID (matches document ID)
  callType: 'ai_call' | 'p2p_call';   // Type of call
  characterName?: string;              // AI character name (for AI calls)

  // Call data
  transcript: string;                  // Full conversation transcript
  durationSeconds: number;             // Call duration in seconds
  createdAt: Timestamp;                // Feedback generation timestamp

  // AI-generated feedback (via Gemini API)
  summary: string;                     // Overall performance summary
  strengths: string[];                 // Array of strengths (2-4 items)
  improvements: string[];              // Array of areas to improve (2-4 items)
  homework: string[];                  // Suggested practice tasks (2-4 items)
  sentiment: 'encouraging' | 'neutral' | 'concerned';

  // Performance scores (1-10 scale)
  scores: {
    fluency: number;                   // 1-10 (speech flow, minimal pauses)
    pronunciation: number;             // 1-10 (clarity, accent accuracy)
    vocabulary: number;                // 1-10 (word variety, appropriateness)
    confidence: number;                // 1-10 (assertiveness, hesitation)
    overall: number;                   // 1-10 (holistic performance)
  };
}
```

### Access Patterns

| Operation       | Frequency             | Access Location                |
| --------------- | --------------------- | ------------------------------ |
| Create feedback | After each call       | `feedback.ts` (via Gemini API) |
| Read latest     | After call completion | `CallFeedbackScreen.tsx`       |
| List recent 25  | Profile screen        | `ProfileScreen.tsx` (PLANNED)  |

### Migration Plan

**Current State:** Stored in `localStorage` (key: `callFeedback_{userId}`, max 25 entries)  
**Target State:** Firestore subcollection  
**Migration Strategy:**

1. On next login, check for localStorage data
2. If exists, bulk write to Firestore subcollection
3. Delete localStorage key after successful migration
4. Update `feedback.ts` to write directly to Firestore

---

## Access Patterns

### Read Frequencies

| Frequency            | Collections/Fields                                 | Reason                                                   |
| -------------------- | -------------------------------------------------- | -------------------------------------------------------- |
| **Every page load**  | `users/{uid}` (userProfile cache)                  | Profile data needed for navigation, avatar, name display |
| **App startup**      | `users/{uid}/hasCompletedOnboarding`               | Onboarding gate                                          |
| **Real-time**        | `call_sessions/{sessionId}`, `waiting-room/*`      | WebRTC signaling, P2P matchmaking                        |
| **After activity**   | `users/{uid}/xp`, `xpBreakdown`, `activityHistory` | XP updates, leaderboard refresh                          |
| **Every 10 seconds** | `users/{uid}/totalTimeMs`                          | Time tracking                                            |
| **Profile screen**   | `users/{uid}/speakingStats`, `progressStats`       | Performance analytics                                    |
| **Payment screen**   | `payment_plan/{uid}`                               | Membership status                                        |

### Write Frequencies

| Frequency               | Collections/Fields                                 | Trigger                                 |
| ----------------------- | -------------------------------------------------- | --------------------------------------- |
| **Once per user**       | `users/{uid}` (initial creation)                   | Onboarding completion                   |
| **After each activity** | `users/{uid}/xp`, `xpBreakdown`, `activityHistory` | Call end, quiz completion, story finish |
| **Every 10 seconds**    | `users/{uid}/totalTimeMs`                          | Foreground app usage                    |
| **After each call**     | `users/{uid}/callFeedback/{callId}` (PLANNED)      | Gemini feedback generation              |
| **Daily**               | `users/{uid}/progressStats/lastActiveDate`         | Daily streak tracking (PLANNED)         |
| **Payment**             | `payment_plan/{uid}`                               | Razorpay payment success                |
| **P2P call**            | `call_sessions/{sessionId}`, `waiting-room/*`      | WebRTC setup, matchmaking               |

### Optimization Notes

1. **UserProfile Caching:** `AuthContext.tsx` caches user profile in React state → reduces reads to ~1 per session
2. **XP Batch Updates:** Use `runTransaction()` for atomic XP increments (prevents race conditions)
3. **Activity History Limit:** Max 100 entries (FIFO) → prevents unbounded document growth
4. **Call Feedback:** Subcollection architecture → keeps main user document small
5. **Real-time Listeners:** Only active during P2P calls → disconnected immediately after

---

## Migration Notes

### Phase 1: Current State (November 2025)

- ✅ XP system fully implemented
- ✅ Activity history tracked
- ✅ Time tracking active
- ✅ Payment plan collection exists
- ⚠️ Call feedback in localStorage (not synced)
- ❌ Speaking stats hardcoded (79% accuracy, 45% progress)
- ❌ Category scores hardcoded (use 1-10 scale when implemented)
- ❌ Progress tracking missing
- ❌ Streak tracking missing

### Phase 2: Planned Enhancements

1. **Migrate call feedback to Firestore** (`users/{uid}/callFeedback/{callId}`)
2. **Implement `speakingStats` calculation** (aggregate from call feedback)
3. **Add `progressStats` tracking** (streaks, completed activities, milestones)
4. **Replace dummy data** (accuracy, progress, category scores) with calculated values
5. **Add daily aggregation job** (Cloud Function to compute trends)

### Backward Compatibility

- Keep deprecated fields (`name`, `age`, `level`) for 3 months
- Check for field existence before reading (handle missing `speakingStats`, `progressStats`)
- Migration script to populate new fields from existing data

---

## Security Rules (Reference)

**See:** `FIRESTORE_RULES.txt` for complete Firestore security rules

**Key Rules:**

- Users can only read/write their own `users/{uid}` document
- Anyone can read `waiting-room` (for P2P matchmaking)
- Call sessions require both participants to read/write
- Payment plans are user-scoped (read-only except during payment)

---

## Indexes

**Required Composite Indexes:**

1. **Leaderboard Query:**

   - Collection: `users`
   - Fields: `xp.total` (descending), `createdAt` (ascending)
   - Purpose: Sort by XP for leaderboard

2. **Activity History Query:**

   - Collection: `users/{uid}/activityHistory`
   - Fields: `timestamp` (descending)
   - Purpose: Show recent activities first

3. **Call Feedback Query (PLANNED):**
   - Collection: `users/{uid}/callFeedback`
   - Fields: `createdAt` (descending)
   - Purpose: Show recent call feedbacks first

---

## Document Size Limits

| Collection                  | Max Size  | Current Mitigation                             |
| --------------------------- | --------- | ---------------------------------------------- |
| `users/{uid}`               | ~1MB      | Activity history limited to 100 entries (FIFO) |
| `callFeedback/{callId}`     | ~10KB/doc | Subcollection (doesn't affect parent size)     |
| `call_sessions/{sessionId}` | ~50KB     | Deleted after call ends                        |
| `waiting-room/{entryId}`    | ~1KB      | Deleted after match/timeout                    |

---

**Document Version:** 1.0  
**Last Schema Change:** November 14, 2025  
**Next Review:** After Phase 2 implementation
