import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { rng } from '../materials/textures';
import { sceneState } from '../hooks/sceneState';

export function Dust({ count = 90 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const { geo, mat } = useMemo(() => {
    const r = rng(11);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (r() - 0.5) * 5;
      pos[i * 3 + 1] = r() * 3;
      pos[i * 3 + 2] = (r() - 0.5) * 3;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({
      size: 0.012,
      color: '#FFD3A3',
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      sizeAttenuation: true,
    });
    return { geo: g, mat: m };
  }, [count]);
  useFrame((s) => {
    if (!ref.current) return;
    ref.current.rotation.y = s.clock.elapsedTime * 0.01;
    ref.current.position.y = Math.sin(s.clock.elapsedTime * 0.2) * 0.05;
    mat.color.set(sceneState.dayness > 0.5 ? '#E6EEF2' : '#FFD3A3');
    mat.opacity = 0.32 - sceneState.dayness * 0.14;
  });
  return <points ref={ref} geometry={geo} material={mat} />;
}
