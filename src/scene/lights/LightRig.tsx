import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useUI } from '@/store/ui';
import { applyDayness } from '../materials/palette';
import { sceneState } from '../hooks/sceneState';

const lerp = THREE.MathUtils.lerp;
const fogNight = new THREE.Color('#05070f');
const fogDay = new THREE.Color('#f4f1ea');
const ambNight = new THREE.Color('#9fb4ff');
const ambDay = new THREE.Color('#fff3e2');

/**
 * Two light rigs blended by `dayness` (0 = Night Lab, 1 = Day Lab) over ~800 ms.
 * Night: dim ambient, teal rim, warm desk lamp, emissive screen as key.
 * Day: directional sun through the blinds with soft shadows, warmer exposure.
 */
export function LightRig({ shadows }: { shadows: boolean }) {
  const theme = useUI((s) => s.theme);
  const { gl, scene } = useThree();
  const amb = useRef<THREE.AmbientLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const screen = useRef<THREE.PointLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const first = useRef(true);

  useFrame((_, dt) => {
    const target = theme === 'light' ? 1 : 0;
    if (first.current) {
      sceneState.dayness = target;
      first.current = false;
    } else {
      // critically damped approach: ~95% of the way in ~0.8 s
      sceneState.dayness = THREE.MathUtils.damp(sceneState.dayness, target, 4.2, dt);
      if (Math.abs(sceneState.dayness - target) < 0.002) sceneState.dayness = target;
    }
    const d = sceneState.dayness;
    applyDayness(d);
    if (amb.current) {
      amb.current.intensity = lerp(0.18, 0.55, d);
      amb.current.color.copy(ambNight).lerp(ambDay, d);
    }
    if (hemi.current) hemi.current.intensity = lerp(0.25, 0.9, d);
    if (rim.current) rim.current.intensity = lerp(1.6, 0.1, d);
    if (lamp.current) lamp.current.intensity = lerp(2.4, 0, d);
    if (screen.current) screen.current.intensity = lerp(2.2, 0.4, d);
    if (sun.current) sun.current.intensity = lerp(0, 3.2, d);
    gl.toneMappingExposure = lerp(1.0, 1.12, d);
    if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(fogNight).lerp(fogDay, d);
    if (scene.background instanceof THREE.Color) scene.background.copy(fogNight).lerp(fogDay, d);
  });

  return (
    <>
      <ambientLight ref={amb} color="#9fb4ff" />
      <hemisphereLight ref={hemi} args={['#dfe8ff', '#2a2116', 0.3]} />
      <directionalLight ref={rim} color="#2ee6c5" position={[-3, 3, -2]} />
      <pointLight
        ref={lamp}
        color="#ffbf7a"
        position={[-0.8, 1.2, -0.3]}
        distance={3}
        decay={1.2}
      />
      <pointLight
        ref={screen}
        color="#8ff5e0"
        position={[0, 1.25, 0.15]}
        distance={2.6}
        decay={1.5}
      />
      <directionalLight
        ref={sun}
        color="#fff1d6"
        position={[-2.4, 3.2, -4]}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-1}
        shadow-bias={-0.0004}
        shadow-radius={4}
      />
    </>
  );
}
