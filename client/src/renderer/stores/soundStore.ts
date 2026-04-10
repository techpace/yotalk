import { create } from 'zustand';

interface SoundState {
  volume: number;    // 0–1
  muted: boolean;
  setVolume: (v: number) => void;
  toggleMute: () => void;
}

// Restore from localStorage
const saved = (() => {
  try {
    const raw = localStorage.getItem('yotalk:sound');
    if (raw) return JSON.parse(raw);
  } catch {}
  return {};
})();

function persist(state: { volume: number; muted: boolean }) {
  localStorage.setItem('yotalk:sound', JSON.stringify({ volume: state.volume, muted: state.muted }));
}

export const useSoundStore = create<SoundState>((set, get) => ({
  volume: saved.volume ?? 0.7,
  muted: saved.muted ?? false,

  setVolume: (v) => {
    set({ volume: v });
    persist({ volume: v, muted: get().muted });
  },

  toggleMute: () => {
    const muted = !get().muted;
    set({ muted });
    persist({ volume: get().volume, muted });
  },
}));

/** Central sound player — respects volume & mute settings */
export function playSound(src: string) {
  const { volume, muted } = useSoundStore.getState();
  if (muted || volume === 0) return;
  try {
    const audio = new Audio(src);
    audio.volume = volume;
    audio.play().catch(() => {});
  } catch {}
}
