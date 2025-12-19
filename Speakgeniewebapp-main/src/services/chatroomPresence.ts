import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  serverTimestamp,
  getDocs,
  type Unsubscribe
} from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Service to manage user presence in chatrooms
 */
class ChatroomPresenceService {
  private activeRooms: Map<string, string> = new Map(); // roomId -> userId
  private presenceListeners: Map<string, Unsubscribe> = new Map();
  private onlineCountCache: Map<string, number> = new Map();
  private lastCacheUpdate: number = 0;
  private readonly CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

  /**
   * Join a chatroom - adds user to Firestore document
   */
  async joinChatroom(chatroomId: string, userId: string): Promise<void> {
    try {
      const userDocRef = doc(db, 'chatroom-presence', chatroomId, 'users', userId);
      
      await setDoc(userDocRef, {
        userId,
        joinedAt: serverTimestamp(),
        lastActive: serverTimestamp()
      });

      this.activeRooms.set(chatroomId, userId);
      console.log(`[ChatroomPresence] User ${userId} joined chatroom ${chatroomId}`);

      // Start heartbeat to keep presence alive
      this.startHeartbeat(chatroomId, userId);
    } catch (error) {
      console.error('[ChatroomPresence] Error joining chatroom:', error);
      throw error;
    }
  }

  /**
   * Leave a chatroom - removes user from Firestore document
   */
  async leaveChatroom(chatroomId: string, userId: string): Promise<void> {
    try {
      const userDocRef = doc(db, 'chatroom-presence', chatroomId, 'users', userId);
      await deleteDoc(userDocRef);

      this.activeRooms.delete(chatroomId);
      this.stopHeartbeat(chatroomId);
      
      console.log(`[ChatroomPresence] User ${userId} left chatroom ${chatroomId}`);
    } catch (error) {
      console.error('[ChatroomPresence] Error leaving chatroom:', error);
    }
  }

  /**
   * Leave all active chatrooms (cleanup on unmount)
   */
  async leaveAllChatrooms(userId: string): Promise<void> {
    const rooms = Array.from(this.activeRooms.keys());
    for (const roomId of rooms) {
      await this.leaveChatroom(roomId, userId);
    }
  }

  /**
   * Get online count for a specific chatroom (cached for 10 minutes)
   */
  async getOnlineCount(chatroomId: string): Promise<number> {
    const now = Date.now();
    
    // Return cached value if still valid
    if (now - this.lastCacheUpdate < this.CACHE_DURATION && this.onlineCountCache.has(chatroomId)) {
      return this.onlineCountCache.get(chatroomId) || 0;
    }

    try {
      const usersRef = collection(db, 'chatroom-presence', chatroomId, 'users');
      const snapshot = await getDocs(usersRef);
      const count = snapshot.size;

      this.onlineCountCache.set(chatroomId, count);
      
      return count;
    } catch (error) {
      console.error('[ChatroomPresence] Error getting online count:', error);
      return 0;
    }
  }

  /**
   * Get online counts for all chatrooms (refreshes cache)
   */
  async getAllOnlineCounts(chatroomIds: string[]): Promise<Map<string, number>> {
    const counts = new Map<string, number>();
    
    try {
      for (const chatroomId of chatroomIds) {
        const usersRef = collection(db, 'chatroom-presence', chatroomId, 'users');
        const snapshot = await getDocs(usersRef);
        counts.set(chatroomId, snapshot.size);
        this.onlineCountCache.set(chatroomId, snapshot.size);
      }
      
      this.lastCacheUpdate = Date.now();
      console.log('[ChatroomPresence] Updated online counts for all chatrooms');
    } catch (error: any) {
      // Silently handle permission errors - this is expected if Firebase rules are not configured
      // Only log non-permission errors
      if (error?.code !== 'permission-denied' && error?.code !== 'PERMISSION_DENIED') {
        console.error('[ChatroomPresence] Error getting all online counts:', error);
      }
      // Return cached counts if available, otherwise empty map
      for (const chatroomId of chatroomIds) {
        if (this.onlineCountCache.has(chatroomId)) {
          counts.set(chatroomId, this.onlineCountCache.get(chatroomId)!);
        }
      }
    }

    return counts;
  }

  /**
   * Listen to real-time online count changes for a chatroom
   */
  subscribeToOnlineCount(
    chatroomId: string, 
    callback: (count: number) => void
  ): Unsubscribe {
    const usersRef = collection(db, 'chatroom-presence', chatroomId, 'users');
    
    const unsubscribe = onSnapshot(usersRef, (snapshot) => {
      const count = snapshot.size;
      this.onlineCountCache.set(chatroomId, count);
      callback(count);
    }, (error) => {
      console.error('[ChatroomPresence] Error in online count subscription:', error);
    });

    this.presenceListeners.set(chatroomId, unsubscribe);
    return unsubscribe;
  }

  /**
   * Unsubscribe from online count updates
   */
  unsubscribeFromOnlineCount(chatroomId: string): void {
    const unsubscribe = this.presenceListeners.get(chatroomId);
    if (unsubscribe) {
      unsubscribe();
      this.presenceListeners.delete(chatroomId);
    }
  }

  /**
   * Clean up stale users (inactive for more than 5 minutes)
   */
  async cleanupStaleUsers(chatroomId: string): Promise<void> {
    try {
      const usersRef = collection(db, 'chatroom-presence', chatroomId, 'users');
      const snapshot = await getDocs(usersRef);
      const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;

      for (const userDoc of snapshot.docs) {
        const userData = userDoc.data();
        const lastActive = userData.lastActive?.toMillis?.() || 0;
        
        if (lastActive < fiveMinutesAgo) {
          await deleteDoc(userDoc.ref);
          console.log(`[ChatroomPresence] Cleaned up stale user: ${userDoc.id}`);
        }
      }
    } catch (error) {
      console.error('[ChatroomPresence] Error cleaning up stale users:', error);
    }
  }

  /**
   * Update last active timestamp (heartbeat)
   */
  private async updateLastActive(chatroomId: string, userId: string): Promise<void> {
    try {
      const userDocRef = doc(db, 'chatroom-presence', chatroomId, 'users', userId);
      await setDoc(userDocRef, {
        lastActive: serverTimestamp()
      }, { merge: true });
    } catch (error) {
      console.error('[ChatroomPresence] Error updating last active:', error);
    }
  }

  /**
   * Start heartbeat to keep presence alive
   */
  private heartbeatIntervals: Map<string, ReturnType<typeof setInterval>> = new Map();

  private startHeartbeat(chatroomId: string, userId: string): void {
    // Clear existing interval if any
    this.stopHeartbeat(chatroomId);

    // Update every 2 minutes
    const interval = setInterval(() => {
      this.updateLastActive(chatroomId, userId);
    }, 2 * 60 * 1000);

    this.heartbeatIntervals.set(chatroomId, interval);
  }

  private stopHeartbeat(chatroomId: string): void {
    const interval = this.heartbeatIntervals.get(chatroomId);
    if (interval) {
      clearInterval(interval);
      this.heartbeatIntervals.delete(chatroomId);
    }
  }

  /**
   * Cleanup all listeners and intervals
   */
  cleanup(): void {
    // Stop all heartbeats
    for (const interval of this.heartbeatIntervals.values()) {
      clearInterval(interval);
    }
    this.heartbeatIntervals.clear();

    // Unsubscribe all listeners
    for (const unsubscribe of this.presenceListeners.values()) {
      unsubscribe();
    }
    this.presenceListeners.clear();
  }
}

// Singleton instance
export const chatroomPresenceService = new ChatroomPresenceService();

// Helper function to initialize presence tracking
export const initializeChatroomPresence = async (
  chatroomId: string,
  userId: string
): Promise<void> => {
  await chatroomPresenceService.joinChatroom(chatroomId, userId);
};

// Helper function to cleanup presence tracking
export const cleanupChatroomPresence = async (
  chatroomId: string,
  userId: string
): Promise<void> => {
  await chatroomPresenceService.leaveChatroom(chatroomId, userId);
};
