import { doc, setDoc, increment } from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * AppTimeTracker
 * - Tracks foreground time the user spends in the app and periodically
 *   writes it to Firestore as an incrementing counter (users/{uid}.totalTimeMs).
 * - Handles tab visibility changes and window unload to avoid losing time.
 * - Safe for multiple tabs: uses atomic FieldValue.increment.
 */
class AppTimeTracker {
  private userId: string | null = null;
  private lastResumeAt: number | null = null; // ms timestamp when tracking last resumed
  private flushIntervalId: number | null = null;

  start(userId: string) {
    if (!userId) return;

    // If switching users, stop previous tracking first
    if (this.userId && this.userId !== userId) {
      this.stop();
    }

    this.userId = userId;

    // Start/resume if the tab is visible
    if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      this.resume();
    }

    // Listeners
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.onVisibilityChange);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', this.onBeforeUnload);
    }

    // Periodic flush (every 60s)
    if (typeof window !== 'undefined' && this.flushIntervalId == null) {
      this.flushIntervalId = window.setInterval(() => {
        // Periodically capture elapsed time and flush
        this.captureAndFlush();
      }, 60_000);
    }
  }

  stop() {
    // Capture any remaining time before stopping
    this.captureAndFlush();

    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisibilityChange);
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('beforeunload', this.onBeforeUnload);
    }

    if (this.flushIntervalId != null) {
      clearInterval(this.flushIntervalId);
      this.flushIntervalId = null;
    }

    this.lastResumeAt = null;
    this.userId = null;
  }

  private onVisibilityChange = () => {
    if (typeof document === 'undefined') return;
    if (document.visibilityState === 'hidden') {
      // Pause tracking and flush accumulated time
      this.captureAndFlush();
      this.lastResumeAt = null;
    } else if (document.visibilityState === 'visible') {
      // Resume tracking
      this.resume();
    }
  };

  private onBeforeUnload = () => {
    // Ensure we flush any remaining time
    this.captureAndFlush();
  };

  private resume() {
    // Start timing
    this.lastResumeAt = Date.now();
  }

  private captureAndFlush() {
    if (!this.userId) return;

    // Only capture if we're currently tracking (visible)
    if (this.lastResumeAt != null) {
      const now = Date.now();
      const deltaMs = Math.max(0, now - this.lastResumeAt);
      // Reset the start point to now for next interval
      this.lastResumeAt = now;

      if (deltaMs > 0) {
        this.flushToFirestore(this.userId, deltaMs).catch((err) => {
          // Swallow errors to avoid interrupting the app
          console.error('AppTimeTracker flush error:', err);
        });
      }
    }
  }

  private async flushToFirestore(userId: string, deltaMs: number) {
    try {
      const userRef = doc(db, 'users', userId);
      // Use setDoc with merge + increment to avoid requiring the doc to exist
      await setDoc(
        userRef,
        { totalTimeMs: increment(deltaMs) },
        { merge: true }
      );
    } catch (e) {
      throw e;
    }
  }
}

export const appTimeTracker = new AppTimeTracker();
