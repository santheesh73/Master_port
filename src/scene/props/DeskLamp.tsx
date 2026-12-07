import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mats } from '../materials/palette';
import { canvasTexture, drawBeam } from '../materials/textures';
import { sceneState } from '../hooks/sceneState';

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
// joint positions in world space: base → elbow → head, aimed at the desk in front of the keyboard
const A = v(-1.12, 0.785, -0.32);
const B = v(-1.22, 1.13, -0.44);
const C = v(-0.88, 1.22, -0.2);
const T = v(-0.68, 0.75, 0.06);
const up = v(0, 1, 0);

function Segment({ a, b, r }: { a: THREE.Vector3; b: THREE.Vector3; r: number }) {
  const { pos, quat, len } = useMemo(() => {
    const d = b.clone().sub(a);
    return {
      pos: a.clone().add(b).multiplyScalar(0.5),
      quat: new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize()),
      len: d.length(),
    };
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat} material={mats.lamp} castShadow>
      <cylinderGeometry args={[r, r, len, 10]} />
    </mesh>
  );
}

/**
 * Articulated desk lamp: weighted base, two arms with joints and a spring, a shade with an
 * emissive bulb, a warm spot light on the desk and (high tier) a faint volumetric cone.
 */
export function DeskLamp({ haze }: { haze: boolean }) {
  const spot = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.copy(T);
    return o;
  }, []);
  const head = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(up, C.clone().sub(T).normalize()),
    [],
  );
  const coneLen = C.distanceTo(T);
  const coneMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: canvasTexture(64, 256, drawBeam).texture,
        color: '#ffbf7a',
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    [],
  );
  useEffect(
    () => () => {
      coneMat.map?.dispose();
      coneMat.dispose();
    },
    [coneMat],
  );
  useFrame(() => {
    const night = (1 - sceneState.dayness) * sceneState.power;
    if (spot.current) spot.current.intensity = 7 * night;
    coneMat.opacity = 0.13 * night;
  });
  return (
    <group name="desk-lamp">
      <mesh position={[A.x, 0.765, A.z]} material={mats.lamp} castShadow receiveShadow>
        <cylinderGeometry args={[0.085, 0.095, 0.03, 24]} />
      </mesh>
      <Segment a={A} b={B} r={0.009} />
      <Segment a={B} b={C} r={0.008} />
      {/* spring alongside the lower arm */}
      <Segment
        a={A.clone().add(v(0.02, 0.03, 0))}
        b={B.clone()
          .lerp(A, 0.25)
          .add(v(0.02, 0, 0))}
        r={0.004}
      />
      {[A, B].map((p, i) => (
        <mesh key={i} position={p} material={mats.joint}>
          <sphereGeometry args={[0.018, 12, 10]} />
        </mesh>
      ))}
      <group position={C} quaternion={head}>
        {/* shade opens downward along -y (toward the desk) */}
        <mesh position={[0, -0.045, 0]} material={mats.shade} castShadow>
          <cylinderGeometry args={[0.03, 0.075, 0.1, 24, 1, true]} />
        </mesh>
        <mesh position={[0, 0.008, 0]} material={mats.shade}>
          <sphereGeometry args={[0.032, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh position={[0, -0.07, 0]} material={mats.bulb}>
          <sphereGeometry args={[0.022, 14, 10]} />
        </mesh>
        {haze && (
          <mesh position={[0, -0.1 - coneLen / 2, 0]} material={coneMat} userData={{ noRim: true }}>
            <cylinderGeometry args={[0.07, 0.34, coneLen, 24, 1, true]} />
          </mesh>
        )}
      </group>
      <primitive object={target} />
      <spotLight
        ref={spot}
        position={C}
        target={target}
        color="#ffbf7a"
        angle={0.62}
        penumbra={0.7}
        distance={2.4}
        decay={1.6}
      />
    </group>
  );
}
