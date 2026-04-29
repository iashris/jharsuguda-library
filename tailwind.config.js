/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ["'Cormorant Garamond'", 'Georgia', 'serif'],
        sans: ["'IBM Plex Sans'", 'system-ui', 'sans-serif'],
        mono: ["'IBM Plex Mono'", 'monospace'],
      },
      colors: {
        ink: {
          900: '#1a1612',
          800: '#221d16',
          700: '#2a241c',
          600: '#3a3530',
        },
        parchment: {
          50: '#fdfaf3',
          100: '#f5ede0',
          200: '#ebe2d2',
          300: '#d4c4a0',
          DEFAULT: '#e8dcc4',
          muted: '#a89880',
          dim: '#6b5e4a',
          dark: '#5a4a3c',
        },
        saffron: '#c8964a',
      },
    },
  },
  plugins: [],
};
