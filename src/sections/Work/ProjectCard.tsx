import { forwardRef, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { Project } from '@/content/types';
import { StatusChip } from '@/components/ui/StatusChip';
import { LinkList } from '@/components/ui/LinkList';
import { Pipeline } from './Pipeline';
import { play } from '@/lib/sound';

export const ProjectCard = forwardRef<
  HTMLElement,
  { project: Project; index: number; total: number }
>(function ProjectCard({ project: p, index, total }, outer) {
  // the first card opens "How I built it" by default on desktop, to show there is depth
  const [open, setOpen] = useState(
    () => index === 0 && typeof window !== 'undefined' && matchMedia('(min-width: 1024px)').matches,
  );
  const [lit, setLit] = useState(false);
  const [active, setActive] = useState(false);
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) setLit(true);
        setActive(Boolean(e?.isIntersecting));
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const ember = p.hue === 'ember';
  return (
    <article
      ref={outer}
      id={`project-${p.id}`}
      aria-labelledby={`project-${p.id}-title`}
      className="relative md:sticky md:top-[max(5.5rem,8vh)]"
      style={{ zIndex: index + 1 }}
    >
      <div
        ref={inner}
        data-card
        className="panel relative origin-top overflow-hidden p-6 shadow-[0_-24px_60px_-30px_rgb(0_0_0/0.55)] md:min-h-[78vh] md:p-10 lg:p-12"
      >
        {/* 1px top highlight */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-[linear-gradient(90deg,transparent,rgb(var(--${ember ? 'ember' : 'accent'})/0.8),transparent)] transition-opacity duration-500 ${active ? 'opacity-100' : 'opacity-0'}`}
        />
        {/* corner index + glow */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl ${ember ? 'bg-ember/15' : 'bg-accent/15'}`}
        />
        <div className="relative grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p
                className={`font-mono text-[0.72rem] uppercase tracking-[0.2em] ${ember ? 'text-ember-ink' : 'text-accent-ink'}`}
              >
                {p.eyebrow}
              </p>
              <StatusChip status={p.status} note={p.statusNote} />
            </div>
            <p className="mt-8 font-display text-[clamp(1rem,1.4vw,1.2rem)] font-bold text-muted">
              {p.name}
            </p>
            <h3
              id={`project-${p.id}-title`}
              className="mt-2 font-display text-h3 font-bold text-ink"
            >
              {p.title}
            </h3>
            <p className="mt-5 max-w-[65ch] text-[1.0625rem] leading-relaxed text-muted">
              {p.summary}
            </p>
            {p.statusNote && (
              <p className="mt-3 font-mono text-[0.72rem] text-muted">— {p.statusNote}</p>
            )}
            {p.next && (
              <p className="mt-5 max-w-[65ch] rounded-xl border border-dashed border-line px-4 py-3 text-base leading-relaxed text-muted">
                <span className="mr-2 rounded bg-raised px-1.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-ember-ink">
                  Next
                </span>
                {p.next.replace(/^Next:\s*/, '')}
              </p>
            )}
            <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Tech">
              {p.tags.map((t) => (
                <li
                  key={t}
                  className="rounded-md bg-raised px-2 py-1 font-mono text-[0.7rem] text-ink"
                >
                  {t}
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-line pt-4">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`how-${p.id}`}
                onClick={() => {
                  setOpen((o) => !o);
                  play('tick');
                }}
                className="flex w-full items-center justify-between py-2 text-left font-mono text-[0.78rem] uppercase tracking-[0.14em] text-ink hover:text-accent-ink"
                data-cursor={open ? 'close' : 'open'}
              >
                How I built it
                <motion.span
                  aria-hidden="true"
                  animate={{ rotate: open ? 45 : 0 }}
                  className="text-lg leading-none"
                >
                  +
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    id={`how-${p.id}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-[65ch] pb-2 pt-1 text-base leading-relaxed text-ink/90">
                      {p.detail}
                    </p>
                    <ul>
                      {p.howIBuiltIt.map((b, i) => (
                        <li
                          key={i}
                          className="flex max-w-[65ch] gap-3 py-2 text-[0.95rem] leading-relaxed text-muted"
                        >
                          <span
                            aria-hidden="true"
                            className="font-mono text-[0.7rem] text-accent-ink"
                          >
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          {b}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="mt-6">
              <LinkList links={p.links} />
            </div>
          </div>

          <div className="kolam-bg flex flex-col rounded-2xl border border-line bg-bg/60 p-6">
            <div className="flex items-center justify-between font-mono text-[0.68rem] uppercase tracking-[0.18em] text-muted">
              <span>pipeline</span>
              <span>
                {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
            </div>
            {/* centred in the panel, with a one-line caption beneath */}
            <figure className="flex flex-1 flex-col justify-center gap-6 py-8">
              <div
                className={`grid gap-8 ${p.pipelines.length > 1 ? 'sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2' : ''}`}
              >
                {p.pipelines.map((pl, i) => (
                  <Pipeline
                    key={i}
                    pipeline={pl}
                    lit={lit}
                    active={active}
                    hue={p.hue}
                    delay={i * 500}
                  />
                ))}
              </div>
              <figcaption className="border-t border-line pt-4 text-[0.95rem] leading-snug text-ink/85">
                {p.pipelineCaption}
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </article>
  );
});
