import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mats } from '../materials/palette';
import { useDeskDrag } from '../hooks/useDeskDrag';
import { merge } from '../geo';
import { rim } from '../hooks/hover';

export function Plant() {
  const ref = useRef<THREE.Group>(null);
  const leaves = useRef<THREE.Group>(null);
  const { handlers, dragging } = useDeskDrag(ref, 0.09, 'Drag the plant', (on) =>
    rim(ref.current, on),
  );
  const spec = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        a: (i / 9) * Math.PI * 2,
        tilt: 0.35 + (i % 3) * 0.18,
        len: 0.16 + (i % 4) * 0.035,
      })),
    [],
  );
  const leafGeo = useMemo(
    () =>
      merge(
        spec.map((l) => ({
          g: new THREE.ConeGeometry(0.028, l.len, 8),
          p: [0, l.len / 2, 0] as [number, number, number],
          r: [Math.sin(l.a) * l.tilt, l.a, Math.cos(l.a) * l.tilt] as [number, number, number],
        })),
      ),
    [spec],
  );
  useFrame((s, dt) => {
    if (!ref.current) return;
    ref.current.position.y = THREE.MathUtils.damp(
      ref.current.position.y,
      dragging.current ? 0.8 : 0.75,
      10,
      dt,
    );
    if (leaves.current) leaves.current.rotation.z = Math.sin(s.clock.elapsedTime * 0.8) * 0.03;
  });
  return (
    <group ref={ref} position={[-1.3, 0.75, -0.3]} {...handlers} name="plant">
      <mesh position={[0, 0.06, 0]} material={mats.pot} castShadow receiveShadow>
        <cylinderGeometry args={[0.075, 0.058, 0.12, 20]} />
      </mesh>
      <group ref={leaves} position={[0, 0.11, 0]}>
        <mesh geometry={leafGeo} material={mats.leaf} castShadow />
      </group>
    </group>
  );
}
