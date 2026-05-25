/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        zent: {
          50:  '#f0f4ff',
          100: '#e0e9ff',
          200: '#c7d7ff',
          300: '#a5bbfd',
          400: '#8196fa',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
        cian: { 400: '#22d3ee', 500: '#06b6d4', 600: '#0891b2' },
        esmeralda: { 400: '#34d399', 500: '#10b981', 600: '#059669' },
        violeta: { 400: '#a78bfa', 500: '#8b5cf6', 600: '#7c3aed' },
        coral: { 400: '#fb7185', 500: '#f43f5e', 600: '#e11d48' },
        ambar: { 400: '#fbbf24', 500: '#f59e0b', 600: '#d97706' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      backgroundImage: {
        'gradiente-zent': 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #06b6d4 100%)',
        'gradiente-oscuro': 'linear-gradient(160deg, #0d0d1a 0%, #12122b 50%, #0d1117 100%)',
        'gradiente-vidrio': 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)',
        'gradiente-exito': 'linear-gradient(135deg, #10b981 0%, #06b6d4 100%)',
        'gradiente-meta': 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
      },
      boxShadow: {
        'vidrio': '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
        'neon': '0 0 20px rgba(99, 102, 241, 0.5)',
        'neon-cian': '0 0 20px rgba(6, 182, 212, 0.5)',
        'neon-violeta': '0 0 20px rgba(139, 92, 246, 0.5)',
        'flotante': '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        'tarjeta': '0 4px 24px rgba(0, 0, 0, 0.3)',
        'premium': '0 0 0 1px rgba(99,102,241,0.3), 0 4px 24px rgba(99,102,241,0.15)',
      },
      animation: {
        'flotar': 'flotar 3s ease-in-out infinite',
        'pulsar-neon': 'pulsarNeon 2s ease-in-out infinite',
        'shimmer': 'shimmer 1.5s infinite',
        'latir': 'latir 1.5s ease-in-out infinite',
        'girar-lento': 'girarLento 20s linear infinite',
      },
      keyframes: {
        flotar: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulsarNeon: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(99,102,241,0.5)' },
          '50%': { boxShadow: '0 0 25px rgba(99,102,241,0.9), 0 0 50px rgba(99,102,241,0.4)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        latir: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
        },
        girarLento: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
    },
  },
  plugins: [],
}


