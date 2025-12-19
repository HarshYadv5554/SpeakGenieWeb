import { sendGeminiChat } from './geminiClient';
import type { UserProfile } from '../contexts/AuthContext';

export interface VideoRecommendation {
  title: string;
  embedUrl: string;
  watchUrl: string;
  thumbnailUrl?: string;
  channelTitle?: string;
  description?: string;
}


/**
 * Get user's age from birthYear or age field
 */
function getUserAge(userProfile: UserProfile | null | undefined): number | null {
  if (!userProfile) return null;

  // Try birthYear first
  if (userProfile.birthYear) {
    const birthYear = parseInt(userProfile.birthYear, 10);
    if (!isNaN(birthYear)) {
      const currentYear = new Date().getFullYear();
      return currentYear - birthYear;
    }
  }

  // Fallback to age field
  if (userProfile.age) {
    const age = parseInt(userProfile.age, 10);
    if (!isNaN(age)) {
      return age;
    }
  }

  return null;
}

/**
 * Generate age-appropriate search queries for vocabulary and spoken English improvement
 */
async function generateSearchQueries(
  userProfile: UserProfile | null | undefined
): Promise<string[]> {
  const age = getUserAge(userProfile);
  const grade = userProfile?.grade || 'not specified';
  const englishLevel = userProfile?.englishLevel || 'intermediate';
  const firstName = userProfile?.firstName || 'learner';

  const ageContext = age
    ? `The learner is ${age} years old`
    : grade !== 'not specified'
      ? `The learner is in ${grade} grade`
      : 'The learner is a young student';

  const prompt = `You are an ESL tutor creating YouTube video search queries for a student.

${ageContext}
- Grade: ${grade}
- English Level: ${englishLevel}
- Name: ${firstName}

Generate 5 specific YouTube search query phrases (each 3-6 words) focused on:
1. Vocabulary building appropriate for this age/grade
2. Spoken English practice and pronunciation
3. Conversational English skills
4. Age-appropriate English learning content

Make queries specific and educational. Examples:
- For age 8-10: "English vocabulary for kids", "Basic English conversation practice"
- For age 11-13: "English speaking practice for beginners", "Learn new English words"
- For age 14+: "Advanced English vocabulary", "English conversation practice"

Return ONLY a JSON array of 5 search query strings, nothing else. Format:
["query 1", "query 2", "query 3", "query 4", "query 5"]`;

  try {
    const response = await sendGeminiChat([], prompt);
    if (!response) {
      // Fallback queries based on age
      return getFallbackQueries(age);
    }

    // Extract JSON array from response
    const jsonMatch = response.match(/\[.*?\]/s);
    if (jsonMatch) {
      const queries = JSON.parse(jsonMatch[0]);
      if (Array.isArray(queries) && queries.length > 0) {
        return queries.slice(0, 5);
      }
    }

    return getFallbackQueries(age);
  } catch (error) {
    console.error('Error generating search queries:', error);
    return getFallbackQueries(age);
  }
}

/**
 * Fallback queries based on age
 */
function getFallbackQueries(age: number | null): string[] {
  if (age === null) {
    return [
      'English vocabulary for kids',
      'English speaking practice',
      'Learn English words',
      'English conversation practice',
      'English pronunciation practice'
    ];
  }

  if (age <= 10) {
    return [
      'English vocabulary for kids',
      'Basic English conversation for children',
      'Learn English words for beginners',
      'English speaking practice for kids',
      'Simple English stories for learning'
    ];
  } else if (age <= 13) {
    return [
      'English vocabulary building',
      'English conversation practice for beginners',
      'Learn new English words',
      'English speaking practice',
      'English pronunciation exercises'
    ];
  } else {
    return [
      'Advanced English vocabulary',
      'English conversation practice',
      'English speaking fluency',
      'English vocabulary expansion',
      'English pronunciation improvement'
    ];
  }
}

/**
 * Fetch videos from YouTube Data API
 */
async function fetchYouTubeVideos(
  searchQueries: string[],
  refreshMode: boolean = false
): Promise<{ videos: VideoRecommendation[]; error?: string }> {
  const YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

  if (!YOUTUBE_API_KEY) {
    return {
      videos: [],
      error: 'YouTube API key is not configured. Please add VITE_YOUTUBE_API_KEY to your .env.local file.'
    };
  }

  const allVideos: Map<string, VideoRecommendation> = new Map();
  let apiError: string | undefined;

  // When refreshing, shuffle queries and use different order parameters to get different results
  let queriesToUse = [...searchQueries];
  if (refreshMode) {
    // Shuffle the queries array to change search order
    queriesToUse = queriesToUse.sort(() => Math.random() - 0.5);
  }

  // Different order parameters to get varied results on refresh
  const orderOptions: Array<'relevance' | 'date' | 'rating' | 'viewCount' | 'title'> =
    ['relevance', 'date', 'rating', 'viewCount'];

  // Select order based on refresh mode
  const order = refreshMode
    ? orderOptions[Math.floor(Math.random() * orderOptions.length)]
    : 'relevance';

  // Fetch videos for each search query (limit to first 3 queries to avoid rate limits)
  for (let i = 0; i < Math.min(queriesToUse.length, 3); i++) {
    const query = queriesToUse[i];

    // Add variation to query on refresh to get different results
    let searchQuery = query;
    if (refreshMode && i > 0) {
      // Add some variation terms to get different results
      const variations = ['tutorial', 'lesson', 'practice', 'learn', 'guide', 'tips'];
      const randomVariation = variations[Math.floor(Math.random() * variations.length)];
      // Only add variation if not already in query
      if (!query.toLowerCase().includes(randomVariation)) {
        searchQuery = `${query} ${randomVariation}`;
      }
    }

    try {
      const url = new URL('https://www.googleapis.com/youtube/v3/search');
      url.searchParams.set('part', 'snippet');
      url.searchParams.set('q', searchQuery);
      url.searchParams.set('type', 'video');
      url.searchParams.set('maxResults', '5');
      url.searchParams.set('key', YOUTUBE_API_KEY);
      url.searchParams.set('videoEmbeddable', 'true');
      url.searchParams.set('safeSearch', 'strict');
      url.searchParams.set('order', order);

      const response = await fetch(url.toString());
      const data = await response.json();

      if (!response.ok) {
        // Check for specific API errors
        if (data.error) {
          const errorMessage = data.error.message || 'Unknown error';
          if (errorMessage.includes('API key') || errorMessage.includes('invalid')) {
            apiError = `YouTube API key error: ${errorMessage}. Please check your API key configuration.`;
          } else if (errorMessage.includes('quota') || errorMessage.includes('limit')) {
            apiError = 'YouTube API quota exceeded. Please try again later.';
          } else {
            apiError = `YouTube API error: ${errorMessage}`;
          }
        } else {
          apiError = `YouTube API returned status ${response.status}. Please check your API key and ensure YouTube Data API v3 is enabled.`;
        }
        console.error(`YouTube API error for query "${query}":`, response.status, data);
        continue;
      }

      if (data.items && Array.isArray(data.items)) {
        data.items.forEach((item: any) => {
          if (item.id?.videoId && !allVideos.has(item.id.videoId)) {
            allVideos.set(item.id.videoId, {
              title: item.snippet.title,
              embedUrl: `https://www.youtube.com/embed/${item.id.videoId}`,
              watchUrl: `https://www.youtube.com/watch?v=${item.id.videoId}`,
              thumbnailUrl: item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url,
              channelTitle: item.snippet.channelTitle,
              description: item.snippet.description
            });
          }
        });
      }

      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 200));
    } catch (error: any) {
      console.error(`Error fetching videos for query "${query}":`, error);
      if (!apiError) {
        apiError = `Network error: ${error.message || 'Failed to connect to YouTube API'}`;
      }
    }
  }

  const videos = Array.from(allVideos.values()).slice(0, 6);

  // If no videos found and we have an error, return the error
  if (videos.length === 0 && apiError) {
    return { videos: [], error: apiError };
  }

  // If no videos found but no error, it might be a different issue
  if (videos.length === 0) {
    return {
      videos: [],
      error: 'No videos found. This could be due to API restrictions or search query issues. Please check your YouTube API key configuration and ensure YouTube Data API v3 is enabled.'
    };
  }

  return { videos };
}

/**
 * Main function to get video recommendations based on user profile
 */
export async function getVideoRecommendations(
  userProfile: UserProfile | null | undefined,
  refreshMode: boolean = false
): Promise<{ videos: VideoRecommendation[]; error?: string }> {
  try {
    const searchQueries = await generateSearchQueries(userProfile);
    const result = await fetchYouTubeVideos(searchQueries, refreshMode);
    return result;
  } catch (error: any) {
    console.error('Error getting video recommendations:', error);
    return {
      videos: [],
      error: `Unexpected error: ${error.message || 'Failed to fetch video recommendations'}`
    };
  }
}
