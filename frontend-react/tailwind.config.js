/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{ts,tsx,js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Backgrounds
        'surface-base': '#080b10',
        'surface-panel': '#0e1117',
        'surface-elevated': '#151a23',
        'surface-hover': '#1a2030',

        // Borders
        'border-subtle': '#1c2333',
        'border-default': '#253047',
        'border-strong': '#334059',

        // Accents
        'accent-blue': '#3b82f6',
        'accent-blue-dim': '#1d4ed8',
        'accent-cyan': '#06b6d4',
        'accent-cyan-dim': '#0891b2',

        // Semantic
        'success': '#22c55e',
        'success-dim': '#15803d',
        'warning': '#f59e0b',
        'warning-dim': '#b45309',
        'critical': '#ef4444',
        'critical-dim': '#b91c1c',
        'info': '#818cf8',
        'info-dim': '#4338ca',

        // Text
        'text-primary': '#e8edf5',
        'text-secondary': '#94a3b8',
        'text-muted': '#4b5a72',
        'text-dim': '#2d3b52',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.65rem', { lineHeight: '1rem' }],
      },
      borderRadius: {
        'sm': '3px',
        'DEFAULT': '5px',
        'md': '6px',
        'lg': '8px',
        'xl': '10px',
      },
      boxShadow: {
        'panel': '0 1px 3px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.03)',
        'elevated': '0 4px 16px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)',
        'glow-blue': '0 0 20px rgba(59,130,246,0.15)',
        'glow-cyan': '0 0 20px rgba(6,182,212,0.12)',
        'glow-success': '0 0 16px rgba(34,197,94,0.12)',
        'glow-critical': '0 0 16px rgba(239,68,68,0.15)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 1.5s infinite linear',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      backgroundImage: {
        'grid-pattern': `linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)`,
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
    },
  },
  plugins: [],
}
