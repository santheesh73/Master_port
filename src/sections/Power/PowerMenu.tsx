import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { useUI } from '@/store/ui';
import { scrollToId, scrollToY } from '@/lib/scroll';
import { play } from '@/lib/sound';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export const POWER_ITEMS: { label: string; run: () => void }[] = [
  { label: 'Home', run: () => scrollToY(0) },
  { label: 'Work', run: () => scrollToId('work') },
  { label: 'Lab', run: () => scrollToId('lab') },
  { label: 'Journey', run: () => scrollToId('journey') },
  { label: 'Contact', run: () => scrollToId('contact') },
  { label: 'Résumé', run: () => useUI.getState().setReaderOpen(true) },
  { label: 'Play Agent Run', run: () => useUI.getState().setGameOn(true) },
];

/**
 * The server's power button: the screen collapses like a CRT, the lab dims (LightRig follows
 * store.powerOff) and a full-screen menu takes over. Button, outside click or Esc closes it.
 */
export default function PowerMenu() {
  const toggle = useUI((s) => s.togglePower);
  const reduced = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const close = () => {
    play('tick');
    toggle(false);
  };

  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    play('tick');
    play('spindown');
    const t = window.setTimeout(
      () => box.current?.querySelector<HTMLElement>('[data-item]')?.focus(),
      reduced ? 0 : 650,
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        useUI.getState().togglePower(false);
        return;
      }
      if (!box.current) return;
      const f = Array.from(box.current.querySelectorAll<HTMLElement>('button'));
      const i = f.indexOf(document.activeElement as HTMLElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const n = (i + (e.key === 'ArrowDown' ? 1 : -1) + f.length) % f.length;
        f[n]?.focus();
      } else if (e.key === 'Tab') {
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          f[f.length - 1]?.focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0]?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey, true);
      back?.focus?.({ preventScroll: true });
    };
  }, [reduced]);

  const pick = (run: () => void) => {
    play('tick');
    toggle(false);
    window.setTimeout(run, 60);
  };

  return (
    <div className="fixed inset-0 z-[94]" data-power-menu data-lenis-prevent>
      {/* CRT switch-off: the picture collapses to a line, then a dot */}
      {!reduced && (
        <motion.div
          className="pointer-events-none absolute inset-0 z-10 bg-[#dff8f2]"
          initial={{ scaleY: 1, scaleX: 1, opacity: 0.55 }}
          animate={{
            scaleY: [1, 0.004, 0.004, 0],
            scaleX: [1, 1, 0.02, 0],
            opacity: [0.55, 1, 1, 0],
          }}
          transition={{ duration: 0.6, times: [0, 0.45, 0.8, 1], ease: 'easeIn' }}
          aria-hidden="true"
        />
      )}
      <motion.div
        className="absolute inset-0 bg-[#020308]/95 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduced ? 0 : 0.35 }}
        onMouseDown={close}
        aria-hidden="true"
      />
      <motion.div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label="Power menu"
        className="pointer-events-none relative flex h-full flex-col justify-center px-6 md:px-[8vw]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduced ? 0 : 0.5, duration: 0.3 }}
      >
        <p className="font-mono text-[0.72rem] uppercase tracking-[0.24em] text-[#6f7891]">
          <span className="text-[#ff8a3d]">●</span> lab powered down · pick a destination
        </p>
        <ol className="pointer-events-auto mt-6 w-fit">
          {POWER_ITEMS.map((it, i) => (
            <motion.li
              key={it.label}
              initial={{ opacity: 0, x: reduced ? 0 : -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: reduced ? 0 : 0.55 + i * 0.05, type: 'spring', damping: 24 }}
            >
              <button
                type="button"
                data-item
                onClick={() => pick(it.run)}
                className="group flex items-baseline gap-5 py-1 text-left outline-none md:gap-8"
              >
                <span className="w-8 font-mono text-[0.8rem] text-[#6f7891] group-hover:text-[#2ee6c5] group-focus-visible:text-[#2ee6c5]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="font-display text-[clamp(1.9rem,5.4vw,4.4rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#e8ecf5] transition-colors group-hover:text-[#2ee6c5] group-focus-visible:text-[#2ee6c5] group-focus-visible:underline">
                  {it.label}
                </span>
              </button>
            </motion.li>
          ))}
        </ol>
        <button
          type="button"
          onClick={close}
          className="pointer-events-auto absolute right-6 top-6 flex items-center gap-2 rounded-full border border-[#3a4563] px-4 py-2 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-[#e8ecf5] hover:border-[#2ee6c5] md:right-10 md:top-8"
        >
          <span className="text-[#2ee6c5]" aria-hidden="true">
            ⏻
          </span>
          Power on · Esc
        </button>
      </motion.div>
    </div>
  );
}
