import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sceneState } from '../hooks/sceneState';
import { mats } from '../materials/palette';
import {
  canvasTexture,
  drawBeam,
  drawBlindLight,
  drawBlob,
  drawCity,
  drawSoftRect,
} from '../materials/textures';
import { cable, merge, rbox } from '../geo';

/** Window on the back wall, right of the monitor. */
export const WINDOW = { x: 1.52, y: 1.78, w: 1.3, h: 1.12, z: -1.405 };

const BOOKS = [
  // [width, height, depth, colour] — a few spines on the wall shelf
  [0.035, 0.21, 0.15, '#FF9F45'],
  [0.028, 0.19, 0.14, '#E6EEF2'],
  [0.04, 0.23, 0.16, '#8FC3D6'],
  [0.03, 0.2, 0.15, '#3D4C5B'],
  [0.034, 0.18, 0.14, '#ffd36b'],
  [0.026, 0.21, 0.15, '#8FC3D6'],
  [0.038, 0.17, 0.15, '#c45f2a'],
] as const;

function basic(map: THREE.Texture, opts: THREE.MeshBasicMaterialParameters = {}) {
  return new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    ...opts,
  });
}

/**
 * The room shell: panelled back wall, wood floor with a kolam rug, a large window (night city with
 * bokeh / daylight and blinds), a wall shelf with books and a small plant, cable runs, baked
 * contact shadows, and cheap fake volumetrics (window shaft, lamp cone) on the high tier.
 */
export function Room({ lite, haze }: { lite: boolean; haze: boolean }) {
  const t = useMemo(() => {
    const night = canvasTexture(768, 640, (c, w, h) => drawCity(c, w, h, true)).texture;
    const day = canvasTexture(768, 640, (c, w, h) => drawCity(c, w, h, false)).texture;
    const blob = canvasTexture(128, 128, drawBlob).texture;
    const rect = canvasTexture(256, 160, drawSoftRect).texture;
    const stripes = canvasTexture(256, 256, drawBlindLight).texture;
    const beam = canvasTexture(64, 256, drawBeam).texture;
    return { night, day, blob, rect, stripes, beam };
  }, []);
  const m = useMemo(
    () => ({
      night: basic(t.night, { transparent: false, depthWrite: true }),
      day: basic(t.day),
      shadow: basic(t.rect, { color: '#000000', opacity: 0.55 }),
      blob: basic(t.blob, { color: '#000000', opacity: 0.45 }),
      ledPool: basic(t.blob, { color: '#FF9F45', blending: THREE.AdditiveBlending, opacity: 0.5 }),
      stripes: basic(t.stripes, { blending: THREE.AdditiveBlending, opacity: 0 }),
      shaft: basic(t.beam, {
        color: '#FFB066',
        blending: THREE.AdditiveBlending,
        opacity: 0.12,
        side: THREE.DoubleSide,
      }),
    }),
    [t],
  );
  useEffect(
    () => () => {
      Object.values(t).forEach((x) => x.dispose());
      Object.values(m).forEach((x) => x.dispose());
    },
    [t, m],
  );

  const books = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const im = books.current;
    if (!im) return;
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    let x = 0;
    BOOKS.forEach(([w, h, d, col], i) => {
      o.position.set(x + w / 2, h / 2, 0);
      o.rotation.z = i === BOOKS.length - 1 ? -0.28 : 0;
      if (i === BOOKS.length - 1) o.position.x += 0.03;
      o.scale.set(w, h, d);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      im.setColorAt(i, c.set(col));
      x += w + 0.004;
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }, []);

  const cables = useMemo(
    () => [
      cable([
        [0.02, 0.9, -0.5],
        [0.05, 0.6, -0.62],
        [0.12, 0.2, -0.82],
        [0.3, 0.012, -1.05],
        [0.95, 0.012, -1.3],
        [1.15, 0.2, -1.4],
      ]),
      cable([
        [2.0, 0.25, -0.45],
        [1.7, 0.012, -0.85],
        [1.35, 0.012, -1.3],
        [1.2, 0.2, -1.4],
      ]),
      cable(
        [
          [-1.05, 0.76, -0.45],
          [-1.15, 0.6, -0.62],
          [-1.25, 0.1, -0.9],
          [-1.4, 0.012, -1.3],
        ],
        0.005,
      ),
    ],
    [],
  );

  const win = useMemo(() => {
    const W = WINDOW.w;
    const H = WINDOW.h;
    const bars: [number, number, number, number][] = [
      [0, H / 2 + 0.03, W + 0.12, 0.06],
      [0, -H / 2 - 0.03, W + 0.12, 0.06],
      [-W / 2 - 0.03, 0, 0.06, H + 0.12],
      [W / 2 + 0.03, 0, 0.06, H + 0.12],
      [0, 0, 0.03, H],
      [0, 0.12, W, 0.025],
    ];
    return {
      frame: merge([
        ...bars.map(([x, y, w, h]) => ({
          g: rbox(w, h, 0.05, 0.008),
          p: [x, y, 0.02] as [number, number, number],
        })),
        { g: rbox(W + 0.24, 0.035, 0.16, 0.01), p: [0, -H / 2 - 0.07, 0.07] },
      ]),
      blinds: merge(
        Array.from({ length: 6 }, (_, i) => ({
          g: rbox(W - 0.04, 0.05, 0.004, 0.002, 1),
          p: [0, H / 2 - 0.05 - i * 0.065, 0.06] as [number, number, number],
          r: [-0.75, 0, 0] as [number, number, number],
        })),
      ),
      brackets: merge(
        [-0.36, 0.36].map((x) => ({
          g: rbox(0.02, 0.08, 0.06, 0.004),
          p: [x, -0.05, -0.06] as [number, number, number],
        })),
      ),
      leaves: merge(
        Array.from({ length: 6 }, (_, i) => ({
          g: new THREE.SphereGeometry(1, 8, 6),
          p: [Math.sin(i * 2.4) * 0.03, 0.12 + (i % 2) * 0.02, Math.cos(i * 2.4) * 0.02] as [
            number,
            number,
            number,
          ],
          r: [Math.cos(i * 2.4) * 0.6, i, Math.sin(i * 2.4) * 0.6] as [number, number, number],
          s: [0.022, 0.07, 0.01] as [number, number, number],
        })),
      ),
    };
  }, []);
  useEffect(() => () => Object.values(win).forEach((g) => g.dispose()), [win]);

  useFrame(() => {
    const d = sceneState.dayness;
    const pw = sceneState.power;
    m.night.color.setScalar(0.35 + 0.65 * pw);
    m.day.opacity = d;
    m.stripes.opacity = d * 0.16; // overcast: only a faint wash through the blinds
    m.ledPool.opacity = (1 - d) * 0.45 * pw;
    m.shaft.opacity = (1 - d) * 0.1 * pw;
    m.shadow.opacity = 0.35 + d * 0.25;
  });

  return (
    <group>
      {/* back wall + skirting */}
      <mesh position={[0, 3, -1.42]} material={mats.wall} receiveShadow>
        <planeGeometry args={[14, 6]} />
      </mesh>
      {/* side wall on the left so the corner reads as a room */}
      <mesh
        position={[-3.4, 3, 2]}
        rotation={[0, Math.PI / 2, 0]}
        material={mats.wall}
        receiveShadow
      >
        <planeGeometry args={[7, 6]} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 2]}
        material={mats.floor}
        receiveShadow
      >
        <planeGeometry args={[14, 8]} />
      </mesh>
      {/* rug with the kolam dot motif */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0.15, 0.003, 0.35]}
        material={mats.rug}
        receiveShadow
      >
        <planeGeometry args={[3.9, 2.5]} />
      </mesh>
      {/* baked contact shadow under the desk + LED pool */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0.02]} material={m.shadow}>
        <planeGeometry args={[3.7, 1.7]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.007, 0.75]} material={m.ledPool}>
        <planeGeometry args={[3.4, 0.7]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.05, 0.006, -0.2]} material={m.blob}>
        <planeGeometry args={[0.7, 0.7]} />
      </mesh>
      {/* day: sun through the blinds falls on the floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0.35]} position={[0.55, 0.008, 1.0]} material={m.stripes}>
        <planeGeometry args={[1.9, 1.5]} />
      </mesh>

      {/* window */}
      <group position={[WINDOW.x, WINDOW.y, WINDOW.z]}>
        <mesh position={[0, 0, -0.002]} material={m.night}>
          <planeGeometry args={[WINDOW.w, WINDOW.h]} />
        </mesh>
        <mesh material={m.day}>
          <planeGeometry args={[WINDOW.w, WINDOW.h]} />
        </mesh>
        {/* frame, mullions + sill (merged) and half-raised blinds */}
        <mesh geometry={win.frame} material={mats.frame} receiveShadow />
        {!lite && <mesh geometry={win.blinds} material={mats.blind} />}
      </group>
      {/* night: a faint teal shaft of light from the window (high tier only) */}
      {haze && (
        <mesh position={[1.25, 1.05, -0.55]} rotation={[0.55, 0.35, 0.35]} material={m.shaft}>
          <planeGeometry args={[1.1, 2.6]} />
        </mesh>
      )}

      {/* wall shelf with books and a small plant */}
      <group position={[-1.2, 1.36, -1.32]}>
        <mesh
          geometry={rbox(0.86, 0.03, 0.2, 0.008)}
          material={mats.shelf}
          castShadow
          receiveShadow
        />
        {[-0.36, 0.36].map((x) => (
          <mesh
            key={x}
            position={[x, -0.05, -0.06]}
            geometry={rbox(0.02, 0.08, 0.06, 0.004)}
            material={mats.metal}
          />
        ))}
        <instancedMesh
          ref={books}
          args={[undefined, mats.book, BOOKS.length]}
          position={[-0.38, 0.015, 0]}
          castShadow
        >
          <boxGeometry args={[1, 1, 1]} />
        </instancedMesh>
        <group position={[0.24, 0.015, 0]}>
          <mesh position={[0, 0.045, 0]} material={mats.pot} castShadow>
            <cylinderGeometry args={[0.045, 0.035, 0.09, 14]} />
          </mesh>
          <mesh geometry={win.leaves} material={mats.leaf} />
        </group>
        <mesh
          position={[0.4, 0.06, 0.01]}
          rotation={[0, -0.3, 0]}
          geometry={rbox(0.09, 0.09, 0.03, 0.006)}
          material={mats.dark}
          castShadow
        />
      </group>

      {/* cable runs + wall outlet */}
      {cables.map((g, i) => (
        <mesh key={i} geometry={g} material={mats.cable} />
      ))}
      <mesh
        position={[1.2, 0.22, -1.41]}
        geometry={rbox(0.08, 0.12, 0.02, 0.006)}
        material={mats.frame}
      />
    </group>
  );
}
