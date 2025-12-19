/**
 * Gemini API Proxy Client
 * 
 * Calls backend proxy endpoint instead of Gemini API directly
 * to keep API key secure on server side.
 */

const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export interface GeminiProxyRequest {
  prompt: string;
  model?: string;
  systemInstruction?: string;
}

export interface GeminiProxyResponse {
  response: string;
}

export interface GeminiProxyError {
  error: string;
  details?: string;
  status?: number;
  statusText?: string;
}

/**
 * Generate content using Gemini API via backend proxy
 * 
 * @param request - The request parameters
 * @returns Generated text response
 * @throws Error if request fails
 */
export async function generateContent(request: GeminiProxyRequest): Promise<string> {
  try {
    const response = await fetch(`${BACKEND_URL}/api/gemini-generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}`;
      try {
        const error = await response.json() as GeminiProxyError;
        errorMessage = error.details || error.error || errorMessage;
      } catch {
        // Response body is not JSON, use status code
      }
      throw new Error(errorMessage);
    }
    const data = await response.json() as GeminiProxyResponse;
    return data.response;

  } catch (error) {
    console.error('[GeminiProxy] Request failed:', error);
    throw error;
  }
}

/**
 * Generate content with retry logic for transient failures
 * 
 * @param request - The request parameters
 * @param maxRetries - Maximum number of retries (default: 2)
 * @returns Generated text response
 */
export async function generateContentWithRetry(
  request: GeminiProxyRequest,
  maxRetries: number = 2
): Promise<string> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await generateContent(request);
    } catch (error) {
      lastError = error as Error;
      
      if (attempt < maxRetries) {
        // Exponential backoff: 1s, 2s, 4s
        const delay = Math.pow(2, attempt) * 1000;
        console.log(`[GeminiProxy] Retry ${attempt + 1}/${maxRetries} after ${delay}ms`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError || new Error('Failed to generate content after retries');
}
