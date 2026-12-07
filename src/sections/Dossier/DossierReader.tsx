import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useUI } from '@/store/ui';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { getLenis } from '@/lib/scroll';
import { play } from '@/lib/sound';
import { dossierFacts, dossierPages, pageTitle, type DossierPage } from './pages';

const { profile, projects, journey, skills } = dossierFacts;
const paper = 'bg-[#fbf8f1] text-[#16192a]';
const label = 'font-mono text-[0.62rem] uppercase tracking-[0.2em] text-[#0a6c5f]';

function Page({ page, n }: { page: DossierPage | undefined; n: number }) {
  if (!page) return <div className={`h-full w-full ${paper}`} />;
  const foot = (
    <span className="absolute bottom-4 left-0 right-0 text-center font-mono text-[0.6rem] text-[#8b8576]">
      {n + 1}
    </span>
  );
  const wrap = (body: React.ReactNode) => (
    <div className={`relative h-full w-full overflow-hidden p-7 md:p-9 ${paper}`}>
      {body}
      {page.kind !== 'cover' && foot}
    </div>
  );
  switch (page.kind) {
    case 'cover':
      return (
        <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#d9b46a] p-8 text-[#2a1d05] md:p-10">
          <span
            aria-hidden="true"
            className="absolute -right-10 top-10 rotate-12 rounded border-[3px] border-[#8b2c0e]/70 px-3 py-1 font-display text-lg font-bold uppercase text-[#7a2409]"
          >
            Classified
          </span>
          <p className="font-mono text-[0.66rem] uppercase tracking-[0.22em] text-[#5b3d0b]">
            Dossier · {profile.location.city}
          </p>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h3 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-extrabold leading-none">
                {profile.name}
              </h3>
              <p className="mt-3 max-w-[16rem] text-sm text-[#5b3d0b]">
                {profile.roles.join(' · ')}
              </p>
            </div>
            <div
              role="img"
              aria-label={`${profile.name} — signature`}
              className="sig-mark h-40 shrink-0 text-[#2a1d05] md:h-52"
            />
          </div>
        </div>
      );
    case 'about':
      return wrap(
        <>
          <p className={label}>01 · About</p>
          <h3 className="mt-3 font-display text-2xl font-bold">{profile.hero.subheadline}</h3>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-[#3d4357]">{profile.hero.body}</p>
          <dl className="mt-6 space-y-2 text-[0.85rem]">
            <div>
              <dt className={label}>Education</dt>
              <dd>
                {profile.education.degree} · {profile.education.institution} ·{' '}
                {profile.education.years}
              </dd>
            </div>
            <div>
              <dt className={label}>Status</dt>
              <dd>{profile.status.detail}</dd>
            </div>
            <div>
              <dt className={label}>Languages</dt>
              <dd>{profile.languages.join(', ')}</dd>
            </div>
          </dl>
        </>,
      );
    case 'project': {
      const p = projects[page.index]!;
      return wrap(
        <>
          <p className={label}>{p.eyebrow}</p>
          <h3 className="mt-3 font-display text-3xl font-bold">{p.name}</h3>
          <p className="mt-1 text-[0.95rem] font-semibold text-[#3d4357]">{p.title}</p>
          <p className="mt-4 text-[0.88rem] leading-relaxed text-[#3d4357]">{p.summary}</p>
          <p className="mt-3 text-[0.88rem] leading-relaxed text-[#3d4357]">{p.detail}</p>
          <ul className="mt-4 space-y-1.5 text-[0.8rem] leading-snug text-[#3d4357]">
            {p.howIBuiltIt.slice(0, 3).map((h) => (
              <li key={h} className="flex gap-2">
                <span className="text-[#0a6c5f]" aria-hidden="true">
                  ▸
                </span>
                {h}
              </li>
            ))}
          </ul>
          <p className="mt-4 border-l-2 border-[#0a6c5f] pl-3 text-[0.82rem] italic text-[#3d4357]">
            {p.pipelineCaption}
          </p>
          <p className="mt-4 font-mono text-[0.68rem] text-[#5b6275]">
            {p.status} · {p.tags.join(' · ')}
          </p>
        </>,
      );
    }
    case 'journey':
      return wrap(
        <>
          <p className={label}>Journey</p>
          <ol className="mt-4 space-y-3 border-l border-[#d6d0c2] pl-4">
            {journey.map((m) => (
              <li key={m.title}>
                <p className="font-mono text-[0.66rem] text-[#a8460e]">{m.when}</p>
                <p className="text-[0.88rem] font-semibold leading-snug">{m.title}</p>
              </li>
            ))}
          </ol>
        </>,
      );
    case 'skills':
      return wrap(
        <>
          <p className={label}>Skills</p>
          <div className="mt-4 space-y-3">
            {skills.map((g) => (
              <div key={g.group}>
                <p className="text-[0.8rem] font-bold">{g.group}</p>
                <p className="text-[0.82rem] leading-snug text-[#3d4357]">{g.items.join(' · ')}</p>
              </div>
            ))}
          </div>
        </>,
      );
    case 'pdfInfo':
      return wrap(
        <div className="flex h-full flex-col justify-center">
          <p className={label}>Résumé</p>
          <h3 className="mt-3 font-display text-3xl font-bold">The one-page version.</h3>
          <p className="mt-3 text-[0.9rem] leading-relaxed text-[#3d4357]">
            Everything in this dossier, on a single page you can forward.
          </p>
          <a
            href={profile.resumePath}
            download
            className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-[#0a6c5f] px-5 py-2.5 font-mono text-[0.74rem] uppercase tracking-[0.12em] text-[#ffffff]"
          >
            Download PDF <span aria-hidden="true">↓</span>
          </a>
        </div>,
      );
    case 'pdf':
      return (
        <div className={`relative h-full w-full ${paper}`}>
          <object
            data={`${profile.resumePath}#view=FitH&toolbar=0`}
            type="application/pdf"
            aria-label="Résumé PDF"
            className="h-full w-full"
          >
            <div className="grid h-full place-items-center p-8 text-center text-sm text-[#3d4357]">
              <p>
                Your browser can’t show the PDF inline.{' '}
                <a className="underline" href={profile.resumePath} download>
                  Download it instead
                </a>
                .
              </p>
            </div>
          </object>
        </div>
      );
  }
}

type Flip = { dir: 1 | -1; from: number } | null;

/** Book-style reader over the same content as the site. Lazy-loaded. */
export default function DossierReader() {
  const setOpen = useUI((s) => s.setReaderOpen);
  const wide = useMediaQuery('(min-width: 900px)');
  const reduced = useReducedMotion();
  const pages = useMemo(dossierPages, []);
  const per = wide ? 2 : 1;
  const total = Math.ceil(pages.length / per);
  const [at, setAt] = useState(0); // spread (wide) or page (narrow) index
  const [flip, setFlip] = useState<Flip>(null);
  const box = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), [setOpen]);

  // keep the position when the layout switches between spreads and pages
  const lastPer = useRef(per);
  useEffect(() => {
    if (lastPer.current === per) return;
    setAt((a) => Math.floor((a * lastPer.current) / per));
    lastPer.current = per;
  }, [per]);

  const go = useCallback(
    (dir: 1 | -1) => {
      if (flip) return;
      const next = at + dir;
      if (next < 0 || next >= total) return;
      play('whoosh');
      if (reduced || !wide) setAt(next);
      else {
        setFlip({ dir, from: at });
        // commit on a timer as well as on animation end, so a dropped frame never strands the flip
        window.setTimeout(() => {
          setFlip((f) => {
            if (f && f.from === at) setAt(at + dir);
            return f && f.from === at ? null : f;
          });
        }, 800);
      }
    },
    [at, total, flip, reduced, wide],
  );

  // focus trap, Esc, arrows; scroll locked while open, focus returned on close
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    const lenis = getLenis();
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    const t = requestAnimationFrame(() =>
      box.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus(),
    );
    return () => {
      cancelAnimationFrame(t);
      document.documentElement.style.overflow = '';
      lenis?.start();
      back?.focus?.({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        go(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(-1);
      } else if (e.key === 'Tab' && box.current) {
        const f = Array.from(
          box.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => !el.closest('[aria-hidden="true"]'));
        if (!f.length) return;
        const first = f[0]!;
        const last = f[f.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (!box.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [close, go]);

  // swipe
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const pg = (i: number) => pages[i];
  const shown = flip ? flip.from : at;
  const L = shown * per;

  // what lies under the turning leaf
  let left = L;
  let right = L + 1;
  if (flip && wide) {
    if (flip.dir === 1) right = L + 3;
    else left = L - 2;
  }

  const counter = wide
    ? `${at * 2 + 1}–${Math.min(pages.length, at * 2 + 2)} / ${pages.length}`
    : `${at + 1} / ${pages.length}`;
  const title = wide
    ? [pg(at * 2), pg(at * 2 + 1)]
        .filter(Boolean)
        .map((p) => pageTitle(p!))
        .join(' · ')
    : pageTitle(pg(at)!);

  return (
    <motion.div
      className="fixed inset-0 z-[96] grid place-items-center bg-[#05070f]/85 p-3 backdrop-blur-sm md:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onMouseDown={(e) => e.target === e.currentTarget && close()}
      data-lenis-prevent
    >
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label="Dossier reader"
        data-reader
        data-at={at}
        className="flex w-full max-w-[1100px] flex-col items-center gap-4"
      >
        <div className="flex w-full items-center justify-between gap-3 font-mono text-[0.72rem] text-[#c9d1e6]">
          <p aria-live="polite">
            <span className="text-[#2ee6c5]">dossier ▸</span> {title}
          </p>
          <div className="flex items-center gap-2">
            <a
              href={profile.resumePath}
              download
              className="rounded-full border border-[#3a4563] px-3.5 py-1.5 uppercase tracking-[0.12em] hover:border-[#2ee6c5]"
            >
              Download PDF
            </a>
            <button
              type="button"
              onClick={close}
              data-autofocus
              className="rounded-full border border-[#3a4563] px-3.5 py-1.5 uppercase tracking-[0.12em] hover:border-[#2ee6c5]"
            >
              Close · Esc
            </button>
          </div>
        </div>

        <div
          className="relative w-full touch-pan-y select-none [perspective:2200px]"
          style={{ aspectRatio: wide ? '1.42 / 1' : '0.72 / 1', maxHeight: 'calc(100svh - 10rem)' }}
          onPointerDown={(e) => (swipe.current = { x: e.clientX, y: e.clientY })}
          onPointerUp={(e) => {
            const s = swipe.current;
            swipe.current = null;
            if (!s) return;
            const dx = e.clientX - s.x;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? 1 : -1);
          }}
        >
          <div className="absolute inset-0 rounded-[6px] shadow-[0_50px_120px_-40px_rgba(0,0,0,0.8)]" />
          {wide ? (
            <>
              <div className="absolute inset-y-0 left-0 w-1/2 overflow-hidden rounded-l-[6px]">
                <Page page={pg(left)} n={left} />
                <span className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/15 to-transparent" />
              </div>
              <div className="absolute inset-y-0 right-0 w-1/2 overflow-hidden rounded-r-[6px]">
                <Page page={pg(right)} n={right} />
                <span className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/15 to-transparent" />
              </div>
              {flip && (
                <motion.div
                  key={`${flip.from}-${flip.dir}`}
                  className={`absolute inset-y-0 w-1/2 [transform-style:preserve-3d] ${flip.dir === 1 ? 'right-0 origin-left' : 'left-0 origin-right'}`}
                  initial={{ rotateY: 0 }}
                  animate={{ rotateY: flip.dir === 1 ? -180 : 180 }}
                  transition={{ duration: 0.75, ease: [0.45, 0.05, 0.25, 1] }}
                  aria-hidden="true"
                  data-flipping
                >
                  <div className="absolute inset-0 overflow-hidden [backface-visibility:hidden]">
                    <Page page={pg(flip.dir === 1 ? L + 1 : L)} n={flip.dir === 1 ? L + 1 : L} />
                  </div>
                  <div className="absolute inset-0 overflow-hidden [backface-visibility:hidden] [transform:rotateY(180deg)]">
                    <Page
                      page={pg(flip.dir === 1 ? L + 2 : L - 1)}
                      n={flip.dir === 1 ? L + 2 : L - 1}
                    />
                  </div>
                </motion.div>
              )}
            </>
          ) : (
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={at}
                className="absolute inset-0 origin-left overflow-hidden rounded-[6px]"
                initial={reduced ? false : { rotateY: 70, opacity: 0.4 }}
                animate={{ rotateY: 0, opacity: 1 }}
                exit={reduced ? undefined : { rotateY: -90, opacity: 0.4 }}
                transition={{ duration: 0.3 }}
              >
                <Page page={pg(at)} n={at} />
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        <div className="flex items-center gap-4 font-mono text-[0.78rem] text-[#c9d1e6]">
          <button
            type="button"
            onClick={() => go(-1)}
            disabled={at === 0}
            aria-label="Previous page"
            className="grid h-11 w-11 place-items-center rounded-full border border-[#3a4563] hover:border-[#2ee6c5] disabled:opacity-35"
          >
            ←
          </button>
          <span className="min-w-[5.5rem] text-center tabular-nums" data-counter>
            {counter}
          </span>
          <button
            type="button"
            onClick={() => go(1)}
            disabled={at >= total - 1}
            aria-label="Next page"
            className="grid h-11 w-11 place-items-center rounded-full border border-[#3a4563] hover:border-[#2ee6c5] disabled:opacity-35"
          >
            →
          </button>
        </div>
      </div>
    </motion.div>
  );
}
