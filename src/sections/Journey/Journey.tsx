import { journey, sections } from '@/content';
import type { Milestone } from '@/content/types';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { scrollToId } from '@/lib/scroll';
import { Skills } from '@/sections/Skills/Skills';

const KIND: Record<Milestone['type'], string> = {
  EDUCATION: 'Education',
  BUILD: 'Build',
  HACKATHON: 'Hackathon',
  'OPEN SOURCE': 'Open source',
  NEXT: 'Next',
};

/** A plain dated list: date on the left, what happened on the right. */
function Row({ m }: { m: Milestone }) {
  return (
    <li className="grid gap-2 border-t border-line py-8 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10">
      <div>
        <p className="font-display text-[1.15rem] font-semibold text-ink">{m.when}</p>
        <p className="mt-1 text-[0.9rem] text-muted">{KIND[m.type] ?? m.type}</p>
      </div>
      <div>
        <h3 className="font-display text-[clamp(1.3rem,2vw,1.6rem)] font-semibold leading-snug text-ink">
          {m.title}
        </h3>
        <p className="mt-2 max-w-[60ch] text-[1.05rem] leading-relaxed text-ink/75">{m.line}</p>
        {m.cta && (
          <a
            href={m.cta.href}
            onClick={(e) => {
              if (m.cta?.href.startsWith('#')) {
                e.preventDefault();
                scrollToId(m.cta.href);
              }
            }}
            className="btn-primary mt-5"
          >
            {m.cta.label}
          </a>
        )}
      </div>
    </li>
  );
}

export function Journey() {
  const s = sections.journey;
  return (
    <section
      id="journey"
      data-nav="journey"
      aria-labelledby="journey-title"
      className="relative scroll-mt-24 pt-24 md:pt-32"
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
        <ol className="border-b border-line">
          {journey.map((m) => (
            <Row key={`${m.when}-${m.title}`} m={m} />
          ))}
        </ol>
      </div>
      <Skills />
    </section>
  );
}
