import { PresenceStatus, PresenceUpdate } from '@yotalk/shared';

// In-memory presence store — sufficient for <50 users
const presenceMap = new Map<number, PresenceUpdate>();

// Map userId → Set of socket IDs (user can have multiple connections)
const userSockets = new Map<number, Set<string>>();

export function setPresence(userId: number, status: PresenceStatus, statusText?: string): PresenceUpdate {
  const update: PresenceUpdate = {
    userId,
    status,
    statusText,
    lastSeen: new Date().toISOString(),
  };
  presenceMap.set(userId, update);
  return update;
}

export function getPresence(userId: number): PresenceUpdate {
  return presenceMap.get(userId) || {
    userId,
    status: 'offline',
    lastSeen: new Date().toISOString(),
  };
}

export function getAllPresences(): PresenceUpdate[] {
  return Array.from(presenceMap.values());
}

export function removePresence(userId: number): void {
  const current = presenceMap.get(userId);
  if (current) {
    current.status = 'offline';
    current.lastSeen = new Date().toISOString();
  }
}

// Socket tracking
export function addUserSocket(userId: number, socketId: string): void {
  if (!userSockets.has(userId)) {
    userSockets.set(userId, new Set());
  }
  userSockets.get(userId)!.add(socketId);
}

export function removeUserSocket(userId: number, socketId: string): boolean {
  const sockets = userSockets.get(userId);
  if (sockets) {
    sockets.delete(socketId);
    // Return true if user has no more active sockets (fully disconnected)
    if (sockets.size === 0) {
      userSockets.delete(userId);
      return true;
    }
  }
  return false;
}

export function getUserSocketCount(userId: number): number {
  return userSockets.get(userId)?.size || 0;
}

export function isUserOnline(userId: number): boolean {
  const presence = presenceMap.get(userId);
  return !!presence && presence.status !== 'offline' && presence.status !== 'invisible';
}
