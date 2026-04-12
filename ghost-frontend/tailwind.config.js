/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ghost: {
          50: '#f0f0ff',
          100: '#d9d5ff',
          200: '#b3a8ff',
          300: '#8c7aff',
          400: '#7c5cfc',
          500: '#6b3fa0',
          600: '#5a2d82',
          700: '#3d1d5e',
          800: '#1e1033',
          900: '#0d0a1a',
          950: '#060510',
        },
        phantom: {
          green: '#00ff88',
          glow: '#00ff8844',
          cyan: '#00e5ff',
          purple: '#a855f7',
          red: '#ff4466',
        },
        surface: {
          DEFAULT: '#13111c',
          light: '#1a1726',
          lighter: '#231f30',
          border: '#2d2840',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'spectral': 'spectral 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 8px 0 rgba(0, 255, 136, 0.2)' },
          '50%': { boxShadow: '0 0 20px 4px rgba(0, 255, 136, 0.4)' },
        },
        spectral: {
          '0%, 100%': { opacity: '0.7' },
          '50%': { opacity: '1' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
};
