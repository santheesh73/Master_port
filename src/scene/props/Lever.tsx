import { useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { mats } from '../materials/palette';
import { useUI } from '@/store/ui';
import { play } from '@/lib/sound';

/** Wall breaker switch. Click or drag it down to flip the theme; mirrors the nav toggle. */
export function Lever() {
  const handle = useRef<THREE.Group>(null);
  const theme = useUI((s) => s.theme);
  const startY = useRef<number | null>(null);
  const flip = () => {
    useUI.getState().toggleTheme();
    play('clunk');
  };
  useFrame((_, dt) => {
    if (!handle.current) return;
    // up = dark ("lights off"), down = light
    const target = theme === 'dark' ? -0.6 : 0.6;
    handle.current.rotation.x = THREE.MathUtils.damp(handle.current.rotation.x, target, 10, dt);
  });
  return (
    <group
      position={[1.55, 1.55, -1.38]}
      name="lever"
      onPointerDown={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        startY.current = e.clientY;
      }}
      onPointerUp={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        if (startY.current !== null) flip();
        startY.current = null;
      }}
      onPointerOver={() => (document.body.dataset.sceneHover = 'pull')}
      onPointerOut={() => {
        startY.current = null;
        delete document.body.dataset.sceneHover;
      }}
    >
      <mesh material={mats.dark} castShadow>
        <boxGeometry args={[0.22, 0.34, 0.04]} />
      </mesh>
      <mesh position={[0, 0.12, 0.025]} material={mats.ember}>
        <boxGeometry args={[0.16, 0.025, 0.01]} />
      </mesh>
      <group ref={handle} position={[0, -0.02, 0.03]}>
        <mesh
          position={[0, 0, 0.06]}
          rotation={[Math.PI / 2, 0, 0]}
          material={mats.metal}
          castShadow
        >
          <cylinderGeometry args={[0.012, 0.012, 0.12, 8]} />
        </mesh>
        <mesh position={[0, 0, 0.13]} material={mats.joint}>
          <boxGeometry args={[0.1, 0.035, 0.035]} />
        </mesh>
      </group>
      {/* generous hit area */}
      <mesh position={[0, 0, 0.08]} visible={false}>
        <boxGeometry args={[0.3, 0.42, 0.18]} />
      </mesh>
    </group>
  );
}
