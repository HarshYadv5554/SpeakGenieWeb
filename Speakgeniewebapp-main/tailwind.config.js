/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        'xs': '375px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
      },
      maxWidth: {
        'mobile': '100%',
        'tablet': '768px',
        'desktop': '1200px',
        'container': '100%',
      },
      borderRadius: {
        'card': '28px',
        'card-lg': '30px',
        'card-xl': '32px',
        'input': '20px',
      },
      fontSize: {
        'xxs': ['10px', { lineHeight: '14px' }],
      },
      colors: {
        'home-green': '#27CD7C',
        'home-dark-green': '#1FB86C',
        'home-light-green': '#E6F9F0',
        'home-text-gray': '#6B7280',
        'home-badge-yellow': '#FACC15',
        'home-badge-pink': '#F472B6',
        'home-badge-purple': '#C4B5FD',
        'home-badge-blue': '#93C5FD',
        'home-banner-blue': '#1E90FF'
      },
      spacing: {
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'safe-left': 'env(safe-area-inset-left)',
        'safe-right': 'env(safe-area-inset-right)',
      },
      keyframes: {
        wave: {
          '0%, 100%': { height: '40%' },
          '50%': { height: '100%' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      },
      animation: {
        wave: 'wave 0.8s ease-in-out infinite',
        fadeIn: 'fadeIn 0.2s ease-out',
      }
    },
  },
  plugins: [],
}