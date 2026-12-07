import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useUI, type SectionId } from '@/store/ui';
import { useIST } from '@/hooks/useIST';
import { scrollToId, scrollToY } from '@/lib/scroll';
import { play } from '@/lib/sound';

const ITEMS: { id: SectionId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'work', label: 'Work' },
  { id: 'lab', label: 'Lab' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
];

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

export function PillNav() {
  const active = useUI((s) => s.activeSection);
  const sound = useUI((s) => s.sound);
  const toggleSound = useUI((s) => s.toggleSound);
  const openPalette = useUI((s) => s.setPaletteOpen);
  const time = useIST();
  const [hidden, setHidden] = useState(false);

  // hide while scrolling down, show on any scroll up and near the end of the page
  useEffect(() => {
    let lastY = window.scrollY;
    let travel = 0;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (Math.sign(dy) !== Math.sign(travel)) travel = 0;
      travel += dy;
      const nearEnd = y + window.innerHeight > document.documentElement.scrollHeight - 160;
      if (y < 300 || nearEnd || travel < -6) setHidden(false);
      else if (travel > 24) setHidden(true);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.nav
      aria-label="Primary"
      data-hidden={hidden ? '1' : undefined}
      initial={false}
      animate={{ y: hidden ? 120 : 0, opacity: hidden ? 0 : 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
      onFocusCapture={() => setHidden(false)}
      className="pointer-events-none fixed inset-x-0 bottom-3 z-50 flex justify-center px-2 md:bottom-6"
    >
      <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-line/80 bg-surface/80 p-1.5 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.6)] backdrop-blur-xl">
        <ul className="flex items-center">
          {ITEMS.map((it) => {
            const on = active === it.id;
            return (
              <li key={it.id}>
                <a
                  href={`#${it.id}`}
                  aria-current={on ? 'location' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    play('tick');
                    if (it.id === 'home') scrollToY(0);
                    else scrollToId(it.id);
                  }}
                  className={`relative block rounded-full px-2.5 py-2 font-mono text-[0.68rem] uppercase tracking-[0.12em] transition-colors sm:px-3.5 sm:text-[0.72rem] ${on ? 'text-on-accent' : 'text-muted hover:text-ink'}`}
                >
                  {on && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-accent-ink"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{it.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
        <span className="mx-1 hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
        <span
          className="hidden items-center gap-2 px-2 font-mono text-[0.72rem] text-muted lg:flex"
          aria-label={`Local time in Coimbatore: ${time}`}
        >
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          {time} IST
        </span>
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={sound}
          aria-label={sound ? 'Mute sound effects' : 'Enable sound effects'}
          className="hidden h-9 w-9 place-items-center rounded-full text-muted hover:text-ink sm:grid"
          data-cursor="sound"
        >
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 9v6h4l5 4V5L8 9H4z" />
            {sound ? (
              <path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" />
            ) : (
              <path d="M17 9l5 6M22 9l-5 6" />
            )}
          </svg>
        </button>
        <button
          type="button"
          onClick={() => openPalette(true)}
          className="hidden rounded-full border border-line px-2.5 py-1.5 font-mono text-[0.68rem] text-muted hover:border-accent hover:text-ink md:block"
          aria-label={`${isMac ? '⌘K' : 'Ctrl K'} — open command palette`}
          aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
        >
          {isMac ? '⌘K' : 'Ctrl K'}
        </button>
      </div>
    </motion.nav>
  );
}
