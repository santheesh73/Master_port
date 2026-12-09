import { sections, skills } from '@/content';

export function Skills() {
  const s = sections.skills;
  return (
    <div className="mx-auto max-w-7xl px-5 pb-28 pt-10 md:px-10" aria-labelledby="skills-title">
      <div className="grid gap-10 border-t border-line pt-12 lg:grid-cols-[1fr_3fr]">
        <div>
          <p className="eyebrow">{s.eyebrow}</p>
          <h2 id="skills-title" className="mt-4 font-display text-h3 font-bold text-ink">
            {s.heading} {s.accentWord}
          </h2>
        </div>
        <div className="glass grid gap-px overflow-hidden rounded-card sm:grid-cols-2">
          {skills.map((g) => (
            <div
              key={g.group}
              className="p-6 [&:nth-child(n+2)]:border-line/50 sm:[&:nth-child(n+3)]:border-t sm:[&:nth-child(even)]:border-l max-sm:[&:nth-child(n+2)]:border-t"
            >
              <h3 className="font-display text-[0.95rem] font-semibold text-accent-ink">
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
