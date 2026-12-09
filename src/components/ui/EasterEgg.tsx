import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { profile } from '@/content';
import { scrollToId } from '@/lib/scroll';
import { play } from '@/lib/sound';

/** Type `sudo hire santheesh` anywhere (outside form fields). */
export function EasterEgg() {
  const [shown, setShown] = useState(0); // number of lines printed; 0 = hidden
  const trigger = profile.easterEgg.trigger;
  const lines = profile.easterEgg.lines;

  useEffect(() => {
    let buf = '';
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.key.length !== 1) return;
      buf = (buf + e.key.toLowerCase()).slice(-trigger.length);
      if (buf === trigger) {
        buf = '';
        setShown(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [trigger]);

  useEffect(() => {
    if (!shown) return;
    if (shown <= lines.length) {
      play('key');
      const t = setTimeout(() => setShown((s) => s + 1), 520);
      return () => clearTimeout(t);
    }
    play('success');
    const t = setTimeout(() => {
      scrollToId('contact');
      setShown(0);
    }, 1100);
    return () => clearTimeout(t);
  }, [shown, lines.length]);

  return (
    <AnimatePresence>
      {shown > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          className="fixed bottom-24 left-1/2 z-[95] w-[min(92vw,34rem)] -translate-x-1/2 rounded-2xl border border-line bg-[#131B23] p-5 font-mono text-sm shadow-2xl"
          role="status"
          aria-live="assertive"
        >
          <p className="text-[#93A3B1]">
            <span className="text-[#FF9F45]">visitor@santheesh</span> ~ % {trigger}
          </p>
          {lines.slice(0, shown).map((l, i) => (
            <p
              key={i}
              className={
                l.startsWith('✓')
                  ? 'text-[#FF9F45]'
                  : l.startsWith('→')
                    ? 'text-[#FF6B5E]'
                    : 'text-[#E6EEF2]'
              }
            >
              {l}
            </p>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
