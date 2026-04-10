import { useEffect, useRef } from 'react';
import { PresenceStatus } from '@yotalk/shared';
import { getSocket } from './useSocket';

const IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes
const ACTIVITY_EVENTS = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll'] as const;

/**
 * Auto-switches presence to "steppedout" after 5 minutes of inactivity.
 * Restores previous status when user returns.
 */
export function useIdleDetection(currentStatus: PresenceStatus, statusText: string) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isIdleRef = useRef(false);
  const savedStatusRef = useRef<PresenceStatus>(currentStatus);

  // Keep saved status in sync (but not when idle — that's the auto status)
  useEffect(() => {
    if (!isIdleRef.current) {
      savedStatusRef.current = currentStatus;
    }
  }, [currentStatus]);

  useEffect(() => {
    // Don't idle-detect if already offline/invisible — user chose to hide
    const shouldSkip = currentStatus === 'offline' || currentStatus === 'invisible';

    const resetTimer = () => {
      if (timerRef.current) clearTimeout(timerRef.current);

      // If returning from idle, restore previous status
      if (isIdleRef.current) {
        isIdleRef.current = false;
        const socket = getSocket();
        if (socket) {
          socket.emit('presence:set', { status: savedStatusRef.current, statusText });
        }
      }

      if (shouldSkip) return;

      timerRef.current = setTimeout(() => {
        isIdleRef.current = true;
        savedStatusRef.current = currentStatus;
        const socket = getSocket();
        if (socket) {
          socket.emit('presence:set', { status: 'steppedout', statusText });
        }
      }, IDLE_TIMEOUT_MS);
    };

    // Start initial timer
    resetTimer();

    // Listen for activity
    for (const event of ACTIVITY_EVENTS) {
      window.addEventListener(event, resetTimer, { passive: true });
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      for (const event of ACTIVITY_EVENTS) {
        window.removeEventListener(event, resetTimer);
      }
    };
  }, [currentStatus, statusText]);
}
