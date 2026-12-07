import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mats } from '../materials/palette';
import { canvasTexture, drawBlob, drawSoftDot } from '../materials/textures';
import { useDeskDrag } from '../hooks/useDeskDrag';
import { rim } from '../hooks/hover';
import { useUI } from '@/store/ui';

const SPOTS: [number, number][] = [
  [0.95, 0.25],
  [0.6, -0.2],
  [1.25, -0.25],
  [0.55, 0.35],
];
const PUFFS = 7;

/** Ceramic mug (lathe profile) with soft steam sprites; drag it, or use the button to move it. */
export function Mug() {
  const ref = useRef<THREE.Group>(null);
  const steam = useRef<THREE.Group>(null);
  const { handlers, dragging } = useDeskDrag(ref, 0.07, 'Drag the mug', (on) =>
    rim(ref.current, on),
  );
  const nudges = useUI((s) => s.sceneEvents.mug);
  const target = useRef<[number, number] | null>(null);

  const body = useMemo(() => {
    const pts = [
      [0, 0],
      [0.038, 0],
      [0.042, 0.004],
      [0.044, 0.05],
      [0.046, 0.108],
      [0.041, 0.108],
      [0.039, 0.02],
      [0, 0.02],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 28);
  }, []);
  const { puffMat, blobMat } = useMemo(
    () => ({
      puffMat: new THREE.SpriteMaterial({
        map: canvasTexture(64, 64, drawSoftDot).texture,
        transparent: true,
        depthWrite: false,
        opacity: 0.2,
      }),
      blobMat: new THREE.MeshBasicMaterial({
        map: canvasTexture(64, 64, drawBlob).texture,
        color: '#000',
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
    }),
    [],
  );
  useEffect(
    () => () => {
      body.dispose();
      puffMat.map?.dispose();
      puffMat.dispose();
      blobMat.map?.dispose();
      blobMat.dispose();
    },
    [body, puffMat, blobMat],
  );

  // keyboard / button alternative: move the mug to the next spot
  useEffect(() => {
    if (nudges) target.current = SPOTS[nudges % SPOTS.length] ?? null;
  }, [nudges]);

  useFrame((s, dt) => {
    const g = ref.current;
    if (!g) return;
    if (target.current && !dragging.current) {
      g.position.x = THREE.MathUtils.damp(g.position.x, target.current[0], 6, dt);
      g.position.z = THREE.MathUtils.damp(g.position.z, target.current[1], 6, dt);
    }
    g.position.y = THREE.MathUtils.damp(g.position.y, dragging.current ? 0.81 : 0.75, 10, dt);
    const st = steam.current;
    if (st) {
      st.children.forEach((c, i) => {
        const t = (s.clock.elapsedTime * 0.32 + i / PUFFS) % 1;
        c.position.set(
          Math.sin(t * 6 + i) * 0.012 * t,
          0.12 + t * 0.16,
          Math.cos(t * 5 + i) * 0.01 * t,
        );
        c.scale.setScalar(0.03 + t * 0.06);
      });
      puffMat.opacity = 0.16 * (1 - 0.4 * useUI.getState().heroProgress);
    }
  });

  return (
    <group ref={ref} position={[0.95, 0.75, 0.25]} {...handlers} name="mug">
      <mesh geometry={body} material={mats.mug} castShadow />
      <mesh
        position={[0.05, 0.058, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={mats.mug}
        castShadow
      >
        <torusGeometry args={[0.024, 0.007, 10, 20, Math.PI]} />
      </mesh>
      <mesh position={[0, 0.098, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{ noRim: true }}>
        <circleGeometry args={[0.04, 24]} />
        <meshStandardMaterial color="#3b2416" roughness={0.15} />
      </mesh>
      <mesh
        position={[0, 0.002, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={blobMat}
        userData={{ noRim: true }}
      >
        <planeGeometry args={[0.16, 0.16]} />
      </mesh>
      <group ref={steam}>
        {Array.from({ length: PUFFS }, (_, i) => (
          <sprite key={i} material={puffMat} />
        ))}
      </group>
      {/* invisible, larger hit target for touch */}
      <mesh position={[0, 0.06, 0]} visible={false}>
        <cylinderGeometry args={[0.09, 0.09, 0.16, 8]} />
      </mesh>
    </group>
  );
}
