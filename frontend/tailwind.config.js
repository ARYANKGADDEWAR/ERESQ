/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#080910',
          secondary: '#0e1018',
          tertiary: '#141720',
          card: '#111318',
          elevated: '#181c26',
        },
        neon: {
          red: '#ff2d55',
          'red-dim': '#c0001b',
          cyan: '#00d4ff',
          'cyan-dim': '#0099cc',
          blue: '#0a84ff',
          green: '#30d158',
          amber: '#ff9f0a',
          purple: '#bf5af2',
        },
        border: {
          DEFAULT: 'rgba(255,255,255,0.07)',
          hover: 'rgba(255,255,255,0.13)',
          focus: 'rgba(0,212,255,0.5)',
        }
      },
      fontFamily: {
        sans: ['Inter var', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'ping-slow': 'ping 2s cubic-bezier(0,0,0.2,1) infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16,1,0.3,1)',
        'slide-in-right': 'slideInRight 0.3s cubic-bezier(0.16,1,0.3,1)',
        'glow-red': 'glowRed 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        slideInRight: { from: { opacity: 0, transform: 'translateX(20px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
        glowRed: { '0%,100%': { boxShadow: '0 0 20px rgba(255,45,85,0.4)' }, '50%': { boxShadow: '0 0 40px rgba(255,45,85,0.8), 0 0 80px rgba(255,45,85,0.3)' } },
      },
      backdropBlur: { xs: '4px' },
    },
  },
  plugins: [],
}
