import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mats } from '../materials/palette';
import { useDeskDrag } from '../hooks/useDeskDrag';
import { useUI } from '@/store/ui';

const SPOTS: [number, number][] = [
  [0.95, 0.25],
  [0.6, -0.2],
  [1.25, -0.25],
  [0.55, 0.35],
];

export function Mug() {
  const ref = useRef<THREE.Group>(null);
  const steam = useRef<THREE.Group>(null);
  const { handlers, dragging } = useDeskDrag(ref, 0.07);
  const nudges = useUI((s) => s.sceneEvents.mug);
  const target = useRef<[number, number] | null>(null);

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
    if (steam.current) {
      steam.current.children.forEach((c, i) => {
        const t = (s.clock.elapsedTime * 0.4 + i / 3) % 1;
        c.position.y = 0.13 + t * 0.12;
        c.scale.setScalar(0.4 + t);
        ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.25;
      });
    }
  });

  return (
    <group ref={ref} position={[0.95, 0.75, 0.25]} {...handlers} name="mug">
      <mesh position={[0, 0.055, 0]} material={mats.mug} castShadow>
        <cylinderGeometry args={[0.045, 0.04, 0.11, 18]} />
      </mesh>
      <mesh
        position={[0.05, 0.06, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={mats.mug}
        castShadow
      >
        <torusGeometry args={[0.025, 0.008, 8, 16]} />
      </mesh>
      <mesh position={[0, 0.104, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.04, 18]} />
        <meshStandardMaterial color="#3b2416" roughness={0.3} />
      </mesh>
      <group ref={steam}>
        {[0, 1, 2].map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.018, 6, 6]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.2} depthWrite={false} />
          </mesh>
        ))}
      </group>
      {/* invisible, larger hit target for touch */}
      <mesh position={[0, 0.06, 0]} visible={false}>
        <cylinderGeometry args={[0.09, 0.09, 0.16, 8]} />
      </mesh>
    </group>
  );
}
