import type { TerminalContent } from '@/content/types';

export const SCREEN_W = 2048;
export const SCREEN_H = 820;

const C = {
  bg: '#060a16',
  bar: '#0b1124',
  line: '#1a2340',
  ink: '#e8ecf5',
  muted: '#6f7891',
  teal: '#2ee6c5',
  ember: '#ff8a3d',
  str: '#9ef0dc',
  key: '#c9d1e6',
};

const TAG_COLOR: Record<string, string> = {
  info: C.muted,
  plan: '#b7a4ff',
  tool: '#7fc8ff',
  act: C.ember,
  verify: C.teal,
  done: C.teal,
};

function drawCodeLine(ctx: CanvasRenderingContext2D, text: string, x: number, y: number) {
  // tiny tokenizer: keywords, strings, keys, punctuation
  const re = /(const)|("[^"]*"?)|([A-Za-z_]+(?=:))|([{}[\],;:=])|(\s+)|([^\s"{}[\],;:=]+)/g;
  let m: RegExpExecArray | null;
  let cx = x;
  while ((m = re.exec(text))) {
    const t = m[0];
    ctx.fillStyle = m[1] ? C.ember : m[2] ? C.str : m[3] ? C.key : m[4] ? C.muted : C.ink;
    ctx.fillText(t, cx, y);
    cx += ctx.measureText(t).width;
  }
}

export interface TerminalState {
  typed: number; // characters of code typed so far
  log: { tag: string; text: string }[];
  time: string;
  blink: boolean;
  running: boolean;
}

export function drawTerminal(
  ctx: CanvasRenderingContext2D,
  content: TerminalContent,
  s: TerminalState,
) {
  const W = SCREEN_W;
  const H = SCREEN_H;
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  // subtle scanlines
  ctx.fillStyle = 'rgba(46,230,197,0.025)';
  for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);

  // title bar
  ctx.fillStyle = C.bar;
  ctx.fillRect(0, 0, W, 64);
  [C.ember, '#3a4563', C.teal].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(40 + i * 30, 32, 9, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = C.bg;
  ctx.fillRect(150, 12, 380, 52);
  ctx.fillStyle = C.teal;
  ctx.fillRect(150, 12, 380, 3);
  ctx.font = '500 26px "JetBrains Mono", monospace';
  ctx.fillStyle = C.ink;
  ctx.textBaseline = 'middle';
  ctx.fillText(content.fileName, 176, 40);
  ctx.fillStyle = C.muted;
  ctx.fillText('agent.log', 580, 40);

  // code
  const lh = 50;
  const top = 120;
  ctx.font = '400 32px "JetBrains Mono", monospace';
  let left = s.typed;
  let lastLine = 0;
  for (let i = 0; i < content.code.length; i++) {
    const full = content.code[i] ?? '';
    if (left <= 0 && i > 0) break;
    const shown = full.slice(0, Math.max(0, left));
    left -= full.length + 1;
    const y = top + i * lh;
    ctx.fillStyle = C.line;
    ctx.fillRect(108, y - lh / 2, 2, lh);
    ctx.fillStyle = C.muted;
    ctx.textAlign = 'right';
    ctx.fillText(String(i + 1), 86, y);
    ctx.textAlign = 'left';
    drawCodeLine(ctx, shown, 140, y);
    lastLine = i;
    if (left < 0 && s.blink) {
      const w = ctx.measureText(shown).width;
      ctx.fillStyle = C.teal;
      ctx.fillRect(142 + w, y - 18, 16, 36);
    }
  }
  const total = content.code.join('\n').length;
  const done = s.typed >= total;

  // agent log panel on the right
  const px = 1240;
  ctx.fillStyle = 'rgba(11,17,36,0.9)';
  ctx.fillRect(px, 90, W - px - 40, H - 190);
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 2;
  ctx.strokeRect(px, 90, W - px - 40, H - 190);
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillStyle = C.muted;
  ctx.fillText(
    s.running ? '● AGENT RUNNING' : s.log.length ? '● AGENT IDLE' : '○ AGENT',
    px + 28,
    126,
  );
  if (s.running) {
    ctx.fillStyle = C.ember;
    ctx.beginPath();
    ctx.arc(px + 33, 126, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = '400 25px "JetBrains Mono", monospace';
  s.log.slice(-9).forEach((l, i) => {
    const y = 180 + i * 50;
    ctx.fillStyle = TAG_COLOR[l.tag] ?? C.ink;
    ctx.fillText(l.tag.padEnd(7, ' '), px + 28, y);
    ctx.fillStyle = l.tag === 'done' ? C.teal : C.ink;
    const maxW = W - px - 40 - 170;
    let txt = l.text;
    while (ctx.measureText(txt).width > maxW && txt.length > 4) txt = txt.slice(0, -2);
    if (txt !== l.text) txt = txt.slice(0, -1) + '…';
    ctx.fillText(txt, px + 150, y);
  });
  if (!s.log.length) {
    ctx.fillStyle = C.muted;
    ctx.fillText('waiting for a task…', px + 28, 180);
  }

  // hint
  if (done && !s.running) {
    ctx.font = '500 30px "JetBrains Mono", monospace';
    ctx.fillStyle = s.blink ? C.teal : 'rgba(46,230,197,0.55)';
    ctx.fillText(content.hint, 140, top + content.code.length * lh + 40);
  }

  // status bar
  ctx.fillStyle = C.bar;
  ctx.fillRect(0, H - 64, W, 64);
  ctx.fillStyle = C.teal;
  ctx.fillRect(0, H - 64, 210, 64);
  ctx.font = '500 26px "JetBrains Mono", monospace';
  ctx.fillStyle = C.bg;
  ctx.fillText(`⎇ ${content.branch}`, 32, H - 32);
  ctx.fillStyle = C.muted;
  const ln = done ? content.code.length + 1 : lastLine + 1;
  ctx.fillText(`${content.language} · Ln ${ln} · UTF-8`, 250, H - 32);
  ctx.textAlign = 'right';
  ctx.fillStyle = C.ink;
  ctx.fillText(`IST ${s.time}`, W - 36, H - 32);
  ctx.textAlign = 'left';
}
