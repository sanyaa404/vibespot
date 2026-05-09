/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"DM Serif Display"', 'serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        cream: {
          50:  '#fdfcf8',
          100: '#f9f6ef',
          200: '#f2ece0',
          300: '#e8dfd0',
        },
        stone: {
          850: '#1c1917',
        },
        accent: {
          orange: '#f97316',
          amber:  '#f59e0b',
          rose:   '#f43f5e',
          teal:   '#14b8a6',
        },
      },
      boxShadow: {
        card:  '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.05)',
        lifted:'0 4px 24px rgba(0,0,0,0.10)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
}
