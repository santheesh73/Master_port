import { lazy, Suspense, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { TopBar } from '@/components/nav/TopBar';
import { PillNav } from '@/components/nav/PillNav';
import { CommandPalette } from '@/components/palette/CommandPalette';
import { Toasts } from '@/components/ui/Toasts';
import { Loader } from '@/components/loader/Loader';
import { Hero } from '@/sections/Hero/Hero';
import { About } from '@/sections/About/About';
import { Stats } from '@/sections/Stats/Stats';
import { Work } from '@/sections/Work/Work';
import { Footer } from '@/sections/Footer/Footer';
import { useLenis } from '@/hooks/useLenis';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useUI } from '@/store/ui';
import { profile } from '@/content';

const Lab = lazy(() => import('@/sections/Lab/Lab').then((m) => ({ default: m.Lab })));
const AgentRun = lazy(() => import('@/game/AgentRun'));
const PowerMenu = lazy(() => import('@/sections/Power/PowerMenu'));
const DossierReader = lazy(() => import('@/sections/Dossier/DossierReader'));
const Contact = lazy(() =>
  import('@/sections/Contact/Contact').then((m) => ({ default: m.Contact })),
);
const Journey = lazy(() =>
  import('@/sections/Journey/Journey').then((m) => ({ default: m.Journey })),
);

export function HomePage() {
  const reduced = useReducedMotion();
  const theme = useUI((s) => s.theme);
  const sceneReady = useUI((s) => s.sceneReady);
  const gameOn = useUI((s) => s.gameOn);
  const readerOpen = useUI((s) => s.readerOpen);
  const powerOff = useUI((s) => s.powerOff);
  useLenis(!reduced);
  useActiveSection();
  useEffect(() => {
    document.documentElement.dataset.ready = '1';
  }, []);

  return (
    <>
      <Helmet>
        <title>{`${profile.name} · AI Software Engineer`}</title>
        <meta name="theme-color" content={theme === 'dark' ? '#121416' : '#F3F4F2'} />
      </Helmet>
      <a
        href="#main"
        className="sr-only-focusable fixed left-4 top-4 z-[130] rounded-full bg-accent-ink px-4 py-2 font-display font-medium text-xs text-on-accent"
      >
        Skip to content
      </a>
      <Loader ready={sceneReady} />
      <TopBar />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <About />
        <Work />
        <Stats />
        <Suspense fallback={<div className="min-h-screen" />}>
          <Lab />
          <Journey />
          <Contact />
        </Suspense>
      </main>
      <Footer />
      <PillNav />
      <CommandPalette />
      <Toasts />
      {readerOpen && (
        <Suspense fallback={null}>
          <DossierReader />
        </Suspense>
      )}
      {powerOff && (
        <Suspense fallback={null}>
          <PowerMenu />
        </Suspense>
      )}
      {gameOn && (
        <Suspense fallback={null}>
          <AgentRun />
        </Suspense>
      )}
    </>
  );
}
