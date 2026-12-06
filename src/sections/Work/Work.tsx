import { useEffect, useRef } from 'react';
import { projects, sections } from '@/content';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { ProjectCard } from './ProjectCard';

export function Work() {
  const cards = useRef<(HTMLElement | null)[]>([]);
  const reduced = useReducedMotion();
  const desktop = useMediaQuery('(min-width: 768px)');

  // as the next card slides over, the previous one scales to ~0.94 and dims
  useEffect(() => {
    if (reduced || !desktop) return;
    const ctx = gsap.context(() => {
      cards.current.forEach((card, i) => {
        const next = cards.current[i + 1];
        const inner = card?.querySelector('[data-card]');
        if (!next || !inner) return;
        gsap.to(inner, {
          scale: 0.94,
          filter: 'brightness(0.55)',
          ease: 'none',
          scrollTrigger: { trigger: next, start: 'top 65%', end: 'top top+=120', scrub: true },
        });
      });
    });
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [reduced, desktop]);

  const s = sections.work;
  return (
    <section
      id="work"
      data-nav="work"
      aria-labelledby="work-title"
      className="relative px-4 pb-32 pt-24 md:px-10 md:pt-32"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          id="work-title"
          eyebrow={s.eyebrow}
          heading={s.heading}
          accentWord={s.accentWord}
          intro={s.intro}
          className="mb-16 md:mb-24"
        />
        <div className="flex flex-col gap-8 md:gap-[12vh]">
          {projects.map((p, i) => (
            <ProjectCard
              key={p.id}
              project={p}
              index={i}
              total={projects.length}
              ref={(el) => void (cards.current[i] = el)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
