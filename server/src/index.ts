import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { ServerToClientEvents, ClientToServerEvents, PresenceStatus } from '@yotalk/shared';
import { authRouter, verifySocketToken } from './auth';
import { contactsRouter } from './contacts';
import { chatRouter } from './chat';
import { saveMessage } from './chat';
import { filesRouter } from './files';
import {
  setPresence,
  getPresence,
  getAllPresences,
  removePresence,
  addUserSocket,
  removeUserSocket,
  isUserOnline,
} from './presence';
import { getDb } from './db/schema';

// Ensure data directory exists
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const PORT = parseInt(process.env.PORT || '3210');
const app = express();
const httpServer = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded files
const uploadsDir = path.join(dataDir, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// REST Routes
app.use('/api/auth', authRouter);
app.use('/api/contacts', contactsRouter);
app.use('/api/chat', chatRouter);
app.use('/api/files', filesRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// ===== Socket.io =====

// Track which conversations each socket is in
const socketConversations = new Map<string, Set<number>>();
// Track userId per socket
const socketUsers = new Map<string, number>();
// Typing timeout timers
const typingTimers = new Map<string, NodeJS.Timeout>();

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication required'));
  }

  const decoded = verifySocketToken(token);
  if (!decoded) {
    return next(new Error('Invalid token'));
  }

  (socket as any).userId = decoded.userId;
  (socket as any).username = decoded.username;
  next();
});

io.on('connection', (socket) => {
  const userId = (socket as any).userId as number;
  const username = (socket as any).username as string;

  console.log(`[connect] ${username} (socket ${socket.id})`);

  // Track socket
  addUserSocket(userId, socket.id);
  socketUsers.set(socket.id, userId);

  // Set online presence
  const wasOnline = isUserOnline(userId);
  const presence = setPresence(userId, 'online');

  // Broadcast presence to all connected clients
  socket.broadcast.emit('presence:update', presence);

  // If user just came online, notify contacts
  if (!wasOnline) {
    const db = getDb();
    const displayName = db.prepare('SELECT display_name FROM users WHERE id = ?')
      .get(userId) as { display_name: string } | undefined;

    if (displayName) {
      socket.broadcast.emit('contact:online', {
        userId,
        displayName: displayName.display_name,
      });
    }
  }

  // Send current presence of all users to the newly connected client
  const allPresences = getAllPresences();
  for (const p of allPresences) {
    socket.emit('presence:update', p);
  }

  // ===== Event Handlers =====

  socket.on('conversation:join', (conversationId: number) => {
    const room = `conv:${conversationId}`;
    socket.join(room);

    if (!socketConversations.has(socket.id)) {
      socketConversations.set(socket.id, new Set());
    }
    socketConversations.get(socket.id)!.add(conversationId);
  });

  socket.on('message:send', (data) => {
    const { conversationId, content, type } = data;
    const message = saveMessage(conversationId, userId, content, type || 'text');

    // Send to all participants in this conversation
    io.to(`conv:${conversationId}`).emit('message:receive', message);
  });

  socket.on('typing:start', (data) => {
    const key = `${socket.id}:${data.conversationId}`;

    // Clear existing timer
    if (typingTimers.has(key)) {
      clearTimeout(typingTimers.get(key)!);
    }

    // Broadcast typing
    socket.to(`conv:${data.conversationId}`).emit('typing:update', {
      conversationId: data.conversationId,
      userId,
      isTyping: true,
    });

    // Auto-stop typing after 3 seconds
    typingTimers.set(key, setTimeout(() => {
      socket.to(`conv:${data.conversationId}`).emit('typing:update', {
        conversationId: data.conversationId,
        userId,
        isTyping: false,
      });
      typingTimers.delete(key);
    }, 3000));
  });

  socket.on('typing:stop', (data) => {
    const key = `${socket.id}:${data.conversationId}`;
    if (typingTimers.has(key)) {
      clearTimeout(typingTimers.get(key)!);
      typingTimers.delete(key);
    }

    socket.to(`conv:${data.conversationId}`).emit('typing:update', {
      conversationId: data.conversationId,
      userId,
      isTyping: false,
    });
  });

  socket.on('presence:set', (data) => {
    const update = setPresence(userId, data.status, data.statusText);
    io.emit('presence:update', update);
  });

  socket.on('buzz:send', (data) => {
    const db = getDb();
    const displayName = db.prepare('SELECT display_name FROM users WHERE id = ?')
      .get(userId) as { display_name: string };

    // Save buzz as a message
    saveMessage(data.conversationId, userId, 'BUZZ!!!', 'buzz');

    // Emit to conversation
    io.to(`conv:${data.conversationId}`).emit('buzz:receive', {
      conversationId: data.conversationId,
      senderId: userId,
      senderName: displayName.display_name,
    });
  });

  // ===== Disconnect =====

  socket.on('disconnect', () => {
    console.log(`[disconnect] ${username} (socket ${socket.id})`);

    // Cleanup typing timers
    const convs = socketConversations.get(socket.id);
    if (convs) {
      for (const convId of convs) {
        const key = `${socket.id}:${convId}`;
        if (typingTimers.has(key)) {
          clearTimeout(typingTimers.get(key)!);
          typingTimers.delete(key);
        }
      }
    }
    socketConversations.delete(socket.id);
    socketUsers.delete(socket.id);

    // Remove socket and check if fully disconnected
    const fullyDisconnected = removeUserSocket(userId, socket.id);
    if (fullyDisconnected) {
      removePresence(userId);
      const offlinePresence = getPresence(userId);
      io.emit('presence:update', offlinePresence);

      const db = getDb();
      const displayName = db.prepare('SELECT display_name FROM users WHERE id = ?')
        .get(userId) as { display_name: string } | undefined;

      if (displayName) {
        io.emit('contact:offline', {
          userId,
          displayName: displayName.display_name,
        });
      }
    }
  });
});

// ===== Start =====

httpServer.listen(PORT, '0.0.0.0', () => {
  // Initialize DB
  getDb();
  console.log(`YoTalk server running on http://0.0.0.0:${PORT}`);
});
