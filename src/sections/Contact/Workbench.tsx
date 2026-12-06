import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { motion } from 'motion/react';
import { profile } from '@/content';
import { copyText } from '@/lib/clipboard';
import { play } from '@/lib/sound';
import { useMediaQuery } from '@/hooks/useMediaQuery';

type ItemId = 'dossier' | 'badge' | 'card' | 'github' | 'stamp' | 'hire' | 'sticky';

interface ItemProps {
  id: ItemId;
  board: RefObject<HTMLDivElement | null>;
  pos: { left: string; top: string; rotate: number };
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
}: ItemProps) {
  const self = useRef<HTMLDivElement>(null);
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
        rotate: pos.rotate + 4,
        boxShadow: '0 30px 50px -20px rgba(0,0,0,0.55)',
      }}
      initial={{ rotate: pos.rotate }}
      style={{ left: pos.left, top: pos.top, zIndex: z }}
      className={draggable ? 'absolute touch-none' : 'relative'}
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

  const P = fine
    ? {
        dossier: { left: '6%', top: '8%', rotate: -6 },
        badge: { left: '56%', top: '5%', rotate: 5 },
        card: { left: '30%', top: '44%', rotate: -3 },
        github: { left: '78%', top: '50%', rotate: 8 },
        stamp: { left: '8%', top: '64%', rotate: -10 },
        hire: { left: '52%', top: '62%', rotate: 2 },
        sticky: { left: '32%', top: '6%', rotate: 3 },
      }
    : Object.fromEntries(
        (['dossier', 'badge', 'card', 'github', 'stamp', 'hire', 'sticky'] as const).map((k) => [
          k,
          { left: '0', top: '0', rotate: 0 },
        ]),
      );

  const common = { board, raise, draggable: fine, draggedRef: dragged };

  return (
    <div
      ref={board}
      className={`kolam-bg relative rounded-card border border-line bg-surface ${fine ? 'h-[600px] overflow-hidden' : 'grid grid-cols-1 gap-5 p-5 sm:grid-cols-2'}`}
      aria-label="Workbench"
    >
      {fine && (
        <p className="pointer-events-none absolute bottom-3 right-4 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted">
          workbench · drag anything
        </p>
      )}

      <Item id="dossier" pos={P.dossier!} z={zs.dossier} label="Résumé dossier" {...common}>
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
            <span className="mt-6 block font-display text-xl font-extrabold text-[#2a1d05]">
              Résumé
            </span>
            <span className="block text-xs text-[#5b3d0b]">{profile.name} · open ↗</span>
          </span>
        </button>
      </Item>

      <Item id="badge" pos={P.badge!} z={zs.badge} label="Visitor pass" {...common}>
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
                className="grid h-14 w-14 place-items-center rounded-lg bg-[#0a6c5f] font-display text-xl font-extrabold text-[#ffffff]"
                aria-hidden="true"
              >
                {initials(profile.name)}
              </span>
            )}
            <div>
              <p className="whitespace-nowrap font-display text-[0.8rem] font-extrabold leading-tight">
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

      <Item id="card" pos={P.card!} z={zs.card} label="Business card" {...common}>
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
                <span className="block whitespace-nowrap font-display text-lg font-extrabold">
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
              <span className="break-all font-display text-sm font-extrabold">{profile.email}</span>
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

      <Item id="github" pos={P.github!} z={zs.github} label="GitHub chip" {...common}>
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

      <Item id="hire" pos={P.hire!} z={zs.hire} label="Hire request form" {...common}>
        <div
          ref={hire}
          className="relative w-64 rounded-sm bg-[#fffdf8] p-4 text-[#0e1222] shadow-lg"
        >
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-[#a8460e]">
            Form 04-B
          </p>
          <p className="mt-1 font-display text-sm font-extrabold">{profile.contact.hireRequest}</p>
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
              className="absolute right-3 top-6 rounded border-[3px] border-[#0a66c2] px-2 py-1 font-display text-sm font-extrabold uppercase text-[#0a66c2]"
              aria-hidden="true"
            >
              Approved
            </motion.span>
          )}
        </div>
      </Item>

      <Item
        id="stamp"
        pos={P.stamp!}
        z={zs.stamp}
        label="LinkedIn stamp — drag it onto the hire request"
        onDragEnd={onStampDrop}
        {...common}
      >
        <div className="flex flex-col items-center">
          <div className="h-10 w-8 rounded-t-full bg-[#3a2a1a]" aria-hidden="true" />
          <div className="grid h-16 w-24 place-items-center rounded-md bg-[#0a66c2] font-display text-lg font-extrabold text-[#ffffff] shadow-lg">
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

      <Item id="sticky" pos={P.sticky!} z={zs.sticky} label="Sticky note" {...common}>
        <div className="w-44 bg-[#ffd36b] p-4 font-body text-sm font-semibold leading-snug text-[#2a1d05] shadow-lg">
          {profile.contact.sticky}
        </div>
      </Item>
    </div>
  );
}
