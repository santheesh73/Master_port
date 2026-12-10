import { profile } from '@/content';

/** A photo and a few plain sentences. Everything here comes from the profile content. */
export function About() {
  const a = profile.about;
  return (
    <section
      id="about"
      data-nav="about"
      aria-labelledby="about-title"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 md:px-10 md:py-32"
    >
      <div className="grid items-center gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
        <figure className="relative">
          <img
            src="/images/portrait-1200.webp"
            srcSet="/images/portrait-720.webp 720w, /images/portrait-1200.webp 1200w"
            sizes="(min-width: 768px) 40vw, 100vw"
            width={1200}
            height={1600}
            loading="lazy"
            decoding="async"
            alt={a.photoAlt}
            className="aspect-[4/5] w-full rounded-card object-cover object-[50%_40%]"
          />
          <figcaption className="mt-3 text-[0.9rem] text-muted">{a.caption}</figcaption>
        </figure>
        <div className="max-w-[38rem]">
          <h2 id="about-title" className="font-display text-h2 font-semibold text-ink">
            {a.heading}
          </h2>
          <div className="mt-6 space-y-5 text-[1.125rem] leading-[1.7] text-ink/80">
            {a.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-line pt-6 text-[0.95rem]">
            {a.facts.map((f) => (
              <div key={f.k}>
                <dt className="text-muted">{f.k}</dt>
                <dd className="mt-1 font-medium text-ink">{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
