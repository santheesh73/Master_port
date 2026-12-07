import { useState } from 'react';
import { profile } from '@/content';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Modal } from '@/components/ui/Modal';
import { copyText } from '@/lib/clipboard';
import { Workbench } from './Workbench';
import { ResumePreview } from './ResumePreview';
import { ContactForm } from './ContactForm';

export function Contact() {
  const [resume, setResume] = useState(false);
  const c = profile.contact;
  const rows = [
    {
      k: 'Email',
      v: profile.email,
      action: () => void copyText(profile.email, 'Email copied'),
      hint: 'copy',
    },
    { k: 'LinkedIn', v: profile.links.linkedinHandle, href: profile.links.linkedin },
    { k: 'GitHub', v: profile.links.githubHandle, href: profile.links.github },
    { k: 'Base', v: `${profile.location.city} · ${profile.location.tzLabel}` },
  ];
  return (
    <section
      id="contact"
      data-nav="contact"
      aria-labelledby="contact-title"
      className="relative px-5 pb-28 pt-24 md:px-10 md:pt-32"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              id="contact-title"
              eyebrow={c.eyebrow}
              heading={c.heading}
              accentWord={c.accentWord}
              intro={c.line}
            />
            <dl className="mt-10 divide-y divide-line border-y border-line">
              {rows.map((r) => (
                <div
                  key={r.k}
                  className="grid grid-cols-[4.5rem_1fr] items-center gap-3 py-4 sm:grid-cols-[6.5rem_1fr] sm:gap-4"
                >
                  <dt className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-muted">
                    {r.k}
                  </dt>
                  <dd className="min-w-0">
                    {r.action ? (
                      <button
                        type="button"
                        onClick={r.action}
                        className="group flex w-full items-center justify-between gap-3 text-left font-display text-[0.95rem] font-bold text-ink hover:text-accent-ink sm:text-lg md:text-xl"
                        data-cursor="copy"
                      >
                        <span className="truncate">{r.v}</span>
                        <span className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted group-hover:text-accent-ink">
                          {r.hint}
                        </span>
                      </button>
                    ) : r.href ? (
                      <a
                        href={r.href}
                        target="_blank"
                        rel="noopener"
                        className="group flex items-center justify-between gap-3 font-display text-lg font-bold text-ink hover:text-accent-ink md:text-xl"
                      >
                        <span className="truncate">{r.v}</span>
                        <span aria-hidden="true" className="text-muted group-hover:text-accent-ink">
                          ↗
                        </span>
                      </a>
                    ) : (
                      <span className="font-display text-lg font-bold text-ink md:text-xl">
                        {r.v}
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 flex items-center gap-2 font-mono text-[0.72rem] text-muted">
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
              {profile.status.detail}
            </p>
          </div>
          <div className="lg:pt-24">
            <ContactForm />
          </div>
        </div>
        <div className="mt-24">
          <p className="mb-5 font-mono text-[0.72rem] uppercase tracking-[0.2em] text-muted">
            <span className="text-accent-ink">▸</span> The workbench — pick anything up
          </p>
          <Workbench onOpenResume={() => setResume(true)} />
        </div>
      </div>
      <Modal open={resume} onClose={() => setResume(false)} label="Résumé preview">
        <ResumePreview onClose={() => setResume(false)} />
      </Modal>
    </section>
  );
}
