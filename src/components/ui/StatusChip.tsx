import type { ProjectStatus } from '@/content/types';

export function StatusChip({ status, note }: { status: ProjectStatus; note?: string }) {
  const live = status === 'Shipped';
  return (
    <span
      className="inline-flex items-center gap-2 rounded-full border border-line px-2.5 py-1 font-display text-[0.875rem] font-semibold text-ink"
      title={note}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${live ? 'bg-accent' : status === 'In progress' ? 'animate-pulse bg-ember' : 'bg-muted'}`}
      />
      {status}
    </span>
  );
}
