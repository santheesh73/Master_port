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
      className={`flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[0.85rem] text-muted ${align === 'end' ? 'justify-end rounded-xl bg-bg/70 px-3 py-1 backdrop-blur-md' : 'justify-start'}`}
    >
      <span className="text-ink/80">Try it:</span>
      {items.map((it) => (
        <span key={it.label} className="flex items-center">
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
          <button
            type="button"
            onClick={() => ui.getState().trigger('fan')}
            className="rounded px-1 py-1 hover:text-accent-ink"
            data-cursor="spin"
          >
            spin the server
          </button>
          <button
            type="button"
            onClick={() => ui.getState().togglePower(true)}
            className="rounded px-1 py-1 hover:text-accent-ink"
            data-cursor="power"
          >
            press power
          </button>
          <button
            type="button"
            onClick={() => ui.getState().setGameOn(true)}
            className="rounded px-1 py-1 text-accent-ink hover:text-ink"
            data-cursor="play"
          >
            play Agent Run
          </button>
        </>
      )}
    </div>
  );
}
