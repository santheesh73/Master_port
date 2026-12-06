import { useEffect, useRef, useState } from 'react';
import { stats } from '@/content';
import { useReducedMotion } from '@/hooks/useReducedMotion';

function CountUp({ to, run }: { to: number; run: boolean }) {
  const [n, setN] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!run) return;
    if (reduced) {
      setN(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const dur = 900 + to * 120;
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

export function Stats() {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && setSeen(true), {
      threshold: 0.35,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section aria-label="At a glance" className="relative bg-bg px-5 pb-24 pt-20 md:px-10 md:pt-28">
      <div
        ref={ref}
        className="mx-auto grid max-w-7xl grid-cols-2 border-y border-line lg:grid-cols-4"
      >
        {stats.map((s, i) => (
          <div
            key={s.caption}
            className={`group relative flex flex-col justify-between gap-6 px-4 py-8 md:px-8 md:py-12 ${i % 2 ? 'border-l border-line' : ''} ${i > 1 ? 'border-t border-line lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}
          >
            <span className="font-mono text-[0.68rem] text-muted" aria-hidden="true">
              0{i + 1}
            </span>
            <p className="font-display text-[clamp(4rem,9vw,8rem)] font-extrabold leading-[0.85] tracking-tight text-ink">
              <span className="sr-only">{s.value}</span>
              <span aria-hidden="true">
                <CountUp to={s.value} run={seen} />
              </span>
              {s.suffix && <span className="text-accent-ink">{s.suffix}</span>}
            </p>
            <div>
              <p className="font-mono text-[0.72rem] uppercase leading-relaxed tracking-[0.14em] text-ink">
                {s.caption}
              </p>
              <p className="mt-1 font-mono text-[0.72rem] text-muted">{s.detail}</p>
            </div>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-700 ease-out group-hover:scale-x-100"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
