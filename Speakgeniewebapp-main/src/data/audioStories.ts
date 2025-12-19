import { getAssetUrl } from '../utils/assetUrl';

export type AgeGroup = '0-9' | '10-13' | '14-16+';

export interface AudioStory {
  id: string;
  title: string;
  description: string;
  audioPath: string; // Path to audio file (served via getAssetUrl from GCS)
  scriptPath: string; // Path to script text file
  coverImage: string; // Pexels image URL
  duration?: string; // Estimated duration
  ageGroup: AgeGroup; // Age group for this story
}

export const audioStories: AudioStory[] = [
  // Age 0-9 stories
  {
    id: 'prahlad-inner-strength',
    title: 'Prahlad - Inner Strength',
    description: 'A tale of inner strength overcoming fear and adversity',
    // File in GCS: "Prahlad -Inner Strength.mp3"
    audioPath: getAssetUrl('audiostory/Prahlad -Inner Strength/Prahlad -Inner Strength.mp3'),
    scriptPath: getAssetUrl('audiostory/Prahlad -Inner Strength/Prahlad – Inner Strength Over Fear.txt'),
    coverImage: getAssetUrl('images/stories/prahlad.png'),
    ageGroup: '0-9',
  },
  {
    id: 'teamwork-leadership',
    title: 'Teamwork and Leadership',
    description: 'Learn the importance of working together and leading with kindness',
    // File in GCS: "Teamwork and Leadership.mp3"
    audioPath: getAssetUrl('audiostory/Teamwork and Leadership/Teamwork and Leadership.mp3'),
    scriptPath: getAssetUrl('audiostory/Teamwork and Leadership/Teamwork and Leadership.txt'),
    coverImage: getAssetUrl('images/stories/teamwork and leadership.png'),
    ageGroup: '0-9',
  },
  {
    id: 'magic-pencil',
    title: 'The Magic Pencil',
    description: 'A magical adventure about creativity and imagination',
    // File in GCS: "The Magic Pencil.mp3"
    audioPath: getAssetUrl('audiostory/The Magic Pencil/The Magic Pencil.mp3'),
    scriptPath: getAssetUrl('audiostory/The Magic Pencil/The Magic Pencil.txt'),
    coverImage: getAssetUrl('images/stories/the magic pencil.png'),
    ageGroup: '0-9',
  },
  {
    id: 'melody-friendship',
    title: 'The Melody of Friendship',
    description: 'A heartwarming story about friendship and courage',
    // File in GCS: "The Melody of Friendship.mp3"
    audioPath: getAssetUrl('audiostory/The Melody of Friendship/The Melody of Friendship.mp3'),
    scriptPath: getAssetUrl('audiostory/The Melody of Friendship/The Melody of Friendship and Courage.txt'),
    coverImage: getAssetUrl('images/stories/the melody of frendship and courage.png'),
    ageGroup: '0-9',
  },
  {
    id: 'monkey-king',
    title: 'The Monkey King',
    description: 'A story of selflessness and helping others',
    // File in GCS: "The Monkey King.mp3"
    audioPath: getAssetUrl('audiostory/The Monkey King/The Monkey King.mp3'),
    scriptPath: getAssetUrl('audiostory/The Monkey King/The Monkey King – Selflessness.txt'),
    coverImage: getAssetUrl('images/stories/the monkey king.jpeg'),
    ageGroup: '0-9',
  },
  {
    id: 'wind-and-sun',
    title: 'The Wind and the Sun',
    description: 'A classic fable about kindness and gentleness',
    // File in GCS: "The Wind and the Sun.mp3"
    audioPath: getAssetUrl('audiostory/The Wind and the sun/The Wind and the Sun.mp3'),
    scriptPath: getAssetUrl('audiostory/The Wind and the sun/The Wind and the Sun.txt'),
    coverImage: getAssetUrl('images/stories/the wind and the sun.png'),
    ageGroup: '0-9',
  },
  {
    id: 'waiting-with-foxy',
    title: 'Waiting with Foxy',
    description: 'A delightful story about patience and friendship',
    // File in GCS: "Waiting with Foxy.mp3"
    audioPath: getAssetUrl('audiostory/Waiting with Foxy/Waiting with Foxy.mp3'),
    scriptPath: getAssetUrl('audiostory/Waiting with Foxy/Waiting with Foxy.txt'),
    coverImage: getAssetUrl('images/stories/waiting with foxy.png'),
    ageGroup: '0-9',
  },
  // Age 10-13 stories
  {
    id: 'arabian-nights',
    title: 'Arabian Nights',
    description: 'An enchanting tale of adventure and wonder from the Arabian Nights',
    audioPath: getAssetUrl('audiostory/age10-13/Arabian Nights.mp3'),
    scriptPath: getAssetUrl('audiostory/age10-13/Arabian-Nights.txt'),
    coverImage: getAssetUrl('audiostory/age10-13/coverimages/arabian.png'),
    ageGroup: '10-13',
  },
  {
    id: 'bridges-at-breakfast',
    title: 'Bridges at the Breakfast',
    description: 'A story about building connections and understanding others',
    audioPath: getAssetUrl('audiostory/age10-13/Bridges at the Breakfast.mp3'),
    scriptPath: getAssetUrl('audiostory/age10-13/Bridges-at-the-Breakfast.txt'),
    coverImage: getAssetUrl('audiostory/age10-13/coverimages/Bridges at the Breakfast.png'),
    ageGroup: '10-13',
  },
  {
    id: 'swara-at-beach',
    title: 'Swara at the Beach',
    description: 'Episode 1: Join Swara on her exciting beach adventure',
    audioPath: getAssetUrl('audiostory/age10-13/Swara at the Beach.mp3'),
    scriptPath: getAssetUrl('audiostory/age10-13/Swara-at-the-Beach.txt'),
    coverImage: getAssetUrl('audiostory/age10-13/coverimages/swara-beach.png'),
    ageGroup: '10-13',
  },
  {
    id: 'swara-in-forest',
    title: 'Swara in the Forest',
    description: 'Episode 3: Discover the mysteries of the forest with Swara',
    audioPath: getAssetUrl('audiostory/age10-13/Swara in the Forest .mp3'),
    scriptPath: getAssetUrl('audiostory/age10-13/Swara-in-the-Forest.txt'),
    coverImage: getAssetUrl('audiostory/age10-13/coverimages/swara-forest.png'),
    ageGroup: '10-13',
  },
  {
    id: 'library-of-dreams',
    title: 'The Library of Dreams',
    description: 'A magical journey through a library where books come to life',
    audioPath: getAssetUrl('audiostory/age10-13/The Library of Dreams.mp3'),
    scriptPath: getAssetUrl('audiostory/age10-13/The-Library-of-Dreams.txt'),
    coverImage: getAssetUrl('audiostory/age10-13/coverimages/library.png'),
    ageGroup: '10-13',
  },
  {
    id: 'power-of-focus',
    title: 'The Power of Focus',
    description: 'Learn how concentration and focus can help achieve great things',
    audioPath: getAssetUrl('audiostory/age10-13/The Power of Focus.mp3'),
    scriptPath: getAssetUrl('audiostory/age10-13/The-Power-of-Focus.txt'),
    coverImage: getAssetUrl('audiostory/age10-13/coverimages/focus.png'),
    ageGroup: '10-13',
  },
  {
    id: 'year-of-wonders',
    title: 'Year of Wonders',
    description: 'A year filled with extraordinary events and discoveries',
    // Note: File is stored under age10-13 in the bucket
    audioPath: getAssetUrl('audiostory/age10-13/Year of Wonders.mp3'),
    scriptPath: getAssetUrl('audiostory/age10-13/Year-of-Wonders.txt'),
    coverImage: getAssetUrl('audiostory/age10-13/coverimages/wonders.png'),
    ageGroup: '10-13',
  },
  // Age 14-16+ stories
  {
    id: 'choosing-right-path',
    title: 'Choosing the Right Path',
    description: 'A thoughtful story about making important life decisions',
    // Note: MP3 filename in GCS uses spaces, not hyphens
    audioPath: getAssetUrl('audiostory/age14-16/Choosing the Right Path.mp3'),
    scriptPath: getAssetUrl('audiostory/age14-16/Choosing-the-Right-Path.txt'),
    coverImage: getAssetUrl('audiostory/age14-16/coverimages/Choosing the Right Path.png'),
    ageGroup: '14-16+',
  },
  {
    id: 'fountain-and-mayor',
    title: 'The Fountain and the Mayor',
    description: 'A story about community, leadership, and making a difference',
    audioPath: getAssetUrl('audiostory/age14-16/The Fountain and the Mayor.mp3'),
    scriptPath: getAssetUrl('audiostory/age14-16/The-Fountain-and-the-Mayor.txt'),
    coverImage: getAssetUrl('audiostory/age14-16/coverimages/The Fountain and the Mayor.png'),
    ageGroup: '14-16+',
  },
  {
    id: 'lesson-of-sapling',
    title: 'The Lesson of the Sapling',
    description: 'A story on bad habits and the power of change',
    audioPath: getAssetUrl('audiostory/age14-16/The Lesson of the Sapling.mp3'),
    scriptPath: getAssetUrl('audiostory/age14-16/The-Lesson-of-the-Sapling.txt'),
    coverImage: getAssetUrl('audiostory/age14-16/coverimages/The Lesson of the Sapling – A Story on Bad Habits.png'),
    ageGroup: '14-16+',
  },
  {
    id: 'magical-pot',
    title: 'The Magical Pot',
    description: 'A story on letting go and finding inner peace',
    audioPath: getAssetUrl('audiostory/age14-16/The Magical Pot.mp3'),
    scriptPath: getAssetUrl('audiostory/age14-16/The-Magical-Pot.txt'),
    coverImage: getAssetUrl('audiostory/age14-16/coverimages/The Magical Pot – A Story on Letting Go.png'),
    ageGroup: '14-16+',
  },
  {
    id: 'path-of-purpose',
    title: 'The Path of Purpose',
    description: 'Discover your purpose and follow your dreams',
    audioPath: getAssetUrl('audiostory/age14-16/The Path of Purpose.mp3'),
    scriptPath: getAssetUrl('audiostory/age14-16/The-Path-of-Purpose.txt'),
    coverImage: getAssetUrl('audiostory/age14-16/coverimages/The path of purpose.png'),
    ageGroup: '14-16+',
  },
  {
    id: 'three-little-pigs-incident',
    title: 'The Three Little Pigs Incident',
    description: 'A modern retelling with unexpected twists and lessons',
    audioPath: getAssetUrl('audiostory/age14-16/The Three Little Pigs Incident.mp3'),
    scriptPath: getAssetUrl('audiostory/age14-16/The-Three-Little-Pigs-Incident.txt'),
    coverImage: getAssetUrl('audiostory/age14-16/coverimages/The Three Little Pigs Incident.png'),
    ageGroup: '14-16+',
  },
  {
    id: 'wise-child',
    title: 'The Wise Child',
    description: 'A story on gratitude and appreciating what we have',
    audioPath: getAssetUrl('audiostory/age14-16/The Wise Child.mp3'),
    scriptPath: getAssetUrl('audiostory/age14-16/The-Wise-Child.txt'),
    coverImage: getAssetUrl('audiostory/age14-16/coverimages/the wise child.png'),
    ageGroup: '14-16+',
  },
];

/**
 * Get user's age from birthYear
 */
export function getUserAge(birthYear?: string): number | null {
  if (!birthYear || birthYear.length !== 4) return null;
  const year = parseInt(birthYear, 10);
  if (isNaN(year)) return null;
  const currentYear = new Date().getFullYear();
  return currentYear - year;
}

/**
 * Get age group from user age
 */
export function getAgeGroup(age: number | null): AgeGroup | null {
  if (age === null) return null;
  if (age >= 0 && age <= 9) return '0-9';
  if (age >= 10 && age <= 13) return '10-13';
  if (age >= 14) return '14-16+';
  return null;
}

/**
 * Filter stories by age group
 */
export function getStoriesByAgeGroup(ageGroup: AgeGroup | null): AudioStory[] {
  if (ageGroup === null) return audioStories;
  return audioStories.filter(story => story.ageGroup === ageGroup);
}

/**
 * Get all stories (no filter)
 */
export function getAllStories(): AudioStory[] {
  return audioStories;
}

