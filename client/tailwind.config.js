/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/**/*.{html,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        yo: {
          purple: 'var(--yo-purple)',
          'purple-dark': 'var(--yo-purple-dark)',
          'purple-light': 'var(--yo-purple-light)',
          bg: 'var(--yo-bg)',
          'bg-light': 'var(--yo-bg-light)',
          surface: 'var(--yo-surface)',
          text: 'var(--yo-text)',
          'text-muted': 'var(--yo-text-muted)',
          accent: 'var(--yo-accent)',
        },
      },
      keyframes: {
        buzz: {
          '0%, 100%': { transform: 'translateX(0)' },
          '10%': { transform: 'translateX(-8px)' },
          '20%': { transform: 'translateX(8px)' },
          '30%': { transform: 'translateX(-6px)' },
          '40%': { transform: 'translateX(6px)' },
          '50%': { transform: 'translateX(-4px)' },
          '60%': { transform: 'translateX(4px)' },
          '70%': { transform: 'translateX(-2px)' },
          '80%': { transform: 'translateX(2px)' },
          '90%': { transform: 'translateX(-1px)' },
        },
      },
      animation: {
        buzz: 'buzz 0.5s ease-in-out',
      },
    },
  },
  plugins: [],
};
