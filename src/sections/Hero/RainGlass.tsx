import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/**
 * Rain on the window in front of the lab. Two stacked canvases:
 *  - fog: low-res condensation that slowly returns; the pointer (or a finger) wipes it clear
 *  - drops: beads stuck to the glass plus a few drops that run down and cut a clear trail
 * Pointer events pass through to the 3D scene; the wipe listens on window.
 */
type Runner = {
  x: number;
  y: number;
  r: number;
  v: number;
  wobble: number;
  trail: { x: number; y: number }[];
};
type Bead = { x: number; y: number; r: number };

const FOG_SCALE = 0.25; // fog canvas resolution relative to CSS px
const MAX_RUNNERS = 7;

function readGlass(): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--glass').trim();
  return v ? `rgb(${v.split(/\s+/).join(',')})` : 'rgb(230,238,242)';
}

function makeBeads(w: number, h: number): Bead[] {
  const n = Math.round((w * h) / 18000);
  return Array.from({ length: n }, () => {
    const big = Math.random() < 0.12;
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      r: big ? 3.6 + Math.random() * 3.4 : 1.1 + Math.random() * 2,
    };
  });
}

let lens = 'rgba(10,16,22,0.32)';
let rim = 'rgba(230,238,242,0.5)';
function setInk(dark: boolean) {
  lens = dark ? 'rgba(10,16,22,0.32)' : 'rgba(255,255,255,0.45)';
  rim = dark ? 'rgba(230,238,242,0.5)' : 'rgba(40,60,75,0.35)';
}
const isDark = () => document.documentElement.getAttribute('data-theme') !== 'light';

function drawDrop(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  // a water bead: dark lower lens, bright rim on the top-left, a tiny specular dot
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 1.15, 0, 0, Math.PI * 2);
  ctx.fillStyle = lens;
  ctx.fill();
  ctx.lineWidth = Math.max(0.6, r * 0.28);
  ctx.strokeStyle = rim;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.9, Math.PI * 0.95, Math.PI * 1.6);
  ctx.stroke();
  if (r > 1.4) {
    ctx.fillStyle = 'rgba(255,214,170,0.75)';
    ctx.beginPath();
    ctx.arc(x - r * 0.35, y - r * 0.45, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function RainGlass({ active, className = '' }: { active: boolean; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const fogRef = useRef<HTMLCanvasElement>(null);
  const dropRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = wrap.current;
    const fogC = fogRef.current;
    const dropC = dropRef.current;
    if (!el || !fogC || !dropC) return;
    const fog = fogC.getContext('2d');
    const drop = dropC.getContext('2d');
    if (!fog || !drop) return;

    let w = 0;
    let h = 0;
    let beads: Bead[] = [];
    let beadLayer: HTMLCanvasElement | null = null;
    let glass = readGlass();
    setInk(isDark());
    const runners: Runner[] = [];
    let raf = 0;
    let last = performance.now();
    let lastPt: { x: number; y: number } | null = null;

    const paintBeads = () => {
      beadLayer = document.createElement('canvas');
      beadLayer.width = w;
      beadLayer.height = h;
      const b = beadLayer.getContext('2d');
      if (!b) return;
      for (const d of beads) drawDrop(b, d.x, d.y, d.r);
    };

    const resize = () => {
      const r = el.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      fogC.width = Math.ceil(w * FOG_SCALE);
      fogC.height = Math.ceil(h * FOG_SCALE);
      dropC.width = w;
      dropC.height = h;
      fog.fillStyle = glass;
      fog.fillRect(0, 0, fogC.width, fogC.height);
      beads = makeBeads(w, h);
      paintBeads();
      render(0);
    };

    const clearFog = (x: number, y: number, r: number) => {
      fog.globalCompositeOperation = 'destination-out';
      const g = fog.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.6, 'rgba(0,0,0,0.85)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      fog.fillStyle = g;
      fog.beginPath();
      fog.arc(x, y, r, 0, Math.PI * 2);
      fog.fill();
      fog.globalCompositeOperation = 'source-over';
    };

    const wipe = (px: number, py: number) => {
      const s = FOG_SCALE;
      const from = lastPt ?? { x: px, y: py };
      const dist = Math.hypot(px - from.x, py - from.y);
      const steps = Math.max(1, Math.ceil(dist / 14));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        clearFog((from.x + (px - from.x) * t) * s, (from.y + (py - from.y) * t) * s, 46 * s);
      }
      // beads under the cloth are wiped off too
      beads = beads.filter((b) => (b.x - px) ** 2 + (b.y - py) ** 2 > 40 * 40);
      lastPt = { x: px, y: py };
      if (reduced) {
        paintBeads();
        render(0);
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) {
        lastPt = null;
        return;
      }
      wipe(x, y);
    };
    const onLeave = () => (lastPt = null);

    const render = (dt: number) => {
      // condensation slowly returns
      if (dt > 0) {
        fog.globalAlpha = Math.min(1, dt * 0.00018);
        fog.fillStyle = glass;
        fog.fillRect(0, 0, fogC.width, fogC.height);
        fog.globalAlpha = 1;
      }
      drop.clearRect(0, 0, w, h);
      if (beadLayer) drop.drawImage(beadLayer, 0, 0);
      for (const d of runners) {
        if (d.trail.length > 1) {
          drop.lineCap = 'round';
          drop.strokeStyle = 'rgba(230,238,242,0.14)';
          drop.lineWidth = d.r * 0.7;
          drop.beginPath();
          drop.moveTo(d.trail[0]!.x, d.trail[0]!.y);
          for (const p of d.trail) drop.lineTo(p.x, p.y);
          drop.stroke();
        }
        drawDrop(drop, d.x, d.y, d.r);
      }
    };

    const step = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (runners.length < MAX_RUNNERS && Math.random() < dt * 0.0016) {
        runners.push({
          x: Math.random() * w,
          y: -10,
          r: 4 + Math.random() * 3,
          v: 0.05 + Math.random() * 0.12,
          wobble: Math.random() * 10,
          trail: [],
        });
      }
      for (let i = runners.length - 1; i >= 0; i--) {
        const d = runners[i]!;
        // stick-slip: drops stall, then lurch
        const surge = Math.sin(now * 0.004 + d.wobble) > 0.2 ? 1 : 0.15;
        d.y += d.v * dt * surge;
        d.x += Math.sin(now * 0.002 + d.wobble) * 0.06;
        d.trail.push({ x: d.x, y: d.y });
        if (d.trail.length > 26) d.trail.shift();
        clearFog(d.x * FOG_SCALE, d.y * FOG_SCALE, d.r * 0.8 * FOG_SCALE + 0.5);
        // swallow beads in the path
        beads = beads.filter((b) => {
          const hit = Math.abs(b.x - d.x) < d.r + b.r && Math.abs(b.y - d.y) < d.r + b.r;
          if (hit) d.r = Math.min(8, d.r + b.r * 0.06);
          return !hit;
        });
        if (d.y > h + 12) runners.splice(i, 1);
      }
      if (beadLayer && Math.random() < dt * 0.0008) paintBeads();
      // fresh beads land
      if (Math.random() < dt * 0.01) {
        beads.push({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 2.2 });
        if (beadLayer) {
          const b = beadLayer.getContext('2d');
          const nb = beads[beads.length - 1]!;
          if (b) drawDrop(b, nb.x, nb.y, nb.r);
        }
      }
      render(dt);
      raf = requestAnimationFrame(step);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const mo = new MutationObserver(() => {
      glass = readGlass();
      setInk(isDark());
      paintBeads();
      render(0);
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    if (active && !reduced) {
      last = performance.now();
      raf = requestAnimationFrame(step);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [active, reduced]);

  return (
    <div
      ref={wrap}
      aria-hidden="true"
      data-rain-glass
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <canvas
        data-rain
        ref={fogRef}
        className="absolute inset-0 h-full w-full opacity-[0.16] blur-[2px] dark:opacity-[0.16]"
      />
      <canvas data-rain ref={dropRef} className="absolute inset-0 h-full w-full opacity-90" />
    </div>
  );
}
