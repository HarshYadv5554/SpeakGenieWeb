import { getAssetUrl } from '../utils/assetUrl';

export type RoleplayCardStatus = 'completed' | 'available' | 'locked';

export interface RoleplayCard {
  id: string;
  title: string;
  emoji: string;
  status: RoleplayCardStatus;
  coverImage?: string; // Local image path (e.g., '/images/roleplay/...')
}

export interface RoleplayLevel {
  level: number;
  status: 'current' | 'upcoming' | 'completed';
  cards: RoleplayCard[];
}

export interface RoleplayMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  hasAudio?: boolean;
  hasTranslate?: boolean;
}

export interface RoleplayScenario {
  id: string;
  title: string;
  emoji: string;
  status: RoleplayCardStatus;
  level: number;
  hint?: string;
  messages: RoleplayMessage[];
  coverImage?: string; // Local image path (e.g., '/images/roleplay/...')
  voiceName?: string; // Gemini Live voice name (Zephyr, Puck, Charon, Kore, Fenrir, Aoede)
  roleInstruction?: string; // Custom role instruction for this scenario
}

export const roleplayLevels: RoleplayLevel[] = [
  {
    level: 1,
    status: 'current',
    cards: [
      { 
        id: 'meet-new-friend', 
        title: 'Meet a New Friend', 
        emoji: '🧑🏻', 
        status: 'available',
        coverImage: getAssetUrl('images/roleplay/MEET A NEW FRIEND.jpeg')
      },
      { 
        id: 'daily-yoga-scenarios', 
        title: 'Daily Yoga Practice', 
        emoji: '🧘🏻‍♀️', 
        status: 'available',
        coverImage: getAssetUrl('images/roleplay/DAILY YOGA PRACTICE.jpeg')
      },
      { 
        id: 'having-food', 
        title: 'Having Food with Friends', 
        emoji: '🍕', 
        status: 'available',
        coverImage: getAssetUrl('images/roleplay/HAVING FOOD WITH FRIENDS.jpeg')
      },
      { 
        id: 'school-day', 
        title: 'A Day at School', 
        emoji: '📚', 
        status: 'available',
        coverImage: getAssetUrl('images/roleplay/A DAY AT SCHOOL.jpeg')
      }
    ]
  },
  {
    level: 2,
    status: 'current',
    cards: [
      { 
        id: 'daily-life', 
        title: 'Daily Life Scenarios', 
        emoji: '👋', 
        status: 'available',
        coverImage: getAssetUrl('images/roleplay/DAILY LIFE SCENARIO.jpeg')
      },
      { 
        id: 'shopping-adventure', 
        title: 'Shopping Adventure', 
        emoji: '🛍️', 
        status: 'available',
        coverImage: getAssetUrl('images/roleplay/SHOPPING ADVENTURE.jpeg')
      },
      { 
        id: 'playground-fun', 
        title: 'Playground Fun', 
        emoji: '🎮', 
        status: 'available',
        coverImage: getAssetUrl('images/roleplay/PLAYGROUND FUN.jpeg')
      },
      { 
        id: 'family-time', 
        title: 'Family Time', 
        emoji: '👨‍👩‍👧‍👦', 
        status: 'available',
        coverImage: getAssetUrl('images/roleplay/FAMILY TIME.jpeg')
      }
    ]
  }
];

export const roleplayScenarios: Record<string, RoleplayScenario> = {
  'meet-new-friend': {
    id: 'meet-new-friend',
    level: 1,
    title: 'Meet a New Friend',
    emoji: '🧑🏻',
    status: 'available',
    hint: 'Introduce yourself with your name, age and one fun fact!',
    coverImage: getAssetUrl('images/roleplay/MEET A NEW FRIEND.jpeg'),
    voiceName: 'Zephyr', // Friendly, warm voice
    roleInstruction: 'You are a friendly new friend meeting someone for the first time. Be warm, welcoming, and curious. Ask about their name, age, hobbies, and interests. Keep responses short (under 60 words), simple, and encouraging. Make them feel comfortable and excited to make a new friend!',
    messages: [
      {
        id: '1',
        sender: 'bot',
        text: 'Hi there! I\'m so excited to meet you! What\'s your name?',
        hasAudio: true,
        hasTranslate: true
      }
    ]
  },
  'daily-yoga-scenarios': {
    id: 'daily-yoga-scenarios',
    level: 1,
    title: 'Daily Yoga Practice',
    emoji: '🧘🏻‍♀️',
    status: 'available',
    hint: 'Describe your favorite yoga pose and why you enjoy it.',
    coverImage: getAssetUrl('images/roleplay/DAILY YOGA PRACTICE.jpeg'),
    voiceName: 'Aoede', // Calm, peaceful voice
    roleInstruction: 'You are a calm and peaceful yoga instructor. Speak slowly and mindfully. Encourage the student to describe their yoga practice, favorite poses, and how yoga makes them feel. Keep responses short (under 60 words), gentle, and inspiring.',
    messages: [
      {
        id: '1',
        sender: 'bot',
        text: 'Namaste! Let\'s talk about your yoga practice. What\'s your favorite pose?',
        hasAudio: true,
        hasTranslate: true
      }
    ]
  },
  'having-food': {
    id: 'having-food',
    level: 1,
    title: 'Having Food with Friends',
    emoji: '🍕',
    status: 'available',
    hint: 'Talk about what food you enjoy sharing with friends.',
    coverImage: getAssetUrl('images/roleplay/HAVING FOOD WITH FRIENDS.jpeg'),
    voiceName: 'Puck', // Playful, energetic voice
    roleInstruction: 'You are a fun friend who loves food! Be enthusiastic and playful. Ask about favorite foods, snacks, and meals shared with friends. Keep responses short (under 60 words), energetic, and full of excitement about food!',
    messages: [
      {
        id: '1',
        sender: 'bot',
        text: 'Hey! I\'m so hungry! What\'s your favorite food to share with friends?',
        hasAudio: true,
        hasTranslate: true
      }
    ]
  },
  'school-day': {
    id: 'school-day',
    level: 1,
    title: 'A Day at School',
    emoji: '📚',
    status: 'available',
    hint: 'Describe your school day, classes, and activities.',
    coverImage: getAssetUrl('images/roleplay/A DAY AT SCHOOL.jpeg'),
    voiceName: 'Kore', // Clear, educational voice
    roleInstruction: 'You are a friendly classmate at school. Be curious about their school day, favorite subjects, teachers, and friends. Keep responses short (under 60 words), encouraging, and help them practice talking about school activities.',
    messages: [
      {
        id: '1',
        sender: 'bot',
        text: 'Hi! How was your day at school? What did you learn today?',
        hasAudio: true,
        hasTranslate: true
      }
    ]
  },
  'daily-life': {
    id: 'daily-life',
    level: 2,
    title: 'Daily Life Scenarios',
    emoji: '👋',
    status: 'available',
    hint: 'Describe your daily routine from morning till bedtime.',
    coverImage: getAssetUrl('images/roleplay/DAILY LIFE SCENARIO.jpeg'),
    voiceName: 'Fenrir', // Confident, clear voice
    roleInstruction: 'You are a helpful friend discussing daily routines. Ask about morning routines, school activities, after-school time, and bedtime. Keep responses short (under 60 words), clear, and help them practice describing their day.',
    messages: [
      {
        id: '1',
        sender: 'bot',
        text: 'Good morning! Tell me about your daily routine. What do you do after waking up?',
        hasAudio: true,
        hasTranslate: true
      }
    ]
  },
  'shopping-adventure': {
    id: 'shopping-adventure',
    level: 2,
    title: 'Shopping Adventure',
    emoji: '🛍️',
    status: 'available',
    hint: 'Talk about shopping, buying things, and making choices.',
    coverImage: getAssetUrl('images/roleplay/SHOPPING ADVENTURE.jpeg'),
    voiceName: 'Charon', // Confident, helpful voice
    roleInstruction: 'You are a helpful shopping companion. Ask about favorite stores, things they like to buy, shopping with family, and making choices. Keep responses short (under 60 words), friendly, and help them practice shopping vocabulary.',
    messages: [
      {
        id: '1',
        sender: 'bot',
        text: 'Let\'s go shopping! What do you like to buy? What\'s your favorite store?',
        hasAudio: true,
        hasTranslate: true
      }
    ]
  },
  'playground-fun': {
    id: 'playground-fun',
    level: 2,
    title: 'Playground Fun',
    emoji: '🎮',
    status: 'available',
    hint: 'Describe games, activities, and fun times at the playground.',
    coverImage: getAssetUrl('images/roleplay/PLAYGROUND FUN.jpeg'),
    voiceName: 'Puck', // Playful, fun voice
    roleInstruction: 'You are a playful friend at the playground! Be energetic and fun. Ask about favorite games, activities, playground equipment, and playing with friends. Keep responses short (under 60 words), exciting, and full of enthusiasm!',
    messages: [
      {
        id: '1',
        sender: 'bot',
        text: 'Yay! Let\'s play! What\'s your favorite game at the playground?',
        hasAudio: true,
        hasTranslate: true
      }
    ]
  },
  'family-time': {
    id: 'family-time',
    level: 2,
    title: 'Family Time',
    emoji: '👨‍👩‍👧‍👦',
    status: 'available',
    hint: 'Talk about family members, activities together, and family traditions.',
    coverImage: getAssetUrl('images/roleplay/FAMILY TIME.jpeg'),
    voiceName: 'Zephyr', // Warm, family-friendly voice
    roleInstruction: 'You are a warm family member. Be loving and interested. Ask about family members, activities done together, family traditions, and special moments. Keep responses short (under 60 words), warm, and encouraging.',
    messages: [
      {
        id: '1',
        sender: 'bot',
        text: 'I love spending time with family! Tell me about your family. What do you like to do together?',
        hasAudio: true,
        hasTranslate: true
      }
    ]
  }
};

export const getScenarioById = (id: string) => roleplayScenarios[id];


