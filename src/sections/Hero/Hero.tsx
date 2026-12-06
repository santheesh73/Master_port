import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { profile } from '@/content';
import { useUI } from '@/store/ui';
import { useIST } from '@/hooks/useIST';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { scrollToId } from '@/lib/scroll';
import { hasWebGL, isLowPower } from '@/lib/webgl';
import { HeroStill } from './HeroStill';
import { SceneControls } from './SceneControls';

const LabScene = lazy(() => import('@/scene/LabScene'));

export function Hero() {
  const reduced = useReducedMotion();
  const [webgl] = useState(hasWebGL);
  const [lite] = useState(isLowPower);
  const desktop = useMediaQuery('(min-width: 1024px)');
  const use3D = webgl && !reduced;
  const time = useIST();
  const section = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const hints = useRef<HTMLDivElement>(null);
  const dissolve = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  const setReady = useUI((s) => s.setSceneReady);
  const terminalLines = useUI((s) => s.terminalLines);

  // fallbacks are "ready" immediately
  useEffect(() => {
    if (!use3D) setReady();
  }, [use3D, setReady]);

  // pause rendering when the hero is off screen
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(Boolean(e?.isIntersecting)), {
      rootMargin: '100px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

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
          onUpdate: (st) => useUI.setState({ heroProgress: st.progress }),
        },
      });
      tl.to(copy.current, { yPercent: -18, opacity: 0, filter: 'blur(8px)', duration: 0.33 }, 0)
        .to(hints.current, { opacity: 0, duration: 0.15 }, 0)
        .fromTo(dissolve.current, { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.88);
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
      className={use3D ? 'relative h-[350vh]' : 'relative h-[100svh] min-h-[640px]'}
    >
      <div className="sticky top-0 h-[100svh] min-h-[560px] overflow-hidden">
        {/* 3D scene / still */}
        <div
          className="absolute inset-0"
          role="img"
          aria-label="Interactive 3D lab: a command desk with a curved terminal, a robot arm, a server tower, a theme lever and floating project panels. Use the controls at the bottom right to interact with it."
        >
          {use3D ? (
            <Suspense fallback={null}>
              <LabScene active={onScreen} lite={lite} offsetX={desktop ? 0.25 : 0} />
            </Suspense>
          ) : (
            <HeroStill />
          )}
        </div>

        {/* readability scrim behind the copy */}
        <div
          aria-hidden="true"
          data-hero-ui
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgb(var(--bg))_0%,rgb(var(--bg)/0.9)_45%,rgb(var(--bg)/0.4)_72%,transparent_90%)] lg:bg-[linear-gradient(90deg,rgb(var(--bg)/0.92)_0%,rgb(var(--bg)/0.55)_34%,transparent_55%)]"
        />

        {/* copy */}
        <div
          ref={copy}
          data-hero-ui
          className="pointer-events-none absolute inset-x-0 bottom-28 px-5 md:px-10 lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:px-16"
        >
          <div className="pointer-events-auto max-w-[40rem]">
            <p className="mb-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted backdrop-blur-md">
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
              <span className="block text-hero">
                {profile.hero.name.replace(/\.$/, '')}
                {profile.hero.name.endsWith('.') && <span className="text-ember">.</span>}
              </span>
            </h1>
            <p className="mt-6 max-w-xl font-display text-[clamp(1.25rem,2.2vw,1.9rem)] font-bold leading-tight text-ink">
              {profile.hero.subheadline}
            </p>
            <p className="mt-4 max-w-lg text-[1.02rem] leading-relaxed text-muted">
              {profile.hero.body}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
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
                target="_blank"
                rel="noopener"
                className="btn-ghost bg-bg/40 backdrop-blur-md"
              >
                {profile.hero.secondaryCta} <span aria-hidden="true">↗</span>
              </a>
            </div>
            <p className="mt-8 font-mono text-[0.75rem] tracking-[0.12em] text-muted">
              <span className="sr-only">Stack: {profile.hero.ticker.join(', ')}</span>
              {profile.hero.ticker.map((t) => (
                <span key={t} className="mr-3 whitespace-nowrap" aria-hidden="true">
                  <span className="text-accent-ink">▸</span> {t}
                </span>
              ))}
            </p>
          </div>
        </div>

        {/* hints */}
        <div
          ref={hints}
          data-hero-ui
          className="absolute inset-x-0 bottom-24 flex items-end justify-between gap-4 px-5 md:bottom-28 md:px-10"
        >
          {use3D ? (
            <p
              className="animate-pulse-soft hidden font-mono text-[0.68rem] uppercase tracking-[0.3em] text-muted md:block"
              aria-hidden="true"
            >
              {profile.hero.scrollHint} ↓
            </p>
          ) : (
            <span />
          )}
          <div className="hidden md:block">
            <SceneControls interactive={use3D} />
          </div>
        </div>

        {/* entering the screen → cross-dissolve into the next section */}
        <div
          ref={dissolve}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-bg opacity-0"
        />
      </div>

      {/* screen-reader mirror of the terminal */}
      <div className="sr-only" aria-live="polite">
        {terminalLines.join('\n')}
      </div>
    </section>
  );
}
