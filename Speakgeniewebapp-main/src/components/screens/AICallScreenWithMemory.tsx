/**
 * AI Call Screen with Supermemory Integration
 * Enhanced AI call experience with long-term memory and personalization
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useConversationContext } from '../../hooks/useSupermemory';
import {
  getPersonalizedGreeting,
  generateAISystemPrompt,
} from '../../services/supermemoryIntegration';
import AICallScreen from './AICallScreen';
import { getCharacter } from '../../config/aiCharacters';

interface AICallScreenWithMemoryProps {
  characterId: string;
  onBack?: () => void;
}

/**
 * Wrapper component that adds Supermemory intelligence to AI calls
 */
const AICallScreenWithMemory: React.FC<AICallScreenWithMemoryProps> = ({
  characterId,
  onBack,
}) => {
  const { user, userProfile } = useAuth();
  const character = getCharacter(characterId);
  const [_sessionId] = useState(`session_${Date.now()}_${characterId}`);
  const [personalizedGreeting, setPersonalizedGreeting] = useState<string>('');
  const [enhancedSystemPrompt, setEnhancedSystemPrompt] = useState<string>('');
  const [isReady, setIsReady] = useState(false);

  // Memory recording hooks (currently unused - reserved for future integration)
  // const {
  //   recordMistake,
  //   recordVocabulary,
  //   recordConfidence,
  //   recordCharacterInteraction,
  //   recordTopic,
  // } = useMemoryRecorder(user?.uid || '', sessionId);

  // Load conversation context
  const { recentConversations, loading: contextLoading } = useConversationContext(
    user?.uid || '',
    characterId
  );

  // Initialize personalized experience
  useEffect(() => {
    if (!user || !userProfile || !character) return;

    const initializePersonalization = async () => {
      try {
        // Get personalized greeting
        const greeting = await getPersonalizedGreeting(
          user.uid,
          characterId,
          character.name,
          userProfile.firstName || 'friend'
        );
        setPersonalizedGreeting(greeting);

        // Get enhanced system prompt with memory context
        const systemPrompt = await generateAISystemPrompt(
          user.uid,
          characterId,
          character.name,
          userProfile.firstName || 'friend',
          character.roleInstruction
        );
        setEnhancedSystemPrompt(systemPrompt);

        setIsReady(true);
      } catch (error) {
        console.error('Error initializing personalization:', error);
        // Fall back to default experience
        setIsReady(true);
      }
    };

    initializePersonalization();
  }, [user, userProfile, character, characterId]);

  // Handle call end - process and store memories (reserved for future use)
  // const handleCallEnd = async (callData: { ... }) => { ... };

  // Show loading state while preparing personalization
  if (!isReady || contextLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Preparing your personalized experience...
          </h2>
          <p className="text-gray-600">
            Loading conversation history and preferences
          </p>
        </div>
      </div>
    );
  }

  // Render standard AI call screen with enhanced character
  const enhancedCharacter = character
    ? {
        ...character,
        roleInstruction: enhancedSystemPrompt || character.roleInstruction,
        // Add personalized greeting to the character if supported
      }
    : undefined;

  return (
    <div className="relative">
      {/* Memory Indicator */}
      <div className="absolute top-4 right-4 z-50 bg-purple-600 text-white px-3 py-1 rounded-full text-xs font-medium shadow-lg flex items-center gap-2">
        <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
        Memory Active
      </div>

      {/* Show personalized greeting hint */}
      {personalizedGreeting && recentConversations.length > 0 && (
        <div className="absolute top-16 left-1/2 transform -translate-x-1/2 z-40 bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm shadow-lg max-w-md text-center">
          💡 {character?.name} remembers your last conversation!
        </div>
      )}

      {/* Standard AI Call Screen */}
      <AICallScreen
        characterId={characterId}
        character={enhancedCharacter}
        onBack={onBack}
      />
    </div>
  );
};

// Helper functions to extract data from transcript (reserved for future use)
/*
function extractTopic(
  transcript?: Array<{ speaker: 'ai' | 'user'; text: string; timestamp: number }>
): string {
  if (!transcript || transcript.length === 0) return 'general conversation';

  const allText = transcript.map(t => t.text).join(' ').toLowerCase();

  // Simple keyword matching - in production would use AI/NLP
  if (allText.includes('animal') || allText.includes('dog') || allText.includes('cat')) {
    return 'animals';
  } else if (allText.includes('school') || allText.includes('teacher')) {
    return 'school';
  } else if (allText.includes('sport') || allText.includes('game')) {
    return 'sports';
  } else if (allText.includes('food') || allText.includes('eat')) {
    return 'food';
  } else if (allText.includes('superhero') || allText.includes('hero')) {
    return 'superheroes';
  }

  return 'general conversation';
}

function extractMistakes(
  _transcript?: Array<{ speaker: 'ai' | 'user'; text: string; timestamp: number }>
): Array<{ type: string; text: string; correction?: string; context?: string }> {
  // In production, this would use speech recognition analysis and NLP
  // For now, return empty array
  // This would be populated by the AI/speech recognition system
  return [];
}

function extractNewWords(
  _transcript?: Array<{ speaker: 'ai' | 'user'; text: string; timestamp: number }>
): Array<{ word: string; meaning: string; context?: string }> {
  // In production, this would identify new vocabulary introduced in the conversation
  // For now, return empty array
  // This would be populated by analyzing the AI's teaching moments
  return [];
}

function extractHighlights(
  _transcript?: Array<{ speaker: 'ai' | 'user'; text: string; timestamp: number }>
): string[] {
  if (!_transcript) return [];

  // Get notable user responses (longer than 20 characters)
  return _transcript
    .filter(t => t.speaker === 'user' && t.text.length > 20)
    .slice(0, 3)
    .map(t => t.text.substring(0, 100));
}
*/

export default AICallScreenWithMemory;

