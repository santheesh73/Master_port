import { useEffect, useState } from 'react';
import { Signature } from '@/components/ui/Signature';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { profile } from '@/content';
import { scrollToY } from '@/lib/scroll';

/**
 * Fixed top bar. At the top of the page it is a full-width bar fading from solid to transparent;
 * after 80 px of scroll it condenses into a blurred glass pill so it never collides with headings.
 */
export function TopBar() {
  const [glass, setGlass] = useState(false);
  useEffect(() => {
    const on = () => setGlass(window.scrollY > 80);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <header
      data-glass={glass ? '1' : undefined}
      className={`pointer-events-none fixed inset-x-0 top-0 z-40 transition-[padding] duration-500 ease-out ${glass ? 'px-3 pt-3 md:px-6 md:pt-4' : 'px-0 pt-0'}`}
    >
      <div
        className={`mx-auto flex items-center justify-between transition-all duration-500 ease-out ${
          glass
            ? 'pointer-events-auto max-w-7xl rounded-full border border-line/70 bg-surface/70 px-4 py-2 shadow-[0_16px_40px_-24px_rgb(0_0_0/0.6)] backdrop-blur-xl md:px-5'
            : 'max-w-none border border-transparent bg-[linear-gradient(rgb(var(--bg))_0%,rgb(var(--bg)/0.85)_55%,rgb(var(--bg)/0))] px-5 py-4 md:px-10 md:py-6'
        }`}
      >
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            scrollToY(0);
          }}
          className="pointer-events-auto text-ink"
          aria-label={`${profile.name} — back to top`}
          data-cursor="home"
        >
          <Signature
            className={`w-auto transition-[height] duration-500 ${glass ? 'h-8 md:h-9' : 'h-9 md:h-11'}`}
          />
        </a>
        <div className="pointer-events-auto flex items-center gap-2 md:gap-3">
          <ThemeToggle />
          <a
            href={profile.resumePath}
            target="_blank"
            rel="noopener"
            className={`btn-ghost backdrop-blur-md ${glass ? '!py-2' : 'bg-bg/60'}`}
            data-cursor="open"
          >
            Résumé
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </header>
  );
}
