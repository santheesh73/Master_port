import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mats } from '../materials/palette';
import { useUI } from '@/store/ui';
import { play } from '@/lib/sound';
import { rbox } from '../geo';
import { useHoverable } from '../hooks/hover';

const BASE = new THREE.Vector3(-0.95, 0.75, 0.05);
const L1 = 0.3;
const L2 = 0.3;
const REACH = { shoulder: 0.7, elbow: 2.1 }; // pose that puts the gripper at desk height
const tip = new THREE.Vector3();

type Phase = 'track' | 'turn' | 'lower' | 'grip' | 'lift' | 'carry' | 'drop';

/**
 * Small robot arm. Tracks the cursor with damped yaw/pitch ("IK-ish"); click it (or the button)
 * to pick up the glowing cube and drop it somewhere else on its arc.
 */
export function RobotArm() {
  const yaw = useRef<THREE.Group>(null);
  const shoulder = useRef<THREE.Group>(null);
  const elbow = useRef<THREE.Group>(null);
  const fingers = useRef<THREE.Group>(null);
  const tipRef = useRef<THREE.Object3D>(null);
  const cube = useRef<THREE.Mesh>(null);
  const cubeAngle = useRef(0.9); // yaw angle of the cube around the base
  const phase = useRef<Phase>('track');
  const t = useRef(0);
  const vy = useRef(0);
  const goal = useRef({ yaw: 0, shoulder: 0.2, elbow: 1.0, grip: 0 });
  const picks = useUI((s) => s.sceneEvents.arm);

  const start = () => {
    if (phase.current !== 'track') return;
    phase.current = 'turn';
    t.current = 0;
    play('whoosh');
  };
  useEffect(() => {
    if (picks) start();
  }, [picks]);

  // place the cube on the reach arc
  const cubeRest = (angle: number, out: THREE.Vector3) => {
    const r = L1 * Math.sin(REACH.shoulder) + L2 * Math.sin(REACH.shoulder + REACH.elbow);
    return out.set(BASE.x + Math.sin(angle) * r, BASE.y + 0.04, BASE.z + Math.cos(angle) * r);
  };

  useEffect(() => {
    if (cube.current) cubeRest(cubeAngle.current, cube.current.position);
  }, []);

  const go = (p: Phase) => {
    phase.current = p;
    t.current = 0;
  };

  useFrame((s, dt) => {
    const g = goal.current;
    t.current += dt;
    switch (phase.current) {
      case 'track':
        g.yaw = THREE.MathUtils.clamp(s.pointer.x * 1.1, -1.2, 1.2);
        g.shoulder = 0.25 - s.pointer.y * 0.35;
        g.elbow = 0.9 + s.pointer.y * 0.3;
        g.grip = 0;
        break;
      case 'turn':
        g.yaw = cubeAngle.current;
        g.shoulder = 0.3;
        g.elbow = 1.2;
        if (t.current > 0.6) go('lower');
        break;
      case 'lower':
        g.shoulder = REACH.shoulder;
        g.elbow = REACH.elbow;
        if (t.current > 0.55) go('grip');
        break;
      case 'grip':
        g.grip = 1;
        if (t.current > 0.25) {
          go('lift');
          play('tick');
        }
        break;
      case 'lift':
        g.shoulder = 0.2;
        g.elbow = 1.3;
        if (t.current > 0.5) {
          phase.current = 'carry';
          t.current = 0;
          cubeAngle.current =
            cubeAngle.current > 0 ? -0.6 - Math.random() * 0.4 : 0.6 + Math.random() * 0.5;
        }
        break;
      case 'carry':
        g.yaw = cubeAngle.current;
        if (t.current > 0.7) {
          go('drop');
          g.grip = 0;
          vy.current = 0;
          play('pop');
        }
        break;
      case 'drop':
        if (t.current > 0.8) phase.current = 'track';
        break;
    }
    const k = phase.current === 'track' ? 4 : 7;
    if (yaw.current)
      yaw.current.rotation.y = THREE.MathUtils.damp(yaw.current.rotation.y, g.yaw, k, dt);
    if (shoulder.current)
      shoulder.current.rotation.x = THREE.MathUtils.damp(
        shoulder.current.rotation.x,
        g.shoulder,
        k,
        dt,
      );
    if (elbow.current)
      elbow.current.rotation.x = THREE.MathUtils.damp(elbow.current.rotation.x, g.elbow, k, dt);
    if (fingers.current) {
      const gap = THREE.MathUtils.damp(
        fingers.current.children[0]!.position.x,
        g.grip ? 0.032 : 0.05,
        12,
        dt,
      );
      fingers.current.children[0]!.position.x = gap;
      fingers.current.children[1]!.position.x = -gap;
    }
    // cube follows the gripper while held, falls when dropped
    const c = cube.current;
    if (c && tipRef.current) {
      const held =
        phase.current === 'lift' ||
        phase.current === 'carry' ||
        (phase.current === 'grip' && t.current > 0.15);
      if (held) {
        tipRef.current.getWorldPosition(tip);
        c.position.lerp(tip, 0.5);
      } else if (phase.current === 'drop') {
        vy.current -= 9.8 * dt;
        c.position.y = Math.max(BASE.y + 0.04, c.position.y + vy.current * dt);
        if (c.position.y <= BASE.y + 0.04) {
          const rest = cubeRest(cubeAngle.current, tip);
          c.position.x = THREE.MathUtils.damp(c.position.x, rest.x, 8, dt);
          c.position.z = THREE.MathUtils.damp(c.position.z, rest.z, 8, dt);
        }
      }
      c.rotation.y += dt * (held ? 2 : 0.4);
    }
  });

  const hov = useHoverable('grab', 'Pick up the cube');
  const hover = {
    onPointerOver: hov.over,
    onPointerOut: hov.out,
    onClick: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      start();
    },
  };

  return (
    <group>
      <group ref={hov.ref} position={BASE} name="robot-arm" {...hover}>
        <mesh position={[0, 0.02, 0]} material={mats.dark} castShadow receiveShadow>
          <cylinderGeometry args={[0.09, 0.1, 0.04, 28]} />
        </mesh>
        <group ref={yaw}>
          <mesh position={[0, 0.08, 0]} material={mats.robot} castShadow>
            <cylinderGeometry args={[0.05, 0.065, 0.1, 24]} />
          </mesh>
          <group ref={shoulder} position={[0, 0.14, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={mats.joint}>
              <cylinderGeometry args={[0.035, 0.035, 0.1, 12]} />
            </mesh>
            <mesh
              position={[0, L1 / 2, 0]}
              geometry={rbox(0.05, L1, 0.05, 0.018, 3)}
              material={mats.robot}
              castShadow
            />
            <group ref={elbow} position={[0, L1, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]} material={mats.joint}>
                <cylinderGeometry args={[0.028, 0.028, 0.08, 12]} />
              </mesh>
              <mesh
                position={[0, L2 / 2, 0]}
                geometry={rbox(0.04, L2, 0.04, 0.014, 3)}
                material={mats.robot}
                castShadow
              />
              <group ref={fingers} position={[0, L2, 0]}>
                <mesh
                  position={[0.05, 0.03, 0]}
                  geometry={rbox(0.012, 0.06, 0.03, 0.004)}
                  material={mats.metal}
                  castShadow
                />
                <mesh
                  position={[-0.05, 0.03, 0]}
                  geometry={rbox(0.012, 0.06, 0.03, 0.004)}
                  material={mats.metal}
                  castShadow
                />
                <object3D ref={tipRef} position={[0, 0.045, 0]} />
              </group>
            </group>
          </group>
        </group>
        {/* larger invisible hit area */}
        <mesh position={[0, 0.3, 0]} visible={false}>
          <cylinderGeometry args={[0.16, 0.16, 0.6, 8]} />
        </mesh>
      </group>
      <mesh
        ref={cube}
        geometry={rbox(0.06, 0.06, 0.06, 0.008)}
        material={mats.cube}
        castShadow
        name="glow-cube"
      />
    </group>
  );
}
