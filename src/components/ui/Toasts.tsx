import { AnimatePresence, motion } from 'motion/react';
import { useUI } from '@/store/ui';

export function Toasts() {
  const toasts = useUI((s) => s.toasts);
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-20 z-[90] flex flex-col items-center gap-2"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.p
            key={t.id}
            initial={{ y: -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            className="panel px-4 py-2.5 font-display font-medium text-xs text-ink shadow-xl"
          >
            <span className="mr-2 text-accent-ink">✓</span>
            {t.message}
          </motion.p>
        ))}
      </AnimatePresence>
    </div>
  );
}
