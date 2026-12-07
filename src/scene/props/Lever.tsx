import { useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { mats } from '../materials/palette';
import { useUI } from '@/store/ui';
import { play } from '@/lib/sound';
import { rbox } from '../geo';
import { useHoverable } from '../hooks/hover';

/** Wall breaker switch. Click or drag it down to flip the theme; mirrors the nav toggle. */
export function Lever() {
  const handle = useRef<THREE.Group>(null);
  const theme = useUI((s) => s.theme);
  const startY = useRef<number | null>(null);
  const hov = useHoverable('pull', theme === 'dark' ? 'Lights on' : 'Lights off');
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
      ref={hov.ref}
      position={[1.45, 0.97, -1.38]}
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
      onPointerOver={hov.over}
      onPointerOut={() => {
        startY.current = null;
        hov.out();
      }}
    >
      <mesh geometry={rbox(0.2, 0.3, 0.04, 0.014)} material={mats.dark} castShadow />
      <mesh
        position={[0, 0.11, 0.022]}
        geometry={rbox(0.14, 0.022, 0.01, 0.004, 1)}
        material={mats.ember}
      />
      <group ref={handle} position={[0, -0.02, 0.03]}>
        <mesh
          position={[0, 0, 0.06]}
          rotation={[Math.PI / 2, 0, 0]}
          material={mats.metal}
          castShadow
        >
          <cylinderGeometry args={[0.012, 0.012, 0.12, 8]} />
        </mesh>
        <mesh
          position={[0, 0, 0.13]}
          geometry={rbox(0.1, 0.035, 0.035, 0.012)}
          material={mats.joint}
        />
      </group>
      {/* generous hit area */}
      <mesh position={[0, 0, 0.08]} visible={false}>
        <boxGeometry args={[0.3, 0.42, 0.18]} />
      </mesh>
    </group>
  );
}
