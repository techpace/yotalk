/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/**/*.{html,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // YoTalk theme — inspired by Y!M purple
        yo: {
          purple: '#6B3FA0',
          'purple-dark': '#4A2D73',
          'purple-light': '#9B6FD0',
          bg: '#1E1E2E',
          'bg-light': '#2A2A3E',
          surface: '#313145',
          text: '#E4E4EC',
          'text-muted': '#8888A0',
          accent: '#FFB800',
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
