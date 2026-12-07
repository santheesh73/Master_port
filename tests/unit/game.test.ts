import {
  advance,
  buildLevel,
  GROUND,
  LEVELS,
  loadLevel,
  newGame,
  PH,
  readBest,
  saveBest,
  solidAt,
  step,
  STEP,
  type Input,
} from '@/game/engine';

const idle: Input = { left: false, right: false, jump: false };
const run = (g: ReturnType<typeof newGame>, input: Input, secs: number) => {
  for (let i = 0; i < Math.round(secs / STEP); i++) step(g, input);
};

describe('agent run engine', () => {
  it('waits on the ready screen until a key is pressed', () => {
    const g = newGame();
    run(g, idle, 1);
    expect(g.status).toBe('ready');
    expect(g.time).toBe(0);
    step(g, { ...idle, right: true });
    expect(g.status).toBe('play');
  });

  it('jumps with gravity and lands back on the floor', () => {
    const g = newGame();
    g.status = 'play';
    step(g, { ...idle, jump: true });
    expect(g.player.vy).toBeLessThan(0);
    let peak = g.player.y;
    for (let i = 0; i < 60; i++) {
      step(g, { ...idle, jump: true });
      peak = Math.min(peak, g.player.y);
    }
    expect(GROUND - PH - peak).toBeGreaterThan(40); // clears a 26 px rate-limit wall
    run(g, idle, 1);
    expect(g.player.onGround).toBe(true);
    expect(g.player.y).toBe(GROUND - PH);
  });

  it('collects a token it touches', () => {
    const g = newGame();
    g.status = 'play';
    const tok = g.entities.find((e) => e.kind === 'token')!;
    g.player.x = tok.x;
    g.player.y = tok.y;
    g.player.vy = 0;
    step(g, idle);
    expect(g.tokens).toBe(1);
    expect(tok.alive).toBe(false);
  });

  it('loses a life on a wall, then is briefly invulnerable', () => {
    const g = newGame();
    g.status = 'play';
    const wall = g.entities.find((e) => e.kind === 'wall')!;
    g.player.x = wall.x - 4;
    step(g, idle);
    expect(g.lives).toBe(2);
    expect(g.player.inv).toBeGreaterThan(1);
    g.player.x = wall.x - 4;
    g.player.y = GROUND - PH;
    step(g, idle);
    expect(g.lives).toBe(2);
  });

  it('falling into a gap costs a life and respawns on solid ground', () => {
    const g = newGame();
    g.status = 'play';
    const [gx, gw] = g.def.gaps[0]!;
    g.player.x = gx + gw / 2 - 6;
    g.player.y = GROUND - PH + 2;
    run(g, idle, 1);
    expect(g.lives).toBe(2);
    expect(solidAt(g.def, g.player.x)).toBe(true);
  });

  it('is game over after three hits', () => {
    const g = newGame();
    g.status = 'play';
    for (let i = 0; i < 3; i++) {
      g.player.inv = 0;
      const wall = g.entities.find((e) => e.kind === 'wall')!;
      g.player.x = wall.x - 4;
      g.player.y = GROUND - PH;
      step(g, idle);
    }
    expect(g.status).toBe('lost');
  });

  it('the flag advances levels and the last one wins', () => {
    const g = newGame();
    g.status = 'play';
    for (let lvl = 0; lvl < LEVELS.length; lvl++) {
      const flag = g.entities.find((e) => e.kind === 'flag')!;
      g.player.x = flag.x;
      g.player.y = GROUND - PH;
      step(g, idle);
      if (lvl < LEVELS.length - 1) {
        expect(g.status).toBe('levelup');
        run(g, idle, 1.5);
        expect(g.level).toBe(lvl + 1);
        expect(g.status).toBe('play');
      }
    }
    expect(g.status).toBe('won');
  });

  it('Pulse drops alerts from above', () => {
    const g = newGame();
    loadLevel(g, 2);
    g.status = 'play';
    run(g, idle, 2);
    expect(g.entities.some((e) => e.kind === 'alert')).toBe(true);
  });

  it('every level is beatable on paper: walls and gaps fit the jump', () => {
    for (const def of LEVELS) {
      for (const [, w] of def.gaps) expect(w).toBeLessThan(60);
      const ents = buildLevel(def);
      expect(ents.filter((e) => e.kind === 'flag')).toHaveLength(1);
      for (const x of def.walls) expect(solidAt(def, x - 30) && solidAt(def, x + 40)).toBe(true);
    }
  });

  it('runs whole 60 Hz steps regardless of frame time', () => {
    const g = newGame();
    g.status = 'play';
    const acc = { t: 0 };
    expect(advance(g, idle, 0.05, acc)).toBe(3);
    expect(advance(g, idle, 5, acc)).toBe(15); // clamped to 0.25 s
  });

  it('keeps the best time', () => {
    localStorage.clear();
    expect(readBest()).toBeNull();
    expect(saveBest(50)).toBe(50);
    expect(saveBest(60)).toBe(50);
    expect(saveBest(42)).toBe(42);
  });
});
