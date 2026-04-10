import { create } from 'zustand';

export interface IMVironment {
  id: string;
  name: string;
  background: string;       // CSS background value
  buzzEffect?: 'kiss' | 'hearts' | 'none';
  overlay?: string;          // CSS for animated overlay
}

export const IMVIRONMENTS: IMVironment[] = [
  {
    id: 'none',
    name: 'None',
    background: 'transparent',
  },
  {
    id: 'heart',
    name: 'Heart',
    background: 'linear-gradient(135deg, #1E1E2E 0%, #2D1B2E 50%, #1E1E2E 100%)',
    buzzEffect: 'kiss',
  },
  {
    id: 'fishtank',
    name: 'Fishtank',
    background: 'linear-gradient(180deg, #0A2A4A 0%, #0D3B5E 40%, #1A5276 70%, #0A2A4A 100%)',
    overlay: 'fishtank',
  },
  {
    id: 'starry',
    name: 'Starry Night',
    background: 'linear-gradient(180deg, #0B0B2B 0%, #1A1A4E 50%, #0D0D2D 100%)',
    overlay: 'stars',
  },
  {
    id: 'sunset',
    name: 'Sunset',
    background: 'linear-gradient(180deg, #1A0A2E 0%, #4A1942 30%, #8B4513 70%, #CD853F 100%)',
  },
];

interface IMVState {
  currentIMV: string;
  setIMV: (id: string) => void;
  getIMV: () => IMVironment;
}

const saved = localStorage.getItem('yotalk:imv') || 'none';

export const useIMVStore = create<IMVState>((set, get) => ({
  currentIMV: saved,

  setIMV: (id) => {
    set({ currentIMV: id });
    localStorage.setItem('yotalk:imv', id);
  },

  getIMV: () => {
    return IMVIRONMENTS.find(i => i.id === get().currentIMV) || IMVIRONMENTS[0];
  },
}));
