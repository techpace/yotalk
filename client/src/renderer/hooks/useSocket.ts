import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { ServerToClientEvents, ClientToServerEvents } from '@yotalk/shared';
import { useAuthStore } from '../stores/authStore';
import { useChatStore } from '../stores/chatStore';
import { playSound } from '../stores/soundStore';
import { isMutedContact } from '../stores/notificationStore';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3210';

type YoTalkSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let globalSocket: YoTalkSocket | null = null;

export function getSocket(): YoTalkSocket | null {
  return globalSocket;
}

function flashTaskbar() {
  (window as any).electronAPI?.flashTaskbar?.();
}

async function isWindowFocused(): Promise<boolean> {
  return (window as any).electronAPI?.isFocused?.() ?? document.hasFocus();
}

function showDesktopNotification(title: string, body: string) {
  if (Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/assets/emoticons/1.gif' });
  } else if (Notification.permission !== 'denied') {
    Notification.requestPermission();
  }
}

export function useSocket() {
  const token = useAuthStore(s => s.token);
  const user = useAuthStore(s => s.user);
  const {
    updatePresence,
    addMessage,
    setTyping,
    triggerBuzz,
  } = useChatStore();

  const socketRef = useRef<YoTalkSocket | null>(null);

  useEffect(() => {
    if (!token) return;

    // Request notification permission on init
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    const socket: YoTalkSocket = io(API_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;
    globalSocket = socket;

    socket.on('connect', () => {
      console.log('[socket] connected');
    });

    socket.on('presence:update', (update) => {
      updatePresence(update);
    });

    socket.on('message:receive', async (message) => {
      addMessage(message);

      if (message.senderId !== user?.id && message.type !== 'buzz') {
        if (isMutedContact(message.senderId)) return;

        playSound('/assets/sounds/message.wav');

        const focused = await isWindowFocused();
        if (!focused) {
          flashTaskbar();
          showDesktopNotification(
            message.senderName,
            message.content.length > 80 ? message.content.slice(0, 80) + '...' : message.content
          );
        }
      }
    });

    socket.on('typing:update', (data) => {
      setTyping(data.conversationId, data.userId, data.isTyping);
    });

    socket.on('buzz:receive', async (data) => {
      triggerBuzz(data.conversationId);

      if ((window as any).electronAPI?.buzzShake) {
        (window as any).electronAPI.buzzShake();
      }

      if (isMutedContact(data.senderId)) return;

      playSound('/assets/sounds/buzz.wav');

      const focused = await isWindowFocused();
      if (!focused) {
        flashTaskbar();
        showDesktopNotification('BUZZ!!!', `${data.senderName} buzzed you!`);
      }
    });

    socket.on('contact:online', async (data) => {
      if (isMutedContact(data.userId)) return;

      playSound('/assets/sounds/online.wav');

      const focused = await isWindowFocused();
      if (!focused) {
        showDesktopNotification('Buddy Online', `${data.displayName} is now online`);
      }
    });

    socket.on('contact:offline', (data) => {
      if (isMutedContact(data.userId)) return;
      playSound('/assets/sounds/offline.wav');
    });

    socket.on('disconnect', () => {
      console.log('[socket] disconnected');
    });

    return () => {
      socket.disconnect();
      globalSocket = null;
    };
  }, [token]);

  return socketRef;
}
