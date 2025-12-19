# Quick Guide: Adding a New AI Character

This guide shows how easy it is to add a new AI character after our refactoring.

---

## 📋 Prerequisites

- Character image file ready
- Character personality/instructions defined
- Choose appropriate voice from Gemini Live API

Available voices:

- **Zephyr**: Friendly, warm (currently Doraemon)
- **Puck**: Playful, energetic (currently Shinchan)
- **Charon**: Heroic, confident (currently Spider-Man)
- **Kore**: Calm, soothing (not yet used)

---

## 🚀 Step-by-Step Guide

### Step 1: Add Character Config (2 minutes)

Open `src/config/aiCharacters.ts` and add your character:

```typescript
export const AI_CHARACTERS: Record<string, AICharacter> = {
  // ... existing characters ...

  pikachu: {
    id: "pikachu",
    name: "Pikachu",
    displayTitle: "Call with Pikachu",
    voiceName: "Puck", // Energetic voice
    roleInstruction:
      "You are Pikachu, the adorable electric Pokémon! Be cute, energetic, and friendly. " +
      "Say 'Pika pika!' occasionally and express excitement about learning English. " +
      "Be encouraging and make the conversation fun and engaging. " +
      "Help with English in a playful, positive way.",
    imageSrc: "/images/call/pikachu.png",
    avatarBackgroundColor: "#FEF3C7", // Light yellow
  },
};
```

### Step 2: Create Wrapper Component (5 minutes)

Create `src/components/screens/CallWithPikachu.tsx`:

```typescript
/**
 * CallWithPikachu - Pikachu AI Call Screen
 *
 * Uses centralized character configuration and unified AICallScreen component.
 */

import React from "react";
import AICallScreen from "./AICallScreen";

interface CallWithPikachuProps {
  onBack?: () => void;
}

const CallWithPikachu: React.FC<CallWithPikachuProps> = ({ onBack }) => {
  return <AICallScreen characterId="pikachu" onBack={onBack} />;
};

export default CallWithPikachu;
```

### Step 3: Add to App Routing (3 minutes)

Open `src/App.tsx` and add the new screen:

```typescript
// Import (with other lazy imports)
const CallWithPikachu = lazy(
  () => import("./components/screens/CallWithPikachu")
);

// Add to AppScreen type
export type AppScreen =
  | "home"
  // ... other screens ...
  | "call-with-pikachu" // Add this
  | "call-with-doraemon"
  | "call-with-shinchan"
  | "call-with-spiderman";

// Add to renderScreen switch
function renderScreen() {
  switch (currentScreen) {
    // ... other cases ...
    case "call-with-pikachu":
      return (
        <Suspense fallback={<LoadingScreen />}>
          <CallWithPikachu onBack={() => setCurrentScreen("home")} />
        </Suspense>
      );
    // ... rest of cases ...
  }
}
```

### Step 4: Add UI Button (Optional, 5 minutes)

Add a button to launch the character (e.g., in `HomeScreen.tsx`):

```typescript
<button
  onClick={() => setCurrentScreen("call-with-pikachu")}
  className="flex items-center gap-3 p-4 bg-yellow-100 rounded-xl hover:bg-yellow-200 transition-colors"
>
  <img
    src="/images/call/pikachu.png"
    alt="Pikachu"
    className="w-12 h-12 object-contain"
  />
  <div>
    <h3 className="font-semibold text-gray-900">Call Pikachu</h3>
    <p className="text-sm text-gray-600">Practice with electric energy!</p>
  </div>
</button>
```

---

## ✅ That's It!

Total time: **~15 minutes**  
Total code: **~40 lines** (config + wrapper + routing)

Your new character automatically gets:

- ✅ Full AI voice conversation with Gemini Live API
- ✅ Real-time transcription
- ✅ XP calculation and awarding
- ✅ Performance-based summary
- ✅ Audio controls (mic/speaker mute)
- ✅ Session management
- ✅ Animated UI with character image
- ✅ Error handling
- ✅ Call history tracking

---

## 🎨 Customization Options

### Custom Voice

If you want a different voice for specific scenarios:

```typescript
const CallWithPikachu: React.FC<Props> = ({ onBack }) => {
  return (
    <AICallScreen
      characterId="pikachu"
      onBack={onBack}
      voiceName="Kore" // Override with different voice
    />
  );
};
```

### Custom Character (Advanced)

Override entire character config:

```typescript
const customPikachu: AICharacter = {
  id: "pikachu-excited",
  name: "Super Excited Pikachu",
  displayTitle: "Call with Hyper Pikachu",
  voiceName: "Puck",
  roleInstruction: "BE SUPER EXCITED! PIKA PIKA!!!",
  imageSrc: "/images/call/pikachu-excited.png",
  avatarBackgroundColor: "#FCD34D",
};

<AICallScreen
  characterId="pikachu"
  character={customPikachu} // Use custom config
  onBack={onBack}
/>;
```

---

## 🧪 Testing Your New Character

### Quick Manual Test

1. **Build**: `npm run build`
2. **Run dev**: `npm run dev`
3. **Navigate** to your new character screen
4. **Test call flow**:
   - Start call → Should connect and character introduces themselves
   - Speak → Your words should appear in transcript
   - Wait → Character should respond in their personality
   - Check status → Should show "listening" / "thinking" / "speaking"
   - End call → Should show XP earned and summary
   - Check XP → Should see XP added to profile

### Automated Test Example

Create `src/components/screens/__tests__/CallWithPikachu.test.tsx`:

```typescript
import { render, screen } from "@testing-library/react";
import CallWithPikachu from "../CallWithPikachu";

describe("CallWithPikachu", () => {
  it("renders AICallScreen with pikachu character", () => {
    const onBack = jest.fn();
    render(<CallWithPikachu onBack={onBack} />);

    // Should show character title
    expect(screen.getByText("Call with Pikachu")).toBeInTheDocument();

    // Should show start call button
    expect(screen.getByText("Start Call")).toBeInTheDocument();
  });
});
```

---

## 📊 What You DON'T Need to Worry About

Because of our architecture, you don't need to:

- ❌ Copy any business logic
- ❌ Implement state management
- ❌ Handle timer logic
- ❌ Calculate XP
- ❌ Generate summaries
- ❌ Manage audio controls
- ❌ Handle cleanup
- ❌ Deal with session management
- ❌ Implement conversation tracking

All of this is handled by `useAICall` hook and `AICallScreen` component!

---

## 🎯 Common Scenarios

### Scenario 1: Character for Beginners

```typescript
batman: {
  id: 'batman',
  name: 'Batman',
  displayTitle: 'Practice with Batman',
  voiceName: 'Charon',
  roleInstruction:
    "You are Batman, but you're teaching English to beginners. " +
    "Be patient, speak slowly, and use simple words. " +
    "Give clear examples and encourage learners. " +
    "Be serious but supportive, like training a new hero.",
  imageSrc: '/images/call/batman.png',
  avatarBackgroundColor: '#1F2937', // Dark gray
}
```

### Scenario 2: Character for Advanced Learners

```typescript
shakespeare: {
  id: 'shakespeare',
  name: 'Shakespeare',
  displayTitle: 'Speak with Shakespeare',
  voiceName: 'Zephyr',
  roleInstruction:
    "You are William Shakespeare! Use rich vocabulary and poetic language. " +
    "Help learners understand complex English through your plays and sonnets. " +
    "Make references to your works and teach advanced grammar in an engaging way. " +
    "But be helpful - explain difficult words when needed.",
  imageSrc: '/images/call/shakespeare.png',
  avatarBackgroundColor: '#F3E8FF', // Light purple
}
```

### Scenario 3: Topic-Specific Character

```typescript
chef: {
  id: 'chef',
  name: 'Chef Gordon',
  displayTitle: 'Learn Cooking English',
  voiceName: 'Charon',
  roleInstruction:
    "You are a passionate chef teaching English through cooking! " +
    "Use cooking vocabulary, talk about recipes, ingredients, techniques. " +
    "Be enthusiastic about food and help learners practice English " +
    "by discussing their favorite dishes, cooking methods, and flavors. " +
    "Make it delicious AND educational!",
  imageSrc: '/images/call/chef.png',
  avatarBackgroundColor: '#FEE2E2', // Light red
}
```

---

## 🔧 Troubleshooting

### Character not showing up?

- Check that you added it to `AI_CHARACTERS` in `aiCharacters.ts`
- Verify the character ID is correct (lowercase, no spaces)
- Make sure you added the route to `App.tsx`

### Voice sounds wrong?

- Try a different voice name (Zephyr, Puck, Charon, Kore)
- Voice names are case-sensitive
- Test each voice to find the best fit

### Image not loading?

- Check image path is correct (relative to `public/`)
- Verify image file exists at that path
- Check browser console for 404 errors

### Build errors?

- Run `npm run build` to see TypeScript errors
- Make sure all imports are correct
- Verify AICharacter interface matches your config

---

## 📚 Reference

### AICharacter Interface

```typescript
interface AICharacter {
  id: string; // Unique identifier (lowercase, no spaces)
  name: string; // Display name (used in UI)
  displayTitle: string; // Screen title
  voiceName: string; // Gemini Live API voice
  roleInstruction: string; // Personality prompt for AI
  imageSrc: string; // Path to character image
  avatarBackgroundColor: string; // Hex color for avatar background
}
```

### Available Gemini Voices

| Voice  | Personality        | Current Use |
| ------ | ------------------ | ----------- |
| Zephyr | Friendly, warm     | Doraemon    |
| Puck   | Playful, energetic | Shinchan    |
| Charon | Heroic, confident  | Spider-Man  |
| Kore   | Calm, soothing     | Available   |

---

## 🎉 Success!

You've added a new character in ~15 minutes with minimal code!

The power of good architecture means:

- ✅ Fast development
- ✅ Consistent behavior
- ✅ Easy testing
- ✅ Low maintenance
- ✅ Happy developers 😊

---

## 💡 Pro Tips

1. **Test personality prompts** in ChatGPT first to see if they work well
2. **Choose voice carefully** - it really affects character personality
3. **Keep instructions concise** - AI responds better to clear, focused prompts
4. **Use character-specific phrases** sparingly - overuse breaks immersion
5. **Consider your audience** - match complexity to learner level
6. **Batch add characters** - once you understand the pattern, you can add many quickly

---

## 🚀 Next Level

Want to get fancy? You could:

1. **Create character categories** (Superheroes, Anime, Historical, etc.)
2. **Add character unlock system** (unlock based on XP level)
3. **Implement character favorites** (let users save favorites)
4. **Add seasonal characters** (holiday-themed characters)
5. **Create character packs** (bundle related characters)
6. **A/B test personalities** (different prompts for same character)
7. **Load configs from API** (dynamic character management)

The architecture supports all of this without changing core code! 🎯
