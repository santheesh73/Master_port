import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor, useProgress } from '@react-three/drei';
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import type { BloomEffect } from 'postprocessing';
import * as THREE from 'three';
import { useUI } from '@/store/ui';
import { LightRig, type Tier } from './lights/LightRig';
import { CameraRig } from './camera/CameraRig';
import { sceneState } from './hooks/sceneState';
import { Room } from './props/Room';
import { Desk } from './props/Desk';
import { Monitor } from './props/Monitor';
import { Keyboard } from './props/Keyboard';
import { Mug } from './props/Mug';
import { Plant } from './props/Plant';
import { Notebook } from './props/Notebook';
import { StickyNote } from './props/StickyNote';
import { DeskLamp } from './props/DeskLamp';
import { RobotArm } from './props/RobotArm';
import { ServerTower } from './props/ServerTower';
import { Lever } from './props/Lever';
import { HoloPanels } from './props/HoloPanels';
import { Dust } from './props/Dust';

export interface LabSceneProps {
  /** Render loop runs only while the hero is on screen. */
  active: boolean;
  /** Simplified scene for phones / low-power devices. */
  lite: boolean;
  /** Phone layout: the scene lives in a framed card above the copy. */
  mobile: boolean;
}

/** Bloom only picks up emissives (they are not tone-mapped and exceed the threshold). */
function Post() {
  const bloom = useRef<BloomEffect>(null);
  useFrame(() => {
    if (bloom.current)
      bloom.current.intensity = 1.1 * (1 - sceneState.dayness) * (0.3 + 0.7 * sceneState.power);
  });
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        ref={bloom as never}
        mipmapBlur
        luminanceThreshold={0.92}
        luminanceSmoothing={0.12}
        intensity={1.1}
      />
      <Vignette eskil={false} offset={0.3} darkness={0.5} />
      <Noise opacity={0.035} />
    </EffectComposer>
  );
}

function Progress() {
  const { progress, active } = useProgress();
  const set = useUI((s) => s.setLoadProgress);
  useEffect(() => set(active ? progress / 100 : 1), [progress, active, set]);
  return null;
}

/** Signals the loader once two frames have actually been drawn. */
function ReadySignal() {
  const frames = useRef(0);
  const setReady = useUI((s) => s.setSceneReady);
  const debug = useRef(new URLSearchParams(location.search).has('stats'));
  useFrame(({ gl }) => {
    frames.current++;
    if (frames.current === 3) setReady();
    // `?stats` exposes renderer counters for QA (draw calls, triangles)
    if (debug.current) {
      // totals of the previous frame across all passes (scene + post)
      gl.info.autoReset = false;
      (window as unknown as { __gl?: object }).__gl = {
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
      };
      gl.info.reset();
    }
  });
  return null;
}

/** Steps shadows down with the quality tier (the Canvas `shadows` flag only applies at mount). */
function TierShadows({ tier }: { tier: Tier }) {
  const { gl, scene } = useThree();
  useEffect(() => {
    const on = tier !== 'low';
    if (gl.shadowMap.enabled === on) return;
    gl.shadowMap.enabled = on;
    scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(m)) m.forEach((x) => (x.needsUpdate = true));
      else if (m) m.needsUpdate = true;
    });
  }, [tier, gl, scene]);
  return null;
}

/**
 * Quality tiers. high: soft shadows, bloom, haze, dust. medium: cheaper shadows, bloom, no haze.
 * low: no post, no shadows, no particles. Phones and low-power devices start at medium;
 * PerformanceMonitor steps down when the frame rate dips.
 */
export default function LabScene({ active, lite, mobile }: LabSceneProps) {
  const [tier, setTier] = useState<Tier>(lite || mobile ? 'medium' : 'high');
  const down = () => setTier((t) => (t === 'high' ? 'medium' : 'low'));
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={mobile || lite ? [1, 1.5] : [1, 1.75]}
      shadows={tier === 'high' ? 'soft' : tier === 'medium'}
      camera={{ fov: 38, near: 0.05, far: 40, position: [2.1, 2.0, 3.9] }}
      gl={{
        antialias: tier !== 'high',
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        preserveDrawingBuffer: false,
      }}
      onCreated={({ scene }) => {
        scene.background = new THREE.Color('#131B23');
        scene.fog = new THREE.Fog('#131B23', 7, 16);
      }}
      style={{ touchAction: 'pan-y' }}
    >
      <PerformanceMonitor onDecline={down} flipflops={2} onFallback={() => setTier('low')} />
      <Progress />
      <ReadySignal />
      <TierShadows tier={tier} />
      <LightRig tier={tier} />
      <CameraRig mobile={mobile} />
      <Room lite={mobile} haze={tier === 'high'} />
      <Desk />
      <Monitor />
      <Keyboard active={active} />
      <Mug />
      <RobotArm />
      <ServerTower />
      <Lever />
      <HoloPanels />
      <DeskLamp haze={tier === 'high'} />
      <StickyNote />
      <Plant />
      <Notebook />
      {tier !== 'low' && <Dust count={tier === 'high' ? 220 : 80} />}
      {tier !== 'low' && <Post />}
    </Canvas>
  );
}
