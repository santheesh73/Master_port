import { profile, projects, skills } from '@/content';

/** One-page résumé preview, rendered from the same content files as the site. */
export function ResumePreview({ onClose }: { onClose: () => void }) {
  return (
    <div className="rounded-card bg-[#fffdf8] p-6 text-[#0e1222] shadow-2xl md:p-10">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#d6d0c2] pb-5">
        <div>
          <h2 className="font-display text-3xl font-extrabold">{profile.name}</h2>
          <p className="mt-1 text-sm text-[#5b6275]">{profile.headline}</p>
        </div>
        <div className="text-right font-mono text-[0.72rem] leading-relaxed text-[#5b6275]">
          <p>{profile.email}</p>
          <p>{profile.links.linkedinHandle}</p>
          <p>github.com/{profile.links.githubHandle}</p>
          <p>
            {profile.location.city}, {profile.location.country}
          </p>
        </div>
      </div>
      <div className="mt-5 grid gap-6 md:grid-cols-[2fr_1fr]">
        <div>
          <h3 className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-[#0a6c5f]">
            Selected projects
          </h3>
          <ul className="mt-3 space-y-3">
            {projects.map((p) => (
              <li key={p.id}>
                <p className="font-display font-bold">
                  {p.name}{' '}
                  <span className="font-body text-sm font-normal text-[#5b6275]">— {p.title}</span>
                </p>
                <p className="text-[0.8rem] leading-snug text-[#3d4357]">{p.tags.join(' · ')}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-5">
          <div>
            <h3 className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-[#0a6c5f]">
              Education
            </h3>
            <p className="mt-2 text-sm font-semibold">{profile.education.degree}</p>
            <p className="text-[0.8rem] text-[#3d4357]">
              {profile.education.institution}, {profile.education.city} · {profile.education.years}
            </p>
          </div>
          <div>
            <h3 className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-[#0a6c5f]">
              Skills
            </h3>
            {skills.map((g) => (
              <p key={g.group} className="mt-1 text-[0.8rem] text-[#3d4357]">
                <span className="font-semibold text-[#0e1222]">{g.group}:</span>{' '}
                {g.items.join(', ')}
              </p>
            ))}
          </div>
          <div>
            <h3 className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-[#0a6c5f]">
              Languages
            </h3>
            <p className="mt-1 text-[0.8rem] text-[#3d4357]">{profile.languages.join(', ')}</p>
          </div>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onClose}
          className="btn border border-[#d6d0c2] text-[#0e1222] hover:border-[#0a6c5f]"
        >
          Close
        </button>
        <a href={profile.resumePath} download className="btn bg-[#0a6c5f] text-[#ffffff]">
          Download PDF <span aria-hidden="true">↓</span>
        </a>
      </div>
    </div>
  );
}
