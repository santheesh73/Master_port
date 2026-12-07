import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { animate, motion, useMotionValue } from 'motion/react';
import { profile } from '@/content';
import { copyText } from '@/lib/clipboard';
import { play } from '@/lib/sound';
import { useMediaQuery } from '@/hooks/useMediaQuery';

type ItemId = 'dossier' | 'badge' | 'card' | 'github' | 'stamp' | 'hire' | 'sticky';

interface ItemProps {
  id: ItemId;
  board: RefObject<HTMLDivElement | null>;
  pos: { left: number; top: number; rotate: number } | null;
  tidy: number;
  z: number;
  raise: (id: ItemId) => void;
  draggable: boolean;
  label: string;
  children: ReactNode;
  onDragEnd?: (el: HTMLElement) => void;
  draggedRef?: { current: boolean };
}

function Item({
  id,
  board,
  pos,
  z,
  raise,
  draggable,
  label,
  children,
  onDragEnd,
  draggedRef,
  tidy,
}: ItemProps) {
  const self = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // "Tidy up": glide every card back to its resting slot
  useEffect(() => {
    if (!tidy) return;
    const o = { type: 'spring', stiffness: 170, damping: 22 } as const;
    const a = animate(x, 0, o);
    const b = animate(y, 0, o);
    return () => {
      a.stop();
      b.stop();
    };
  }, [tidy, x, y]);
  const rotate = pos?.rotate ?? 0;
  return (
    <motion.div
      ref={self}
      drag={draggable}
      dragConstraints={board}
      dragElastic={0.08}
      dragMomentum={false}
      onPointerDown={() => raise(id)}
      onDragStart={() => {
        if (draggedRef) draggedRef.current = true;
        play('pop');
      }}
      onDragEnd={() => {
        play('tick');
        if (self.current) onDragEnd?.(self.current);
        // let the click that follows a drag be ignored
        setTimeout(() => {
          if (draggedRef) draggedRef.current = false;
        }, 50);
      }}
      whileDrag={{
        scale: 1.05,
        rotate: rotate + 4,
        boxShadow: '0 30px 50px -20px rgba(0,0,0,0.55)',
      }}
      animate={{ rotate }}
      style={draggable && pos ? { left: pos.left, top: pos.top, zIndex: z, x, y } : { zIndex: z }}
      className={
        draggable
          ? 'absolute touch-none'
          : 'relative shrink-0 snap-center md:justify-self-center md:self-center'
      }
      data-item={id}
      data-cursor={draggable ? 'drag' : undefined}
      aria-label={label}
      role="group"
    >
      {children}
    </motion.div>
  );
}

function QR({ url }: { url: string }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let alive = true;
    import('qrcode').then((q) =>
      q
        .toString(url, { type: 'svg', margin: 0, color: { dark: '#0e1222', light: '#00000000' } })
        .then((s) => alive && setSvg(s)),
    );
    return () => {
      alive = false;
    };
  }, [url]);
  return <div className="h-16 w-16" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2);
}

export function Workbench({ onOpenResume }: { onOpenResume: () => void }) {
  const board = useRef<HTMLDivElement>(null);
  const hire = useRef<HTMLDivElement>(null);
  const fine = useMediaQuery('(pointer: fine) and (min-width: 1024px)');
  const [zs, setZs] = useState<Record<ItemId, number>>({
    dossier: 3,
    badge: 4,
    card: 5,
    github: 6,
    stamp: 9,
    hire: 2,
    sticky: 7,
  });
  const [flipped, setFlipped] = useState(false);
  const [stamped, setStamped] = useState(false);
  const [photoOk, setPhotoOk] = useState(true);
  const dragged = useRef(false);

  const raise = (id: ItemId) => setZs((z) => ({ ...z, [id]: Math.max(...Object.values(z)) + 1 }));
  const ifClick = (fn: () => void) => () => {
    if (!dragged.current) fn();
  };

  const stamp = () => {
    setStamped(true);
    play('clunk');
    setTimeout(() => window.open(profile.links.linkedin, '_blank', 'noopener'), 900);
  };

  const onStampDrop = (el: HTMLElement) => {
    const a = el.getBoundingClientRect();
    const b = hire.current?.getBoundingClientRect();
    if (!b) return;
    const overlap = a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    if (overlap) stamp();
  };

  // resting slots: pack the cards into loose rows by the board's measured width
  const [W, setW] = useState(0);
  useLayoutEffect(() => {
    const el = board.current;
    if (!el || !fine) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, [fine]);
  const { slots, height } = layoutSlots(W);
  const [tidy, setTidy] = useState(0);

  const common = { board, raise, draggable: fine, draggedRef: dragged, tidy };

  return (
    <div className="relative">
      {fine && (
        <button
          type="button"
          onClick={() => {
            setTidy((t) => t + 1);
            play('whoosh');
          }}
          className="absolute -top-12 right-0 rounded-full border border-line px-3.5 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted hover:border-accent hover:text-ink"
          data-tidy
        >
          Tidy up
        </button>
      )}
      <div
        ref={board}
        style={fine ? { height: Math.max(height, 420) } : undefined}
        className={`kolam-bg relative rounded-card border border-line bg-surface ${fine ? 'overflow-hidden' : '-mx-5 flex snap-x snap-mandatory items-center gap-5 overflow-x-auto px-5 py-6 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:p-6'}`}
        aria-label="Workbench"
        data-workbench
      >
        {fine && (
          <p className="pointer-events-none absolute bottom-3 right-4 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted">
            workbench · drag anything
          </p>
        )}

        <Item
          id="dossier"
          pos={fine ? (slots['dossier'] ?? null) : null}
          z={zs.dossier}
          label="Résumé dossier"
          {...common}
        >
          <button
            type="button"
            onClick={ifClick(onOpenResume)}
            className="group block w-52 text-left"
            data-cursor="open"
          >
            <span className="block h-4 w-20 rounded-t-lg bg-[#c9a15a]" />
            <span className="block rounded-b-lg rounded-tr-lg bg-[#d9b46a] p-4 shadow-lg">
              <span className="block font-mono text-[0.6rem] uppercase tracking-[0.2em] text-[#5b3d0b]">
                Classified · Dossier
              </span>
              <span className="mt-6 block font-display text-xl font-bold text-[#2a1d05]">
                Résumé
              </span>
              <span className="block text-xs text-[#5b3d0b]">{profile.name} · open ↗</span>
            </span>
          </button>
        </Item>

        <Item
          id="badge"
          pos={fine ? (slots['badge'] ?? null) : null}
          z={zs.badge}
          label="Visitor pass"
          {...common}
        >
          <div className="w-56 rounded-xl bg-[#f7f4ee] p-3 text-[#0e1222] shadow-lg">
            <div
              className="mx-auto -mt-1 mb-2 h-2 w-10 rounded-full bg-[#c8c2b4]"
              aria-hidden="true"
            />
            <div className="flex items-center gap-3">
              {photoOk ? (
                <img
                  src={profile.photoPath}
                  alt=""
                  width={56}
                  height={56}
                  onError={() => setPhotoOk(false)}
                  className="h-14 w-14 rounded-lg object-cover"
                />
              ) : (
                <span
                  className="grid h-14 w-14 place-items-center rounded-lg bg-[#0a6c5f] font-display text-xl font-bold text-[#ffffff]"
                  aria-hidden="true"
                >
                  {initials(profile.name)}
                </span>
              )}
              <div>
                <p className="whitespace-nowrap font-display text-[0.8rem] font-bold leading-tight">
                  {profile.name}
                </p>
                <p className="text-[0.68rem] leading-tight text-[#5b6275]">{profile.roles[0]}</p>
              </div>
            </div>
            <div className="mt-3 flex items-end justify-between">
              <p className="font-mono text-[0.55rem] uppercase leading-snug tracking-[0.14em] text-[#5b6275]">
                Visitor pass
                <br />
                scan → LinkedIn
              </p>
              <QR url={profile.links.linkedin} />
            </div>
          </div>
        </Item>

        <Item
          id="card"
          pos={fine ? (slots['card'] ?? null) : null}
          z={zs.card}
          label="Business card"
          {...common}
        >
          <div className="h-32 w-60 [perspective:900px]">
            <motion.div
              className="relative h-full w-full [transform-style:preserve-3d]"
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 22 }}
            >
              <button
                type="button"
                onClick={ifClick(() => {
                  setFlipped(true);
                  play('whoosh');
                })}
                aria-hidden={flipped}
                tabIndex={flipped ? -1 : 0}
                className="absolute inset-0 flex flex-col justify-between rounded-lg border border-[#3a4563] bg-[#0e1222] p-4 text-left text-[#e8ecf5] shadow-lg [backface-visibility:hidden]"
                data-cursor="flip"
              >
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-[#2ee6c5]">
                  {profile.location.city} · IN
                </span>
                <span>
                  <span className="block whitespace-nowrap font-display text-lg font-bold">
                    {profile.name}
                  </span>
                  <span className="block text-[0.7rem] text-[#8a93a8]">
                    {profile.roles.slice(0, 2).join(' · ')}
                  </span>
                </span>
                <span className="font-mono text-[0.58rem] text-[#8a93a8]">flip for contact ↻</span>
              </button>
              <div
                aria-hidden={!flipped}
                className="absolute inset-0 flex flex-col justify-between rounded-lg bg-[#2ee6c5] p-4 text-[#05070f] shadow-lg [backface-visibility:hidden] [transform:rotateY(180deg)]"
              >
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em]">email</span>
                <span className="break-all font-display text-sm font-bold">{profile.email}</span>
                <span className="flex gap-2">
                  <button
                    type="button"
                    tabIndex={flipped ? 0 : -1}
                    onClick={() => void copyText(profile.email, 'Email copied')}
                    className="rounded-full bg-[#05070f] px-3 py-1 font-mono text-[0.6rem] uppercase text-[#2ee6c5]"
                  >
                    copy
                  </button>
                  <button
                    type="button"
                    tabIndex={flipped ? 0 : -1}
                    onClick={() => setFlipped(false)}
                    className="rounded-full border border-[#05070f] px-3 py-1 font-mono text-[0.6rem] uppercase"
                  >
                    flip back
                  </button>
                </span>
              </div>
            </motion.div>
          </div>
        </Item>

        <Item
          id="github"
          pos={fine ? (slots['github'] ?? null) : null}
          z={zs.github}
          label="GitHub chip"
          {...common}
        >
          <a
            href={profile.links.github}
            target="_blank"
            rel="noopener"
            onClick={(e) => dragged.current && e.preventDefault()}
            className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-[#3a4563] bg-[#121a30] text-[#e8ecf5] shadow-lg"
          >
            <svg viewBox="0 0 16 16" width="28" height="28" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.72 1.22 1.88.87 2.34.66.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
            <span className="font-mono text-[0.6rem]">{profile.links.githubHandle}</span>
          </a>
        </Item>

        <Item
          id="hire"
          pos={fine ? (slots['hire'] ?? null) : null}
          z={zs.hire}
          label="Hire request form"
          {...common}
        >
          <div
            ref={hire}
            className="relative w-64 rounded-sm bg-[#fffdf8] p-4 text-[#0e1222] shadow-lg"
          >
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-[#a8460e]">
              Form 04-B
            </p>
            <p className="mt-1 font-display text-sm font-bold">{profile.contact.hireRequest}</p>
            <div className="mt-3 space-y-2" aria-hidden="true">
              <div className="h-px bg-[#d6d0c2]" />
              <div className="h-px bg-[#d6d0c2]" />
              <div className="h-px w-2/3 bg-[#d6d0c2]" />
            </div>
            <p className="mt-3 text-[0.65rem] text-[#5b6275]">
              {stamped ? 'Approved. Opening LinkedIn…' : 'Awaiting stamp →'}
            </p>
            {stamped && (
              <motion.span
                initial={{ scale: 2.2, opacity: 0, rotate: -30 }}
                animate={{ scale: 1, opacity: 1, rotate: -14 }}
                className="absolute right-3 top-6 rounded border-[3px] border-[#0a66c2] px-2 py-1 font-display text-sm font-bold uppercase text-[#0a66c2]"
                aria-hidden="true"
              >
                Approved
              </motion.span>
            )}
          </div>
        </Item>

        <Item
          id="stamp"
          pos={fine ? (slots['stamp'] ?? null) : null}
          z={zs.stamp}
          label="LinkedIn stamp — drag it onto the hire request"
          onDragEnd={onStampDrop}
          {...common}
        >
          <div className="flex flex-col items-center">
            <div className="h-10 w-8 rounded-t-full bg-[#3a2a1a]" aria-hidden="true" />
            <div className="grid h-16 w-24 place-items-center rounded-md bg-[#0a66c2] font-display text-lg font-bold text-[#ffffff] shadow-lg">
              in
            </div>
            <button
              type="button"
              onClick={stamp}
              className="mt-2 rounded-full border border-line bg-surface px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.1em] text-ink"
              data-cursor="stamp"
            >
              {fine ? 'or click to stamp' : 'Stamp & open LinkedIn'}
            </button>
          </div>
        </Item>

        <Item
          id="sticky"
          pos={fine ? (slots['sticky'] ?? null) : null}
          z={zs.sticky}
          label="Sticky note"
          {...common}
        >
          <div className="w-44 bg-[#ffd36b] p-4 font-body text-sm font-semibold leading-snug text-[#2a1d05] shadow-lg">
            {profile.contact.sticky}
          </div>
        </Item>
      </div>
    </div>
  );
}

/** Approximate card footprints (px) — used to pack resting slots without overlap. */
const SIZE: Record<ItemId, [number, number]> = {
  dossier: [208, 150],
  sticky: [176, 112],
  card: [240, 128],
  badge: [224, 152],
  stamp: [140, 150],
  hire: [256, 160],
  github: [96, 96],
};
const ORDER: ItemId[] = ['dossier', 'sticky', 'card', 'badge', 'stamp', 'hire', 'github'];
const TILT: Record<ItemId, number> = {
  dossier: -5,
  sticky: 3,
  card: -2,
  badge: 4,
  stamp: -7,
  hire: 2,
  github: 6,
};
const JITTER: Record<ItemId, number> = {
  dossier: 6,
  sticky: 22,
  card: 30,
  badge: 0,
  stamp: 10,
  hire: 0,
  github: 34,
};

/** Greedy row packing; free space in each row is shared out so the board reads as a loose grid. */
export function layoutSlots(width: number, pad = 36, gap = 32) {
  const slots: Partial<Record<ItemId, { left: number; top: number; rotate: number }>> = {};
  if (width <= 0) return { slots, height: 0 };
  const avail = width - pad * 2;
  const rows: ItemId[][] = [[]];
  let used = 0;
  for (const id of ORDER) {
    const w = SIZE[id][0];
    const row = rows[rows.length - 1]!;
    const need = row.length ? used + gap + w : w;
    if (row.length && need > avail) {
      rows.push([id]);
      used = w;
    } else {
      row.push(id);
      used = need;
    }
  }
  let top = pad;
  for (const row of rows) {
    const total = row.reduce((a, id) => a + SIZE[id][0], 0);
    const spare = (avail - total) / (row.length + 1);
    let left = pad + spare;
    let rowH = 0;
    for (const id of row) {
      slots[id] = { left: Math.round(left), top: Math.round(top + JITTER[id]), rotate: TILT[id] };
      left += SIZE[id][0] + spare;
      rowH = Math.max(rowH, SIZE[id][1] + JITTER[id]);
    }
    top += rowH + gap;
  }
  return { slots, height: top - gap + pad + 16 };
}
