import { useCallback, useEffect, useRef, useState } from 'react';
import { lab, sections } from '@/content';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { LabCard } from './LabCard';
import { play } from '@/lib/sound';

export function Lab() {
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [current, setCurrent] = useState(0);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);

  const onScroll = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
    const card = el.querySelector('article');
    const step = (card?.clientWidth ?? 360) + 20;
    setCurrent(max - el.scrollLeft < 4 ? lab.length - 1 : Math.round(el.scrollLeft / step));
  }, []);
  useEffect(onScroll, [onScroll]);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector('article');
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 360) + 20), behavior: 'smooth' });
    play('tick');
  };

  const s = sections.lab;
  return (
    <section
      id="lab"
      data-nav="lab"
      aria-labelledby="lab-title"
      className="relative overflow-hidden py-28 md:py-36"
    >
      <div className="px-5 md:px-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-8">
          <SectionHeading
            id="lab-title"
            eyebrow={s.eyebrow}
            heading={s.heading}
            accentWord={s.accentWord}
            intro={s.intro}
          />
          <div className="flex items-center gap-2">
            <p
              className="mr-2 font-display font-medium text-[0.78rem] tabular-nums text-muted"
              aria-live="polite"
            >
              <span className="text-ink">{current + 1}</span> / {lab.length}
            </p>
            <button
              type="button"
              onClick={() => step(-1)}
              className="grid h-12 w-12 place-items-center rounded-full border border-line text-ink hover:border-accent hover:text-accent-ink"
              aria-label="Previous lab project"
              aria-controls="lab-track"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="grid h-12 w-12 place-items-center rounded-full border border-line text-ink hover:border-accent hover:text-accent-ink"
              aria-label="Next lab project"
              aria-controls="lab-track"
            >
              →
            </button>
          </div>
        </div>
      </div>
      <div
        id="lab-track"
        ref={track}
        role="region"
        aria-roledescription="carousel"
        aria-label="Lab projects — use the arrow keys to browse"
        tabIndex={0}
        data-lenis-prevent-wheel
        data-cursor="drag"
        onScroll={onScroll}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            step(1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            step(-1);
          }
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse' || !track.current) return;
          drag.current = { x: e.clientX, left: track.current.scrollLeft, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || !track.current) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 4) d.moved = true;
          track.current.scrollLeft = d.left - dx;
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerLeave={() => (drag.current = null)}
        onClickCapture={(e) => {
          if (drag.current?.moved) e.preventDefault();
        }}
        className="lab-fade mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-5 pb-6 [scrollbar-width:none] md:px-10 lg:pl-[max(2.5rem,calc((100vw-80rem)/2))] [&::-webkit-scrollbar]:hidden"
      >
        {lab.map((item, i) => (
          <LabCard key={item.id} item={item} index={i} total={lab.length} />
        ))}
        <div className="w-4 shrink-0" aria-hidden="true" />
      </div>
      <div className="mt-6 px-5 md:px-10">
        <div
          className="mx-auto h-px max-w-7xl w-full bg-line"
          role="progressbar"
          aria-label="Carousel position"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
        >
          <div
            className="h-px origin-left bg-accent transition-transform duration-150"
            style={{ transform: `scaleX(${Math.max(0.08, progress)})` }}
          />
        </div>
      </div>
    </section>
  );
}
