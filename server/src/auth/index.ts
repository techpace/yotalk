import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb } from '../db/schema';
import { User, LoginResponse } from '@yotalk/shared';

const JWT_SECRET = process.env.JWT_SECRET || 'yotalk-secret-change-in-production';
const JWT_EXPIRES = '7d';

export const authRouter = Router();

// Login
authRouter.post('/login', (req: Request, res: Response) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  const db = getDb();
  const row = db.prepare(
    'SELECT id, username, display_name, avatar_url, password_hash, created_at FROM users WHERE username = ?'
  ).get(username) as any;

  if (!row) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  if (!bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const user: User = {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
  };

  const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES,
  });

  const response: LoginResponse = { token, user };
  res.json(response);
});

// Verify token (for reconnect)
authRouter.get('/me', authenticateToken, (req: Request, res: Response) => {
  const db = getDb();
  const row = db.prepare(
    'SELECT id, username, display_name, avatar_url, created_at FROM users WHERE id = ?'
  ).get((req as any).userId) as any;

  if (!row) {
    return res.status(404).json({ error: 'User not found' });
  }

  const user: User = {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
  };

  res.json({ user });
});

// Middleware to verify JWT
export function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number; username: string };
    (req as any).userId = decoded.userId;
    (req as any).username = decoded.username;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Verify JWT for Socket.io connections
export function verifySocketToken(token: string): { userId: number; username: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: number; username: string };
  } catch {
    return null;
  }
}
