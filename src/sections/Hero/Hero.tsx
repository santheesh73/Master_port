import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { profile } from '@/content';
import { useUI } from '@/store/ui';
import { useIST } from '@/hooks/useIST';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { scrollToId } from '@/lib/scroll';
import { quadToMatrix3d } from '@/lib/homography';

/**
 * The hero is a photograph of a desk. The intro is a window open on the monitor, mapped onto
 * the screen with a perspective transform so it sits on the glass. Scrolling walks up to the
 * desk: the photo scales until the screen fills the view, then the page takes over.
 */

const IMG = { w: 2000, h: 1125 };
// the monitor's visible screen in the photo, in image pixels: TL, TR, BR, BL
const SCREEN: [number, number][] = [
  [363, 80],
  [1341, 80],
  [1316, 588],
  [385, 650],
];
// the overlay's own coordinate space (mapped onto the quad above)
const PANE = { w: 1000, h: 560 };
const SCREEN_CENTER = { x: 851, y: 350 };
const SCREEN_W = 1341 - 363;
const SCREEN_H = 650 - 80;
const DESK_ALT =
  'A white desk by a bright window: a monitor, a mechanical keyboard, two speakers, a desk lamp and a small succulent.';

const clipPolygon = `polygon(${SCREEN.map(([x, y]) => `${((x / IMG.w) * 100).toFixed(2)}% ${((y / IMG.h) * 100).toFixed(2)}%`).join(', ')})`;

function DeskPhoto({ onLoad }: { onLoad?: () => void }) {
  return (
    <>
      <img
        src="/images/desk-2000.webp"
        srcSet="/images/desk-1280.webp 1280w, /images/desk-2000.webp 2000w"
        sizes="(min-width: 768px) 100vw, 100vw"
        width={IMG.w}
        height={IMG.h}
        alt={DESK_ALT}
        fetchPriority="high"
        decoding="async"
        onLoad={onLoad}
        className="absolute inset-0 h-full w-full [filter:var(--photo-filter)]"
      />
      {/* after dark the room dims but the screen stays lit */}
      <img
        src="/images/desk-2000.webp"
        srcSet="/images/desk-1280.webp 1280w, /images/desk-2000.webp 2000w"
        sizes="100vw"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="absolute inset-0 hidden h-full w-full dark:block"
        style={{ clipPath: clipPolygon }}
      />
    </>
  );
}

/** The window on the monitor. Sized in PANE units; the parent maps it onto the screen. */
function ScreenWindow({ interactive }: { interactive: boolean }) {
  const time = useIST();
  // on phones the window is a picture of the intro; the real heading sits below the photo
  const Name = interactive ? 'h1' : 'p';
  return (
    <div
      className="absolute left-[6%] top-[7%] flex h-[78%] w-[66%] flex-col overflow-hidden rounded-[10px] bg-surface text-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/0.45)]"
      data-screen-window
    >
      <div className="flex h-[34px] shrink-0 items-center justify-between border-b border-line px-4 text-[14px] text-muted">
        <span>About · Santheesh S</span>
        <span aria-hidden="true" className="flex gap-5 text-[13px]">
          <span>–</span>
          <span>▢</span>
          <span>✕</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col justify-center px-[44px]">
        <p className="flex items-center gap-2 text-[15px] text-muted">
          <span className="h-[7px] w-[7px] rounded-full bg-accent" aria-hidden="true" />
          <span className="font-semibold text-ink">{profile.status.label}</span>
          <span>
            {profile.location.city}, {time}
          </span>
        </p>
        <Name className="mt-4 text-[84px] font-semibold leading-[0.95] tracking-[-0.035em]">
          {profile.name}
        </Name>
        <p className="mt-5 max-w-[540px] text-[22px] leading-[1.35] text-ink/80">
          {profile.hero.subheadline}
        </p>
        {interactive && (
          <div className="mt-8 flex gap-3">
            <HeroButtons />
          </div>
        )}
      </div>
    </div>
  );
}

// the monitor's power button sits on the bottom bezel, near the right corner (image px)
const POWER_AT = { x: 1282, y: 606 };

/** Turns the screen off and opens the power menu. Also: the screen going dark behind it. */
function PowerButton() {
  const on = useUI((s) => !s.powerOff);
  return (
    <>
      <span
        aria-hidden="true"
        className="screen-off pointer-events-none absolute inset-0 bg-[#050607]"
        style={{ clipPath: clipPolygon }}
      />
      <button
        type="button"
        onClick={() => useUI.getState().togglePower(true)}
        aria-label="Turn the screen off and open the power menu"
        title="Power"
        data-power-button
        className="power-btn group absolute grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
        style={{ left: `${(POWER_AT.x / IMG.w) * 100}%`, top: `${(POWER_AT.y / IMG.h) * 100}%` }}
      >
        <span
          className={`block h-[7px] w-[7px] rounded-full transition-colors ${on ? 'bg-[#7FD6DC] shadow-[0_0_8px_2px_rgb(127_214_220/0.75)]' : 'bg-[#3a3f44]'}`}
        />
      </button>
    </>
  );
}

function HeroButtons() {
  return (
    <>
      <a
        href="#work"
        className="btn-primary"
        onClick={(e) => {
          e.preventDefault();
          scrollToId('work');
        }}
      >
        {profile.hero.primaryCta}
      </a>
      <a
        href={profile.resumePath}
        className="btn-ghost"
        aria-haspopup="dialog"
        onClick={(e) => {
          e.preventDefault();
          useUI.getState().setReaderOpen(true);
        }}
      >
        {profile.hero.secondaryCta}
      </a>
    </>
  );
}

/** Stage geometry: the photo covers the box; returns the screen transform for that size. */
function useStage(box: React.RefObject<HTMLElement | null>, cover: boolean) {
  const [g, set] = useState({ k: 1, left: 0, top: 0, w: IMG.w, h: IMG.h });
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const k = cover ? Math.max(r.width / IMG.w, r.height / IMG.h) : r.width / IMG.w;
      const w = IMG.w * k;
      const h = IMG.h * k;
      set({ k, w, h, left: (r.width - w) / 2, top: cover ? (r.height - h) / 2 : 0 });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [box, cover]);
  const matrix = quadToMatrix3d(
    SCREEN.map(([x, y]) => [x * g.k, y * g.k]) as [number, number][],
    PANE.w,
    PANE.h,
  );
  return { ...g, matrix };
}

function Screen({ matrix, interactive }: { matrix: string; interactive: boolean }) {
  return (
    <div
      className="absolute left-0 top-0 origin-top-left"
      style={{ width: PANE.w, height: PANE.h, transform: matrix }}
    >
      <ScreenWindow interactive={interactive} />
    </div>
  );
}

/** ≥ 768 px: the photo fills the view; scrolling walks up to the screen. */
function DesktopHero() {
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const fade = useRef<HTMLDivElement>(null);
  const setReady = useUI((s) => s.setSceneReady);
  const g = useStage(box, true);

  useEffect(() => {
    if (reduced || !section.current || !stageRef.current || !box.current) return;
    const vw = box.current.clientWidth;
    const vh = box.current.clientHeight;
    const cx = SCREEN_CENTER.x * g.k;
    const cy = SCREEN_CENTER.y * g.k;
    const scale = Math.max(vw / (SCREEN_W * g.k), vh / (SCREEN_H * g.k)) * 1.12;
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
      tl.set(stageRef.current, { transformOrigin: `${cx}px ${cy}px` })
        .to(
          stageRef.current,
          {
            x: vw / 2 - (g.left + cx),
            y: vh / 2 - (g.top + cy),
            scale,
            duration: 0.75,
            ease: 'power1.in',
          },
          0,
        )
        .to('[data-screen-window]', { opacity: 0, duration: 0.25 }, 0.35)
        .to('[data-scroll-hint]', { opacity: 0, duration: 0.1 }, 0)
        .fromTo(fade.current, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.78)
        .set({}, {}, 1);
    }, section);
    return () => {
      ctx.revert();
      useUI.setState({ heroProgress: 0 });
    };
  }, [reduced, g.k, g.left, g.top]);

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [g.k]);

  return (
    <section
      ref={section}
      id="home"
      data-nav="home"
      aria-label="Introduction"
      className={reduced ? 'relative h-[100svh] min-h-[620px]' : 'relative h-[240vh]'}
    >
      <div ref={box} className="sticky top-0 h-[100svh] min-h-[620px] overflow-hidden bg-bg">
        <div
          ref={stageRef}
          className="absolute will-change-transform"
          style={{ left: g.left, top: g.top, width: g.w, height: g.h }}
        >
          <DeskPhoto onLoad={setReady} />
          <Screen matrix={g.matrix} interactive />
          <PowerButton />
        </div>
        <div
          ref={fade}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-bg opacity-0"
        />
        {!reduced && (
          <p
            data-scroll-hint
            className="absolute bottom-24 right-6 flex items-center gap-3 rounded-full bg-bg/80 px-4 py-2 text-[0.9rem] text-ink/80 backdrop-blur md:right-10"
            aria-hidden="true"
          >
            <span className="relative block h-10 w-px overflow-hidden bg-ink/20">
              <span className="scroll-tick absolute inset-x-0 top-0 h-4 bg-ink/70" />
            </span>
            {profile.hero.scrollHint}
          </p>
        )}
      </div>
    </section>
  );
}

/** < 768 px: the photo at its own shape with the window on the screen, then the intro below. */
function MobileHero() {
  const box = useRef<HTMLDivElement>(null);
  const setReady = useUI((s) => s.setSceneReady);
  const g = useStage(box, false);
  const time = useIST();
  return (
    <section
      id="home"
      data-nav="home"
      aria-label="Introduction"
      className="relative pb-14 pt-[4.5rem]"
    >
      <div
        ref={box}
        className="relative w-full overflow-hidden"
        style={{ aspectRatio: `${IMG.w} / ${IMG.h}` }}
      >
        <DeskPhoto onLoad={setReady} />
        <div aria-hidden="true">
          <Screen matrix={g.matrix} interactive={false} />
        </div>
        <PowerButton />
      </div>
      <div className="mt-8 px-5">
        <p className="flex flex-wrap items-center gap-x-2 text-[0.95rem] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          <span className="font-semibold text-ink">{profile.status.label}</span>
          <span>
            {profile.location.city}, {time}
          </span>
        </p>
        <h1 className="mt-4 text-hero font-semibold text-ink">{profile.name}</h1>
        <p className="mt-4 text-[1.2rem] leading-snug text-ink/85">{profile.hero.subheadline}</p>
        <p className="mt-3 text-[1.05rem] leading-relaxed text-ink/70">{profile.hero.body}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <HeroButtons />
        </div>
      </div>
    </section>
  );
}

export function Hero() {
  const desktop = useMediaQuery('(min-width: 768px)');
  return desktop ? <DesktopHero /> : <MobileHero />;
}
