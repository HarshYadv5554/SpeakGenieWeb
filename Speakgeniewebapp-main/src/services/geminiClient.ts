import { generateContent } from './geminiProxy';

// Types
export interface GeminiChatMessage {
  role: 'user' | 'model';
  content: string;
}

// Helper to format messages into a single prompt
function formatMessagesToPrompt(messages: GeminiChatMessage[]): string {
  const history = messages.map(msg => 
    `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`
  ).join('\n\n');
  
  return history;
}
// Public API
export async function sendGeminiChat(
  messages: GeminiChatMessage[],
  languagePrompt: string,
): Promise<string | null> {
  try {
    let prompt = formatMessagesToPrompt(messages);
    
    // If prompt is empty but we have a languagePrompt, use it as the prompt
    // This handles cases where sendGeminiChat is called with empty messages array
    // and the languagePrompt actually contains the prompt content
    if (!prompt.trim() && languagePrompt) {
      prompt = languagePrompt;
    }
    
    // Ensure prompt is not empty
    if (!prompt.trim()) {
      throw new Error('Prompt cannot be empty');
    }
    
    // Only set systemInstruction if we have message history (to avoid duplicating the prompt)
    // When messages are empty, languagePrompt is used as the main prompt
    const systemInstruction = messages.length > 0 ? languagePrompt : undefined;
    
    const response = await generateContent({
      prompt,
      model: 'models/gemini-2.5-flash',
      systemInstruction,
    });
    
    return response;
  } catch (error) {
    console.error('[Gemini] Chat request failed:', error);
    return null;
  }
}

