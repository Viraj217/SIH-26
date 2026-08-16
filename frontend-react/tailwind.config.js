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
        'surface-base': '#F7F9FC',
        'surface-panel': '#FFFFFF',
        'surface-elevated': '#F1F5F9',
        'surface-hover': '#F8FAFC',

        // Borders
        'border-subtle': '#F1F5F9',
        'border-default': '#E2E8F0',
        'border-strong': '#CBD5E1',

        // Accents
        'accent-blue': '#155EEF',
        'accent-blue-dim': '#EFF4FF',
        'accent-cyan': '#0284C7',
        'accent-cyan-dim': '#E0F2FE',

        // Semantic
        'success': '#16834B',
        'success-dim': '#ECFDF3',
        'warning': '#B7791F',
        'warning-dim': '#FEF3C7',
        'critical': '#C53030',
        'critical-dim': '#FEF2F2',
        'info': '#2563EB',
        'info-dim': '#DBEAFE',

        // Brand
        'brand-navy': '#12304A',
        'brand-blue': '#0B2545',
        'brand-saffron': '#F97316',

        // Text
        'text-primary': '#172033',
        'text-secondary': '#5B6475',
        'text-muted': '#8A94A6',
        'text-dim': '#94A3B8',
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
        'panel': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'elevated': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'glow-blue': 'none',
        'glow-cyan': 'none',
        'glow-success': 'none',
        'glow-critical': 'none',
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
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
    },
  },
  plugins: [],
}
