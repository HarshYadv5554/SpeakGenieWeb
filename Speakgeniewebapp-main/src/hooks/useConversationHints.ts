import { useState, useEffect, useRef, useCallback } from 'react';
import { type UserProfile } from '../contexts/AuthContext';
import { generateConversationHints, type ConversationHint } from '../services/conversationHintService';

interface UseConversationHintsOptions {
    userProfile: UserProfile | null | undefined;
    callDurationSeconds: number;
    isP2PCall: boolean;
    isInCall: boolean;
}

interface UseConversationHintsResult {
    currentHint: ConversationHint | null;
    isLoading: boolean;
    isHidden: boolean;
    nextHint: () => void;
    hideHints: () => void;
}

const FIRST_HINT_DELAY_MS = 30 * 1000; // 30 seconds
const HINT_INTERVAL_MIN_MS = 45 * 1000; // 45 seconds
const HINT_INTERVAL_MAX_MS = 60 * 1000; // 60 seconds
const MAX_AUTO_HINTS = 5; // Maximum number of hints to auto-show

export function useConversationHints(options: UseConversationHintsOptions): UseConversationHintsResult {
    const { userProfile, callDurationSeconds, isP2PCall, isInCall } = options;

    const [hints, setHints] = useState<ConversationHint[]>([]);
    const [currentHintIndex, setCurrentHintIndex] = useState<number>(-1);
    const [isLoading, setIsLoading] = useState(false);
    const [isHidden, setIsHidden] = useState(false);
    const [autoHintCount, setAutoHintCount] = useState(0);

    const lastCallStartRef = useRef<number>(0);
    const hintsGeneratedRef = useRef(false);
    const nextAutoHintTimeRef = useRef<number>(0);

    // Calculate age from user profile
    const getUserAge = useCallback((): number | undefined => {
        if (userProfile?.age) {
            const ageNum = parseInt(userProfile.age, 10);
            if (!isNaN(ageNum)) return ageNum;
        }

        if (userProfile?.birthYear) {
            const birthYear = parseInt(userProfile.birthYear, 10);
            if (!isNaN(birthYear)) {
                const currentYear = new Date().getFullYear();
                return currentYear - birthYear;
            }
        }

        return undefined;
    }, [userProfile]);

    // Generate hints when P2P call starts
    useEffect(() => {
        if (isInCall && isP2PCall && !hintsGeneratedRef.current) {
            const generateHints = async () => {
                setIsLoading(true);
                hintsGeneratedRef.current = true;

                const age = getUserAge();
                const englishLevel = userProfile?.englishLevel || 'intermediate';

                const generatedHints = await generateConversationHints({
                    age,
                    englishLevel,
                    callType: 'p2p',
                });

                setHints(generatedHints);
                setIsLoading(false);

                // Set time for first hint to appear
                lastCallStartRef.current = Date.now();
                nextAutoHintTimeRef.current = lastCallStartRef.current + FIRST_HINT_DELAY_MS;

                console.log('[useConversationHints] Hints generated, first hint at:', new Date(nextAutoHintTimeRef.current));
            };

            generateHints();
        }

        // Reset when call ends
        if (!isInCall) {
            setHints([]);
            setCurrentHintIndex(-1);
            setIsHidden(false);
            setAutoHintCount(0);
            hintsGeneratedRef.current = false;
            nextAutoHintTimeRef.current = 0;
        }
    }, [isInCall, isP2PCall, getUserAge, userProfile?.englishLevel]);

    // Auto-show hints based on call duration
    useEffect(() => {
        if (!isInCall || !isP2PCall || isHidden || hints.length === 0) {
            return;
        }

        // Don't auto-show more than MAX_AUTO_HINTS
        if (autoHintCount >= MAX_AUTO_HINTS) {
            return;
        }

        const currentTime = Date.now();

        // Check if it's time to show next hint
        if (currentTime >= nextAutoHintTimeRef.current && currentHintIndex < hints.length - 1) {
            const nextIndex = currentHintIndex + 1;
            setCurrentHintIndex(nextIndex);
            setAutoHintCount(prev => prev + 1);

            // Schedule next auto-hint (random interval between min and max)
            const interval = Math.random() * (HINT_INTERVAL_MAX_MS - HINT_INTERVAL_MIN_MS) + HINT_INTERVAL_MIN_MS;
            nextAutoHintTimeRef.current = currentTime + interval;

            console.log('[useConversationHints] Auto-showing hint', nextIndex + 1, 'next hint at:', new Date(nextAutoHintTimeRef.current));
        }
    }, [callDurationSeconds, isInCall, isP2PCall, isHidden, hints.length, currentHintIndex, autoHintCount]);

    // Manually show next hint
    const nextHint = useCallback(() => {
        if (hints.length === 0) return;

        const nextIndex = (currentHintIndex + 1) % hints.length;
        setCurrentHintIndex(nextIndex);

        console.log('[useConversationHints] Manual next hint:', nextIndex + 1);
    }, [hints.length, currentHintIndex]);

    // Hide hints
    const hideHints = useCallback(() => {
        setIsHidden(true);
        console.log('[useConversationHints] Hints hidden by user');
    }, []);

    const currentHint = currentHintIndex >= 0 && currentHintIndex < hints.length
        ? hints[currentHintIndex]
        : null;

    return {
        currentHint,
        isLoading,
        isHidden,
        nextHint,
        hideHints,
    };
}
