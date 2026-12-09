import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mats } from '../materials/palette';
import { rbox } from '../geo';
import { sceneState } from '../hooks/sceneState';
import { play } from '@/lib/sound';

const ROWS = ['1234567890-=', 'qwertyuiop[]', "asdfghjkl;'", 'zxcvbnm,./'];
const K = 0.052; // key pitch
const dummy = new THREE.Object3D();

/**
 * Mechanical keyboard with rounded caps and a teal underglow; keys depress on the visitor's real
 * keypresses while the hero is in view.
 */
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
  const glow = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#FF9F45',
        transparent: true,
        opacity: 0.5,
        toneMapped: false,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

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
    glow.opacity = (1 - sceneState.dayness) * 0.55 * sceneState.power;
    const m = ref.current;
    if (!m) return;
    let moving = false;
    const d = depress.current;
    keys.forEach((k, i) => {
      if ((d[i] ?? 0) <= 0 && m.userData.ready) return;
      moving = true;
      d[i] = Math.max(0, (d[i] ?? 0) - dt * 6);
      dummy.position.set(k.x, 0.034 - (d[i] ?? 0) * 0.012, k.z);
      dummy.scale.set(k.w, 1, 1);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.userData.ready = true;
    if (moving) m.instanceMatrix.needsUpdate = true;
  });

  return (
    <group position={[0, 0.75, 0.3]} rotation={[0.04, 0, 0]}>
      <mesh
        position={[0, 0.014, 0]}
        geometry={rbox(0.8, 0.028, 0.31, 0.012)}
        material={mats.dark}
        castShadow
        receiveShadow
      />
      {/* underglow plate visible between the caps */}
      <mesh position={[0, 0.0285, 0]} rotation={[-Math.PI / 2, 0, 0]} material={glow}>
        <planeGeometry args={[0.74, 0.25]} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, mats.key, keys.length]} castShadow>
        <primitive object={rbox(K * 0.84, 0.022, K * 0.84, 0.006)} attach="geometry" />
      </instancedMesh>
      {/* accent escape key */}
      <mesh
        position={[-6.6 * K, 0.034, -1.5 * K]}
        geometry={rbox(K * 0.84, 0.022, K * 0.84, 0.006)}
        material={mats.keyAccent}
      />
    </group>
  );
}
