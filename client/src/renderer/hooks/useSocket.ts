import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { ServerToClientEvents, ClientToServerEvents } from '@yotalk/shared';
import { useAuthStore } from '../stores/authStore';
import { useChatStore } from '../stores/chatStore';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3210';

type YoTalkSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let globalSocket: YoTalkSocket | null = null;

export function getSocket(): YoTalkSocket | null {
  return globalSocket;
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

    socket.on('message:receive', (message) => {
      addMessage(message);
    });

    socket.on('typing:update', (data) => {
      setTyping(data.conversationId, data.userId, data.isTyping);
    });

    socket.on('buzz:receive', (data) => {
      triggerBuzz(data.conversationId);
      // Shake the Electron window
      if ((window as any).electronAPI?.buzzShake) {
        (window as any).electronAPI.buzzShake();
      }
      // Play buzz sound
      try {
        const audio = new Audio('/assets/sounds/buzz.mp3');
        audio.volume = 0.7;
        audio.play().catch(() => {});
      } catch {}
    });

    socket.on('contact:online', (data) => {
      // Play online sound
      try {
        const audio = new Audio('/assets/sounds/online.mp3');
        audio.volume = 0.5;
        audio.play().catch(() => {});
      } catch {}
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
