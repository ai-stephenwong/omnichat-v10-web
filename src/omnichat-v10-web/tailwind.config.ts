import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: [
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: 'var(--oc-color-brand-primary)',
          'primary-dark': 'var(--oc-color-brand-primary-dark)',
          'primary-light': 'var(--oc-color-brand-primary-light)',
          secondary: 'var(--oc-color-brand-secondary)',
          'secondary-dark': 'var(--oc-color-brand-secondary-dark)',
        },
        surface: {
          DEFAULT: 'var(--oc-color-surface)',
          muted: 'var(--oc-color-surface-muted)',
          elevated: 'var(--oc-color-surface-elevated)',
        },
        foreground: {
          DEFAULT: 'var(--oc-color-foreground)',
          muted: 'var(--oc-color-foreground-muted)',
          inverted: 'var(--oc-color-foreground-inverted)',
        },
        success: 'var(--oc-color-success)',
        warning: 'var(--oc-color-warning)',
        error: 'var(--oc-color-error)',
        info: 'var(--oc-color-info)',
        border: 'var(--oc-color-border)',
      },
      fontFamily: {
        sans: ['var(--oc-font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--oc-font-display)', 'system-ui', 'sans-serif'],
        cjk: ['var(--oc-font-cjk)', 'sans-serif'],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      borderRadius: {
        'sm': 'var(--oc-radius-sm)',
        'md': 'var(--oc-radius-md)',
        'lg': 'var(--oc-radius-lg)',
        'xl': 'var(--oc-radius-xl)',
      },
      boxShadow: {
        card: 'var(--oc-shadow-card)',
        modal: 'var(--oc-shadow-modal)',
        elevated: 'var(--oc-shadow-elevated)',
      },
      zIndex: {
        'header': '50',
        'modal': '100',
        'tooltip': '110',
        'consent': '120',
      },
      animation: {
        'marquee': 'marquee 30s linear infinite',
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'count-up': 'countUp 2s ease-out',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
