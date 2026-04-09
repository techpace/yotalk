import { Router, Request, Response } from 'express';
import { authenticateToken } from '../auth';
import { getDb } from '../db/schema';
import { Contact, ContactGroup } from '@yotalk/shared';

export const contactsRouter = Router();
contactsRouter.use(authenticateToken);

// Get all contact groups with contacts
contactsRouter.get('/groups', (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const db = getDb();

  const groups = db.prepare(
    'SELECT id, name, sort_order FROM contact_groups WHERE user_id = ? ORDER BY sort_order'
  ).all(userId) as Array<{ id: number; name: string; sort_order: number }>;

  const contacts = db.prepare(`
    SELECT c.id, c.contact_user_id, c.group_id,
           u.username, u.display_name, u.avatar_url
    FROM contacts c
    JOIN users u ON u.id = c.contact_user_id
    WHERE c.user_id = ?
    ORDER BY u.display_name
  `).all(userId) as Array<any>;

  const result = groups.map(g => ({
    id: g.id,
    name: g.name,
    sortOrder: g.sort_order,
    contacts: contacts
      .filter(c => c.group_id === g.id)
      .map(c => ({
        id: c.id,
        userId: userId,
        contactUserId: c.contact_user_id,
        groupId: c.group_id,
        displayName: c.display_name,
        user: {
          id: c.contact_user_id,
          username: c.username,
          displayName: c.display_name,
          avatarUrl: c.avatar_url,
        },
      })),
  }));

  res.json(result);
});

// Get or create conversation with a contact
contactsRouter.post('/conversation', (req: Request, res: Response) => {
  const userId = (req as any).userId;
  const { contactUserId } = req.body;
  const db = getDb();

  // Find existing conversation between these two users
  const existing = db.prepare(`
    SELECT cp1.conversation_id
    FROM conversation_participants cp1
    JOIN conversation_participants cp2 ON cp1.conversation_id = cp2.conversation_id
    WHERE cp1.user_id = ? AND cp2.user_id = ?
  `).get(userId, contactUserId) as { conversation_id: number } | undefined;

  if (existing) {
    return res.json({ conversationId: existing.conversation_id });
  }

  // Create new conversation
  const conv = db.prepare('INSERT INTO conversations DEFAULT VALUES').run();
  const convId = conv.lastInsertRowid;

  const insertParticipant = db.prepare(
    'INSERT INTO conversation_participants (conversation_id, user_id) VALUES (?, ?)'
  );
  insertParticipant.run(convId, userId);
  insertParticipant.run(convId, contactUserId);

  res.json({ conversationId: Number(convId) });
});
