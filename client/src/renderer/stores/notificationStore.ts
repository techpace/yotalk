import { create } from 'zustand';

interface NotificationState {
  mutedContacts: Set<number>;
  toggleMuteContact: (userId: number) => void;
  isContactMuted: (userId: number) => boolean;
}

// Restore from localStorage
const saved = (() => {
  try {
    const raw = localStorage.getItem('yotalk:mutedContacts');
    if (raw) return new Set<number>(JSON.parse(raw));
  } catch {}
  return new Set<number>();
})();

function persist(muted: Set<number>) {
  localStorage.setItem('yotalk:mutedContacts', JSON.stringify([...muted]));
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  mutedContacts: saved,

  toggleMuteContact: (userId) => {
    const muted = new Set(get().mutedContacts);
    if (muted.has(userId)) {
      muted.delete(userId);
    } else {
      muted.add(userId);
    }
    set({ mutedContacts: muted });
    persist(muted);
  },

  isContactMuted: (userId) => get().mutedContacts.has(userId),
}));

/** Non-hook helper for use in callbacks */
export function isMutedContact(userId: number): boolean {
  return useNotificationStore.getState().mutedContacts.has(userId);
}
