import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { projects } from '@/content';
import { scrollToId } from '@/lib/scroll';
import { play } from '@/lib/sound';
import { canvasTexture } from '../materials/textures';
import { sceneState } from '../hooks/sceneState';
import { setHover, clearHover } from '../hooks/hover';

/** Panel size in world units (2:1, matches the 640×320 texture). */
export const PANEL = { w: 0.52, h: 0.26 };
const SPACING = 0.62;
const TEX_W = 640;
const TEX_H = 320;

/** Resting spot of panel i of n on a gentle arc above and behind the monitor. */
export function arcSlot(i: number, n: number, spread = 1, out = new THREE.Vector3()) {
  const c = i - (n - 1) / 2;
  return out.set(c * SPACING * spread, 2.1 - 0.075 * c * c, -0.56 + 0.06 * Math.abs(c));
}

function panelTexture(name: string, eyebrow: string, ember: boolean) {
  return canvasTexture(TEX_W, TEX_H, (ctx, w, h) => {
    const col = ember ? '255,138,61' : '46,230,197';
    // dark glass backing: invisible under additive blending at night, gives contrast by day
    ctx.fillStyle = 'rgba(6,10,22,0.82)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = `rgba(${col},0.10)`;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = `rgba(${col},0.9)`;
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = `rgba(${col},1)`;
    for (const [x, y] of [
      [6, 6],
      [w - 34, 6],
      [6, h - 10],
      [w - 34, h - 10],
    ] as const)
      ctx.fillRect(x, y, 28, 4);
    ctx.fillStyle = `rgba(${col},0.16)`;
    for (let y = 14; y < h; y += 6) ctx.fillRect(10, y, w - 20, 1);
    const pad = 36;
    const max = w - pad * 2;
    ctx.fillStyle = `rgba(${col},1)`;
    ctx.font = '500 24px "JetBrains Mono", monospace';
    let eb = eyebrow.toUpperCase();
    while (ctx.measureText(eb).width > max && eb.length > 4) eb = eb.slice(0, -2);
    ctx.fillText(eb, pad, 66);
    // the title always fits on one line: shrink the font until it does
    ctx.fillStyle = '#E6EEF2';
    let size = 76;
    ctx.font = `700 ${size}px Urbanist, sans-serif`;
    while (ctx.measureText(name).width > max && size > 30) {
      size -= 2;
      ctx.font = `700 ${size}px Urbanist, sans-serif`;
    }
    ctx.fillText(name, pad, 180);
    ctx.font = '400 24px "JetBrains Mono", monospace';
    ctx.fillStyle = `rgba(${col},0.95)`;
    ctx.fillText('open case study →', pad, 262);
  }).texture;
}

interface PanelProps {
  i: number;
  n: number;
  name: string;
  eyebrow: string;
  id: string;
  ember: boolean;
  spread: { current: number };
  meshes: { current: (THREE.Mesh | null)[] };
}

function Panel({ i, n, name, eyebrow, id, ember, spread, meshes }: PanelProps) {
  const [hover, setHov] = useState(false);
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: panelTexture(name, eyebrow, ember),
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [name, eyebrow, ember],
  );
  const slot = useMemo(() => new THREE.Vector3(), []);
  useFrame((s, dt) => {
    const m = meshes.current[i];
    if (!m) return;
    arcSlot(i, n, spread.current, slot);
    m.position.set(slot.x, slot.y + Math.sin(s.clock.elapsedTime * 0.9 + i * 1.7) * 0.018, slot.z);
    m.lookAt(s.camera.position);
    const k = hover ? 1.08 : 1;
    m.scale.setScalar(THREE.MathUtils.damp(m.scale.x, k, 10, dt));
    // in daylight additive blending washes out; switch to normal blending
    mat.blending = sceneState.dayness > 0.5 ? THREE.NormalBlending : THREE.AdditiveBlending;
    const target = (hover ? 1 : sceneState.dayness > 0.5 ? 0.92 : 0.8) * sceneState.power;
    mat.opacity = THREE.MathUtils.damp(mat.opacity, target, 8, dt);
    m.visible = mat.opacity > 0.02;
  });
  return (
    <mesh
      ref={(el) => void (meshes.current[i] = el)}
      material={mat}
      name={`holo-${id}`}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHov(true);
        setHover('open', `Open ${name}`);
        play('tick');
      }}
      onPointerOut={() => {
        setHov(false);
        clearHover();
      }}
      onClick={(e) => {
        e.stopPropagation();
        scrollToId(`project-${id}`);
      }}
    >
      <planeGeometry args={[PANEL.w, PANEL.h]} />
    </mesh>
  );
}

const corner = new THREE.Vector3();
type Rect = { l: number; r: number; t: number; b: number };
function screenRect(m: THREE.Mesh, cam: THREE.Camera, w: number, h: number, out: Rect) {
  out.l = Infinity;
  out.r = -Infinity;
  out.t = Infinity;
  out.b = -Infinity;
  for (const [sx, sy] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ] as const) {
    corner.set((sx * PANEL.w) / 2, (sy * PANEL.h) / 2, 0);
    m.localToWorld(corner).project(cam);
    const x = (corner.x * 0.5 + 0.5) * w;
    const y = (-corner.y * 0.5 + 0.5) * h;
    out.l = Math.min(out.l, x);
    out.r = Math.max(out.r, x);
    out.t = Math.min(out.t, y);
    out.b = Math.max(out.b, y);
  }
  return out;
}

/**
 * Four case-study panels on a fixed arc. Every frame their projected screen rects are checked;
 * if neighbours touch, the arc spreads until they clear (and relaxes back when there is room).
 */
export function HoloPanels() {
  const n = projects.length;
  const spread = useRef(1);
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const rects = useMemo(() => projects.map(() => ({ l: 0, r: 0, t: 0, b: 0 })), []);
  useFrame((s, dt) => {
    const ms = meshes.current;
    if (ms.length < n || ms.some((m) => !m)) return;
    ms.forEach((m, i) => screenRect(m!, s.camera, s.size.width, s.size.height, rects[i]!));
    let minGap = Infinity;
    for (let i = 0; i < n - 1; i++) minGap = Math.min(minGap, rects[i + 1]!.l - rects[i]!.r);
    const want = 8; // px of clear space between neighbours
    if (minGap < want) spread.current = Math.min(1.6, spread.current + dt * 0.8);
    else if (minGap > want * 3 && spread.current > 1)
      spread.current = Math.max(1, spread.current - dt * 0.2);
  });
  return (
    <group name="holo-panels">
      {projects.map((p, i) => (
        <Panel
          key={p.id}
          i={i}
          n={n}
          id={p.id}
          name={p.name}
          eyebrow={p.eyebrow.replace(/^\d+ · /, '')}
          ember={p.hue === 'ember'}
          spread={spread}
          meshes={meshes}
        />
      ))}
    </group>
  );
}
