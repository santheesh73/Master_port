import { useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * Desktop-only ring cursor. Grows over interactive elements and shows the verb from
 * the nearest `data-cursor` attribute (or a sensible default). Off for touch / reduced motion.
 */
export function Cursor() {
  const fine = useMediaQuery('(pointer: fine) and (hover: hover)');
  const reduced = useReducedMotion();
  const enabled = fine && !reduced;
  const ring = useRef<HTMLDivElement>(null);
  const [verb, setVerb] = useState('');
  const [hot, setHot] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-cursor');
    let x = -100,
      y = -100,
      cx = -100,
      cy = -100,
      raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        '[data-cursor], a, button, [role="button"], input, textarea, canvas',
      );
      if (!t) {
        setHot(false);
        setVerb('');
        return;
      }
      if (t.tagName === 'CANVAS') {
        const sv = document.body.dataset.sceneHover;
        setHot(Boolean(sv));
        setVerb(sv ?? '');
        return;
      }
      setHot(true);
      const v = t.getAttribute('data-cursor');
      if (v) setVerb(v);
      else if (t.tagName === 'A') setVerb('open');
      else if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') setVerb('');
      else setVerb('');
    };
    const loop = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      if (ring.current) ring.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div
      ref={ring}
      data-cursor-ring
      className="pointer-events-none fixed left-0 top-0 z-[100]"
      aria-hidden="true"
    >
      <div
        className={`-translate-x-1/2 -translate-y-1/2 grid place-items-center rounded-full border transition-[width,height,background-color,border-color] duration-300 ease-out ${
          hot
            ? verb
              ? 'h-16 w-16 border-accent bg-accent/15'
              : 'h-10 w-10 border-accent bg-accent/10'
            : 'h-5 w-5 border-ink/70'
        }`}
      >
        {hot && verb && (
          <span className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-ink">
            {verb}
          </span>
        )}
      </div>
    </div>
  );
}
