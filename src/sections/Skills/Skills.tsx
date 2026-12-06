import { sections, skills } from '@/content';

export function Skills() {
  const s = sections.skills;
  return (
    <div className="mx-auto max-w-7xl px-5 pb-28 pt-10 md:px-10" aria-labelledby="skills-title">
      <div className="grid gap-10 border-t border-line pt-12 lg:grid-cols-[1fr_3fr]">
        <div>
          <p className="eyebrow">{s.eyebrow}</p>
          <h2 id="skills-title" className="mt-4 font-display text-h3 font-extrabold text-ink">
            {s.heading}{' '}
            <span className="font-serif font-normal italic text-accent-ink">{s.accentWord}</span>
          </h2>
        </div>
        <div className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2">
          {skills.map((g) => (
            <div key={g.group} className="bg-surface p-6">
              <h3 className="font-mono text-[0.72rem] uppercase tracking-[0.2em] text-accent-ink">
                {g.group}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
                {g.items.map((it) => (
                  <li key={it} className="font-display text-lg font-bold text-ink">
                    {it}
                  </li>
                ))}
              </ul>
              {g.note && <p className="mt-3 text-xs text-muted">{g.note}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
