/**
 * Text Cleaner Utility
 * Removes markdown formatting and cleans text for display
 */

/**
 * Remove markdown formatting from text
 * Removes: **, ***, __, #, *, -, etc.
 */
export function cleanMarkdown(text: string): string {
  if (!text) return '';
  
  return text
    // Remove markdown bold/italic
    .replace(/\*\*\*/g, '')
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/___/g, '')
    .replace(/__/g, '')
    .replace(/_/g, '')
    // Remove markdown headers
    .replace(/^#{1,6}\s+/gm, '')
    // Remove markdown lists
    .replace(/^[-*+]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    // Remove markdown code blocks
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`]*`/g, '')
    // Remove markdown links
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1')
    // Remove markdown images
    .replace(/!\[([^\]]*)\]\([^\)]+\)/g, '$1')
    // Remove extra whitespace
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

/**
 * Clean text for display in UI
 * Removes markdown and limits length
 */
export function cleanTextForDisplay(text: string, maxLength?: number): string {
  let cleaned = cleanMarkdown(text);
  
  if (maxLength && cleaned.length > maxLength) {
    cleaned = cleaned.substring(0, maxLength) + '...';
  }
  
  return cleaned;
}

/**
 * Clean array of strings
 */
export function cleanStringArray(strings: string[]): string[] {
  return strings.map(cleanMarkdown);
}


