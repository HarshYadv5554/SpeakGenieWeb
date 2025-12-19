# SpeakGenie Web App – Comprehensive Documentation

## 1. Overview

SpeakGenie is a mobile-first, React + TypeScript + Vite application designed to deliver an engaging, AI-assisted English learning experience. The interface blends playful visuals with structured practice flows—students can explore curated audio stories, simulate conversations with AI characters, or connect with peers for real-time practice. Authentication uses Firebase phone verification, while user onboarding collects contextual data to personalize the learning path.

This README captures every module and workflow, describes the architecture, and provides setup, deployment, and customization guidelines.

---

## 2. Core Feature Map

| Area                 | Description                                                                                                                              | Key Files                                                                                                   |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Authentication**   | Two-step phone OTP (country code selector & verification step) with anchored call-to-action for mobile usability.                        | `src/components/auth/PhoneAuth.tsx`                                                                         |
| **Onboarding Flow**  | Multi-step wizard capturing language, gender, class, school board, and birth year. Buttons stay visible for touch interactions.          | `src/components/screens/UserOnboarding.tsx`, `LanguageSelection.tsx`, etc.                                  |
| **Home Experience**  | Gradient hero card, category chips, horizontal story carousel, call practice grids, and AI conversation cards. Fully scrollable.         | `src/components/screens/HomeScreen.tsx`                                                                     |
| **Learn Screen**     | Grid of learning tools (AI chatbot, roleplay, grammar correction, word meaning, quiz generator) linking into deep experiences.           | `src/components/screens/LearnScreen.tsx`                                                                    |
| **Call Experiences** | "Call with Neha" and "Call with Doraemon" screens with active-call timers, controls, and brand imagery.                                  | `src/components/screens/CallScreen.tsx`, `CallWithDoraemon.tsx`                                             |
| **Leaderboard**      | Podium-based ranking display, progress banner, and ranked list with color-coded badges.                                                  | `src/components/screens/LeaderboardScreen.tsx`                                                              |
| **Practice Modules** | Dedicated UI for AI Chatbot, Grammar Fix, and Word Meaning screens with speech recognition, audio playback, and translation features.    | `src/components/screens/AIChatbot.tsx`, `FixGrammar.tsx`, `WordMeaning.tsx`                                 |
| **AI Voice Partner** | Offers a 45s timeout prompt inviting learners to continue with SpeakGenie AI, powered by Gemini Live API with real-time audio streaming. | `src/contexts/WebRTCContext.tsx`, `src/services/geminiLiveCall.ts`, `src/components/screens/CallScreen.tsx` |
| **Roleplay Screen**  | Interactive roleplay scenarios with circular progress indicators showing learning progress across multiple levels.                       | `src/components/screens/RoleplayScreen.tsx`                                                                 |
| **Customer Support** | AI-powered support interface with user type selection, feature cards, chat window, and support categories.                               | `src/components/screens/CustomerSupportScreen.tsx`, `src/components/support/ChatWindow.tsx`                 |
| **Membership**       | Premium membership flow with feature highlights, plan selection, and Razorpay payment integration.                                       | `src/components/screens/MembershipFlow.tsx`, `src/components/screens/PaymentScreen.tsx`                     |
| **Translation**      | Multi-language translation service supporting Hindi, Marathi, Telugu, Tamil, Bengali, Gujarati, Kannada, Malayalam, and Punjabi.         | `src/services/translationService.ts`                                                                        |
| **Settings Suite**   | Account settings with quick links (Personal Info, English Level, Native Language), toggle controls, and anchored logout using `signOut`. | `src/components/screens/SettingsScreen.tsx`                                                                 |
| **Profile Hub**      | Personalized stats, achievements grid, invite modal, customer support access, and leaderboard navigation.                                | `src/components/screens/ProfileScreen.tsx`                                                                  |

---

## 3. Technology Stack

- **Framework**: React 19 (function components + hooks)
- **Language**: TypeScript 5
- **Bundler/Dev Server**: Vite 5 with ESModules
- **UI Layer**:
  - TailwindCSS 3 (custom gradients, spacing, safe-area handling)
  - Lucide Icons (`lucide-react`) and `react-icons` for vector icons
- **State & Auth**:
  - Firebase Auth (phone-based OTP)
  - Firestore for user data storage
  - React context for auth state and user profile caching
- **AI & Language Services**:
  - Google Gemini API for conversational AI
  - Google Cloud Text-to-Speech for audio synthesis
  - Web Speech API for speech recognition
  - Custom translation service (9 Indian languages)
- **Payment Integration**:
  - Razorpay for payment processing
  - Express backend for secure payment handling
- **Environment**:
  - Node.js 20.18 (warning: Vite prefers ≥20.19—upgrade recommended)
  - npm for package management

---

## 4. Project Structure

```
speakgeniewebapp/
├─ backend/
│  ├─ server.js                  # Express server for Razorpay payments
│  ├─ package.json               # Backend dependencies
│  └─ .env                       # Backend environment variables (gitignored)
├─ credentials/
│  ├─ .env.frontend.local        # Frontend dev environment template
│  ├─ .env.backend.local         # Backend dev environment template
│  ├─ .env.production            # Production environment variables
│  ├─ google-tts.service-account.json  # Google Cloud TTS credentials
│  └─ README.md                  # Credential setup documentation
├─ public/
│  ├─ images/                    # All static imagery referenced in JSX
│  │  ├─ Homescreen/
│  │  │  ├─ diamond.svg          # Diamond badge (57x28.133px)
│  │  │  ├─ pro.svg              # PRO badge (51x26px)
│  │  │  ├─ Audio Stories/       # Story card images (128x184px)
│  │  │  ├─ Practice with Ai/
│  │  │  │  ├─ doremon.svg       # Doraemon character (154x154px)
│  │  │  │  └─ spiderman.svg     # Spider Man character (154x154px)
│  │  │  └─ tabs/                # Navigation tab icons
│  │  ├─ Profile/
│  │  │  └─ Mask Group.png       # User avatar
│  │  ├─ call/
│  │  │  ├─ shinchan.png         # Shinchan character
│  │  │  └─ ai welcom.png        # AI call welcome screen
│  │  ├─ Leaderboard/
│  │  │  └─ Podium.png           # Leaderboard podium image
│  │  ├─ Membership/             # Membership feature images
│  │  └─ Support/                # Customer support assets
│  └─ vite.svg                   # Vite logo
├─ src/
│  ├─ components/
│  │  ├─ auth/
│  │  │  └─ PhoneAuth.tsx        # OTP flow with country code selector
│  │  ├─ screens/
│  │  │  ├─ AIChatbot.tsx        # AI chatbot practice interface
│  │  │  ├─ AudiobookScreen.tsx  # Audiobook library screen
│  │  │  ├─ CallScreen.tsx       # Peer call interface with WebRTC
│  │  │  ├─ CallWithDoraemon.tsx # AI character call screen
│  │  │  ├─ CustomerSupportScreen.tsx  # Support hub with chat integration
│  │  │  ├─ FixGrammar.tsx       # Grammar correction practice
│  │  │  ├─ HomeScreen.tsx       # Main home dashboard
│  │  │  ├─ LanguageSelection.tsx  # Onboarding language picker
│  │  │  ├─ LeaderboardScreen.tsx  # Rankings and podium display
│  │  │  ├─ LearnScreen.tsx      # Learning tools grid
│  │  │  ├─ MembershipFlow.tsx   # Premium membership purchase flow
│  │  │  ├─ PaymentScreen.tsx    # Razorpay payment integration
│  │  │  ├─ PersonalInfoScreen.tsx  # User profile editing
│  │  │  ├─ ProfileScreen.tsx    # User profile hub with stats
│  │  │  ├─ RoleplayScreen.tsx   # Roleplay scenarios with progress
│  │  │  ├─ SettingsScreen.tsx   # App settings and preferences
│  │  │  ├─ StoriesScreen.tsx    # Stories library screen
│  │  │  ├─ UserOnboarding.tsx   # Multi-step onboarding wizard
│  │  │  ├─ VoiceSettings.tsx    # Voice preferences
│  │  │  └─ WordMeaning.tsx      # Word meaning lookup with AI assistant
│  │  ├─ support/
│  │  │  ├─ ChatWindow.tsx       # Modal chat interface with premium UX
│  │  │  ├─ ChatMessage.tsx      # Message bubble component
│  │  │  ├─ ChatInput.tsx        # Message input with suggestions
│  │  │  └─ TypingIndicator.tsx  # AI thinking animation
│  │  ├─ BottomNavigation.tsx    # Persistent navigation bar
│  │  └─ LanguageSelector.tsx    # Multi-language selector component
│  ├─ contexts/
│  │  ├─ AuthContext.tsx         # Auth state & profile cache
│  │  └─ WebRTCContext.tsx       # WebRTC peer connections & AI fallback
│  ├─ data/
│  │  └─ chatrooms.ts            # Chatroom configurations
│  ├─ firebase/
│  │  └─ config.ts               # Firebase configuration
│  ├─ hooks/
│  │  └─ useChat.ts              # Chat state management hook
│  ├─ services/
│  │  ├─ geminiLiveCall.ts       # Gemini Live API for real-time voice conversations
│  │  ├─ browserSpeech.ts        # Web Speech API (used by text-based screens)
│  │  ├─ callwithdoremon.ts      # Backend TTS integration (legacy)
│  │  ├─ chatroomPresence.ts     # Real-time presence tracking
│  │  ├─ geminiClient.ts         # Gemini API client for AI chat
│  │  └─ translationService.ts   # Multi-language translation (9 Indian languages)
│  ├─ types/
│  │  ├─ chat.ts                 # Chat-related TypeScript types
│  │  └─ user.ts                 # User profile types
│  ├─ App.css                    # Global styles
│  ├─ App.tsx                    # Screen router & state machine
│  ├─ index.css                  # Tailwind imports
│  ├─ main.tsx                   # Entry point
│  └─ vite-env.d.ts              # Vite type declarations
├─ .env.local                    # Frontend environment variables (gitignored)
├─ .gitignore                    # Git ignore rules
├─ eslint.config.js              # ESLint configuration
├─ index.html                    # HTML entry point
├─ package.json                  # Frontend dependencies & scripts
├─ postcss.config.js             # PostCSS configuration
├─ tailwind.config.js            # Tailwind customizations
├─ tsconfig.json                 # TypeScript configuration
├─ tsconfig.app.json             # App-specific TypeScript config
├─ tsconfig.node.json            # Node-specific TypeScript config
├─ vite.config.ts                # Vite build configuration
└─ README.md                     # This document
```

---

## 5. Application Flow

### 5.1 Authentication

1. **Phone Step**

   - User selects country code (flags emoji), enters phone number.
   - Tapping "Send OTP" triggers Firebase `signInWithPhoneNumber`.
   - ReCAPTCHA is initialized invisibly in `setupRecaptcha`.

2. **Verification Step**
   - Six-digit OTP typed into auto-advancing fields.
   - "Verify & Continue" is fixed to the viewport bottom for mobile ergonomics.
   - Upon success, we call `onSuccess(isNewUser)`.

All phone auth state resides in `PhoneAuth.tsx`; positive flow returns control to `App.tsx`.

### 5.2 Auth Context & User Profile

- `AuthContext.tsx` subscribes to `onAuthStateChanged`.
- User profile is fetched from Firestore (`users/{uid}`).
- `userProfile === undefined` indicates "fetching"; we prevent screens from flashing by showing a loader until data arrives.
- `hasCompletedOnboarding` flag dictates whether to launch onboarding.

### 5.3 Onboarding

- Sequence: PhoneAuth → `LanguageSelection` (1/4 progress) → additional forms (in `UserOnboarding.tsx`).
- Buttons (`Next`, etc.) remain anchored using fixed containers with safe-area padding.
- On completion, the new profile is persisted in Firestore with `hasCompletedOnboarding: true`.

### 5.4 Main Screen Routing

`App.tsx` routes via a simple `switch` on `currentScreen` state:

```
home ➜ HomeScreen
call ➜ CallScreen (Neha)
call-doraemon ➜ CallWithDoraemon
call-shinchan ➜ CallWithDoraemon (Shinchan variant)
learn ➜ LearnScreen
ai-chatbot ➜ AIChatbot
fix-grammar ➜ FixGrammar
word-meaning ➜ WordMeaning
quiz-generator ➜ QuizGenerator (future implementation)
voice-settings ➜ VoiceSettings
profile ➜ ProfileScreen
settings ➜ SettingsScreen
leaderboard ➜ LeaderboardScreen
roleplay ➜ RoleplayScreen
stories ➜ StoriesScreen
audiobook ➜ AudiobookScreen
membership ➜ MembershipFlow
payment ➜ PaymentScreen
customer-support ➜ CustomerSupportScreen
report ➜ ReportScreen
```

Bottom navigation calls `handleNavigation`, which transitions states.

### 5.5 Home Screen Structure

The home layout (now polished with pixel-perfect design) includes:

- **Hero Card**: Gradient background (#27CD7C to #18A55D), user avatar (30x30px), diamond SVG (57x28.133px), PRO SVG badge (51x26px), image carousel with dot indicators.
- **Audio Stories**: Horizontal scroll with exact dimensions - each card 128x214px (image: 128x184px with 14px border-radius, text: 8px gap).
- **Practice with Humans**: Horizontal scroll cards with participant counts, gradient backgrounds, and "Join & Start Call" buttons.
- **Practice with AI**: Horizontal scroll with exact dimensions - each card 154x182px (image: 154x154px with 12px border-radius, 8px gap between cards). Features Doraemon, Spider Man, and Shinchan characters with clickable images and titles.
- All sections use consistent snap behavior for smooth mobile scrolling with hidden scrollbars.
- CTA sections use small icon badges (`Sparkles`, `Phone`, robot emoji) aligned with the design system.

### 5.6 Call Experiences

- **CallScreen.tsx** (Neha):
  - Uses `ai welcom.png`.
  - Displays countdown timer (counts down from 155 seconds).
  - Buttons: mute, hang up, speaker.
- **CallWithDoraemon.tsx**:
  - Uses Doraemon artwork.
  - Start call state transitions to active call timer.

Both screens handle safe-area and keep controls centered.

#### 5.6.1 SpeakGenie AI Voice Partner (Browser-powered)

When peer-to-peer matchmaking exceeds 45 seconds, the app invites the learner to switch to a SpeakGenie AI practice session:

- A permission card appears asking if the learner wants to continue with SpeakGenie AI. Accepting triggers `startAICall()`, which assigns fresh conversational roles (e.g., Student ↔ Shopkeeper) just like human matches.
- **Speech Recognition**: Uses the browser's Web Speech API for continuous real-time transcription with support for Indian English (`en-IN`).
- **Silence Detection**: Detects 3 seconds of silence after final transcripts before forwarding the utterance to Gemini chat for a response tuned to the learner's grade level.
- **Text-to-Speech**: Uses the browser's Speech Synthesis API with Indian English voice preference for natural, low-latency audio playback.
- **LLM Responses**: Powered by **Gemini** for contextual, grade-appropriate conversational responses.
- The active call UI shows live transcripts, status badges (Listening, Thinking, Speaking), and the running conversation history.
- All LLM networking is gated behind `VITE_GEMINI_API_KEY`; when the key is absent the AI call gracefully aborts with a user-facing warning.

### 5.7 Leaderboard

- Gradient background, progress card, podium image (exact asset placement), and ranked list.
- Uses the `Podium.png` asset to match Figma exactly.

### 5.8 Profile & Settings

- Profile shows level stats, menu of quick actions, achievements grid, and invite overlay.
- Settings screen contains quick links; the logout button now uses a dedicated card and calls `onLogout` (which executes `signOut` in `App.tsx`).

---

## 6. Environment Setup

### 6.1 Prerequisites

- Node.js **≥20.18** (Vite warns if <20.19)
- npm **≥10**
- Firebase project with phone auth enabled
- Firestore instance (`users/{uid}` collection expected)
- Google Cloud project with Text-to-Speech API enabled (for AI voice features)
- Razorpay account (for payment processing)

### 6.2 Installation

```bash
cd speakgeniewebapp
npm install
cd backend
npm install
cd ..
```

### 6.3 Credentials Setup (Production-Ready)

**All credentials are stored in the `credentials/` folder** (gitignored for security).

#### Quick Setup:

```powershell
# Run the automated setup script
.\scripts\setup-credentials.ps1
```

#### Manual Setup:

1. **Copy credential templates:**

   ```powershell
   # Frontend credentials
   copy credentials\.env.frontend.local .env.local

   # Backend credentials
   copy credentials\.env.backend.local backend\.env.local
   ```

2. **Fill in your actual credentials:**

   - Edit `.env.local` (frontend) with:

     - Firebase configuration
     - Gemini API key
     - Razorpay public key
     - Backend API URL

   - Edit `backend/.env.local` with:
     - Razorpay secret key
     - Server port

3. **Add Google TTS credentials:**
   - Download service account JSON from Google Cloud Console
   - Save to `credentials/google-tts.service-account.json`

#### Credential Locations:

```
credentials/
├── .env.frontend.local       # Frontend dev variables (copy to root .env.local)
├── .env.backend.local        # Backend dev variables (copy to backend/.env.local)
├── .env.production           # Frontend production variables
├── google-tts.service-account.json  # Google Cloud TTS credentials
└── README.md                 # Detailed credential documentation
```

📖 **See `credentials/README.md` for detailed setup instructions and environment variable reference.**

### 6.4 Firebase Configuration

The frontend requires Firebase credentials in `.env.local`:

```bash
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Get these values from Firebase Console → Project Settings → General → Your apps.

Ensure phone authentication is enabled in Firebase console.

### 6.5 Gemini Configuration

Add your Gemini API key to `.env.local`:

```bash
VITE_GEMINI_API_KEY=your_gemini_api_key
```

Get your API key from https://makersuite.google.com/app/apikey

The AI voice partner uses Gemini for conversational responses:

- **Conversational AI** – `models/gemini-1.5-pro-latest:generateContent` (mirrors learner language level and assigned roles).

Speech recognition uses the browser's native Web Speech API, while text-to-speech uses Google Cloud TTS via the backend.

If the Gemini key is missing, AI calls will fail with an error.

---

## 7. Scripts & Development Workflow

| Command           | Description                                                        |
| ----------------- | ------------------------------------------------------------------ |
| `npm run dev`     | Launches Vite dev server (HMR enabled).                            |
| `npm run build`   | Type-checks and bundles production assets (run from project root). |
| `npm run preview` | Serves the production build locally for QA.                        |
| `npm run lint`    | Runs ESLint with TypeScript rules.                                 |

> Note: Node 20.18 triggers a Vite warning ("requires 20.19+"). Upgrade Node to suppress warnings and guarantee compatibility.

---

## 8. Styling & Design System

### 8.1 Tailwind Customizations

`tailwind.config.js` extends colors:

```js
colors: {
  'home-green': '#27CD7C',
  'home-dark-green': '#1FB86C',
  'home-light-green': '#E6F9F0',
  'home-text-gray': '#6B7280',
  'home-badge-yellow': '#FACC15',
  'home-badge-pink': '#F472B6',
  'home-badge-purple': '#C4B5FD',
  'home-badge-blue': '#93C5FD',
  'home-banner-blue': '#1E90FF',
}
```

Use these tokens for visual consistency.

### 8.2 Safe Area Handling & Pixel-Perfect Design

Screens with fixed footers include:

```ts
style={{ paddingBottom: 'max(1.5rem, calc(1.5rem + env(safe-area-inset-bottom)))' }}
```

to support iOS and Android safe areas.

#### Pixel-Perfect Specifications

The app follows exact design specifications for key components:

**Home Screen Cards:**

- Audio Stories: 128x214px total (image: 128x184px, 14px border-radius, 8px gap to text)
- Practice with AI: 154x182px total (image: 154x154px, 12px border-radius, 8px gap between cards)
- Hero Section: Diamond SVG (57x28.133px), PRO SVG (51x26px, 8px border-radius)
- Profile Avatar: 30x30px circular

**Design Consistency:**

- All horizontal scroll sections use 8px gaps with snap behavior
- Hidden scrollbars for clean mobile UI
- Object-fit strategies: `cover` for photos, `contain` for illustrations
- Border-radius values: 12-14px for cards, 8px for badges

---

## 9. Asset Management

- All UI references are under `public/images/...`.
- Naming matches Figma layers (e.g., `Homescreen/Practice with Ai/Talk with Doremon.png`).
- Browser caches these assets automatically; no bundler import necessary.

---

## 10. Extending the Application

### 10.1 Adding New Practice Cards

1. Add the image to `public/images/...`.
2. Update the relevant array (`audioStories`, `humanPracticeCards`, etc.).
3. If it navigates to a new screen:
   - Create the component under `src/components/screens`.
   - Add new screen type to `AppScreen` union.
   - Extend `renderScreen` switch.

### 10.2 Call Experience Integrations

- Integrate real RTC logic by replacing the placeholder toggle states in `CallScreen.tsx` and `CallWithDoraemon.tsx`.
- Use the `seconds` state to update UI (currently counts down/up for visual effect).
- WebRTC context (`WebRTCContext.tsx`) handles peer-to-peer connections and AI fallback after 45s timeout.

### 10.3 Enhanced Chat UX

The customer support chat system features premium UX enhancements:

- **ChatWindow.tsx**: Modal overlay with backdrop blur, gradient header, floating button with notification dot, welcome state with quick suggestions
- **ChatMessage.tsx**: Gradient backgrounds for messages, rounded avatars, AI badge with Sparkles icon, enhanced audio controls
- **ChatInput.tsx**: Focus ring animations, character counter (200+ chars warning), quick suggestion chips, gradient send button
- **TypingIndicator.tsx**: AI thinking label with gradient bouncing dots animation

All chat components use the SpeakGenie brand color (#19C472) and follow mobile-first design principles.

### 10.4 Word Meaning Assistant

The Word Meaning screen (`WordMeaning.tsx`) is a comprehensive AI-powered vocabulary learning tool:

- **Features**:
  - Voice input using Web Speech API for hands-free word lookup
  - Text search with real-time processing
  - AI-powered explanations using Gemini API
  - Multi-language translation support (9 Indian languages)
  - Audio playback of words and meanings via Google TTS
  - Message history with timestamps
  - Language selector for translation preferences
- **UX Highlights**:
  - Real-time status badges (Listening, Processing, Speaking)
  - Smooth animations and transitions
  - Welcome message to guide new users
  - Clean message bubbles with user/bot differentiation
  - Voice recording indicator with visual feedback

### 10.5 Onboarding Enhancements

- Additional steps can be appended to `UserOnboarding` with state-based `currentStep`.
- For server-side onboarding data, update Firestore payload in `handleComplete`.

### 10.6 Payment Integration

The app includes Razorpay payment integration for membership subscriptions:

- Backend server (`backend/server.js`) creates payment orders via Razorpay API
- Frontend (`PaymentScreen.tsx`) handles payment UI and verification
- Environment variables required:
  - Frontend: `VITE_RAZORPAY_KEY_ID`
  - Backend: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`
- Payment flow: Select plan → Create order → Razorpay checkout → Verify payment → Update user status

---

## 11. Deployment Notes

### Frontend Deployment

1. `npm run build`
2. Deploy the `dist/` directory to hosting of choice (Firebase Hosting/Netlify/Vercel).
3. Ensure Firebase Auth domain is whitelisted in the Firebase console.
4. Set production environment variables in your hosting platform.

### Backend Deployment

1. Navigate to backend directory: `cd backend`
2. Ensure `.env` file contains production Razorpay credentials
3. Deploy to Node.js hosting (Railway, Render, Heroku, etc.)
4. Update `VITE_BACKEND_URL` in frontend to point to deployed backend URL
5. Backend server runs on port 5000 by default (configurable via `PORT` env variable)

### Running Locally (Development)

**Option 1: Run separately**

```powershell
# Terminal 1 - Frontend
npm run dev

# Terminal 2 - Backend
cd backend
node server.js
```

**Option 2: Run concurrently (if configured)**

```powershell
npm run dev  # Runs both frontend and backend
```

---

## 12. Project Structure Notes

### Video Recommendation Service

The `video_recommendation/` folder contains a **separate Node.js/TypeScript service** for AI-powered YouTube video recommendations using Google Gemini AI. This is **NOT** part of the main React app and runs independently on its own Express server (port 3000 by default).

To use this service:

1. Navigate to `video_recommendation/` folder
2. Follow setup instructions in `video_recommendation/README.md`
3. Run independently: `npm start` or `npm run dev`

This service is not imported or bundled with the main SpeakGenie web app.

---

## 13. Known Issues & Future Improvements

- **Node Version**: Update Node to 20.19+ or 22.12+ to satisfy Vite's engine requirement and eliminate build warnings.
- **Audio playback**: AI Chatbot/Fix Grammar screens show buttons but not wired to audio streams—requires backend or audio assets.
- **Dynamic content**: Story cards are static; hooking to CMS or Firestore will make them dynamic.
- **Accessibility**: Further enhancements (focus traps, ARIA enhancements) recommended for WCAG certification.
- **Payment verification**: Backend payment verification needs additional security measures for production.
- **Google TTS**: Currently requires service account credentials; consider alternative TTS solutions for easier deployment.
- **WebRTC**: Peer-to-peer connection uses basic implementation; consider adding TURN servers for better connectivity.
- **Roleplay Progress**: Progress data currently uses mock data; integrate with backend for real user progress tracking.

---

## 14. Support & Contributing

- Fork the repository and submit PRs against main.
- Run `npm run lint` and `npm run build` before committing.
- Provide screenshots/gifs for UI modifications to ensure parity with the Figma design.

---

## 15. Summary

SpeakGenie blends playful UI with structured English learning flows. With Firebase phone auth, a detailed onboarding process, and multiple practice modalities (audio stories, human calls, AI conversations), the app is positioned for an immersive language-learning experience. This README serves as an exhaustive guide for developers to understand, run, and extend the project confidently.
