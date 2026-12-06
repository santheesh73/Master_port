import { motion } from 'motion/react';
import { useUI } from '@/store/ui';
import { play } from '@/lib/sound';

/** Sun ⇄ moon morph: the mask circle slides over the disc, rays scale in/out. */
export function ThemeToggle() {
  const theme = useUI((s) => s.theme);
  const toggle = useUI((s) => s.toggleTheme);
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={() => {
        toggle();
        play('clunk');
      }}
      className="grid h-11 w-11 place-items-center rounded-full border border-line text-ink transition-colors hover:border-accent hover:text-accent-ink"
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-pressed={!dark}
      data-cursor="toggle"
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <mask id="moon-mask">
          <rect width="24" height="24" fill="white" />
          <motion.circle
            r="6"
            fill="black"
            animate={{ cx: dark ? 17 : 30, cy: dark ? 7 : 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 22 }}
          />
        </mask>
        <motion.circle
          cx="12"
          cy="12"
          fill="currentColor"
          mask="url(#moon-mask)"
          animate={{ r: dark ? 8 : 5 }}
          transition={{ type: 'spring', stiffness: 220, damping: 22 }}
        />
        <motion.g
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          animate={{ scale: dark ? 0 : 1, rotate: dark ? -45 : 0, opacity: dark ? 0 : 1 }}
          style={{ originX: '12px', originY: '12px' }}
          transition={{ duration: 0.35 }}
        >
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="12" y1="2" x2="12" y2="4" transform={`rotate(${a} 12 12)`} />
          ))}
        </motion.g>
      </svg>
    </button>
  );
}
