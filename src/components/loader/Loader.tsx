import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { profile } from '@/content';
import { useUI } from '@/store/ui';

const SESSION_KEY = 'ss-booted';
/** The signature draws in this long; the loader never closes before it finishes. */
const DRAW_MS = 900;
const GREETING_MS = 650;

/**
 * Full-screen boot loader: Santheesh's handwritten signature draws itself, then
 * வணக்கம் → Hello → "Booting the lab… n%" cycles only while assets are genuinely loading.
 * Once `ready` (scene drawn, or a fallback in use) it closes within ~1.2 s of the start at most
 * when assets were fast, and it is skipped entirely on repeat visits within the session.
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
  const start = useRef(performance.now());
  const [fake, setFake] = useState(0);
  const [phase, setPhase] = useState(0); // index into greetings, then booting
  const [visible, setVisible] = useState(!skip);
  const greetings = profile.loader.greetings;

  useEffect(() => {
    if (skip) setDone();
  }, [skip, setDone]);

  // greetings advance only while we are actually waiting
  useEffect(() => {
    if (skip || ready) return;
    const iv = window.setInterval(() => setFake((f) => (f < 0.82 ? f + (0.85 - f) * 0.06 : f)), 60);
    const step = window.setInterval(
      () => setPhase((p) => Math.min(p + 1, greetings.length)),
      GREETING_MS,
    );
    return () => {
      window.clearInterval(iv);
      window.clearInterval(step);
    };
  }, [skip, ready, greetings.length]);

  useEffect(() => {
    if (!visible || !ready) return;
    const elapsed = performance.now() - start.current;
    const t = window.setTimeout(
      () => {
        setVisible(false);
        setDone();
        try {
          sessionStorage.setItem(SESSION_KEY, '1');
        } catch {
          /* ignore */
        }
      },
      Math.max(150, DRAW_MS + 100 - elapsed),
    );
    return () => window.clearTimeout(t);
  }, [ready, visible, setDone]);

  const progress = ready ? 1 : Math.max(fake, real * 0.98);
  const greeting = phase < greetings.length;
  const label = greeting
    ? greetings[phase]
    : `${profile.loader.booting} ${Math.round(progress * 100)}%`;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="kolam-bg fixed inset-0 z-[120] grid place-items-center bg-bg"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(50% 0% 50% 0%)' }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          role="progressbar"
          aria-label="Loading the lab"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          data-loader
        >
          <div className="flex flex-col items-center gap-7">
            <div
              data-draw
              role="img"
              aria-label={`${profile.name} — signature`}
              className="sig-mark w-[min(78vw,440px)] text-ink"
            />
            <div className="flex h-14 items-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={greeting ? `g${phase}` : 'boot'}
                  initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
                  transition={{ duration: 0.28 }}
                  className={
                    greeting
                      ? 'font-display text-3xl font-bold text-ink md:text-4xl'
                      : 'font-mono text-sm uppercase tracking-[0.2em] text-muted'
                  }
                  lang={greeting && phase === 0 ? 'ta' : 'en'}
                >
                  {label}
                </motion.p>
              </AnimatePresence>
            </div>
            <span className="block h-px w-40 overflow-hidden bg-line" aria-hidden="true">
              <span
                className="block h-full origin-left bg-accent transition-transform duration-300"
                style={{ transform: `scaleX(${progress})` }}
              />
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
