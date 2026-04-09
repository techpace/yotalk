import bcrypt from 'bcryptjs';
import { getDb } from './schema';
import path from 'path';
import fs from 'fs';

// Ensure data directory exists
const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = getDb();

console.log('Seeding database...');

// Hash passwords
const kvaHash = bcrypt.hashSync('yotalk2024', 10);
const nguyetHash = bcrypt.hashSync('yotalk2024', 10);

// Insert 2 users
const insertUser = db.prepare(
  'INSERT OR IGNORE INTO users (username, password_hash, display_name) VALUES (?, ?, ?)'
);

insertUser.run('kva', kvaHash, 'Kva');
insertUser.run('nguyet', nguyetHash, 'Nguyệt');

// Get user IDs
const kva = db.prepare('SELECT id FROM users WHERE username = ?').get('kva') as { id: number };
const nguyet = db.prepare('SELECT id FROM users WHERE username = ?').get('nguyet') as { id: number };

// Create default contact groups for both users
const insertGroup = db.prepare(
  'INSERT OR IGNORE INTO contact_groups (user_id, name, sort_order) VALUES (?, ?, ?)'
);

insertGroup.run(kva.id, 'Friends', 0);
insertGroup.run(kva.id, 'Family', 1);
insertGroup.run(nguyet.id, 'Friends', 0);
insertGroup.run(nguyet.id, 'Family', 1);

// Get group IDs
const kvaFriends = db.prepare(
  'SELECT id FROM contact_groups WHERE user_id = ? AND name = ?'
).get(kva.id, 'Friends') as { id: number };
const nguyetFriends = db.prepare(
  'SELECT id FROM contact_groups WHERE user_id = ? AND name = ?'
).get(nguyet.id, 'Friends') as { id: number };

// Add each other as contacts
const insertContact = db.prepare(
  'INSERT OR IGNORE INTO contacts (user_id, contact_user_id, group_id) VALUES (?, ?, ?)'
);

insertContact.run(kva.id, nguyet.id, kvaFriends.id);
insertContact.run(nguyet.id, kva.id, nguyetFriends.id);

// Create a conversation between them
const conv = db.prepare('INSERT INTO conversations DEFAULT VALUES').run();
const convId = conv.lastInsertRowid;

const insertParticipant = db.prepare(
  'INSERT OR IGNORE INTO conversation_participants (conversation_id, user_id) VALUES (?, ?)'
);
insertParticipant.run(convId, kva.id);
insertParticipant.run(convId, nguyet.id);

console.log('Seed complete!');
console.log(`  Users: kva (id=${kva.id}), nguyet (id=${nguyet.id})`);
console.log(`  Conversation: id=${convId}`);
console.log(`  Default password for both: yotalk2024`);
