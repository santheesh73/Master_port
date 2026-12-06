import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { projects } from '@/content';
import { scrollToId } from '@/lib/scroll';
import { play } from '@/lib/sound';
import { canvasTexture } from '../materials/textures';
import { sceneState } from '../hooks/sceneState';

const CENTER = new THREE.Vector3(0, 2.05, -0.35);
const RADIUS = 1.35;

function panelTexture(name: string, eyebrow: string, ember: boolean) {
  return canvasTexture(512, 300, (ctx, w, h) => {
    const col = ember ? '255,138,61' : '46,230,197';
    ctx.fillStyle = `rgba(${col},0.10)`;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = `rgba(${col},0.9)`;
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    // corner ticks
    ctx.fillStyle = `rgba(${col},1)`;
    [
      [6, 6],
      [w - 30, 6],
      [6, h - 10],
      [w - 30, h - 10],
    ].forEach(([x, y]) => ctx.fillRect(x!, y!, 24, 4));
    ctx.fillStyle = `rgba(${col},0.18)`;
    for (let y = 14; y < h; y += 6) ctx.fillRect(10, y, w - 20, 1);
    ctx.fillStyle = `rgba(${col},1)`;
    ctx.font = '500 24px "JetBrains Mono", monospace';
    ctx.fillText(eyebrow.toUpperCase().slice(0, 30), 32, 64);
    ctx.fillStyle = '#e8ecf5';
    ctx.font = '800 68px Syne, sans-serif';
    ctx.fillText(name, 32, 170);
    ctx.font = '400 22px "JetBrains Mono", monospace';
    ctx.fillStyle = `rgba(${col},0.9)`;
    ctx.fillText('open case study →', 32, 240);
  }).texture;
}

function Panel({
  i,
  name,
  eyebrow,
  id,
  ember,
}: {
  i: number;
  name: string;
  eyebrow: string;
  id: string;
  ember: boolean;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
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
  useFrame((s, dt) => {
    const m = ref.current;
    if (!m) return;
    const a = s.clock.elapsedTime * 0.12 + (i / projects.length) * Math.PI * 2;
    m.position.set(
      CENTER.x + Math.sin(a) * RADIUS,
      CENTER.y + Math.sin(a * 2 + i) * 0.06,
      CENTER.z + Math.cos(a) * RADIUS * 0.45,
    );
    m.lookAt(s.camera.position);
    const k = hover ? 1.15 : 1;
    m.scale.setScalar(THREE.MathUtils.damp(m.scale.x, k, 10, dt));
    // in daylight additive blending washes out; switch to normal blending
    mat.blending = sceneState.dayness > 0.5 ? THREE.NormalBlending : THREE.AdditiveBlending;
    mat.opacity = THREE.MathUtils.damp(mat.opacity, hover ? 1 : 0.78, 8, dt);
  });
  return (
    <mesh
      ref={ref}
      material={mat}
      name={`holo-${id}`}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
        document.body.dataset.sceneHover = 'open';
        play('tick');
      }}
      onPointerOut={() => {
        setHover(false);
        delete document.body.dataset.sceneHover;
      }}
      onClick={(e) => {
        e.stopPropagation();
        scrollToId(`project-${id}`);
      }}
    >
      <planeGeometry args={[0.56, 0.33]} />
    </mesh>
  );
}

export function HoloPanels() {
  return (
    <group>
      {projects.map((p, i) => (
        <Panel
          key={p.id}
          i={i}
          id={p.id}
          name={p.name}
          eyebrow={p.eyebrow.replace(/^\d+ · /, '')}
          ember={p.hue === 'ember'}
        />
      ))}
    </group>
  );
}
