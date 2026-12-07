/**
 * Agent Run — a tiny platformer that plays on the lab's terminal.
 * Pure game logic (no DOM): fixed 60 Hz steps, deterministic given the same inputs.
 */
export const VIEW = { w: 384, h: 176 };
export const GROUND = 150;
export const STEP = 1 / 60;

export type Theme = 'kural' | 'claimpilot' | 'pulse';
export type Kind = 'token' | 'blob' | 'wall' | 'alert' | 'flag';

export interface Entity {
  kind: Kind;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  alive: boolean;
  minX: number;
  maxX: number;
  /** glyph / variant index */
  v: number;
}

export interface LevelDef {
  name: string;
  theme: Theme;
  tagline: string;
  length: number;
  gaps: [number, number][];
  platforms: [number, number, number][];
  tokens: [number, number][];
  blobs: [number, number][];
  walls: number[];
  /** seconds between falling alerts (0 = none) */
  alertEvery: number;
}

export const LEVELS: LevelDef[] = [
  {
    name: 'Kural',
    theme: 'kural',
    tagline: 'collect the Tamil letters, dodge hallucinations',
    length: 1500,
    gaps: [
      [560, 40],
      [1080, 46],
    ],
    platforms: [[760, 108, 70]],
    tokens: [
      [180, 128],
      [240, 128],
      [300, 128],
      [470, 100],
      [578, 96],
      [790, 84],
      [960, 128],
      [1100, 92],
      [1300, 128],
      [1360, 128],
    ],
    blobs: [
      [660, 50],
      [1200, 46],
    ],
    walls: [400, 900, 1420],
    alertEvery: 0,
  },
  {
    name: 'ClaimPilot',
    theme: 'claimpilot',
    tagline: 'jump the rejection letters and the 429 walls',
    length: 1700,
    gaps: [
      [480, 44],
      [1240, 50],
    ],
    platforms: [
      [640, 112, 64],
      [760, 92, 64],
    ],
    tokens: [
      [200, 128],
      [500, 92],
      [660, 88],
      [790, 68],
      [1000, 128],
      [1060, 128],
      [1262, 92],
      [1480, 128],
      [1540, 128],
    ],
    blobs: [
      [340, 60],
      [900, 70],
      [1100, 50],
      [1420, 60],
    ],
    walls: [600, 1180, 1620],
    alertEvery: 0,
  },
  {
    name: 'Pulse',
    theme: 'pulse',
    tagline: 'alerts are falling — page the right human',
    length: 1700,
    gaps: [
      [700, 46],
      [1300, 48],
    ],
    platforms: [[960, 110, 80]],
    tokens: [
      [220, 128],
      [420, 128],
      [720, 92],
      [990, 86],
      [1150, 128],
      [1322, 92],
      [1500, 128],
      [1580, 128],
    ],
    blobs: [[1100, 60]],
    walls: [520, 860, 1440],
    alertEvery: 0.9,
  },
];

export type Status = 'ready' | 'play' | 'levelup' | 'won' | 'lost';

export interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  onGround: boolean;
  /** seconds of invulnerability left after a hit */
  inv: number;
  coyote: number;
  buffer: number;
  face: 1 | -1;
}

export interface Input {
  left: boolean;
  right: boolean;
  jump: boolean;
}

export interface Game {
  level: number;
  def: LevelDef;
  player: Player;
  entities: Entity[];
  camX: number;
  lives: number;
  tokens: number;
  time: number;
  status: Status;
  /** time left in a transient status (levelup banner) */
  statusT: number;
  alertT: number;
  seed: number;
  /** jump edge detection */
  jumpHeld: boolean;
  /** events since the last drain (for sounds) */
  events: ('token' | 'hit' | 'jump' | 'level' | 'won' | 'lost')[];
}

export const PW = 12;
export const PH = 16;
const GRAVITY = 1150;
const JUMP_V = 340;
const RUN = 118;
const ACCEL = 900;
const START_X = 40;

function rng(g: Game) {
  // mulberry32
  let t = (g.seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const ent = (kind: Kind, x: number, y: number, w: number, h: number, v = 0): Entity => ({
  kind,
  x,
  y,
  w,
  h,
  vx: 0,
  vy: 0,
  alive: true,
  minX: x,
  maxX: x,
  v,
});

export function buildLevel(def: LevelDef): Entity[] {
  const out: Entity[] = [];
  def.tokens.forEach(([x, y], i) => out.push(ent('token', x, y, 10, 10, i)));
  for (const [x, range] of def.blobs) {
    const b = ent('blob', x, GROUND - 12, 14, 12);
    b.vx = 34;
    b.minX = x - range;
    b.maxX = x + range;
    out.push(b);
  }
  for (const x of def.walls) out.push(ent('wall', x, GROUND - 26, 12, 26));
  out.push(ent('flag', def.length - 40, GROUND - 40, 10, 40));
  return out;
}

function spawnPlayer(): Player {
  return {
    x: START_X,
    y: GROUND - PH,
    vx: 0,
    vy: 0,
    onGround: true,
    inv: 0,
    coyote: 0,
    buffer: 0,
    face: 1,
  };
}

export function newGame(seed = 7): Game {
  const def = LEVELS[0]!;
  return {
    level: 0,
    def,
    player: spawnPlayer(),
    entities: buildLevel(def),
    camX: 0,
    lives: 3,
    tokens: 0,
    time: 0,
    status: 'ready',
    statusT: 0,
    alertT: 1.5,
    seed,
    jumpHeld: false,
    events: [],
  };
}

export function loadLevel(g: Game, i: number) {
  g.level = i;
  g.def = LEVELS[i]!;
  g.entities = buildLevel(g.def);
  g.player = spawnPlayer();
  g.camX = 0;
  g.alertT = 1.5;
}

/** Is there floor under x (not over a gap)? */
export function solidAt(def: LevelDef, x: number) {
  if (x < 0 || x > def.length) return false;
  return !def.gaps.some(([gx, gw]) => x > gx && x < gx + gw);
}

const overlap = (a: { x: number; y: number; w: number; h: number }, b: Entity) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function hurt(g: Game, respawn: boolean) {
  if (!respawn && g.player.inv > 0) return;
  g.lives -= 1;
  g.events.push('hit');
  if (g.lives <= 0) {
    g.status = 'lost';
    g.events.push('lost');
    return;
  }
  if (respawn) {
    // back to the last solid ground behind the pit
    const p = g.player;
    let x = Math.max(START_X, p.x - 60);
    while (!solidAt(g.def, x) || !solidAt(g.def, x + PW)) x -= 8;
    Object.assign(p, spawnPlayer(), { x });
  } else {
    g.player.vx = -g.player.face * 140;
    g.player.vy = -180;
    g.player.onGround = false;
  }
  g.player.inv = 1.5;
}

/** Advance one fixed step. */
export function step(g: Game, input: Input, dt = STEP) {
  const pressed = input.jump && !g.jumpHeld;
  g.jumpHeld = input.jump;
  if (g.status === 'ready') {
    if (pressed || input.left || input.right) g.status = 'play';
    else return;
  }
  if (g.status === 'levelup') {
    g.statusT -= dt;
    if (g.statusT <= 0) {
      loadLevel(g, g.level + 1);
      g.status = 'play';
    }
    return;
  }
  if (g.status !== 'play') return;
  g.time += dt;
  const p = g.player;
  const def = g.def;

  // horizontal
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (dir) p.face = dir as 1 | -1;
  const target = dir * RUN;
  const a = ACCEL * dt * (p.onGround ? 1 : 0.7);
  p.vx = p.vx < target ? Math.min(target, p.vx + a) : Math.max(target, p.vx - a);

  // jump with coyote time + input buffer
  p.coyote = p.onGround ? 0.09 : Math.max(0, p.coyote - dt);
  p.buffer = pressed ? 0.12 : Math.max(0, p.buffer - dt);
  if (p.buffer > 0 && p.coyote > 0) {
    p.vy = -JUMP_V;
    p.onGround = false;
    p.coyote = 0;
    p.buffer = 0;
    g.events.push('jump');
  }
  // short hop when released early
  if (!input.jump && p.vy < -140) p.vy = -140;

  p.vy = Math.min(600, p.vy + GRAVITY * dt);
  const prevBottom = p.y + PH;
  p.x = Math.max(0, Math.min(def.length - PW, p.x + p.vx * dt));
  p.y += p.vy * dt;
  p.inv = Math.max(0, p.inv - dt);

  // floor + one-way platforms
  p.onGround = false;
  const feetL = p.x + 2;
  const feetR = p.x + PW - 2;
  if (
    p.y + PH >= GROUND &&
    prevBottom <= GROUND + 0.5 &&
    (solidAt(def, feetL) || solidAt(def, feetR))
  ) {
    p.y = GROUND - PH;
    p.vy = 0;
    p.onGround = true;
  }
  for (const [px, py, pw] of def.platforms) {
    if (p.vy >= 0 && prevBottom <= py + 0.5 && p.y + PH >= py && feetR > px && feetL < px + pw) {
      p.y = py - PH;
      p.vy = 0;
      p.onGround = true;
    }
  }
  if (p.y > VIEW.h + 20) {
    hurt(g, true);
    if (g.status !== 'play') return;
  }

  // falling alerts (Pulse)
  if (def.alertEvery > 0) {
    g.alertT -= dt;
    if (g.alertT <= 0) {
      g.alertT = def.alertEvery * (0.75 + rng(g) * 0.5);
      const x = g.camX + 60 + rng(g) * (VIEW.w - 80);
      if (x < def.length - 80) {
        const e = ent('alert', x, -12, 12, 12);
        e.vy = 70 + rng(g) * 40;
        g.entities.push(e);
      }
    }
  }

  const box = { x: p.x, y: p.y, w: PW, h: PH };
  for (const e of g.entities) {
    if (!e.alive) continue;
    if (e.kind === 'blob') {
      e.x += e.vx * dt;
      if (e.x < e.minX || e.x > e.maxX) {
        e.vx = -e.vx;
        e.x = Math.max(e.minX, Math.min(e.maxX, e.x));
      }
    } else if (e.kind === 'alert') {
      e.y += e.vy * dt;
      if (e.y > GROUND) e.alive = false;
    }
    if (!overlap(box, e)) continue;
    if (e.kind === 'token') {
      e.alive = false;
      g.tokens += 1;
      g.events.push('token');
    } else if (e.kind === 'flag') {
      if (g.level === LEVELS.length - 1) {
        g.status = 'won';
        g.events.push('won');
      } else {
        g.status = 'levelup';
        g.statusT = 1.4;
        g.events.push('level');
      }
      return;
    } else {
      hurt(g, false);
      if (g.status !== 'play') return;
    }
  }
  g.entities = g.entities.filter((e) => e.alive || e.kind !== 'alert');

  // camera leads the player a little
  const want = Math.max(0, Math.min(def.length - VIEW.w, p.x - VIEW.w * 0.35));
  g.camX += (want - g.camX) * Math.min(1, dt * 8);
}

/** Fixed-timestep driver: feed it real frame time, it runs whole 60 Hz steps. */
export function advance(g: Game, input: Input, frameDt: number, acc: { t: number }) {
  acc.t = Math.min(acc.t + frameDt, 0.25);
  let n = 0;
  while (acc.t >= STEP) {
    step(g, input, STEP);
    acc.t -= STEP;
    n++;
  }
  return n;
}

const BEST_KEY = 'ss-agentrun-best';
export function readBest(): number | null {
  try {
    const v = Number(localStorage.getItem(BEST_KEY));
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return null;
  }
}
export function saveBest(t: number): number {
  const prev = readBest();
  const best = prev === null ? t : Math.min(prev, t);
  try {
    localStorage.setItem(BEST_KEY, String(best));
  } catch {
    /* storage unavailable */
  }
  return best;
}
