import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mats } from '../materials/palette';
import { useUI } from '@/store/ui';
import { play } from '@/lib/sound';

const COLS = 4;
const ROWS = 8;
const dummy = new THREE.Object3D();
const on = new THREE.Color('#2ee6c5');
const hot = new THREE.Color('#ff8a3d');
const off = new THREE.Color('#13203a');

export function ServerTower() {
  const leds = useRef<THREE.InstancedMesh>(null);
  const fan = useRef<THREE.Group>(null);
  const speed = useRef(1.5);
  const spins = useUI((s) => s.sceneEvents.fan);
  const seeds = useMemo(
    () => Array.from({ length: COLS * ROWS }, (_, i) => ((i * 7919) % 97) / 97),
    [],
  );
  const ledMat = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);

  useEffect(() => {
    const m = leds.current;
    if (!m) return;
    for (let i = 0; i < COLS * ROWS; i++) {
      dummy.position.set(-0.09 + (i % COLS) * 0.025, 0.95 - Math.floor(i / COLS) * 0.05, 0.181);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, off);
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);

  const spin = () => {
    speed.current = 40;
    play('fan');
  };
  useEffect(() => {
    if (spins) spin();
  }, [spins]);

  useFrame((s, dt) => {
    const m = leds.current;
    const time = s.clock.elapsedTime;
    if (m) {
      const busy = speed.current > 5;
      for (let i = 0; i < COLS * ROWS; i++) {
        const sd = seeds[i] ?? 0;
        const blink = Math.sin(time * (busy ? 18 : 3) * (0.5 + sd) + sd * 20) > (busy ? -0.2 : 0.4);
        m.setColorAt(i, blink ? (sd > 0.86 ? hot : on) : off);
      }
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    speed.current = THREE.MathUtils.damp(speed.current, 1.5, 0.6, dt);
    if (fan.current) fan.current.rotation.z -= speed.current * dt;
  });

  return (
    <group
      position={[2.05, 0, -0.25]}
      rotation={[0, -0.35, 0]}
      name="server"
      onClick={(e) => {
        e.stopPropagation();
        spin();
      }}
      onPointerOver={() => (document.body.dataset.sceneHover = 'spin')}
      onPointerOut={() => delete document.body.dataset.sceneHover}
    >
      <mesh position={[0, 0.55, 0]} material={mats.server} castShadow receiveShadow>
        <boxGeometry args={[0.34, 1.1, 0.36]} />
      </mesh>
      <instancedMesh ref={leds} args={[undefined, ledMat, COLS * ROWS]}>
        <boxGeometry args={[0.014, 0.014, 0.004]} />
      </instancedMesh>
      <group position={[0.06, 0.32, 0.182]}>
        <mesh material={mats.dark}>
          <circleGeometry args={[0.1, 24]} />
        </mesh>
        <group ref={fan} position={[0, 0, 0.002]}>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh
              key={i}
              rotation={[0, 0, (i / 5) * Math.PI * 2]}
              position={[0, 0, 0]}
              material={mats.metal}
            >
              <boxGeometry args={[0.018, 0.17, 0.004]} />
            </mesh>
          ))}
        </group>
      </group>
      <mesh position={[-0.09, 0.2, 0.181]} material={mats.deskEdge}>
        <boxGeometry args={[0.1, 0.006, 0.002]} />
      </mesh>
    </group>
  );
}
