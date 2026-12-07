/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#09090B',
        sidebar: '#111827',
        card: '#18181B',
        primary: '#2563EB',
        accent: '#38BDF8',
        danger: '#EF4444',
        warning: '#F59E0B',
        success: '#22C55E',
        text: '#F8FAFC',
        'secondary-text': '#94A3B8',
        border: '#27272A',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      spacing: {
        '18': '4.5rem',
      },
    },
  },
  plugins: [],
}
