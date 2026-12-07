import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mats } from '../materials/palette';
import { useUI } from '@/store/ui';
import { play } from '@/lib/sound';
import { merge, rbox } from '../geo';
import { useHoverable } from '../hooks/hover';
import { sceneState } from '../hooks/sceneState';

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

  const blades = useMemo(
    () =>
      merge(
        [0, 1, 2, 3, 4].map((i) => ({
          g: rbox(0.026, 0.17, 0.004, 0.002, 1),
          r: [0.25, 0, (i / 5) * Math.PI * 2] as [number, number, number],
        })),
      ),
    [],
  );
  const hov = useHoverable('spin', 'Spin the fan');
  const pwr = useHoverable('power', 'Power off the lab');
  const powerOff = useUI((s) => s.powerOff);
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
    const idle = sceneState.power < 0.5 ? 0 : 1.5;
    speed.current = THREE.MathUtils.damp(speed.current, idle, 0.6, dt);
    ledMat.color.setScalar(0.25 + 0.75 * sceneState.power);
    if (fan.current) fan.current.rotation.z -= speed.current * dt;
  });

  return (
    <group position={[2.05, 0, -0.25]} rotation={[0, -0.35, 0]} name="server">
      <group
        ref={hov.ref}
        onClick={(e) => {
          e.stopPropagation();
          spin();
        }}
        onPointerOver={hov.over}
        onPointerOut={hov.out}
      >
        <mesh
          position={[0, 0.56, 0]}
          geometry={rbox(0.34, 1.1, 0.36, 0.02, 3)}
          material={mats.server}
          castShadow
          receiveShadow
        />
        <mesh
          position={[0, 0.56, 0.176]}
          geometry={rbox(0.3, 1.04, 0.01, 0.006)}
          material={mats.dark}
        />
        <instancedMesh ref={leds} args={[undefined, ledMat, COLS * ROWS]} position={[0, 0, 0.004]}>
          <boxGeometry args={[0.014, 0.014, 0.004]} />
        </instancedMesh>
        <group position={[0.06, 0.32, 0.183]}>
          <mesh material={mats.dark}>
            <circleGeometry args={[0.1, 32]} />
          </mesh>
          <mesh position={[0, 0, 0.002]} material={mats.metal}>
            <torusGeometry args={[0.1, 0.006, 6, 40]} />
          </mesh>
          <group ref={fan} position={[0, 0, 0.003]}>
            <mesh geometry={blades} material={mats.metal} />
          </group>
        </group>
        <mesh position={[-0.09, 0.2, 0.183]} material={mats.deskEdge}>
          <boxGeometry args={[0.1, 0.006, 0.002]} />
        </mesh>
      </group>
      {/* power button: powers the lab down and opens the full-screen menu */}
      <group
        ref={pwr.ref}
        position={[0.1, 1.0, 0.185]}
        name="power-button"
        onClick={(e) => {
          e.stopPropagation();
          useUI.getState().togglePower();
        }}
        onPointerOver={pwr.over}
        onPointerOut={pwr.out}
      >
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.metal}>
          <cylinderGeometry args={[0.028, 0.028, 0.012, 24]} />
        </mesh>
        <mesh
          position={[0, 0, 0.007]}
          rotation={[0, 0, 0.7 * Math.PI]}
          material={powerOff ? mats.ember : mats.joint}
        >
          <torusGeometry args={[0.016, 0.0035, 8, 24, Math.PI * 1.6]} />
        </mesh>
        <mesh position={[0, 0.012, 0.007]} material={powerOff ? mats.ember : mats.joint}>
          <boxGeometry args={[0.004, 0.016, 0.003]} />
        </mesh>
        <mesh position={[0, 0, 0.02]} visible={false}>
          <boxGeometry args={[0.09, 0.09, 0.05]} />
        </mesh>
      </group>
    </group>
  );
}
