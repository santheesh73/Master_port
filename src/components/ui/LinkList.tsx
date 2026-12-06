import type { Link } from '@/content/types';
import { isTodo } from '@/content';

/** Renders content links; TODO placeholders become a muted "coming soon" label, never a dead link. */
export function LinkList({ links }: { links: Link[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {links.map((l) =>
        isTodo(l.href) ? (
          <li key={l.label}>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-line px-3.5 py-2 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-muted">
              {l.label} · soon
            </span>
          </li>
        ) : (
          <li key={l.label}>
            <a
              href={l.href}
              target={l.href.startsWith('http') ? '_blank' : undefined}
              rel="noopener"
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink transition-colors hover:border-accent hover:text-accent-ink"
            >
              {l.label} <span aria-hidden="true">↗</span>
            </a>
          </li>
        ),
      )}
    </ul>
  );
}
