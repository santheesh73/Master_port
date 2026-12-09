import type { LabItem } from '@/content/types';

const frame =
  'relative h-[11.5rem] overflow-hidden rounded-2xl border border-[#2B3846] bg-[#131B23] p-4 font-mono text-[0.7rem] leading-relaxed text-[#C3D0D9]';

function Illustrative({ top = false }: { top?: boolean }) {
  return (
    <span
      className={`absolute right-3 ${top ? 'top-2' : 'bottom-2'} rounded bg-[#212C38] px-1.5 py-0.5 text-[0.58rem] uppercase tracking-[0.14em] text-[#93A3B1]`}
    >
      illustrative
    </span>
  );
}

/** A small UI thumbnail drawn in CSS: a generic layout vs a crafted one. */
function BeforeAfter({ c }: { c: Extract<LabItem['cover'], { kind: 'beforeAfter' }> }) {
  return (
    <div className={`${frame} grid grid-cols-2 gap-3`}>
      <div className="flex flex-col gap-1.5">
        <span className="text-[0.6rem] uppercase tracking-[0.16em] text-[#FF6B5E]">before</span>
        <div className="relative flex-1 overflow-hidden rounded-lg bg-[#1A242E] p-2">
          <span className="absolute -right-4 -top-4 h-14 w-14 rounded-full bg-[radial-gradient(#7c5cff,transparent_70%)] opacity-70" />
          <span className="mx-auto mt-1 block h-1.5 w-3/4 rounded bg-[#3D4C5B]" />
          <span className="mx-auto mt-1 block h-1 w-1/2 rounded bg-[#2E3B48]" />
          <span className="mt-3 grid grid-cols-3 gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-8 rounded bg-[#26323F]" />
            ))}
          </span>
        </div>
        <span className="truncate text-[0.58rem] text-[#FF6B5E]">✗ {c.before}</span>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="text-[0.6rem] uppercase tracking-[0.16em] text-[#FF9F45]">after</span>
        <div className="flex-1 overflow-hidden rounded-lg bg-[#f4f1ea] p-2">
          <span className="block h-2.5 w-4/5 rounded-sm bg-[#16202A]" />
          <span className="mt-1 block h-1 w-2/5 rounded bg-[#9A4A0D]" />
          <span className="mt-2 grid grid-cols-[2fr_1fr] gap-1">
            <span className="h-9 rounded-sm bg-[#16202A]" />
            <span className="flex flex-col gap-1">
              <span className="h-4 rounded-sm bg-[#e0641e]" />
              <span className="h-4 rounded-sm border border-[#16202A]" />
            </span>
          </span>
        </div>
        <span className="truncate text-[0.58rem] text-[#FF9F45]">{c.after}</span>
      </div>
      {c.illustrative && <Illustrative top />}
    </div>
  );
}

function Checklist({ c }: { c: Extract<LabItem['cover'], { kind: 'checklist' }> }) {
  return (
    <div className={frame}>
      <p className="mb-2 text-[0.6rem] uppercase tracking-[0.16em] text-[#8A9AA8]">
        orchestrate · run sheet
      </p>
      <ul className="space-y-1.5">
        {c.items.map((it, i) => (
          <li key={it.step} className="flex items-center gap-2.5">
            <span
              className={`grid h-4 w-4 place-items-center rounded border ${i < c.items.length - 1 ? 'border-[#FF9F45] bg-[#FF9F45]/15 text-[#FF9F45]' : 'border-[#3D4C5B] text-transparent'}`}
            >
              ✓
            </span>
            <span className="w-20 text-[#E6EEF2]">{it.step}</span>
            <span className="text-[#93A3B1]">{it.detail}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Timeline({ c }: { c: Extract<LabItem['cover'], { kind: 'timeline' }> }) {
  return (
    <div className={frame}>
      <p className="mb-3 text-[0.6rem] uppercase tracking-[0.16em] text-[#8A9AA8]">
        deletion audit · replay
      </p>
      <ol className="relative ml-1.5 space-y-2 border-l border-[#2E3B48] pl-4">
        {c.events.map((e) => (
          <li key={e.t} className="relative">
            <span
              className={`absolute -left-[1.32rem] top-1 h-2 w-2 rounded-full ${e.ghost ? 'bg-[#FF6B5E] shadow-[0_0_8px_#FF6B5E]' : 'bg-[#FF9F45]'}`}
            />
            <span className="mr-2 text-[#8A9AA8]">{e.t}</span>
            <span className={e.ghost ? 'text-[#FF6B5E]' : 'text-[#E6EEF2]'}>{e.label}</span>
          </li>
        ))}
      </ol>
      {c.illustrative && <Illustrative />}
    </div>
  );
}

function Chart({ c }: { c: Extract<LabItem['cover'], { kind: 'chart' }> }) {
  const W = 300;
  const H = 96;
  const max = Math.max(...c.points);
  const min = Math.min(...c.points);
  const pts = c.points.map((v, i) => [
    (i / (c.points.length - 1)) * W,
    H - 8 - ((v - min) / (max - min || 1)) * (H - 20),
  ]);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x!.toFixed(1)} ${y!.toFixed(1)}`).join(' ');
  const last = pts[pts.length - 1]!;
  return (
    <div className={frame}>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-[0.6rem] uppercase tracking-[0.16em] text-[#8A9AA8]">
          price · 12 weeks
        </span>
        <span className="rounded bg-[#FF6B5E]/15 px-1.5 py-0.5 text-[0.62rem] font-medium text-[#FF6B5E]">
          → {c.decision}
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-[6.5rem] w-full" aria-hidden="true">
        <defs>
          <linearGradient id="bw-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#FF9F45" stopOpacity="0.28" />
            <stop offset="1" stopColor="#FF9F45" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((k) => (
          <line key={k} x1="0" x2={W} y1={H * k} y2={H * k} stroke="#26323F" strokeWidth="1" />
        ))}
        <path d={`${d} L${W} ${H} L0 ${H} Z`} fill="url(#bw-fill)" />
        <path d={d} fill="none" stroke="#FF9F45" strokeWidth="2" strokeLinejoin="round" />
        <circle cx={last[0]} cy={last[1]} r="3.5" fill="#FF6B5E" />
      </svg>
      <Illustrative />
    </div>
  );
}

function RepoStats({ c }: { c: Extract<LabItem['cover'], { kind: 'repoStats' }> }) {
  return (
    <div className={`${frame} flex flex-col`}>
      <p className="mb-3 text-[0.6rem] uppercase tracking-[0.16em] text-[#8A9AA8]">
        repo · at a glance
      </p>
      <div className="grid flex-1 grid-cols-3 gap-2">
        {c.stats.map((s) => (
          <div
            key={s.label}
            className="flex flex-col justify-between rounded-lg bg-[#1A242E] p-2.5"
          >
            <span className="font-display text-2xl font-bold text-[#E6EEF2]">{s.value}</span>
            <span className="text-[0.6rem] leading-tight text-[#93A3B1]">{s.label}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 truncate text-[0.58rem] text-[#8A9AA8]">{c.source}</p>
    </div>
  );
}

export function LabCover({ item }: { item: LabItem }) {
  const c = item.cover;
  return (
    <div aria-hidden="true">
      {c.kind === 'beforeAfter' && <BeforeAfter c={c} />}
      {c.kind === 'checklist' && <Checklist c={c} />}
      {c.kind === 'timeline' && <Timeline c={c} />}
      {c.kind === 'chart' && <Chart c={c} />}
      {c.kind === 'repoStats' && <RepoStats c={c} />}
    </div>
  );
}
