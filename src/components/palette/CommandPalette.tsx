import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useUI } from '@/store/ui';
import { play } from '@/lib/sound';
import { buildCommands, filterCommands } from './commands';

export function CommandPalette() {
  const open = useUI((s) => s.paletteOpen);
  const setOpen = useUI((s) => s.setPaletteOpen);
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const cmds = useMemo(() => (open ? buildCommands() : []), [open]);
  const list = filterCommands(cmds, q);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!useUI.getState().paletteOpen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  useEffect(() => {
    if (open) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      setQ('');
      setIdx(0);
      requestAnimationFrame(() => inputRef.current?.focus());
      play('pop');
    } else {
      returnFocus.current?.focus?.();
    }
  }, [open]);

  const run = (i: number) => {
    const c = list[i];
    if (!c) return;
    setOpen(false);
    play('tick');
    // let the dialog close (and focus return) before scrolling
    setTimeout(c.run, 60);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIdx((i) => (i + 1) % Math.max(1, list.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIdx((i) => (i - 1 + list.length) % Math.max(1, list.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(idx);
    } else if (e.key === 'Tab') {
      e.preventDefault(); // keep focus inside the dialog
    }
  };

  let lastGroup = '';
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center bg-bg/70 px-4 pt-[14vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            className="panel w-full max-w-xl overflow-hidden shadow-2xl"
            initial={{ y: 16, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            onKeyDown={onKeyDown}
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <span className="font-mono text-accent-ink" aria-hidden="true">
                ›
              </span>
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setIdx(0);
                }}
                placeholder="Type a command or search…"
                className="h-14 w-full bg-transparent font-mono text-sm text-ink placeholder:text-muted focus:outline-none"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-activedescendant={list[idx] ? `cmd-${list[idx].id}` : undefined}
                aria-label="Search commands"
              />
              <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[0.65rem] text-muted">
                esc
              </kbd>
            </div>
            <ul
              id="palette-list"
              role="listbox"
              className="max-h-[50vh] overflow-y-auto p-2"
              data-lenis-prevent
            >
              {list.length === 0 && (
                <li className="px-3 py-6 text-center font-mono text-sm text-muted">
                  command not found: {q}
                </li>
              )}
              {list.map((c, i) => {
                const header = c.group !== lastGroup;
                lastGroup = c.group;
                return (
                  <li key={c.id} role="presentation">
                    {header && (
                      <p className="eyebrow px-3 pb-1 pt-3 !text-[0.62rem] !text-muted">
                        {c.group}
                      </p>
                    )}
                    <div
                      id={`cmd-${c.id}`}
                      role="option"
                      aria-selected={i === idx}
                      onMouseMove={() => setIdx(i)}
                      onClick={() => run(i)}
                      className={`flex cursor-pointer items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-sm ${i === idx ? 'bg-raised text-ink' : 'text-muted'}`}
                    >
                      <span>{c.label}</span>
                      {c.hint && (
                        <span className="truncate font-mono text-[0.7rem] text-muted">
                          {c.hint}
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
