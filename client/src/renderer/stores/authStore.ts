import { create } from 'zustand';
import { User } from '@yotalk/shared';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3210';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => Promise<boolean>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: localStorage.getItem('yotalk_token'),
  isLoading: false,
  error: null,

  login: async (username: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        const data = await res.json();
        set({ isLoading: false, error: data.error || 'Login failed' });
        return false;
      }

      const data = await res.json();
      localStorage.setItem('yotalk_token', data.token);
      set({ user: data.user, token: data.token, isLoading: false });
      return true;
    } catch (err) {
      set({ isLoading: false, error: 'Cannot connect to server' });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('yotalk_token');
    set({ user: null, token: null });
  },

  checkAuth: async () => {
    const token = get().token;
    if (!token) return false;

    try {
      const res = await fetch(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        localStorage.removeItem('yotalk_token');
        set({ token: null, user: null });
        return false;
      }

      const data = await res.json();
      set({ user: data.user });
      return true;
    } catch {
      return false;
    }
  },
}));
