/**
 * Shared Types
 * Common type definitions used across the application
 */

import { Timestamp } from 'firebase/firestore';

/**
 * Firestore timestamp or Date type
 */
export type TimestampLike = Timestamp | Date;

/**
 * User waiting in P2P matching queue
 */
export interface WaitingUser {
    odid: string;
    nativeLanguage?: string;
    englishLevel?: string;
    grade?: string;
    xp?: number;
    userName?: string;
    createdAt: TimestampLike;
}

/**
 * WebRTC signaling message types
 */
export type SignalingMessageType = 'offer' | 'answer' | 'candidate';

/**
 * ICE candidate data structure
 */
export interface IceCandidateData {
    candidate: string;
    sdpMid: string | null;
    sdpMLineIndex: number | null;
}

/**
 * User profile timestamp fields
 */
export interface ProfileTimestamps {
    lastUpdated?: TimestampLike;
    createdAt?: TimestampLike;
}

/**
 * Generic API response wrapper
 */
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

/**
 * Video recommendation item from YouTube API
 */
export interface YouTubeVideoItem {
    id: {
        videoId: string;
    };
    snippet: {
        title: string;
        description: string;
        thumbnails: {
            default?: { url: string };
            medium?: { url: string };
            high?: { url: string };
        };
        channelTitle: string;
        publishedAt: string;
    };
}

/**
 * Speech recognition event result
 */
export interface SpeechRecognitionResult {
    transcript: string;
    confidence: number;
    isFinal: boolean;
}

/**
 * Browser speech synthesis boundary event
 */
export interface SpeechBoundaryEvent {
    charIndex: number;
    charLength?: number;
    elapsedTime: number;
    name: string;
}
