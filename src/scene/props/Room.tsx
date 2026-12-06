import { useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { sceneState } from '../hooks/sceneState';
import * as THREE from 'three';
import { mats } from '../materials/palette';
import { canvasTexture, drawCity } from '../materials/textures';

/** Back wall, floor, and a window with a skyline (night) or daylight + blinds (day). */
export function Room({ lite }: { lite: boolean }) {
  const night = useMemo(
    () => canvasTexture(512, 384, (c, w, h) => drawCity(c, w, h, true)).texture,
    [],
  );
  const day = useMemo(
    () => canvasTexture(512, 384, (c, w, h) => drawCity(c, w, h, false)).texture,
    [],
  );
  const nightMat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: night, toneMapped: false, transparent: true }),
    [night],
  );
  const dayMat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: day, toneMapped: false, transparent: true }),
    [day],
  );
  useFrame(() => {
    nightMat.opacity = 1 - sceneState.dayness;
    dayMat.opacity = sceneState.dayness;
  });
  return (
    <group>
      <mesh position={[0, 2, -1.42]} material={mats.wall} receiveShadow>
        <planeGeometry args={[12, 6]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mats.floor} receiveShadow>
        <planeGeometry args={[14, 10]} />
      </mesh>
      {/* window */}
      <group position={[-2.55, 1.75, -1.4]}>
        <mesh material={mats.dark}>
          <boxGeometry args={[1.5, 1.12, 0.02]} />
        </mesh>
        <mesh position={[0, 0, 0.012]} material={nightMat}>
          <planeGeometry args={[1.4, 1.02]} />
        </mesh>
        <mesh position={[0, 0, 0.013]} material={dayMat}>
          <planeGeometry args={[1.4, 1.02]} />
        </mesh>
        {!lite &&
          Array.from({ length: 11 }, (_, i) => (
            <mesh
              key={i}
              position={[0, 0.47 - i * 0.085, 0.05]}
              rotation={[-0.9, 0, 0]}
              material={mats.blind}
              castShadow
            >
              <boxGeometry args={[1.42, 0.05, 0.004]} />
            </mesh>
          ))}
        <mesh position={[0, -0.57, 0.04]} material={mats.dark}>
          <boxGeometry args={[1.6, 0.03, 0.1]} />
        </mesh>
      </group>
    </group>
  );
}
