import * as THREE from 'three';

export function canvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return { texture: t, canvas: c, ctx };
}

/** Seeded PRNG so the skyline is the same on every visit. */
export function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export function drawCity(ctx: CanvasRenderingContext2D, w: number, h: number, night: boolean) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  if (night) {
    g.addColorStop(0, '#03050c');
    g.addColorStop(0.7, '#0b1530');
    g.addColorStop(1, '#13233f');
  } else {
    g.addColorStop(0, '#bcd6e6');
    g.addColorStop(0.75, '#f3e6cf');
    g.addColorStop(1, '#f6dcb6');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const r = rng(73);
  if (night) {
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(232,236,245,${0.2 + r() * 0.5})`;
      ctx.fillRect(r() * w, r() * h * 0.45, 1.5, 1.5);
    }
  } else {
    ctx.fillStyle = 'rgba(255,244,220,0.9)';
    ctx.beginPath();
    ctx.arc(w * 0.78, h * 0.22, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  // two layers of buildings
  for (const layer of [0, 1]) {
    let x = -10;
    while (x < w) {
      const bw = 26 + r() * 50;
      const bh = h * (layer ? 0.22 + r() * 0.3 : 0.35 + r() * 0.35);
      const y = h - bh;
      ctx.fillStyle = night ? (layer ? '#0d1730' : '#081022') : layer ? '#9fb2bf' : '#7f93a3';
      ctx.fillRect(x, y, bw, bh);
      if (night) {
        for (let wy = y + 8; wy < h - 6; wy += 9) {
          for (let wx = x + 5; wx < x + bw - 5; wx += 8) {
            const p = r();
            if (p > 0.72) {
              ctx.fillStyle = p > 0.96 ? '#2ee6c5' : p > 0.92 ? '#ff8a3d' : '#ffd9a0';
              ctx.globalAlpha = 0.5 + r() * 0.5;
              ctx.fillRect(wx, wy, 3.5, 4);
              ctx.globalAlpha = 1;
            }
          }
        }
      }
      x += bw + 2 + r() * 6;
    }
  }
}
