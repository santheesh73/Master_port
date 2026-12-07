import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useUI } from '@/store/ui';
import { getLenis, scrollToId } from '@/lib/scroll';
import { play } from '@/lib/sound';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import {
  advance,
  LEVELS,
  newGame,
  readBest,
  saveBest,
  VIEW,
  type Game,
  type Input,
} from './engine';
import { drawGame } from './draw';

const SCALE = 3;

interface Hud {
  lives: number;
  tokens: number;
  time: number;
  level: number;
  status: Game['status'];
}

const hudOf = (g: Game): Hud => ({
  lives: g.lives,
  tokens: g.tokens,
  time: g.time,
  level: g.level,
  status: g.status,
});

/** Agent Run: a three-level platformer played on the lab terminal. Lazy-loaded. */
export default function AgentRun() {
  const setGameOn = useUI((s) => s.setGameOn);
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const game = useRef<Game>(newGame(Date.now() % 1e6));
  const input = useRef<Input>({ left: false, right: false, jump: false });
  const [hud, setHud] = useState<Hud>(() => hudOf(game.current));
  const [best, setBest] = useState<number | null>(() => readBest());
  // the camera eases into the monitor first, then the screen takes over
  const [shown, setShown] = useState(reduced);

  const close = useCallback(() => setGameOn(false), [setGameOn]);
  const restart = useCallback(() => {
    game.current = newGame(Date.now() % 1e6);
    game.current.status = 'play';
    input.current.jump = true; // the Space that restarted shouldn't also jump
    game.current.jumpHeld = true;
    setHud(hudOf(game.current));
  }, []);

  // lock scroll, remember focus, restore both on exit
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    const y = window.scrollY;
    const lenis = getLenis();
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    root.current?.focus();
    const t = window.setTimeout(() => setShown(true), 650);
    return () => {
      window.clearTimeout(t);
      document.documentElement.style.overflow = '';
      lenis?.start();
      window.scrollTo(0, y);
      back?.focus?.({ preventScroll: true });
    };
  }, []);

  // keyboard
  useEffect(() => {
    const set = (e: KeyboardEvent, down: boolean) => {
      const k = e.key;
      const i = input.current;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') i.left = down;
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') i.right = down;
      else if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') {
        i.jump = down;
        const st = game.current.status;
        if (down && (st === 'lost' || st === 'won') && !e.repeat) restart();
      } else if (k === 'Escape' && down) {
        e.preventDefault();
        close();
        return;
      } else return;
      e.preventDefault();
      e.stopPropagation();
    };
    const dn = (e: KeyboardEvent) => set(e, true);
    const up = (e: KeyboardEvent) => set(e, false);
    window.addEventListener('keydown', dn, true);
    window.addEventListener('keyup', up, true);
    const blur = () => Object.assign(input.current, { left: false, right: false, jump: false });
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', dn, true);
      window.removeEventListener('keyup', up, true);
      window.removeEventListener('blur', blur);
    };
  }, [close, restart]);

  // fixed-timestep loop; pauses while the tab is hidden
  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    c.width = VIEW.w * SCALE;
    c.height = VIEW.h * SCALE;
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    const acc = { t: 0 };
    let last = performance.now();
    let raf = 0;
    let lastHud = '';
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = (now - last) / 1000;
      last = now;
      if (document.hidden) return;
      const g = game.current;
      advance(g, input.current, dt, acc);
      for (const ev of g.events) {
        if (ev === 'token') play('pop');
        else if (ev === 'hit') play('clunk');
        else if (ev === 'jump') play('tick');
        else if (ev === 'level') play('whoosh');
        else if (ev === 'won') {
          play('success');
          setBest(saveBest(Math.round(g.time * 10) / 10));
        }
      }
      g.events.length = 0;
      drawGame(ctx, g, now / 1000);
      const key = `${g.lives}|${g.tokens}|${Math.floor(g.time)}|${g.level}|${g.status}`;
      if (key !== lastHud) {
        lastHud = key;
        setHud(hudOf(g));
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const hold = (k: keyof Input) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      input.current[k] = true;
      if (k === 'jump' && (game.current.status === 'lost' || game.current.status === 'won'))
        restart();
    },
    onPointerUp: () => (input.current[k] = false),
    onPointerCancel: () => (input.current[k] = false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  const secs = Math.round(hud.time);
  const finalTime = Math.round(game.current.time);

  return (
    <motion.div
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Agent Run game"
      data-game
      data-status={hud.status}
      className="fixed inset-0 z-[95] grid place-items-center outline-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      data-lenis-prevent
    >
      <motion.div
        className="absolute inset-0 bg-[#03050c]"
        initial={{ opacity: 0 }}
        animate={{ opacity: shown ? 0.94 : 0.25 }}
        transition={{ duration: reduced ? 0 : 0.5 }}
        onMouseDown={close}
        aria-hidden="true"
      />
      <motion.div
        className="relative w-[min(94vw,1180px,calc((100svh-11rem)*384/176))]"
        initial={{ scale: reduced ? 1 : 0.6, opacity: 0 }}
        animate={{ scale: shown ? 1 : 0.6, opacity: shown ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 160, damping: 22 }}
      >
        {/* HUD */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 font-mono text-[0.78rem] text-[#c9d1e6]">
          <p className="flex items-center gap-4" aria-live="polite">
            <span className="text-[#2ee6c5]">
              agent.run ▸ L{hud.level + 1}/{LEVELS.length} {LEVELS[hud.level]!.name}
            </span>
            <span aria-label={`${hud.lives} lives`}>
              <span className="text-[#ff5470]">{'♥'.repeat(Math.max(0, hud.lives))}</span>
              <span className="text-[#3a4563]">{'♥'.repeat(3 - Math.max(0, hud.lives))}</span>
            </span>
            <span>◆ {hud.tokens} tokens</span>
            <span className="tabular-nums">⏱ {secs}s</span>
            {best !== null && <span className="text-[#6f7891]">best {best}s</span>}
          </p>
          <button
            type="button"
            onClick={close}
            className="rounded-full border border-[#3a4563] bg-[#0b1124] px-3.5 py-1.5 text-[0.72rem] uppercase tracking-[0.14em] text-[#e8ecf5] hover:border-[#2ee6c5]"
          >
            Exit · Esc
          </button>
        </div>

        {/* the terminal */}
        <div className="relative overflow-hidden rounded-xl border border-[#1f2944] bg-[#060a16] shadow-[0_0_0_6px_#0b0f1c,0_40px_120px_-30px_rgba(46,230,197,0.35)]">
          <canvas
            ref={canvas}
            className="block aspect-[384/176] w-full [image-rendering:pixelated]"
            aria-label="Agent Run playfield"
            role="img"
          />
          {hud.status === 'ready' && (
            <div className="absolute inset-x-0 bottom-4 text-center font-mono text-[0.78rem] text-[#c9d1e6]">
              <span className="hidden sm:inline">← → / A D to run · Space / ↑ to jump · </span>
              <span className="text-[#2ee6c5]">press Space to start</span>
            </div>
          )}
          {hud.status === 'won' && (
            <div className="absolute inset-0 grid place-items-center bg-[#060a16]/85 p-6 text-center">
              <div>
                <p className="font-display text-2xl font-bold text-[#e8ecf5] md:text-3xl">
                  Task complete in {finalTime} s
                </p>
                <p className="mt-1 font-mono text-[0.75rem] text-[#6f7891]">
                  {hud.tokens} tokens · best {best ?? finalTime} s · Space to run again
                </p>
                <button
                  type="button"
                  onClick={() => {
                    close();
                    window.setTimeout(() => scrollToId('work'), 80);
                  }}
                  className="mt-5 rounded-full bg-[#2ee6c5] px-5 py-2.5 font-mono text-[0.78rem] uppercase tracking-[0.12em] text-[#05070f]"
                >
                  See how I build real agents →
                </button>
              </div>
            </div>
          )}
          {hud.status === 'lost' && (
            <div className="absolute inset-0 grid place-items-center bg-[#060a16]/85 p-6 text-center">
              <div>
                <p className="font-display text-2xl font-bold text-[#ff8a3d] md:text-3xl">
                  Agent failed
                </p>
                <button
                  type="button"
                  onClick={restart}
                  className="mt-4 rounded-full border border-[#ff8a3d] px-5 py-2.5 font-mono text-[0.78rem] uppercase tracking-[0.12em] text-[#ff8a3d]"
                >
                  Retry (Space)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* touch controls */}
        <div className="mt-4 flex items-center justify-between gap-4 [@media(pointer:fine)]:hidden">
          <div className="flex gap-3">
            <button
              type="button"
              aria-label="Run left"
              {...hold('left')}
              className="grid h-16 w-16 touch-none select-none place-items-center rounded-2xl border border-[#3a4563] bg-[#0b1124] text-2xl text-[#e8ecf5] active:bg-[#16203a]"
            >
              ◀
            </button>
            <button
              type="button"
              aria-label="Run right"
              {...hold('right')}
              className="grid h-16 w-16 touch-none select-none place-items-center rounded-2xl border border-[#3a4563] bg-[#0b1124] text-2xl text-[#e8ecf5] active:bg-[#16203a]"
            >
              ▶
            </button>
          </div>
          <button
            type="button"
            aria-label="Jump"
            {...hold('jump')}
            className="grid h-16 w-20 touch-none select-none place-items-center rounded-2xl border border-[#2ee6c5] bg-[#0b1124] text-2xl text-[#2ee6c5] active:bg-[#0f2a2a]"
          >
            ⤒
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
