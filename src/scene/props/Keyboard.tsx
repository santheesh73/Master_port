import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mats } from '../materials/palette';
import { play } from '@/lib/sound';

const ROWS = ['1234567890-=', 'qwertyuiop[]', "asdfghjkl;'", 'zxcvbnm,./'];
const K = 0.052; // key pitch
const dummy = new THREE.Object3D();

/** Mechanical keyboard; keys depress on the visitor's real keypresses while the hero is in view. */
export function Keyboard({ active }: { active: boolean }) {
  const keys = useMemo(() => {
    const list: { x: number; z: number; ch: string; w: number }[] = [];
    ROWS.forEach((row, r) => {
      [...row].forEach((ch, c) =>
        list.push({ ch, x: (c - 5.5) * K + r * 0.014, z: (r - 1.5) * K, w: 1 }),
      );
    });
    list.push({ ch: ' ', x: 0, z: 2.5 * K, w: 6 });
    list.push({ ch: 'Enter', x: 6.2 * K, z: 0.5 * K, w: 1.8 });
    list.push({ ch: 'Backspace', x: 6.6 * K, z: -1.5 * K, w: 1.4 });
    return list;
  }, []);
  const index = useMemo(() => new Map(keys.map((k, i) => [k.ch, i])), [keys]);
  const depress = useRef(new Float32Array(keys.length));
  const ref = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const i = index.get(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      const k = i ?? Math.abs([...e.key].reduce((a, c) => a + c.charCodeAt(0), 0)) % keys.length;
      depress.current[k] = 1;
      play('key');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, index, keys.length]);

  useFrame((_, dt) => {
    const m = ref.current;
    if (!m) return;
    keys.forEach((k, i) => {
      const d = depress.current;
      d[i] = Math.max(0, (d[i] ?? 0) - dt * 6);
      dummy.position.set(k.x, 0.03 - (d[i] ?? 0) * 0.012, k.z);
      dummy.scale.set(k.w, 1, 1);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <group position={[0, 0.75, 0.3]} rotation={[0.04, 0, 0]}>
      <mesh position={[0, 0.012, 0]} material={mats.dark} castShadow receiveShadow>
        <boxGeometry args={[0.78, 0.024, 0.3]} />
      </mesh>
      <instancedMesh
        ref={ref}
        args={[undefined, undefined, keys.length]}
        material={mats.key}
        castShadow
      >
        <boxGeometry args={[K * 0.86, 0.02, K * 0.86]} />
      </instancedMesh>
      {/* accent escape key */}
      <mesh position={[-6.6 * K, 0.03, -1.5 * K]} material={mats.keyAccent}>
        <boxGeometry args={[K * 0.86, 0.02, K * 0.86]} />
      </mesh>
    </group>
  );
}
