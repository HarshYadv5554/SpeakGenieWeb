/**
 * useSpeechAnimation Hook
 * 
 * Tracks speech/TTS state from multiple sources to drive avatar mouth animations.
 * Supports:
 * - Gemini Live API (via callStatus)
 * - Browser Speech API (via callbacks)
 * - Server TTS (via audio element events)
 * 
 * Usage:
 *   const isSpeaking = useSpeechAnimation({
 *     callStatus: 'speaking', // from useAICall
 *     isPlaying: true, // from audio playback
 *   });
 */

import { useState, useEffect, useRef } from 'react';

export interface UseSpeechAnimationOptions {
  /** Call status from Gemini Live API (useAICall hook) */
  callStatus?: 'connecting' | 'listening' | 'thinking' | 'speaking' | 'idle' | 'ended' | 'error';
  
  /** Audio playback state (from audio element or TTS service) */
  isPlaying?: boolean;
  
  /** Direct speaking state override */
  isSpeaking?: boolean;
  
  /** Debounce delay in ms to prevent rapid state changes (default: 50ms) */
  debounceMs?: number;
}

/**
 * Hook to determine if avatar should animate mouth based on speech state
 */
export function useSpeechAnimation(options: UseSpeechAnimationOptions = {}): boolean {
  const { callStatus, isPlaying, isSpeaking, debounceMs = 50 } = options;
  
  const [speakingState, setSpeakingState] = useState(false);
  const debounceTimerRef = useRef<number | null>(null);
  
  useEffect(() => {
    // Determine if speaking based on multiple sources
    let shouldBeSpeaking = false;
    
    // Priority 1: Direct override
    if (isSpeaking !== undefined) {
      shouldBeSpeaking = isSpeaking;
    }
    // Priority 2: Call status from Gemini Live
    else if (callStatus === 'speaking') {
      shouldBeSpeaking = true;
    }
    // Priority 3: Audio playback state
    else if (isPlaying === true) {
      shouldBeSpeaking = true;
    }
    
    // Debounce state changes to prevent rapid toggling
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current);
    }
    
    debounceTimerRef.current = window.setTimeout(() => {
      setSpeakingState(shouldBeSpeaking);
      debounceTimerRef.current = null;
    }, debounceMs);
    
    return () => {
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, [callStatus, isPlaying, isSpeaking, debounceMs]);
  
  return speakingState;
}

/**
 * Hook to track speech state from browser SpeechSynthesis API
 * 
 * Usage:
 *   const { isSpeaking, speak } = useBrowserSpeechAnimation();
 *   await speak("Hello world");
 */
export function useBrowserSpeechAnimation() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  
  const speak = (text: string, options?: {
    voicePreference?: 'female' | 'male';
    onStart?: () => void;
    onEnd?: () => void;
  }): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (!('speechSynthesis' in window)) {
        reject(new Error('Speech synthesis not supported'));
        return;
      }
      
      // Stop any current speech
      if (utteranceRef.current) {
        window.speechSynthesis.cancel();
      }
      
      const utterance = new SpeechSynthesisUtterance(text);
      utteranceRef.current = utterance;
      
      utterance.onstart = () => {
        setIsSpeaking(true);
        options?.onStart?.();
      };
      
      utterance.onend = () => {
        setIsSpeaking(false);
        utteranceRef.current = null;
        options?.onEnd?.();
        resolve();
      };
      
      utterance.onerror = (event) => {
        setIsSpeaking(false);
        utteranceRef.current = null;
        reject(new Error(`Speech synthesis failed: ${event.error}`));
      };
      
      window.speechSynthesis.speak(utterance);
    });
  };
  
  const stop = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      utteranceRef.current = null;
    }
  };
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stop();
    };
  }, []);
  
  return { isSpeaking, speak, stop };
}

