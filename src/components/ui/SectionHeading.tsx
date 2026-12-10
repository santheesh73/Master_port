interface Props {
  /** Kept in the content model; no longer shown, since the nav already names each section. */
  eyebrow?: string;
  heading: string;
  accentWord?: string;
  intro?: string;
  id?: string;
  className?: string;
}

/** A plain section heading and its intro. No scroll animation: the words are just there. */
export function SectionHeading({ heading, accentWord, intro, id, className = '' }: Props) {
  return (
    <header className={className}>
      <h2 id={id} className="max-w-5xl font-display text-h2 font-bold text-ink outline-none">
        {accentWord ? `${heading} ${accentWord}` : heading}
      </h2>
      {intro && <p className="mt-5 max-w-xl text-lead leading-relaxed text-ink/70">{intro}</p>}
    </header>
  );
}
