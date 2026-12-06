import type { LabItem } from '@/content/types';
import { github } from '@/content';
import { LinkList } from '@/components/ui/LinkList';

const rel = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
function ago(iso: string) {
  const days = Math.round((new Date(iso).getTime() - Date.now()) / 86_400_000);
  if (Math.abs(days) < 31) return rel.format(days, 'day');
  return rel.format(Math.round(days / 30), 'month');
}

function Cover({ item }: { item: LabItem }) {
  const term = item.cover.kind === 'terminal';
  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-line bg-[#060a16] p-4 font-mono text-[0.72rem] leading-relaxed"
      aria-hidden="true"
    >
      <div className="mb-3 flex items-center gap-1.5">
        <span className="h-2 w-2 rounded-full bg-[#ff8a3d]" />
        <span className="h-2 w-2 rounded-full bg-[#3a4563]" />
        <span className="h-2 w-2 rounded-full bg-[#2ee6c5]" />
        <span className="ml-2 text-[0.62rem] text-[#6f7891]">{term ? 'zsh' : `${item.id}.md`}</span>
      </div>
      {item.cover.lines.map((l, i) => (
        <p
          key={i}
          className={`whitespace-pre ${l.includes('✓') || i === item.cover.lines.length - 1 ? 'text-[#2ee6c5]' : l.includes('✗') ? 'text-[#ff8a3d]' : 'text-[#c9d1e6]'}`}
        >
          {l}
        </p>
      ))}
      <span className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(46,230,197,0.04)_0_1px,transparent_1px_4px)]" />
    </div>
  );
}

export function LabCard({ item, index, total }: { item: LabItem; index: number; total: number }) {
  const meta = item.repo ? github.repos[item.repo] : undefined;
  return (
    <article
      className="panel flex w-[min(86vw,25rem)] shrink-0 snap-start flex-col gap-5 p-5 md:p-6"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}: ${item.name}`}
    >
      <Cover item={item} />
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow !text-[0.66rem]">{item.eyebrow}</p>
        {item.soloBuild && (
          <span className="shrink-0 rounded-full bg-ember/15 px-2 py-0.5 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ember-ink">
            Solo build
          </span>
        )}
      </div>
      <h3 className="font-display text-2xl font-extrabold text-ink">{item.name}</h3>
      <p className="text-sm leading-relaxed text-muted">{item.oneLiner}</p>
      <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
        {item.tags.map((t) => (
          <li key={t} className="rounded-md bg-raised px-2 py-1 font-mono text-[0.66rem] text-ink">
            {t}
          </li>
        ))}
      </ul>
      {meta && (
        <p className="font-mono text-[0.68rem] text-muted">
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
