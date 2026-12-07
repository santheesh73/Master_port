import { useUI } from '@/store/ui';
import { play } from '@/lib/sound';

/**
 * The interaction hint doubles as keyboard/touch-friendly controls for every scene interaction.
 */
export function SceneControls({
  interactive,
  align = 'end',
}: {
  interactive: boolean;
  align?: 'start' | 'end';
}) {
  const ui = useUI;
  const items: { label: string; run: () => void; verb: string }[] = [
    { label: 'click the screen', verb: 'run', run: () => ui.getState().runAgent() },
    { label: 'grab the arm', verb: 'grab', run: () => ui.getState().trigger('arm') },
    {
      label: 'pull the lever',
      verb: 'pull',
      run: () => {
        ui.getState().toggleTheme();
        play('clunk');
      },
    },
    { label: 'drag the mug', verb: 'drag', run: () => ui.getState().trigger('mug') },
  ];
  return (
    <div
      className={`flex flex-wrap items-center gap-x-1 gap-y-0.5 font-mono text-[0.7rem] tracking-[0.1em] text-muted ${align === 'end' ? 'justify-end rounded-2xl border border-line/70 bg-bg/75 px-2.5 py-1 backdrop-blur-md' : 'justify-start'}`}
    >
      {items.map((it, i) => (
        <span key={it.label} className="flex items-center">
          {i > 0 && (
            <span aria-hidden="true" className="px-1">
              ·
            </span>
          )}
          {interactive ? (
            <button
              type="button"
              onClick={it.run}
              className="rounded px-1 py-1 hover:text-accent-ink"
              data-cursor={it.verb}
            >
              {it.label}
            </button>
          ) : (
            <span className="px-1">{it.label}</span>
          )}
        </span>
      ))}
      {interactive && (
        <>
          <span aria-hidden="true" className="px-1">
            ·
          </span>
          <button
            type="button"
            onClick={() => ui.getState().trigger('fan')}
            className="rounded px-1 py-1 hover:text-accent-ink"
            data-cursor="spin"
          >
            spin the server
          </button>
          <span aria-hidden="true" className="px-1">
            ·
          </span>
          <button
            type="button"
            onClick={() => ui.getState().togglePower(true)}
            className="rounded px-1 py-1 hover:text-accent-ink"
            data-cursor="power"
          >
            press power
          </button>
          <span aria-hidden="true" className="px-1">
            ·
          </span>
          <button
            type="button"
            onClick={() => ui.getState().setGameOn(true)}
            className="rounded px-1 py-1 text-accent-ink hover:text-ink"
            data-cursor="play"
          >
            play agent run ▸
          </button>
        </>
      )}
    </div>
  );
}
