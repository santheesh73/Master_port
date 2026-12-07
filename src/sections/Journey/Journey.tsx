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
// bend points (for vias) and decorative side branches, each ending in a via or a pad
const BENDS: [number, number][] = [
  [170, 150],
  [210, 110],
  [360, 110],
  [400, 150],
  [520, 150],
  [560, 190],
  [700, 190],
  [740, 150],
  [860, 150],
  [900, 110],
  [1020, 110],
  [1060, 150],
];
const BRANCHES = [
  'M290 110 V70 L310 50 H350',
  'M290 110 V150 L270 170 V215',
  'M630 190 V235 L650 255 H700',
  'M800 150 V100 L820 80 H880',
  'M960 110 V60',
  'M1120 150 V200 L1140 220',
];
const BRANCH_ENDS: [number, number][] = [
  [350, 50],
  [270, 215],
  [700, 255],
  [880, 80],
  [960, 60],
  [1140, 220],
];
const TAIL = 140; // px of glowing tail behind the signal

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
      <h3 className="mt-4 font-display text-[clamp(1.5rem,2.6vw,2.4rem)] font-bold leading-tight text-ink">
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

  const head = p * len;
  const signal = path.current ? path.current.getPointAtLength(head) : { x: 20, y: 150 };
  const active = Math.min(n - 1, Math.round(p * (n - 1)));
  const m = journey[active]!;

  return (
    // ≈ 40vh per stop + 60vh
    <div ref={section} style={{ height: `${n * 40 + 60}vh` }} className="relative">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center px-10 pb-24 pt-24">
        <div className="mx-auto w-full max-w-7xl">
          <svg viewBox="0 0 1200 270" className="w-full overflow-visible" aria-hidden="true">
            <defs>
              <filter id="pcb-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" />
              </filter>
            </defs>
            {/* decorative side branches + their end vias */}
            {BRANCHES.map((d, i) => (
              <path
                key={i}
                d={d}
                fill="none"
                stroke="rgb(var(--line))"
                strokeWidth="4"
                strokeLinejoin="round"
              />
            ))}
            {BRANCH_ENDS.map(([x, y], i) => (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="6"
                fill="rgb(var(--bg))"
                stroke="rgb(var(--line))"
                strokeWidth="3"
              />
            ))}
            {/* main trace: copper underlay + lit overlay */}
            <path
              d={TRACE}
              fill="none"
              stroke="rgb(var(--line))"
              strokeWidth="7"
              strokeLinejoin="round"
            />
            <path
              ref={path}
              d={TRACE}
              fill="none"
              stroke="rgb(var(--accent))"
              strokeWidth="5"
              strokeLinejoin="round"
              strokeDasharray={len}
              strokeDashoffset={len * (1 - p)}
            />
            {/* vias at every bend */}
            {BENDS.map(([x, y], i) => {
              const lit = path.current ? i / BENDS.length <= p : false;
              return (
                <g key={i}>
                  <circle
                    cx={x}
                    cy={y}
                    r="5.5"
                    fill="rgb(var(--bg))"
                    stroke={lit ? 'rgb(var(--accent))' : 'rgb(var(--line))'}
                    strokeWidth="2.5"
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r="1.8"
                    fill={lit ? 'rgb(var(--accent))' : 'rgb(var(--line))'}
                  />
                </g>
              );
            })}
            {/* chip-like pads at each stop */}
            {nodes.map((pt, i) => {
              const on = p * (n - 1) >= i - 0.02;
              const cur = i === active;
              const w = cur ? 44 : 34;
              return (
                <g key={i} style={{ transition: 'all .3s' }}>
                  {[-1, 1].map((side) =>
                    [-0.5, 0, 0.5].map((k) => (
                      <rect
                        key={`${side}${k}`}
                        x={pt.x + k * (w * 0.55) - 2.5}
                        y={pt.y + side * (w / 2 + 2) - (side < 0 ? 7 : 0)}
                        width="5"
                        height="7"
                        rx="1"
                        fill={on ? 'rgb(var(--accent))' : 'rgb(var(--line))'}
                      />
                    )),
                  )}
                  <rect
                    x={pt.x - w / 2}
                    y={pt.y - w / 2}
                    width={w}
                    height={w}
                    rx="6"
                    fill="rgb(var(--surface))"
                    stroke={on ? 'rgb(var(--accent))' : 'rgb(var(--line))'}
                    strokeWidth="3"
                  />
                  <circle
                    cx={pt.x - w / 2 + 7}
                    cy={pt.y - w / 2 + 7}
                    r="2"
                    fill={on ? 'rgb(var(--accent))' : 'rgb(var(--line))'}
                  />
                  <text
                    x={pt.x}
                    y={pt.y + 4}
                    textAnchor="middle"
                    className="font-mono"
                    fontSize="11"
                    fill={on ? 'rgb(var(--ink))' : 'rgb(var(--muted))'}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </text>
                  <text
                    x={pt.x}
                    y={pt.y + (i % 2 ? -42 : 52)}
                    textAnchor="middle"
                    className="font-mono"
                    fontSize="13"
                    fill="rgb(var(--muted))"
                  >
                    {journey[i]!.when}
                  </text>
                </g>
              );
            })}
            {/* travelling signal with a short glowing tail */}
            <path
              d={TRACE}
              fill="none"
              stroke="rgb(var(--accent))"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={`${Math.min(TAIL, head)} ${len * 2}`}
              strokeDashoffset={-Math.max(0, head - TAIL)}
              filter="url(#pcb-glow)"
              opacity="0.9"
            />
            <circle cx={signal.x} cy={signal.y} r="16" fill="rgb(var(--accent))" opacity="0.2" />
            <circle cx={signal.x} cy={signal.y} r="6" fill="rgb(var(--accent))" />
          </svg>

          <div
            className="mt-8 grid items-start gap-10 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]"
            aria-live="polite"
          >
            {/* the year lives in its own clipped box and crossfades: never overlaps the heading */}
            <div className="relative h-[clamp(2.8rem,4.2vw,4.6rem)] overflow-hidden">
              <AnimatePresence initial={false}>
                <motion.p
                  key={`y-${active}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className={`absolute inset-x-0 top-0 whitespace-nowrap font-display text-[clamp(2.4rem,3.6vw,4rem)] font-extrabold leading-[1.05] tracking-tight ${yearGradient}`}
                >
                  {m.when}
                </motion.p>
              </AnimatePresence>
            </div>
            <div className="relative min-h-[13rem]">
              <AnimatePresence initial={false}>
                <motion.div
                  key={`b-${active}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35 }}
                  className="absolute inset-x-0 top-0"
                >
                  <MilestoneBody m={m} i={active} n={n} />
                </motion.div>
              </AnimatePresence>
            </div>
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
        <li key={i} className="relative pb-10 pl-14">
          <span
            aria-hidden="true"
            className="absolute left-[1.45rem] top-2 grid h-6 w-6 place-items-center rounded-full border-[3px] border-accent bg-bg"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          </span>
          <p
            className={`whitespace-nowrap font-display text-[clamp(1.3rem,5.6vw,3.6rem)] font-extrabold leading-none tracking-tight ${yearGradient}`}
          >
            {m.when}
          </p>
          <div className="mt-3">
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
