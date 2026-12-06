import { Signature } from '@/components/ui/Signature';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { profile } from '@/content';
import { scrollToY } from '@/lib/scroll';

export function TopBar() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between bg-[linear-gradient(rgb(var(--bg)/0.85),rgb(var(--bg)/0))] px-5 py-4 md:px-10 md:py-6">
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
        <Signature className="h-9 w-auto md:h-11" />
      </a>
      <div className="pointer-events-auto flex items-center gap-3">
        <ThemeToggle />
        <a
          href={profile.resumePath}
          target="_blank"
          rel="noopener"
          className="btn-ghost bg-bg/60 backdrop-blur-md"
          data-cursor="open"
        >
          Résumé
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </header>
  );
}
