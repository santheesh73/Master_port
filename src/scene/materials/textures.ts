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
    // atmospheric depth between the layers
    if (!layer) {
      const haze = ctx.createLinearGradient(0, h * 0.4, 0, h);
      haze.addColorStop(0, night ? 'rgba(20,40,80,0)' : 'rgba(255,255,255,0)');
      haze.addColorStop(1, night ? 'rgba(46,90,140,0.35)' : 'rgba(255,250,240,0.45)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, w, h);
    }
  }
  if (night) {
    // out-of-focus street lights (bokeh) in the foreground
    for (let i = 0; i < 26; i++) {
      const x = r() * w;
      const y = h * (0.62 + r() * 0.38);
      const rad = 6 + r() * 16;
      const col = r() > 0.7 ? '255,138,61' : r() > 0.5 ? '46,230,197' : '255,217,160';
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, `rgba(${col},0.55)`);
      g.addColorStop(0.7, `rgba(${col},0.25)`);
      g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Repeating texture helper. */
export function tiled(t: THREE.Texture, rx: number, ry: number) {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  return t;
}

/** Greyscale plank grain; tinted by the material colour so it relights with the theme. */
export function drawWood(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const r = rng(5);
  ctx.fillStyle = '#d8d8d8';
  ctx.fillRect(0, 0, w, h);
  const planks = 4;
  for (let p = 0; p < planks; p++) {
    const y0 = (p * h) / planks;
    const ph = h / planks;
    ctx.fillStyle = `rgba(255,255,255,${0.05 + r() * 0.12})`;
    ctx.fillRect(0, y0, w, ph);
    for (let i = 0; i < 46; i++) {
      const y = y0 + r() * ph;
      ctx.strokeStyle = `rgba(60,40,20,${0.05 + r() * 0.12})`;
      ctx.lineWidth = 0.6 + r() * 1.6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.012 + i) * (1 + r() * 2.5));
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(40,25,10,0.35)';
    ctx.fillRect(0, y0, w, 1.5);
  }
}

/** Wall with tall, subtle panels and a skirting board along the bottom. */
export function drawWallPanels(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#e4e4e4';
  ctx.fillRect(0, 0, w, h);
  const cols = 4;
  for (let i = 0; i < cols; i++) {
    const x = (i * w) / cols;
    const pw = w / cols;
    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    ctx.fillRect(x + 10, 18, pw - 20, h - 64);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x + 10, 18, pw - 20, 2);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(x + 10, h - 48, pw - 20, 2);
    ctx.fillRect(x, 0, 2, h);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(0, h - 30, w, 30);
}

/** Rug with the kolam dot motif. */
export function drawRug(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#b4b4b4';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, w - 64, h - 64);
  const gap = 42;
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let y = 64; y < h - 50; y += gap)
    for (let x = 64; x < w - 50; x += gap) {
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  // woven loops around alternate dots, kolam style
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2.5;
  const hh = gap / 2;
  for (let y = 64, r = 0; y < h - 50; y += gap, r++)
    for (let x = 64, c = 0; x < w - 50; x += gap, c++) {
      if ((r + c) % 2) continue;
      ctx.beginPath();
      ctx.moveTo(x, y - hh);
      ctx.quadraticCurveTo(x + hh, y - hh, x + hh, y);
      ctx.quadraticCurveTo(x + hh, y + hh, x, y + hh);
      ctx.quadraticCurveTo(x - hh, y + hh, x - hh, y);
      ctx.quadraticCurveTo(x - hh, y - hh, x, y - hh);
      ctx.stroke();
    }
}

/** Soft radial blob for baked contact shadows / light pools. */
export function drawBlob(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.45)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** Rounded-rectangle soft shadow (for the desk footprint). */
export function drawSoftRect(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.filter = 'blur(18px)';
  ctx.fillStyle = 'rgba(0,0,0,0.9)';
  ctx.fillRect(48, 40, w - 96, h - 80);
  ctx.filter = 'none';
}

/** White soft dot (steam, bokeh, light sprites). */
export function drawSoftDot(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** Sunlight through blinds: warm stripes falling on the floor (day only). */
export function drawBlindLight(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.filter = 'blur(6px)';
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = 'rgba(255,236,196,0.9)';
    ctx.fillRect(20, 20 + i * (h / 9.5), w - 40, h / 19);
  }
  ctx.filter = 'none';
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(0.15, 'rgba(0,0,0,0)');
  g.addColorStop(0.85, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';
}

/** Vertical gradient beam for fake volumetric light shafts. */
export function drawBeam(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const s = ctx.createLinearGradient(0, 0, w, 0);
  s.addColorStop(0, 'rgba(0,0,0,1)');
  s.addColorStop(0.3, 'rgba(0,0,0,0)');
  s.addColorStop(0.7, 'rgba(0,0,0,0)');
  s.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = s;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';
}
