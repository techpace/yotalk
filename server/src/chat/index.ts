import { Router, Request, Response } from 'express';
import { authenticateToken } from '../auth';
import { getDb } from '../db/schema';
import { Message } from '@yotalk/shared';

export const chatRouter = Router();
chatRouter.use(authenticateToken);

// Get messages for a conversation (with pagination)
chatRouter.get('/messages/:conversationId', (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const conversationId = parseInt(String(req.params.conversationId));
  const limit = parseInt(String(req.query.limit ?? '50'));
  const before = req.query.before ? String(req.query.before) : undefined;
  const db = getDb();

  // Verify user is participant
  const participant = db.prepare(
    'SELECT 1 FROM conversation_participants WHERE conversation_id = ? AND user_id = ?'
  ).get(conversationId, userId);

  if (!participant) {
    return res.status(403).json({ error: 'Not a participant' });
  }

  let query: string;
  let params: any[];

  if (before) {
    query = `
      SELECT m.id, m.conversation_id, m.sender_id, m.content, m.type, m.created_at,
             u.display_name as sender_name
      FROM messages m
      JOIN users u ON u.id = m.sender_id
      WHERE m.conversation_id = ? AND m.created_at < ?
      ORDER BY m.created_at DESC
      LIMIT ?
    `;
    params = [conversationId, before, limit];
  } else {
    query = `
      SELECT m.id, m.conversation_id, m.sender_id, m.content, m.type, m.created_at,
             u.display_name as sender_name
      FROM messages m
      JOIN users u ON u.id = m.sender_id
      WHERE m.conversation_id = ?
      ORDER BY m.created_at DESC
      LIMIT ?
    `;
    params = [conversationId, limit];
  }

  const rows = db.prepare(query).all(...params) as any[];

  const messages: Message[] = rows.reverse().map(r => ({
    id: r.id,
    conversationId: r.conversation_id,
    senderId: r.sender_id,
    senderName: r.sender_name,
    content: r.content,
    type: r.type,
    createdAt: r.created_at,
  }));

  res.json(messages);
});

// Search messages across all conversations for this user
chatRouter.get('/search', (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const q = String(req.query.q || '').trim();
  const limit = parseInt(String(req.query.limit ?? '50'));

  if (!q) return res.json([]);

  const db = getDb();

  const rows = db.prepare(`
    SELECT m.id, m.conversation_id, m.sender_id, m.content, m.type, m.created_at,
           u.display_name as sender_name
    FROM messages m
    JOIN users u ON u.id = m.sender_id
    JOIN conversation_participants cp ON cp.conversation_id = m.conversation_id AND cp.user_id = ?
    WHERE m.content LIKE ? AND m.type = 'text'
    ORDER BY m.created_at DESC
    LIMIT ?
  `).all(userId, `%${q}%`, limit) as any[];

  const messages: Message[] = rows.map(r => ({
    id: r.id,
    conversationId: r.conversation_id,
    senderId: r.sender_id,
    senderName: r.sender_name,
    content: r.content,
    type: r.type,
    createdAt: r.created_at,
  }));

  res.json(messages);
});

// Save a message (called from socket handler, also available as REST)
export function saveMessage(
  conversationId: number,
  senderId: number,
  content: string,
  type: string = 'text'
): Message {
  const db = getDb();

  const result = db.prepare(
    'INSERT INTO messages (conversation_id, sender_id, content, type) VALUES (?, ?, ?, ?)'
  ).run(conversationId, senderId, content, type);

  const row = db.prepare(`
    SELECT m.id, m.conversation_id, m.sender_id, m.content, m.type, m.created_at,
           u.display_name as sender_name
    FROM messages m
    JOIN users u ON u.id = m.sender_id
    WHERE m.id = ?
  `).get(result.lastInsertRowid) as any;

  return {
    id: row.id,
    conversationId: row.conversation_id,
    senderId: row.sender_id,
    senderName: row.sender_name,
    content: row.content,
    type: row.type,
    createdAt: row.created_at,
  };
}
