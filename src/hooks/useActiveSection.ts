import { useEffect } from 'react';
import { useUI, type SectionId } from '@/store/ui';

/** Tracks which `[data-nav]` section crosses the viewport centre line. */
export function useActiveSection() {
  const set = useUI((s) => s.setActiveSection);
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-nav]'));
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) set(e.target.getAttribute('data-nav') as SectionId);
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [set]);
}
