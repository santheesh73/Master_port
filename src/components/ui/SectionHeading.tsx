import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface Props {
  eyebrow: string;
  heading: string;
  accentWord?: string;
  intro?: string;
  id?: string;
  className?: string;
}

/**
 * Eyebrow + heading whose words are "typed into existence": each word un-skews and
 * un-blurs in sequence, scrubbed to scroll. One accent word in Fraunces italic.
 */
export function SectionHeading({ eyebrow, heading, accentWord, intro, id, className = '' }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-word]',
        { opacity: 0.06, yPercent: 35, skewX: -14, filter: 'blur(10px)' },
        {
          opacity: 1,
          yPercent: 0,
          skewX: 0,
          filter: 'blur(0px)',
          ease: 'power2.out',
          stagger: 0.12,
          scrollTrigger: { trigger: ref.current, start: 'top 88%', end: 'top 50%', scrub: 0.6 },
        },
      );
    }, ref);
    return () => ctx.revert();
  }, [reduced]);

  const words = heading.split(' ');
  return (
    <header className={className}>
      <p className="eyebrow mb-5">{eyebrow}</p>
      <h2
        ref={ref}
        id={id}
        className="max-w-5xl font-display text-h2 font-extrabold text-ink outline-none"
      >
        {words.map((w, i) => (
          <span key={i} data-word className="mr-[0.22em] inline-block will-change-transform">
            {w}
          </span>
        ))}
        {accentWord && (
          <span
            data-word
            className="inline-block font-serif font-normal italic tracking-normal text-accent-ink"
          >
            {accentWord}
          </span>
        )}
      </h2>
      {intro && <p className="mt-6 max-w-xl text-lead text-muted">{intro}</p>}
    </header>
  );
}
