import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { journey, sections } from '@/content';
import type { Milestone } from '@/content/types';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ScrollTrigger } from '@/lib/gsap';
import { scrollToId } from '@/lib/scroll';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { Skills } from '@/sections/Skills/Skills';

// A PCB-style trace: horizontal runs joined by 45° bends.
const TRACE =
  'M20 150 H170 L210 110 H360 L400 150 H520 L560 190 H700 L740 150 H860 L900 110 H1020 L1060 150 H1180';

function Chip({ type }: { type: Milestone['type'] }) {
  const ember = type === 'HACKATHON' || type === 'NEXT';
  return (
    <span
      className={`rounded-full border px-2.5 py-1 font-mono text-[0.66rem] tracking-[0.18em] ${ember ? 'border-ember/50 text-ember-ink' : 'border-accent/50 text-accent-ink'}`}
    >
      {type}
    </span>
  );
}

function MilestoneBody({ m, i, n }: { m: Milestone; i: number; n: number }) {
  return (
    <>
      <div className="flex items-center gap-3">
        <Chip type={m.type} />
        <span className="font-mono text-[0.7rem] text-muted">
          {String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
        </span>
      </div>
      <h3 className="mt-4 font-display text-[clamp(1.5rem,2.6vw,2.4rem)] font-extrabold leading-tight text-ink">
        {m.title}
      </h3>
      <p className="mt-2 max-w-xl text-muted">{m.line}</p>
      {m.cta && (
        <a
          href={m.cta.href}
          onClick={(e) => {
            if (m.cta?.href.startsWith('#')) {
              e.preventDefault();
              scrollToId(m.cta.href);
            }
          }}
          className="btn-primary mt-6"
        >
          {m.cta.label} <span aria-hidden="true">→</span>
        </a>
      )}
    </>
  );
}

const yearGradient =
  'bg-[linear-gradient(100deg,rgb(var(--ink))_10%,rgb(var(--accent))_60%,rgb(var(--ember))_100%)] bg-clip-text text-transparent';

function Pinned() {
  const n = journey.length;
  const section = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const [len, setLen] = useState(1);
  const [nodes, setNodes] = useState<{ x: number; y: number }[]>([]);
  const [p, setP] = useState(0);

  useLayoutEffect(() => {
    const el = path.current;
    if (!el) return;
    const L = el.getTotalLength();
    setLen(L);
    setNodes(journey.map((_, i) => el.getPointAtLength((i / (n - 1)) * L)));
  }, [n]);

  useEffect(() => {
    if (!section.current) return;
    const st = ScrollTrigger.create({
      trigger: section.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (s) => setP(s.progress),
    });
    return () => st.kill();
  }, []);

  const signal = path.current ? path.current.getPointAtLength(p * len) : { x: 20, y: 150 };
  const active = Math.min(n - 1, Math.round(p * (n - 1)));
  const m = journey[active]!;

  return (
    <div ref={section} style={{ height: `${n * 60 + 100}vh` }} className="relative">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center px-10">
        <div className="mx-auto w-full max-w-7xl">
          <svg viewBox="0 0 1200 300" className="w-full overflow-visible" aria-hidden="true">
            <path d={TRACE} fill="none" stroke="rgb(var(--line))" strokeWidth="3" />
            <path
              ref={path}
              d={TRACE}
              fill="none"
              stroke="rgb(var(--accent))"
              strokeWidth="3"
              strokeDasharray={len}
              strokeDashoffset={len * (1 - p)}
            />
            {/* via pads */}
            {nodes.map((pt, i) => {
              const on = p * (n - 1) >= i - 0.02;
              return (
                <g key={i}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={i === active ? 13 : 9}
                    fill="rgb(var(--bg))"
                    stroke={on ? 'rgb(var(--accent))' : 'rgb(var(--line))'}
                    strokeWidth="3"
                    style={{ transition: 'all .3s' }}
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={4}
                    fill={on ? 'rgb(var(--accent))' : 'rgb(var(--line))'}
                  />
                  <text
                    x={pt.x}
                    y={pt.y + (i % 2 ? -30 : 42)}
                    textAnchor="middle"
                    className="fill-muted font-mono"
                    fontSize="13"
                  >
                    {journey[i]!.when}
                  </text>
                </g>
              );
            })}
            <circle cx={signal.x} cy={signal.y} r="16" fill="rgb(var(--accent))" opacity="0.18" />
            <circle
              cx={signal.x}
              cy={signal.y}
              r="6"
              fill="rgb(var(--accent))"
              style={{ filter: 'drop-shadow(0 0 8px rgb(var(--accent)))' }}
            />
          </svg>

          <div
            className="mt-10 grid min-h-[16rem] items-start gap-8 md:grid-cols-[1.1fr_1fr]"
            aria-live="polite"
          >
            <AnimatePresence mode="wait">
              <motion.p
                key={`y-${active}`}
                initial={{ opacity: 0, filter: 'blur(14px)', skewX: -10, y: 20 }}
                animate={{ opacity: 1, filter: 'blur(0px)', skewX: 0, y: 0 }}
                exit={{ opacity: 0, filter: 'blur(14px)', skewX: 10, y: -20 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className={`font-display text-[clamp(4rem,10vw,9.5rem)] font-extrabold leading-[0.85] tracking-tight ${yearGradient}`}
              >
                {m.when}
              </motion.p>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.div
                key={`b-${active}`}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.35 }}
              >
                <MilestoneBody m={m} i={active} n={n} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

function Vertical() {
  const n = journey.length;
  return (
    <ol className="relative mx-auto max-w-3xl px-5">
      <span
        aria-hidden="true"
        className="absolute bottom-4 left-[2.15rem] top-4 w-[3px] bg-[linear-gradient(rgb(var(--accent)),rgb(var(--ember)))] opacity-70"
      />
      {journey.map((m, i) => (
        <li key={i} className="relative pb-14 pl-14">
          <span
            aria-hidden="true"
            className="absolute left-[1.45rem] top-2 grid h-6 w-6 place-items-center rounded-full border-[3px] border-accent bg-bg"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          </span>
          <p
            className={`font-display text-[clamp(2.6rem,12vw,4.5rem)] font-extrabold leading-none tracking-tight ${yearGradient}`}
          >
            {m.when}
          </p>
          <div className="mt-4">
            <MilestoneBody m={m} i={i} n={n} />
          </div>
        </li>
      ))}
    </ol>
  );
}

export function Journey() {
  const reduced = useReducedMotion();
  const wide = useMediaQuery('(min-width: 900px)');
  const s = sections.journey;
  return (
    <section
      id="journey"
      data-nav="journey"
      aria-labelledby="journey-title"
      className="relative pt-24 md:pt-32"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <SectionHeading
          id="journey-title"
          eyebrow={s.eyebrow}
          heading={s.heading}
          accentWord={s.accentWord}
          intro={s.intro}
          className="mb-12"
        />
      </div>
      {wide && !reduced ? <Pinned /> : <Vertical />}
      <Skills />
    </section>
  );
}
