import { create } from 'zustand';

export interface ThemeColors {
  purple: string;
  purpleDark: string;
  purpleLight: string;
  bg: string;
  bgLight: string;
  surface: string;
  text: string;
  textMuted: string;
  accent: string;
}

export interface Theme {
  id: string;
  name: string;
  colors: ThemeColors;
}

export const THEMES: Theme[] = [
  {
    id: 'classic-purple',
    name: 'Classic Purple',
    colors: {
      purple: '#6B3FA0', purpleDark: '#4A2D73', purpleLight: '#9B6FD0',
      bg: '#1E1E2E', bgLight: '#2A2A3E', surface: '#313145',
      text: '#E4E4EC', textMuted: '#8888A0', accent: '#FFB800',
    },
  },
  {
    id: 'ym-blue',
    name: 'Y!M Blue',
    colors: {
      purple: '#1565C0', purpleDark: '#0D47A1', purpleLight: '#42A5F5',
      bg: '#1A1A2E', bgLight: '#252540', surface: '#2E2E48',
      text: '#E8EAF6', textMuted: '#7986CB', accent: '#FFD54F',
    },
  },
  {
    id: 'ym-green',
    name: 'Y!M Green',
    colors: {
      purple: '#2E7D32', purpleDark: '#1B5E20', purpleLight: '#66BB6A',
      bg: '#1A2E1A', bgLight: '#253E25', surface: '#2E452E',
      text: '#E8F5E9', textMuted: '#81C784', accent: '#FFC107',
    },
  },
  {
    id: 'light',
    name: 'Light',
    colors: {
      purple: '#6B3FA0', purpleDark: '#4A2D73', purpleLight: '#9B6FD0',
      bg: '#F5F5FA', bgLight: '#EEEEF5', surface: '#DDDDE8',
      text: '#2A2A3E', textMuted: '#6E6E88', accent: '#E8A800',
    },
  },
  {
    id: 'midnight',
    name: 'Midnight',
    colors: {
      purple: '#7C4DFF', purpleDark: '#651FFF', purpleLight: '#B388FF',
      bg: '#0D0D1A', bgLight: '#151528', surface: '#1E1E35',
      text: '#E0E0F0', textMuted: '#6666AA', accent: '#FF9100',
    },
  },
];

interface ThemeState {
  currentThemeId: string;
  setTheme: (id: string) => void;
  getCurrentTheme: () => Theme;
}

const saved = localStorage.getItem('yotalk:theme') || 'classic-purple';

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  const c = theme.colors;
  root.style.setProperty('--yo-purple', c.purple);
  root.style.setProperty('--yo-purple-dark', c.purpleDark);
  root.style.setProperty('--yo-purple-light', c.purpleLight);
  root.style.setProperty('--yo-bg', c.bg);
  root.style.setProperty('--yo-bg-light', c.bgLight);
  root.style.setProperty('--yo-surface', c.surface);
  root.style.setProperty('--yo-text', c.text);
  root.style.setProperty('--yo-text-muted', c.textMuted);
  root.style.setProperty('--yo-accent', c.accent);
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  currentThemeId: saved,

  setTheme: (id) => {
    const theme = THEMES.find(t => t.id === id);
    if (!theme) return;
    set({ currentThemeId: id });
    localStorage.setItem('yotalk:theme', id);
    applyTheme(theme);
  },

  getCurrentTheme: () => {
    return THEMES.find(t => t.id === get().currentThemeId) || THEMES[0];
  },
}));

// Apply saved theme on load
const initial = THEMES.find(t => t.id === saved) || THEMES[0];
applyTheme(initial);
