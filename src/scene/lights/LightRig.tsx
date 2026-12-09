import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useUI } from '@/store/ui';
import { applyDayness } from '../materials/palette';
import { sceneState } from '../hooks/sceneState';

const lerp = THREE.MathUtils.lerp;
const fogNight = new THREE.Color('#131B23');
const fogDay = new THREE.Color('#D5DDE2');
const ambNight = new THREE.Color('#9FB4C4');
const ambDay = new THREE.Color('#EEF3F6');
const windowNight = new THREE.Color('#FFB066');
const windowDay = new THREE.Color('#DFE8EE');

export type Tier = 'high' | 'medium' | 'low';

/**
 * Two light rigs blended by `dayness` (0 = Night Lab, 1 = Day Lab) over ~800 ms.
 * Night: the monitor is the key (cool, from the front), the articulated desk lamp adds a warm pool
 * (its spot light lives in DeskLamp), and the window throws a teal rim; bloom catches emissives only.
 * Day: a directional sun through the window with crisp soft shadows, warm bounce from the floor,
 * higher exposure and no bloom. The window light is the single shadow caster in both rigs.
 * `power` (the server's power button) dims everything to a standby glow.
 */
export function LightRig({ tier }: { tier: Tier }) {
  const theme = useUI((s) => s.theme);
  const powerOff = useUI((s) => s.powerOff);
  const { gl, scene } = useThree();
  const amb = useRef<THREE.AmbientLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const win = useRef<THREE.DirectionalLight>(null);
  const screen = useRef<THREE.PointLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const first = useRef(true);
  const shadows = tier !== 'low';

  useFrame((_, dt) => {
    const target = theme === 'light' ? 1 : 0;
    const pTarget = powerOff ? 0 : 1;
    if (first.current) {
      sceneState.dayness = target;
      sceneState.power = pTarget;
      first.current = false;
    } else {
      // critically damped approach: ~95% of the way in ~0.8 s
      sceneState.dayness = THREE.MathUtils.damp(sceneState.dayness, target, 4.2, dt);
      if (Math.abs(sceneState.dayness - target) < 0.002) sceneState.dayness = target;
      sceneState.power = THREE.MathUtils.damp(sceneState.power, pTarget, 3, dt);
      if (Math.abs(sceneState.power - pTarget) < 0.002) sceneState.power = pTarget;
    }
    const d = sceneState.dayness;
    const pw = sceneState.power;
    const dim = 0.25 + 0.75 * pw;
    applyDayness(d, pw);
    if (amb.current) {
      amb.current.intensity = lerp(0.35, 0.5, d) * dim;
      amb.current.color.copy(ambNight).lerp(ambDay, d);
    }
    if (hemi.current) hemi.current.intensity = lerp(0.55, 1.1, d) * dim;
    if (win.current) {
      win.current.intensity = lerp(1.6, 3.4, d) * dim;
      win.current.color.copy(windowNight).lerp(windowDay, d);
    }
    if (screen.current) screen.current.intensity = lerp(3.2, 0.35, d) * pw;
    if (fill.current) fill.current.intensity = lerp(0.6, 0.5, d) * dim;
    gl.toneMappingExposure = lerp(1.05, 1.0, d) * (0.7 + 0.3 * pw);
    if (scene.fog instanceof THREE.Fog) scene.fog.color.copy(fogNight).lerp(fogDay, d);
    if (scene.background instanceof THREE.Color) scene.background.copy(fogNight).lerp(fogDay, d);
  });

  return (
    <>
      <ambientLight ref={amb} color="#9FB4C4" />
      {/* sky above, warm floor bounce below */}
      <hemisphereLight ref={hemi} args={['#DBE6EE', '#4A5058', 0.4]} />
      {/* window light: sodium street light at night, overcast sky by day; the one shadow caster */}
      <directionalLight
        ref={win}
        position={[2.6, 3.6, -3.2]}
        castShadow={shadows}
        shadow-mapSize={tier === 'high' ? [2048, 2048] : [1024, 1024]}
        shadow-camera-left={-3.2}
        shadow-camera-right={3.2}
        shadow-camera-top={3}
        shadow-camera-bottom={-1.5}
        shadow-camera-near={0.5}
        shadow-camera-far={12}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
        shadow-radius={tier === 'high' ? 5 : 2}
      />
      {/* monitor key light */}
      <pointLight
        ref={screen}
        color="#FFB066"
        position={[0, 1.25, 0.25]}
        distance={2.8}
        decay={1.4}
      />
      {/* soft front fill so the set never goes muddy */}
      <directionalLight ref={fill} color="#C8D6E0" position={[1.5, 2.5, 4]} />
    </>
  );
}
