import type { Pipeline as P } from '@/content/types';

/** Vertical node chain; nodes light up in sequence once `lit` turns true. */
export function Pipeline({
  pipeline,
  lit,
  hue,
  delay = 0,
  active = false,
}: {
  pipeline: P;
  lit: boolean;
  hue: 'accent' | 'ember';
  delay?: number;
  /** while true a small packet loops down the nodes (paused otherwise and under reduced motion) */
  active?: boolean;
}) {
  const c = hue === 'ember' ? 'ember' : 'accent';
  return (
    <figure className="w-full">
      {pipeline.label && (
        <figcaption className="mb-3 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-muted">
          {pipeline.label}
        </figcaption>
      )}
      <ol
        className="relative space-y-2.5"
        aria-label={`Pipeline: ${pipeline.nodes.join(' then ')}`}
      >
        {lit && (
          <span
            aria-hidden="true"
            data-packet
            className="pointer-events-none absolute bottom-3 left-[8px] top-3 w-[7px] motion-reduce:hidden"
          >
            <span
              className={`packet absolute left-0 h-[7px] w-[7px] rounded-full ${c === 'ember' ? 'bg-ember shadow-[0_0_10px_2px_rgb(var(--ember))]' : 'bg-accent shadow-[0_0_10px_2px_rgb(var(--accent))]'}`}
              style={{
                animationPlayState: active ? 'running' : 'paused',
                animationDelay: `${delay + pipeline.nodes.length * 180}ms`,
              }}
            />
          </span>
        )}
        {pipeline.nodes.map((n, i) => {
          const d = `${delay + i * 180}ms`;
          return (
            <li key={n} className="relative flex items-center gap-3">
              {i < pipeline.nodes.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute left-[11px] top-6 h-[calc(100%-0.25rem)] w-px bg-line"
                >
                  <span
                    className={`block h-full w-full origin-top transition-transform duration-500 ease-out ${c === 'ember' ? 'bg-ember' : 'bg-accent'}`}
                    style={{
                      transform: lit ? 'scaleY(1)' : 'scaleY(0)',
                      transitionDelay: `${delay + i * 180 + 120}ms`,
                    }}
                  />
                </span>
              )}
              <span
                aria-hidden="true"
                className={`relative z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full border transition-all duration-500 ${
                  lit
                    ? c === 'ember'
                      ? 'border-ember bg-ember/20'
                      : 'border-accent bg-accent/20'
                    : 'border-line bg-surface'
                }`}
                style={{ transitionDelay: d }}
              >
                <span
                  className={`h-2 w-2 rounded-full transition-all duration-500 ${lit ? (c === 'ember' ? 'bg-ember shadow-[0_0_12px_rgb(var(--ember))]' : 'bg-accent shadow-[0_0_12px_rgb(var(--accent))]') : 'bg-muted/40'}`}
                  style={{ transitionDelay: d }}
                />
              </span>
              <span
                className={`rounded-lg border px-3 py-1.5 font-mono text-[0.78rem] transition-all duration-500 ${lit ? 'border-line bg-raised text-ink' : 'border-transparent text-muted'}`}
                style={{ transitionDelay: d }}
              >
                {n}
              </span>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
