import { GROUND, LEVELS, VIEW, type Entity, type Game } from './engine';

const C = {
  bg: '#131B23',
  grid: '#0e1630',
  far: '#0b1226',
  ground: '#212C38',
  groundTop: '#FF9F45',
  ink: '#E6EEF2',
  muted: '#8A9AA8',
  teal: '#FF9F45',
  ember: '#FF6B5E',
  violet: '#9b7bff',
  red: '#ff5470',
  paper: '#f4f1ea',
};

/** Pixel sprites drawn from strings — no image assets. */
const SPRITES = {
  agent: [
    '....tttt....',
    '...tttttt...',
    '..tkkkkkkt..',
    '..tkwkkwkt..',
    '..tkkkkkkt..',
    '...tttttt...',
    '.....tt.....',
    '..iiiiiiii..',
    '.iiiiiiiiii.',
    '.ii.iiii.ii.',
    '.ii.iiii.ii.',
    '....iiii....',
    '....i..i....',
    '...ii..ii...',
    '...i....i...',
    '..ii....ii..',
  ],
  blob: [
    '....vvvvv.....',
    '..vvvvvvvvv...',
    '.vvwwvvvwwvv..',
    '.vvwkvvvwkvvv.',
    'vvvvvvvvvvvvv.',
    'vvvvvvvvvvvvvv',
    'vvv.vvvvv.vvvv',
    'vvvvvvvvvvvvvv',
    '.vvvvvvvvvvvv.',
    '.v.vv.vvv.vv..',
    '.v..v..v...v..',
    '..............',
  ],
  letter: [
    'pppppppppppppp',
    'prrpppppppprrp',
    'pprrppppppprrp',
    'pppprrpppprrpp',
    'pppppprrrrpppp',
    'ppppprrpprrppp',
    'pppprrppppprrp',
    'pprrpppppppprr',
    'pppppppppppppp',
    'pppppppppppppp',
    'pppppppppppppp',
    'pppppppppppppp',
  ],
  alert: [
    '.....ee.....',
    '....eeee....',
    '....eeee....',
    '...eekkee...',
    '...eekkee...',
    '..eeekkeee..',
    '..eeekkeee..',
    '.eeeeeeeeee.',
    '.eeeekkeeee.',
    'eeeeeeeeeeee',
    'eeeeeeeeeeee',
    '............',
  ],
};
const PAL: Record<string, string> = {
  t: C.teal,
  k: '#1A242E',
  w: '#ffffff',
  i: '#C3D0D9',
  v: C.violet,
  p: C.paper,
  r: C.red,
  e: C.ember,
};

function sprite(ctx: CanvasRenderingContext2D, rows: string[], x: number, y: number, flip = false) {
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r]!;
    for (let c = 0; c < row.length; c++) {
      const ch = row[flip ? row.length - 1 - c : c]!;
      if (ch === '.') continue;
      ctx.fillStyle = PAL[ch] ?? C.ink;
      ctx.fillRect(Math.round(x + c), Math.round(y + r), 1, 1);
    }
  }
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'K', 'L', 'M', 'R', 'T'];

function drawToken(ctx: CanvasRenderingContext2D, g: Game, e: Entity, x: number, t: number) {
  const bob = Math.round(Math.sin(t * 4 + e.x) * 1.5);
  const y = e.y + bob;
  if (g.def.theme === 'kural') {
    ctx.fillStyle = 'rgba(255,159,69,0.18)';
    ctx.fillRect(x - 1, y - 1, 12, 12);
    ctx.fillStyle = C.teal;
    ctx.font = 'bold 10px "JetBrains Mono", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(LETTERS[e.v % LETTERS.length]!, x + 5, y + 5.5);
    return;
  }
  // a token chip: diamond with a core
  ctx.fillStyle = g.def.theme === 'pulse' ? '#7fffb0' : C.teal;
  for (let i = 0; i < 5; i++) ctx.fillRect(x + 5 - i, y + i, i * 2, 1);
  for (let i = 0; i < 5; i++) ctx.fillRect(x + 1 + i, y + 5 + i, 8 - i * 2, 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + 4, y + 4, 2, 2);
}

function drawWall(ctx: CanvasRenderingContext2D, e: Entity, x: number) {
  ctx.fillStyle = '#3a1420';
  ctx.fillRect(x, e.y, e.w, e.h);
  ctx.fillStyle = C.red;
  for (let r = 0; r < e.h; r += 5) {
    const off = (r / 5) % 2 ? 3 : 0;
    for (let c = -off; c < e.w; c += 6)
      ctx.fillRect(x + Math.max(0, c), e.y + r, Math.min(5, e.w - Math.max(0, c)), 1);
  }
  ctx.fillStyle = C.ink;
  ctx.font = 'bold 7px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('429', x + e.w / 2, e.y - 3);
}

function drawFlag(ctx: CanvasRenderingContext2D, e: Entity, x: number, t: number) {
  ctx.fillStyle = C.muted;
  ctx.fillRect(x, e.y, 2, e.h);
  const wave = Math.round(Math.sin(t * 6) * 1.5);
  ctx.fillStyle = C.teal;
  ctx.fillRect(x + 2, e.y + 2 + wave, 16, 10);
  ctx.fillStyle = '#10171E';
  ctx.font = 'bold 7px ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('✓', x + 7, e.y + 7.5 + wave);
}

export function drawGame(ctx: CanvasRenderingContext2D, g: Game, t: number) {
  const { w, h } = VIEW;
  const cam = Math.round(g.camX);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, w, h);

  // parallax grid + far "server racks"
  ctx.fillStyle = C.grid;
  const gx = -((cam * 0.3) % 24);
  for (let x = gx; x < w; x += 24) ctx.fillRect(Math.round(x), 0, 1, GROUND);
  for (let y = 6; y < GROUND; y += 24) ctx.fillRect(0, y, w, 1);
  ctx.fillStyle = C.far;
  for (let i = 0; i < 14; i++) {
    const bx = Math.round(i * 70 - ((cam * 0.5) % 70));
    const bh = 30 + ((i * 37) % 40);
    ctx.fillRect(bx, GROUND - bh, 34, bh);
    ctx.fillStyle = i % 3 ? '#16304a' : '#2a1b3c';
    ctx.fillRect(bx + 4, GROUND - bh + 6, 2, 2);
    ctx.fillStyle = C.far;
  }

  // ground with gaps
  const def = g.def;
  for (let x = 0; x < w; x++) {
    const wx = x + cam;
    if (wx > def.length || def.gaps.some(([a, b]) => wx > a && wx < a + b)) continue;
    ctx.fillStyle = C.ground;
    ctx.fillRect(x, GROUND, 1, h - GROUND);
    ctx.fillStyle = wx % 8 < 4 ? C.groundTop : '#1f9e88';
    ctx.fillRect(x, GROUND, 1, 1);
  }
  for (const [px, py, pw] of def.platforms) {
    const x = px - cam;
    if (x > w || x + pw < 0) continue;
    ctx.fillStyle = C.ground;
    ctx.fillRect(x, py, pw, 5);
    ctx.fillStyle = C.groundTop;
    ctx.fillRect(x, py, pw, 1);
  }

  for (const e of g.entities) {
    if (!e.alive) continue;
    const x = Math.round(e.x - cam);
    if (x > w + 20 || x + e.w < -20) continue;
    if (e.kind === 'token') drawToken(ctx, g, e, x, t);
    else if (e.kind === 'wall') drawWall(ctx, e, x);
    else if (e.kind === 'flag') drawFlag(ctx, e, x, t);
    else if (e.kind === 'alert') sprite(ctx, SPRITES.alert, x, e.y);
    else if (e.kind === 'blob')
      sprite(ctx, def.theme === 'claimpilot' ? SPRITES.letter : SPRITES.blob, x, e.y, e.vx < 0);
  }

  // player (blinks while invulnerable)
  const p = g.player;
  if (!(p.inv > 0 && Math.floor(t * 12) % 2)) {
    const run = p.onGround && Math.abs(p.vx) > 10 ? Math.round(Math.sin(t * 22)) : 0;
    sprite(ctx, SPRITES.agent, p.x - cam, p.y + run * 0.5, p.face < 0);
  }

  // level banner
  if (g.status === 'ready' || g.status === 'levelup' || (g.status === 'play' && g.time < 0.1)) {
    const next = g.status === 'levelup' ? LEVELS[g.level + 1] : g.def;
    if (next) {
      ctx.fillStyle = 'rgba(6,10,22,0.82)';
      ctx.fillRect(0, 54, w, 46);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = C.teal;
      ctx.font = 'bold 13px ui-monospace, monospace';
      const n = LEVELS.indexOf(next) + 1;
      ctx.fillText(`LEVEL ${n} / ${LEVELS.length} · ${next.name.toUpperCase()}`, w / 2, 70);
      ctx.fillStyle = C.muted;
      ctx.font = '8px ui-monospace, monospace';
      ctx.fillText(next.tagline, w / 2, 87);
    }
  }
  // scanlines
  ctx.fillStyle = 'rgba(255,159,69,0.035)';
  for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
}
