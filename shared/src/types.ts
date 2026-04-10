// ===== User & Auth =====

export interface User {
  id: number;
  username: string;
  displayName: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

// ===== Presence =====

export type PresenceStatus =
  | 'online'
  | 'busy'
  | 'brb'       // Be Right Back
  | 'steppedout'
  | 'onthephone'
  | 'outtolunch'
  | 'invisible'
  | 'offline';

export interface PresenceUpdate {
  userId: number;
  status: PresenceStatus;
  statusText?: string; // Custom status text
  lastSeen?: string;
}

export const PRESENCE_DISPLAY: Record<PresenceStatus, { label: string; color: string }> = {
  online:     { label: 'Available',      color: '#4CAF50' }, // green
  busy:       { label: 'Busy',           color: '#f44336' }, // red
  brb:        { label: 'Be Right Back',  color: '#FF9800' }, // orange
  steppedout: { label: 'Stepped Out',    color: '#FF9800' },
  onthephone: { label: 'On The Phone',   color: '#f44336' },
  outtolunch: { label: 'Out To Lunch',   color: '#FF9800' },
  invisible:  { label: 'Invisible',      color: '#9E9E9E' }, // gray
  offline:    { label: 'Offline',         color: '#9E9E9E' },
};

// ===== Contacts & Groups =====

export interface ContactGroup {
  id: number;
  name: string;
  userId: number;
  sortOrder: number;
}

export interface Contact {
  id: number;
  userId: number;       // owner
  contactUserId: number; // the buddy
  groupId: number;
  displayName: string;
  user?: User;
  presence?: PresenceUpdate;
}

// ===== Messages =====

export interface Message {
  id: number;
  conversationId: number;
  senderId: number;
  senderName: string;
  content: string;
  type: 'text' | 'buzz' | 'system' | 'file' | 'emoticon';
  createdAt: string;
}

export interface Conversation {
  id: number;
  participantIds: number[];
  lastMessage?: Message;
  unreadCount: number;
  createdAt: string;
}

// ===== Socket Events =====

export interface ServerToClientEvents {
  'message:receive': (message: Message) => void;
  'typing:update': (data: { conversationId: number; userId: number; isTyping: boolean }) => void;
  'presence:update': (update: PresenceUpdate) => void;
  'buzz:receive': (data: { conversationId: number; senderId: number; senderName: string }) => void;
  'contact:online': (data: { userId: number; displayName: string }) => void;
  'contact:offline': (data: { userId: number; displayName: string }) => void;
}

export interface FileMessageData {
  filename: string;
  originalName: string;
  size: number;
  mimetype: string;
  isImage: boolean;
  url: string;
}

export interface ClientToServerEvents {
  'message:send': (data: { conversationId: number; content: string; type?: Message['type']; fileData?: FileMessageData }) => void;
  'typing:start': (data: { conversationId: number }) => void;
  'typing:stop': (data: { conversationId: number }) => void;
  'presence:set': (data: { status: PresenceStatus; statusText?: string }) => void;
  'buzz:send': (data: { conversationId: number }) => void;
  'conversation:join': (conversationId: number) => void;
}
