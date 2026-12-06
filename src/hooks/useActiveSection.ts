import { useEffect } from 'react';
import { useUI, type SectionId } from '@/store/ui';

/**
 * Active section = the last `[data-nav]` section whose top has passed the viewport's middle.
 * Re-queries on every check so lazily loaded sections are picked up.
 */
export function useActiveSection() {
  const set = useUI((s) => s.setActiveSection);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const mid = window.innerHeight / 2;
      let current: SectionId = 'home';
      document.querySelectorAll<HTMLElement>('[data-nav]').forEach((el) => {
        if (el.getBoundingClientRect().top <= mid) current = el.dataset.nav as SectionId;
      });
      if (useUI.getState().activeSection !== current) set(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    check();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [set]);
}
