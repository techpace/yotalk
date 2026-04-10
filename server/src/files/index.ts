import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { authenticateToken } from '../auth';

const dataDir = path.join(__dirname, '../../data');
const uploadsDir = path.join(dataDir, 'uploads');

// Ensure uploads dir exists
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (_req, file, cb) => {
    const id = crypto.randomBytes(8).toString('hex');
    const ext = path.extname(file.originalname);
    cb(null, `${id}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

export const filesRouter = Router();
filesRouter.use(authenticateToken);

// Upload avatar
const avatarStorage = multer.diskStorage({
  destination: path.join(uploadsDir, 'avatars'),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const userId = (_req as any).userId;
    cb(null, `${userId}${ext}`);
  },
});
const avatarUpload = multer({
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only images allowed'));
  },
});

// Ensure avatar dir
const avatarDir = path.join(uploadsDir, 'avatars');
if (!fs.existsSync(avatarDir)) {
  fs.mkdirSync(avatarDir, { recursive: true });
}

filesRouter.post('/avatar', avatarUpload.single('avatar'), (req: Request, res: Response) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'No file uploaded' });

  const userId = (req as any).userId;
  const avatarUrl = `/uploads/avatars/${file.filename}`;

  // Update user avatar in DB
  const { getDb } = require('../db/schema');
  const db = getDb();
  db.prepare('UPDATE users SET avatar_url = ? WHERE id = ?').run(avatarUrl, userId);

  res.json({ avatarUrl });
});

// Upload a file
filesRouter.post('/upload', upload.single('file'), (req: Request, res: Response) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const isImage = file.mimetype.startsWith('image/');

  res.json({
    filename: file.filename,
    originalName: file.originalname,
    size: file.size,
    mimetype: file.mimetype,
    isImage,
    url: `/uploads/${file.filename}`,
  });
});
