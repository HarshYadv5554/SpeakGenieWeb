/**
 * Load script text from a text file
 */
export async function loadStoryScript(scriptPath: string): Promise<string> {
  try {
    // Encode the path to handle spaces and special characters
    const encodedPath = scriptPath.split('/').map(segment => 
      segment ? encodeURIComponent(segment) : segment
    ).join('/');
    
    const response = await fetch(encodedPath);
    if (!response.ok) {
      throw new Error(`Failed to load script: ${response.status}`);
    }
    return await response.text();
  } catch (error) {
    console.error('Error loading story script:', error);
    throw error;
  }
}

/**
 * Get audio duration from audio file
 */
export async function getAudioDuration(audioPath: string): Promise<number> {
  return new Promise((resolve) => {
    // audioPath is already correctly formed (including encoding) by getAssetUrl
    const audio = new Audio();
    let resolved = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    
    // Cleanup function to release all resources
    const cleanup = () => {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('error', onError);
      audio.pause();
      audio.src = '';
      audio.load(); // Reset the audio element
    };
    
    const resolveOnce = (duration: number, reason?: string) => {
      if (!resolved) {
        resolved = true;
        if (reason) {
          console.warn(`${reason} for ${audioPath}`);
        }
        cleanup();
        resolve(duration);
      }
    };
    
    // Set up event listeners before setting src
    const onLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        resolveOnce(audio.duration);
      } else {
        resolveOnce(180, 'Duration not available, using fallback');
      }
    };
    
    const onError = (e: Event) => {
      console.error(`Audio load error for ${audioPath}:`, e);
      resolveOnce(180, 'Audio load error, using fallback');
    };
    
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('error', onError);
    
    // Set preload to metadata only (not the entire file)
    audio.preload = 'metadata';
    
    // Set source and trigger load
    audio.src = audioPath;
    audio.load();
    
    // Add timeout to prevent hanging indefinitely
    timeoutId = setTimeout(() => {
      resolveOnce(180, 'Timeout loading duration, using fallback');
    }, 5000);
  });
}

/**
 * Format duration in seconds to MM:SS format
 */
export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

