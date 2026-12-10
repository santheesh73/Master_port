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
      display: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
      body: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
      mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
    },
    extend: {
      fontSize: {
        hero: ['clamp(2.6rem, 6vw, 6.5rem)', { lineHeight: '0.95', letterSpacing: '-0.035em' }],
        h2: ['clamp(2rem, 4vw, 3.5rem)', { lineHeight: '1.05', letterSpacing: '-0.03em' }],
        h3: ['clamp(1.4rem, 2.2vw, 2rem)', { lineHeight: '1.15', letterSpacing: '-0.02em' }],
        lead: ['clamp(1.12rem, 1.6vw, 1.4rem)', { lineHeight: '1.55' }],
      },
      borderRadius: { card: '14px', pane: '10px' },
      transitionTimingFunction: { out: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    },
  },
  plugins: [],
} satisfies Config;
