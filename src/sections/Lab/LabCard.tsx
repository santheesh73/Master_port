import type { LabItem } from '@/content/types';
import { github } from '@/content';
import { LinkList } from '@/components/ui/LinkList';
import { LabCover } from './LabCover';

const rel = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
function ago(iso: string) {
  const days = Math.round((new Date(iso).getTime() - Date.now()) / 86_400_000);
  if (Math.abs(days) < 31) return rel.format(days, 'day');
  return rel.format(Math.round(days / 30), 'month');
}

export function LabCard({ item, index, total }: { item: LabItem; index: number; total: number }) {
  const meta = item.repo ? github.repos[item.repo] : undefined;
  return (
    <article
      className="panel flex w-[min(86vw,25rem)] shrink-0 snap-start flex-col gap-5 p-5 md:p-6"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}: ${item.name}`}
    >
      <LabCover item={item} />
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow !text-[0.85rem]">{item.eyebrow}</p>
        {item.soloBuild && (
          <span className="shrink-0 rounded-full bg-ember/15 px-2 py-0.5 font-display text-[0.8rem] font-semibold text-ember-ink">
            Solo build
          </span>
        )}
      </div>
      <h3 className="font-display text-2xl font-bold text-ink">{item.name}</h3>
      <p className="text-[0.95rem] leading-relaxed text-muted">{item.oneLiner}</p>
      <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
        {item.tags.map((t) => (
          <li
            key={t}
            className="rounded-md bg-raised px-2 py-1 font-display font-medium text-[0.66rem] text-ink"
          >
            {t}
          </li>
        ))}
      </ul>
      {meta && (
        <p className="font-display font-medium text-[0.68rem] text-muted">
          {meta.language && <span>{meta.language} · </span>}★ {meta.stars} · updated{' '}
          {ago(meta.updatedAt)}
        </p>
      )}
      <div className="mt-auto">
        <LinkList links={item.links} />
      </div>
    </article>
  );
}
