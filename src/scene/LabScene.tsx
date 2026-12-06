import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerformanceMonitor, useProgress } from '@react-three/drei';
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import type { BloomEffect } from 'postprocessing';
import * as THREE from 'three';
import { useUI } from '@/store/ui';
import { LightRig } from './lights/LightRig';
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
  /** Horizontal frame shift (fraction of width) so the desk clears the hero copy. */
  offsetX: number;
}

function Post() {
  const bloom = useRef<BloomEffect>(null);
  useFrame(() => {
    if (bloom.current) bloom.current.intensity = 0.9 * (1 - sceneState.dayness);
  });
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        ref={bloom as never}
        mipmapBlur
        luminanceThreshold={0.55}
        luminanceSmoothing={0.2}
        intensity={0.9}
      />
      <Vignette eskil={false} offset={0.25} darkness={0.55} />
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
  useFrame(() => {
    frames.current++;
    if (frames.current === 3) setReady();
  });
  return null;
}

export default function LabScene({ active, lite, offsetX }: LabSceneProps) {
  const [quality, setQuality] = useState<'high' | 'low'>(lite ? 'low' : 'high');
  const high = quality === 'high' && !lite;
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={lite ? [1, 1.5] : [1, 1.75]}
      shadows={high ? 'soft' : false}
      camera={{ fov: 38, near: 0.01, far: 40, position: [2.1, 2.0, 3.9] }}
      gl={{
        antialias: !high,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        preserveDrawingBuffer: false,
      }}
      onCreated={({ scene }) => {
        scene.background = new THREE.Color('#05070f');
        scene.fog = new THREE.Fog('#05070f', 6, 14);
      }}
      style={{ touchAction: 'pan-y' }}
    >
      <PerformanceMonitor
        onDecline={() => setQuality('low')}
        flipflops={2}
        onFallback={() => setQuality('low')}
      />
      <Progress />
      <ReadySignal />
      <LightRig shadows={high} />
      <CameraRig offsetX={offsetX} mobile={lite} />
      <Room lite={lite} />
      <Desk />
      <Monitor />
      <Keyboard active={active} />
      <Mug />
      <RobotArm />
      <ServerTower />
      <Lever />
      <HoloPanels />
      <DeskLamp />
      <StickyNote />
      {!lite && <Plant />}
      {!lite && <Notebook />}
      <Dust count={high ? 260 : 70} />
      {high && <Post />}
    </Canvas>
  );
}
