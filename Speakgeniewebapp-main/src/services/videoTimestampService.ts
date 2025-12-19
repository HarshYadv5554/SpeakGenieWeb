/**
 * Video Timestamp Service
 * Parses timestamp files for interactive video learning
 */

export interface VideoTimestamp {
  time: number; // Time in seconds
  word: string; // Word or phrase to say
  originalLine: string; // Original line from file
}

export interface VideoLesson {
  id: string;
  title: string;
  videoPath: string;
  thumbnailPath?: string;
  timestamps: VideoTimestamp[];
}

/**
 * Parse timestamp from format: "MM:SS - say "word""
 */
function parseTimestampLine(line: string): VideoTimestamp | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  // Match format: "MM:SS - say "word""
  const match = trimmed.match(/^(\d{2}):(\d{2})\s*-\s*say\s+"(.+)"$/i);
  if (!match) return null;

  const minutes = parseInt(match[1], 10);
  const seconds = parseInt(match[2], 10);
  const word = match[3].trim();

  if (isNaN(minutes) || isNaN(seconds) || !word) return null;

  const timeInSeconds = minutes * 60 + seconds;

  return {
    time: timeInSeconds,
    word: word.toLowerCase(), // Normalize to lowercase for comparison
    originalLine: trimmed
  };
}

/**
 * Load and parse a timestamp file
 */
export async function loadTimestampFile(filePath: string): Promise<VideoTimestamp[]> {
  try {
    const response = await fetch(filePath);
    if (!response.ok) {
      throw new Error(`Failed to load timestamp file: ${response.statusText}`);
    }

    const text = await response.text();
    const lines = text.split('\n');
    
    const timestamps: VideoTimestamp[] = [];
    for (const line of lines) {
      const timestamp = parseTimestampLine(line);
      if (timestamp) {
        timestamps.push(timestamp);
      }
    }

    // Sort by time
    timestamps.sort((a, b) => a.time - b.time);

    return timestamps;
  } catch (error) {
    console.error('Error loading timestamp file:', error);
    throw error;
  }
}

/**
 * Get available video lessons
 */
export function getAvailableLessons(): VideoLesson[] {
  return [
    {
      id: 'lesson-1',
      title: 'Basic Everyday Words',
      // Age 6–9 Lola videos are now hosted in GCS buckets
      videoPath:
        'https://storage.googleapis.com/speakgenie-assets/Lola-videos/Lesson%201_%20Basic%20Everyday%20Words%20(1).mp4',
      thumbnailPath: '/lola-video/thumbnails/Lesson 1_ Basic Everyday Words.jpg',
      timestamps: [] // Will be loaded dynamically
    },
    {
      id: 'lesson-2',
      title: 'Colors & Shapes',
      videoPath:
        'https://storage.googleapis.com/speakgenie-assets/Lola-videos/Lesson%202_%20Colors%20%26%20Shapes%20(1).mp4',
      thumbnailPath: '/lola-video/thumbnails/Lesson 2_ Colors & Shapes.jpg',
      timestamps: []
    },
    {
      id: 'lesson-3',
      title: 'Talking About Myself',
      videoPath:
        'https://storage.googleapis.com/speakgenie-assets/Lola-videos/_Lesson%203_%20Talking%20About%20Myself.mp4',
      thumbnailPath: '/lola-video/thumbnails/Lesson 3_ Animals & Sounds.jpg',
      timestamps: []
    },
    {
      id: 'lesson-4',
      title: 'My Family & Friends',
      videoPath:
        'https://storage.googleapis.com/speakgenie-assets/Lola-videos/Lesson%204_%20My%20Family%20%26%20Friends%20(2).mp4',
      timestamps: []
    },
    {
      id: 'lesson-5',
      title: 'School Words',
      videoPath:
        'https://storage.googleapis.com/speakgenie-assets/Lola-videos/_Lesson%205_%20School%20Words.mp4',
      timestamps: []
    },
    {
      id: 'lesson-6',
      title: 'Animals & Sounds',
      videoPath:
        'https://storage.googleapis.com/speakgenie-assets/Lola-videos/Lesson%206_%20Animals%20%26%20Sounds%20(1).mp4',
      thumbnailPath: '/lola-video/thumbnails/Lesson 3_ Animals & Sounds.jpg',
      timestamps: []
    },
    {
      id: 'lesson-7',
      title: 'Daily Activities',
      videoPath:
        'https://storage.googleapis.com/speakgenie-assets/Lola-videos/_Lesson%207_%20Daily%20Activities.mp4',
      timestamps: []
    },
    {
      id: 'lesson-8',
      title: 'Feelings & Expressions',
      videoPath:
        'https://storage.googleapis.com/speakgenie-assets/Lola-videos/Lesson%208_%20Feelings%20%26%20Expressions.mp4',
      timestamps: []
    }
  ];
}

/**
 * Load a complete lesson with timestamps
 */
export async function loadLesson(lessonId: string): Promise<VideoLesson | null> {
  const lessons = getAvailableLessons();
  const lesson = lessons.find(l => l.id === lessonId);
  
  if (!lesson) return null;

  // Determine timestamp file path based on lesson
  let timestampPath = '';
  switch (lessonId) {
    case 'lesson-1':
      timestampPath = '/lola-video/Timestamp -Lesson 1_ Basic Everyday Words.txt';
      break;
    case 'lesson-2':
      timestampPath = '/lola-video/Timestamp -Lesson 2_ Colors & Shapes.txt';
      break;
    case 'lesson-3':
      timestampPath = '/lola-video/Timestamp -Lesson 3_ Talking About Myself.txt';
      break;
    case 'lesson-4':
      timestampPath = '/lola-video/Timestamp -Lesson 4_ My Family & Friends.txt';
      break;
    case 'lesson-5':
      timestampPath = '/lola-video/Timestamp -Lesson 5_ School Words.txt';
      break;
    case 'lesson-6':
      timestampPath = '/lola-video/Timestamp -Lesson 6_ Animals & Sounds.txt';
      break;
    case 'lesson-7':
      timestampPath = '/lola-video/Timestamp -Lesson 7_ Daily Activities.txt';
      break;
    case 'lesson-8':
      timestampPath = '/lola-video/Timestamp -Lesson 8_ Feelings & Expressions.txt';
      break;
    default:
      return null;
  }

  try {
    const timestamps = await loadTimestampFile(timestampPath);
    return {
      ...lesson,
      timestamps
    };
  } catch (error) {
    console.error('Error loading lesson:', error);
    return null;
  }
}

