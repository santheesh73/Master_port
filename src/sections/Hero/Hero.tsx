import { forwardRef, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { profile } from '@/content';
import { useUI } from '@/store/ui';
import { useIST } from '@/hooks/useIST';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { scrollToId } from '@/lib/scroll';
import { hasWebGL, isLowPower } from '@/lib/webgl';
import { setHeroFrame } from '@/scene/hooks/sceneState';
import { HeroStill } from './HeroStill';
import { SceneControls } from './SceneControls';
import { SceneLabel } from './SceneLabel';
import { RainGlass } from './RainGlass';
import { StatsGrid, statsSummary } from '@/sections/Stats/Stats';

const LabScene = lazy(() => import('@/scene/LabScene'));

const SCENE_LABEL =
  'Interactive 3D lab: a command desk with a curved terminal, a robot arm, a server tower, a theme lever and floating project panels. Use the scene controls to interact with it.';

/** Pinned 3D hero (≥ 768 px, WebGL, motion OK): its last frame carries the stats. */
export function useHeroMode() {
  const reduced = useReducedMotion();
  const [webgl] = useState(hasWebGL);
  const tablet = useMediaQuery('(min-width: 768px)');
  const use3D = webgl && !reduced;
  return { use3D, tablet, statsInHero: use3D && tablet };
}

/** The copy block. `nameRef` lets the layout measure the widest line (the name). */
const HeroCopy = forwardRef<HTMLDivElement, { nameRef?: React.Ref<HTMLSpanElement> }>(
  function HeroCopy({ nameRef }, ref) {
    const time = useIST();
    return (
      <div ref={ref} className="pointer-events-auto max-w-[40rem] lg:max-w-[min(40rem,46vw)]">
        <p className="mb-5 inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 glass rounded-2xl px-3.5 py-1.5 font-display text-[0.875rem] font-semibold text-muted backdrop-blur-md md:mb-6 md:rounded-full md:text-[0.7rem]">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          <span className="text-ink">{profile.status.label}</span>
          <span aria-hidden="true">·</span>
          {profile.location.city}, {profile.location.country}
          <span aria-hidden="true">·</span>
          <span>
            {time} {profile.location.tzLabel}
          </span>
        </p>
        <h1 className="font-display font-extrabold text-ink">
          <span className="block font-body text-lead font-semibold tracking-normal text-muted">
            {profile.hero.greeting}
          </span>
          <span ref={nameRef} className="inline-block text-hero">
            {profile.hero.name.replace(/\.$/, '')}
            {profile.hero.name.endsWith('.') && <span className="text-ember">.</span>}
          </span>
        </h1>
        <p className="mt-4 max-w-xl font-display text-[clamp(1.2rem,2vw,1.75rem)] font-bold leading-tight text-ink md:mt-6">
          {profile.hero.subheadline}
        </p>
        <p className="mt-3 max-w-lg text-[1rem] leading-relaxed text-muted md:mt-4 md:text-[1.02rem]">
          {profile.hero.body}
        </p>
        <div className="mt-6 flex flex-wrap gap-3 md:mt-8">
          <a
            href="#work"
            className="btn-primary"
            onClick={(e) => {
              e.preventDefault();
              scrollToId('work');
            }}
          >
            {profile.hero.primaryCta} <span aria-hidden="true">↓</span>
          </a>
          <a
            href={profile.resumePath}
            className="btn-ghost bg-bg/40"
            aria-haspopup="dialog"
            onClick={(e) => {
              e.preventDefault();
              useUI.getState().setReaderOpen(true);
            }}
          >
            {profile.hero.secondaryCta} <span aria-hidden="true">↗</span>
          </a>
        </div>
        <p className="mt-6 flex flex-wrap gap-x-3 gap-y-1 font-display text-[0.75rem] tracking-[0.12em] text-muted md:mt-8">
          <span className="sr-only">Stack: {profile.hero.ticker.join(', ')}</span>
          {profile.hero.ticker.map((t) => (
            <span key={t} className="whitespace-nowrap" aria-hidden="true">
              <span className="text-accent-ink">▸</span> {t}
            </span>
          ))}
        </p>
      </div>
    );
  },
);

function ScrollHint() {
  return (
    <p
      className="inline-flex items-center gap-2.5 glass rounded-full px-3.5 py-2 font-display text-[0.875rem] font-semibold text-ink"
      aria-hidden="true"
    >
      {profile.hero.scrollHint}
      <svg
        viewBox="0 0 12 12"
        width="12"
        height="12"
        className="animate-chevron text-accent-ink"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2.5 4.5 6 8l3.5-3.5" />
      </svg>
    </p>
  );
}

/** True while the element is near the viewport and the tab is visible (drives the render loop). */
function useOnScreen(ref: React.RefObject<HTMLElement | null>) {
  const [on, setOn] = useState(true);
  const [visible, setVisible] = useState(
    () => typeof document === 'undefined' || document.visibilityState !== 'hidden',
  );
  useEffect(() => {
    const onVis = () => setVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(Boolean(e?.isIntersecting)), {
      rootMargin: '100px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return on && visible;
}

/** < 768 px: the scene sits in its own framed card above the copy; no scroll pin. */
function MobileHero({ use3D }: { use3D: boolean }) {
  const section = useRef<HTMLElement>(null);
  const onScreen = useOnScreen(section);
  useEffect(() => setHeroFrame({ textRight: 0, safeTop: 0, safeBottom: 0 }), []);
  return (
    <section
      ref={section}
      id="home"
      data-nav="home"
      aria-label="Introduction"
      className="relative px-4 pb-14 pt-[4.75rem]"
    >
      <div
        data-hero-card
        className="relative h-[45svh] min-h-[300px] overflow-hidden glass rounded-card shadow-[0_30px_60px_-40px_rgb(0_0_0/0.8)]"
        role="img"
        aria-label={SCENE_LABEL}
      >
        {use3D ? (
          <Suspense fallback={null}>
            <LabScene active={onScreen} lite mobile />
          </Suspense>
        ) : (
          <HeroStill />
        )}
        <RainGlass active={onScreen} />
      </div>
      <div className="mt-2 px-1">
        <SceneControls interactive={use3D} align="start" />
      </div>
      <div className="mt-6 px-1">
        <HeroCopy />
      </div>
    </section>
  );
}

/** ≥ 768 px: pinned full-bleed scene; scroll flies the camera into the terminal. */
function PinnedHero({ use3D, lite }: { use3D: boolean; lite: boolean }) {
  const desktop = useMediaQuery('(min-width: 1024px)');
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const copyWrap = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const hints = useRef<HTMLDivElement>(null);
  const dissolve = useRef<HTMLDivElement>(null);
  const rain = useRef<HTMLDivElement>(null);
  const heroOn = useUI((s) => s.heroProgress < 0.6);
  const statsRef = useRef<HTMLDivElement>(null);
  const [statsRun, setStatsRun] = useState(false);
  const onScreen = useOnScreen(section);

  // tell the camera rig where the copy is, so the set frames itself to the right of it
  useLayoutEffect(() => {
    const measure = () => {
      const st = stage.current?.getBoundingClientRect();
      if (!st) return;
      const c = copy.current?.getBoundingClientRect();
      const n = name.current?.getBoundingClientRect();
      const h = hints.current?.getBoundingClientRect();
      const textRight = desktop && c && n ? Math.max(c.right, n.right) - st.left : 0;
      setHeroFrame({
        textRight,
        safeTop: 84,
        safeBottom: h ? st.bottom - h.top + 12 : 150,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    [stage, copy, name, hints].forEach((r) => r.current && ro.observe(r.current));
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [desktop]);

  // scroll choreography: scrub progress for the camera + DOM timeline
  useEffect(() => {
    if (!use3D || !section.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (st) => {
            useUI.setState({ heroProgress: st.progress });
            // the stats start counting as the dissolve finishes
            if (st.progress > 0.9) setStatsRun(true);
          },
        },
      });
      // the copy clears early; the terminal fills the frame at ~0.8 and its last frame
      // (same colour, same grid) cross-dissolves into the Stats band below — no empty frame
      tl.to(copyWrap.current, { yPercent: -18, opacity: 0, filter: 'blur(8px)', duration: 0.3 }, 0)
        .to(hints.current, { opacity: 0, duration: 0.12 }, 0)
        .to(rain.current, { opacity: 0, duration: 0.45 }, 0.15)
        .fromTo(dissolve.current, { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.74)
        .fromTo(
          statsRef.current,
          { autoAlpha: 0, y: 24 },
          { autoAlpha: 1, y: 0, duration: 0.1 },
          0.82,
        )
        .set({}, {}, 1);
    }, section);
    return () => {
      ctx.revert();
      useUI.setState({ heroProgress: 0 });
    };
  }, [use3D]);

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [desktop]);

  return (
    <section
      ref={section}
      id="home"
      data-nav="home"
      aria-label="Introduction"
      className={use3D ? 'relative h-[220vh]' : 'relative h-[100svh] min-h-[640px]'}
    >
      <div ref={stage} className="sticky top-0 h-[100svh] min-h-[560px] overflow-hidden">
        <div className="absolute inset-0" role="img" aria-label={SCENE_LABEL}>
          {use3D ? (
            <Suspense fallback={null}>
              <LabScene active={onScreen} lite={lite} mobile={false} />
            </Suspense>
          ) : (
            <HeroStill />
          )}
        </div>

        {/* readability scrim: on tablets the set sits behind the copy, so the scrim is stronger */}
        <div
          aria-hidden="true"
          data-hero-ui
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(var(--bg)/0.96)_0%,rgb(var(--bg)/0.82)_48%,rgb(var(--bg)/0.25)_78%,transparent_100%)] lg:bg-[linear-gradient(90deg,rgb(var(--bg)/0.9)_0%,rgb(var(--bg)/0.6)_38%,transparent_56%)]"
        />

        {/* rain on the window: fades out across the copy so the text stays crisp */}
        <div
          ref={rain}
          className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(90deg,transparent_18%,black_62%)] lg:[mask-image:linear-gradient(90deg,transparent_30%,black_52%)]"
        >
          <RainGlass active={onScreen && heroOn} />
        </div>

        <div
          ref={copyWrap}
          data-hero-ui
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-[56%] px-10 lg:px-16"
        >
          <HeroCopy ref={copy} nameRef={name} />
        </div>

        <div
          ref={hints}
          data-hero-ui
          className="absolute inset-x-0 bottom-[6.25rem] flex flex-wrap items-end justify-between gap-x-6 gap-y-3 px-10 lg:px-16"
        >
          {use3D ? <ScrollHint /> : <span />}
          <div className="ml-auto max-w-[30rem]">
            <SceneControls interactive={use3D} />
          </div>
        </div>

        {use3D && <SceneLabel />}

        {/* entering the screen → cross-dissolve into the next section */}
        <div
          ref={dissolve}
          aria-hidden="true"
          className="terminal-band pointer-events-none absolute inset-0 opacity-0"
        />
        {use3D && (
          <div
            ref={statsRef}
            data-theme="dark"
            data-hero-stats
            className="invisible absolute inset-0 flex items-center px-10 pb-16 pt-24 text-ink opacity-0 lg:px-16"
          >
            <StatsGrid run={statsRun} />
          </div>
        )}
      </div>
    </section>
  );
}

export function Hero() {
  const { use3D, tablet, statsInHero } = useHeroMode();
  const [lite] = useState(isLowPower);
  const setReady = useUI((s) => s.setSceneReady);
  const terminalLines = useUI((s) => s.terminalLines);

  // fallbacks are "ready" immediately
  useEffect(() => {
    if (!use3D) setReady();
  }, [use3D, setReady]);

  return (
    <>
      {tablet ? <PinnedHero use3D={use3D} lite={lite} /> : <MobileHero use3D={use3D} />}
      {statsInHero && <p className="sr-only">{statsSummary()}</p>}
      {/* screen-reader mirror of the terminal */}
      <div className="sr-only" aria-live="polite" data-terminal-mirror>
        {terminalLines.join('\n')}
      </div>
    </>
  );
}
