import { useEffect, useRef, useState } from 'react';
import { stats } from '@/content';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { scrollToId } from '@/lib/scroll';

function CountUp({ to, run }: { to: number; run: boolean }) {
  const [n, setN] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!run) return;
    if (reduced || to === 0) {
      setN(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const dur = 1100;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      setN(Math.round((1 - Math.pow(1 - k, 3)) * to));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [run, to, reduced]);
  return <>{n}</>;
}

/** Plain-text version for screen readers (used where the visual grid is revealed by scroll). */
export function statsSummary() {
  return stats.map((s) => `${s.label}: ${s.value}${s.suffix ?? ''} ${s.meaning}`).join(' ');
}

/**
 * Four proof cells: a small label, the number, one line on what it means, and a link to where
 * the claim is explained. Lives on the terminal band (always dark: data-theme="dark").
 */
export function StatsGrid({ run }: { run: boolean }) {
  return (
    <div className="mx-auto w-full max-w-7xl">
      <p className="mb-8 max-w-md text-[1.05rem] leading-relaxed text-ink/70">
        A few numbers from the projects. Each one comes from that project’s own tests or evals.
      </p>
      <ul className="grid grid-cols-1 border-y border-line sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <li
            key={s.label}
            className={`group relative flex flex-col gap-4 px-1 py-7 sm:px-6 md:py-9 ${i > 0 ? 'border-t border-line sm:border-t-0' : ''} ${i % 2 ? 'sm:border-l' : ''} ${i > 1 ? 'sm:border-t lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}
          >
            <p className="text-[0.95rem] font-semibold text-ink/80">{s.label}</p>
            <p className="font-display text-[clamp(3.2rem,6vw,5.5rem)] font-bold leading-[0.9] tracking-tight text-ink">
              <span className="sr-only">
                {s.value}
                {s.suffix}
              </span>
              <span aria-hidden="true">
                <CountUp to={s.value} run={run} />
                {s.suffix && <span className="text-accent-ink">{s.suffix}</span>}
              </span>
            </p>
            <p className="max-w-[17rem] text-[0.95rem] leading-snug text-ink/85">{s.meaning}</p>
            <a
              href={s.href}
              onClick={(e) => {
                e.preventDefault();
                scrollToId(s.href);
              }}
              className="mt-auto inline-flex items-center gap-1.5 font-display text-[0.875rem] font-semibold text-muted transition-colors hover:text-accent-ink"
            >
              <span className="underline decoration-line underline-offset-4 group-hover:decoration-accent">
                {s.linkLabel}
              </span>
            </a>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-700 ease-out group-hover:scale-x-100"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Standalone band (phones, reduced motion, no WebGL). On the pinned 3D hero it is the final frame. */
export function Stats() {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setSeen(true), {
      threshold: 0.3,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section
      aria-label="At a glance"
      data-theme="dark"
      className="terminal-band relative px-5 py-16 text-ink md:px-10 md:py-24"
    >
      <div ref={ref}>
        <StatsGrid run={seen} />
      </div>
    </section>
  );
}
