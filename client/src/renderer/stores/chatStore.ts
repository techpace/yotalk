import { create } from 'zustand';
import { Message, PresenceUpdate, PresenceStatus } from '@yotalk/shared';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3210';

interface ContactWithPresence {
  id: number;
  contactUserId: number;
  groupId: number;
  displayName: string;
  user: { id: number; username: string; displayName: string; avatarUrl?: string };
  presence?: PresenceUpdate;
}

interface ContactGroupData {
  id: number;
  name: string;
  sortOrder: number;
  contacts: ContactWithPresence[];
}

interface ChatTab {
  conversationId: number;
  contactUserId: number;
  displayName: string;
}

interface ChatState {
  // Contacts
  groups: ContactGroupData[];
  presences: Map<number, PresenceUpdate>;

  // Chat
  activeTab: number | null; // conversationId
  tabs: ChatTab[];
  messages: Map<number, Message[]>; // conversationId → messages
  typingUsers: Map<number, Set<number>>; // conversationId → Set of userIds typing

  // Buzz
  buzzingConversation: number | null;

  // Actions
  setGroups: (groups: ContactGroupData[]) => void;
  updatePresence: (update: PresenceUpdate) => void;
  openChat: (tab: ChatTab) => void;
  closeTab: (conversationId: number) => void;
  setActiveTab: (conversationId: number) => void;
  addMessage: (message: Message) => void;
  setMessages: (conversationId: number, messages: Message[]) => void;
  setTyping: (conversationId: number, userId: number, isTyping: boolean) => void;
  triggerBuzz: (conversationId: number) => void;

  // Search
  searchQuery: string;
  searchResults: Message[];
  setSearchQuery: (q: string) => void;

  // API
  fetchGroups: (token: string) => Promise<void>;
  fetchMessages: (token: string, conversationId: number) => Promise<void>;
  fetchOlderMessages: (token: string, conversationId: number) => Promise<boolean>; // returns true if more exist
  searchMessages: (token: string, query: string) => Promise<void>;
  getOrCreateConversation: (token: string, contactUserId: number) => Promise<number>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  groups: [],
  presences: new Map(),
  activeTab: null,
  tabs: [],
  messages: new Map(),
  typingUsers: new Map(),
  buzzingConversation: null,
  searchQuery: '',
  searchResults: [],

  setSearchQuery: (q) => set({ searchQuery: q }),

  setGroups: (groups) => set({ groups }),

  updatePresence: (update) => {
    const presences = new Map(get().presences);
    presences.set(update.userId, update);
    set({ presences });
  },

  openChat: (tab) => {
    const { tabs, activeTab } = get();
    const existing = tabs.find(t => t.conversationId === tab.conversationId);
    if (!existing) {
      set({ tabs: [...tabs, tab], activeTab: tab.conversationId });
    } else {
      set({ activeTab: tab.conversationId });
    }
  },

  closeTab: (conversationId) => {
    const { tabs, activeTab } = get();
    const newTabs = tabs.filter(t => t.conversationId !== conversationId);
    const newActive = activeTab === conversationId
      ? (newTabs.length > 0 ? newTabs[newTabs.length - 1].conversationId : null)
      : activeTab;
    set({ tabs: newTabs, activeTab: newActive });
  },

  setActiveTab: (conversationId) => set({ activeTab: conversationId }),

  addMessage: (message) => {
    const messages = new Map(get().messages);
    const convMessages = messages.get(message.conversationId) || [];
    messages.set(message.conversationId, [...convMessages, message]);
    set({ messages });
  },

  setMessages: (conversationId, msgs) => {
    const messages = new Map(get().messages);
    messages.set(conversationId, msgs);
    set({ messages });
  },

  setTyping: (conversationId, userId, isTyping) => {
    const typingUsers = new Map(get().typingUsers);
    const convTyping = new Set(typingUsers.get(conversationId) || []);
    if (isTyping) {
      convTyping.add(userId);
    } else {
      convTyping.delete(userId);
    }
    typingUsers.set(conversationId, convTyping);
    set({ typingUsers });
  },

  triggerBuzz: (conversationId) => {
    set({ buzzingConversation: conversationId });
    // Also set active tab to the buzzing conversation
    const { tabs } = get();
    if (tabs.find(t => t.conversationId === conversationId)) {
      set({ activeTab: conversationId });
    }
    setTimeout(() => set({ buzzingConversation: null }), 500);
  },

  fetchGroups: async (token) => {
    try {
      const res = await fetch(`${API_URL}/api/contacts/groups`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const groups = await res.json();
        set({ groups });
      }
    } catch (err) {
      console.error('Failed to fetch contacts:', err);
    }
  },

  fetchMessages: async (token, conversationId) => {
    try {
      const res = await fetch(`${API_URL}/api/chat/messages/${conversationId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const messages = await res.json();
        const messagesMap = new Map(get().messages);
        messagesMap.set(conversationId, messages);
        set({ messages: messagesMap });
      }
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  },

  fetchOlderMessages: async (token, conversationId) => {
    const existing = get().messages.get(conversationId) || [];
    if (existing.length === 0) return false;

    const oldestMsg = existing[0];
    try {
      const res = await fetch(
        `${API_URL}/api/chat/messages/${conversationId}?limit=50&before=${encodeURIComponent(oldestMsg.createdAt)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.ok) {
        const older: Message[] = await res.json();
        if (older.length === 0) return false;

        const messagesMap = new Map(get().messages);
        messagesMap.set(conversationId, [...older, ...existing]);
        set({ messages: messagesMap });
        return older.length >= 50; // likely has more
      }
    } catch (err) {
      console.error('Failed to fetch older messages:', err);
    }
    return false;
  },

  searchMessages: async (token, query) => {
    if (!query.trim()) {
      set({ searchResults: [] });
      return;
    }
    try {
      const res = await fetch(
        `${API_URL}/api/chat/search?q=${encodeURIComponent(query)}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.ok) {
        const results: Message[] = await res.json();
        set({ searchResults: results });
      }
    } catch (err) {
      console.error('Failed to search messages:', err);
    }
  },

  getOrCreateConversation: async (token, contactUserId) => {
    const res = await fetch(`${API_URL}/api/contacts/conversation`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ contactUserId }),
    });
    const data = await res.json();
    return data.conversationId;
  },
}));
