import type { Config } from 'tailwindcss';

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    // Replace the default palette entirely so nothing leaks through.
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      bg: v('bg'),
      surface: v('surface'),
      raised: v('raised'),
      ink: v('ink'),
      muted: v('muted'),
      line: v('line'),
      accent: v('accent'),
      'accent-ink': v('accent-ink'),
      'ember-ink': v('ember-ink'),
      ember: v('ember'),
      'on-accent': v('on-accent'),
    },
    fontFamily: {
      display: ['Urbanist', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'],
      body: ['Urbanist', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'],
      mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
    },
    extend: {
      fontSize: {
        hero: ['clamp(2.6rem, 6.4vw, 7.5rem)', { lineHeight: '0.92', letterSpacing: '-0.045em' }],
        h2: ['clamp(2.2rem, 4.8vw, 4.5rem)', { lineHeight: '1', letterSpacing: '-0.04em' }],
        h3: ['clamp(1.5rem, 2.5vw, 2.25rem)', { lineHeight: '1.1', letterSpacing: '-0.03em' }],
        lead: ['clamp(1.12rem, 1.6vw, 1.4rem)', { lineHeight: '1.55' }],
      },
      borderRadius: { card: '28px', pane: '18px' },
      transitionTimingFunction: { out: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    },
  },
  plugins: [],
} satisfies Config;
