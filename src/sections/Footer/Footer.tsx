import { profile } from '@/content';
import { Signature } from '@/components/ui/Signature';
import { scrollToY } from '@/lib/scroll';

const built = new Date(__BUILD_TIME__).toLocaleDateString('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: profile.location.timezone,
});

export function Footer() {
  return (
    <footer className="relative border-t border-line px-5 pb-28 pt-14 md:px-10 md:pb-32">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-md">
          <Signature className="h-14 w-auto text-ink" draw={false} />
          <p className="mt-4 text-muted">{profile.footer.signoff}</p>
        </div>
        <div className="flex flex-col gap-4 md:items-end">
          <ul className="flex gap-5 font-display text-[0.875rem] font-semibold">
            <li>
              <a
                href={profile.links.github}
                target="_blank"
                rel="noopener"
                className="text-ink hover:text-accent-ink"
              >
                GitHub ↗
              </a>
            </li>
            <li>
              <a
                href={profile.links.linkedin}
                target="_blank"
                rel="noopener"
                className="text-ink hover:text-accent-ink"
              >
                LinkedIn ↗
              </a>
            </li>
            <li>
              <a href={`mailto:${profile.email}`} className="text-ink hover:text-accent-ink">
                Email
              </a>
            </li>
          </ul>
          <p className="font-display font-medium text-[0.68rem] text-muted">
            {profile.footer.copyright} · Last updated <time dateTime={__BUILD_TIME__}>{built}</time>
          </p>
          <button
            type="button"
            onClick={() => scrollToY(0)}
            className="btn-ghost self-start md:self-end"
          >
            Back to top <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
