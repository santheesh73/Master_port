import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { profile } from '@/content';
import { useUI } from '@/store/ui';
import { KolamFigure } from './KolamFigure';

const SESSION_KEY = 'ss-booted';

/**
 * Full-screen boot loader. வணக்கம் → Hello → "Booting the lab… n%".
 * `ready` = the hero can be shown (scene ready, or a fallback is in use).
 * Skipped on repeat visits within the session.
 */
export function Loader({ ready }: { ready: boolean }) {
  const real = useUI((s) => s.loadProgress);
  const setDone = useUI((s) => s.setLoaderDone);
  const [skip] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [fake, setFake] = useState(0);
  const [phase, setPhase] = useState(0); // index into greetings, then booting
  const [visible, setVisible] = useState(!skip);
  const greetings = profile.loader.greetings;

  useEffect(() => {
    if (skip) {
      setDone();
      return;
    }
    const iv = window.setInterval(() => setFake((f) => (f < 0.82 ? f + (0.85 - f) * 0.06 : f)), 60);
    const timers = greetings.map((_, i) => window.setTimeout(() => setPhase(i + 1), 650 * (i + 1)));
    return () => {
      window.clearInterval(iv);
      timers.forEach(window.clearTimeout);
    };
  }, [skip, setDone, greetings]);

  const progress = ready ? 1 : Math.max(fake, real * 0.98);
  const minShown = phase >= greetings.length;

  useEffect(() => {
    if (!visible || !ready || !minShown) return;
    const t = window.setTimeout(() => {
      setVisible(false);
      setDone();
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        /* ignore */
      }
    }, 350);
    return () => window.clearTimeout(t);
  }, [ready, minShown, visible, setDone]);

  const label =
    phase < greetings.length
      ? greetings[phase]
      : `${profile.loader.booting} ${Math.round(progress * 100)}%`;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="kolam-bg fixed inset-0 z-[120] grid place-items-center bg-bg"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(50% 0% 50% 0%)' }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
          role="progressbar"
          aria-label="Loading the lab"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
        >
          <div className="flex flex-col items-center gap-8">
            <KolamFigure progress={progress} className="h-40 w-40 md:h-52 md:w-52" />
            <AnimatePresence mode="wait">
              <motion.p
                key={phase < greetings.length ? `g${phase}` : 'boot'}
                initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
                transition={{ duration: 0.35 }}
                className={
                  phase < greetings.length
                    ? 'font-display text-4xl font-extrabold text-ink md:text-5xl'
                    : 'font-mono text-sm uppercase tracking-[0.2em] text-muted'
                }
                lang={phase === 0 ? 'ta' : 'en'}
              >
                {label}
              </motion.p>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
