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
      display: ['Syne', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'],
      body: ['Manrope', '"Noto Sans Tamil"', 'system-ui', 'sans-serif'],
      mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      serif: ['Fraunces', 'Georgia', 'serif'],
    },
    extend: {
      fontSize: {
        hero: ['clamp(2.5rem, 7.4vw, 8.5rem)', { lineHeight: '0.9', letterSpacing: '-0.04em' }],
        h2: ['clamp(2.25rem, 5.2vw, 4.75rem)', { lineHeight: '0.98', letterSpacing: '-0.03em' }],
        h3: ['clamp(1.6rem, 3vw, 2.6rem)', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        lead: ['clamp(1.1rem, 1.6vw, 1.4rem)', { lineHeight: '1.5' }],
      },
      borderRadius: { card: '22px' },
      transitionTimingFunction: { out: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    },
  },
  plugins: [],
} satisfies Config;
