import { useMemo } from 'react';
import { makeKolam } from './kolam';

export function KolamFigure({
  progress,
  className = '',
}: {
  progress: number;
  className?: string;
}) {
  const k = useMemo(() => makeKolam(5, 28), []);
  const p = Math.min(1, Math.max(0, progress));
  return (
    <svg viewBox={`0 0 ${k.size} ${k.size}`} className={className} aria-hidden="true">
      {k.dots.map((d, i) => (
        <circle
          key={i}
          cx={d.x}
          cy={d.y}
          r={2.4}
          fill="rgb(var(--muted))"
          opacity={p > i / k.dots.length / 2 ? 1 : 0.25}
        />
      ))}
      {k.paths.map((d, i) => {
        const start = i / k.paths.length;
        const local = Math.min(1, Math.max(0, (p - start * 0.7) / 0.3));
        return (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={i === k.paths.length - 1 ? 'rgb(var(--ember))' : 'rgb(var(--accent))'}
            strokeWidth={1.6}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - local}
            style={{ transition: 'stroke-dashoffset 0.25s linear' }}
          />
        );
      })}
    </svg>
  );
}
