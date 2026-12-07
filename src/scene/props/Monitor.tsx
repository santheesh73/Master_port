import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { terminal } from '@/content';
import { useUI } from '@/store/ui';
import { formatIST } from '@/hooks/useIST';
import { play } from '@/lib/sound';
import { mats } from '../materials/palette';
import { canvasTexture } from '../materials/textures';
import { curvedPlane, rbox } from '../geo';
import { sceneState } from '../hooks/sceneState';
import { useHoverable } from '../hooks/hover';
import { drawTerminal, SCREEN_H, SCREEN_W, type TerminalState } from './terminalCanvas';

export const SCREEN = { w: 1.5, h: 0.6, y: 1.24, z: -0.38, bend: 2.4 };

export function Monitor({ typingSpeed = 38 }: { typingSpeed?: number }) {
  const { texture, ctx } = useMemo(() => canvasTexture(SCREEN_W, SCREEN_H, () => {}), []);
  const screenGeo = useMemo(() => curvedPlane(SCREEN.w, SCREEN.h, SCREEN.bend), []);
  const bezelGeo = useMemo(() => curvedPlane(SCREEN.w + 0.05, SCREEN.h + 0.07, SCREEN.bend), []);
  const backGeo = useMemo(() => curvedPlane(SCREEN.w + 0.05, SCREEN.h + 0.07, SCREEN.bend, 32), []);
  const screenMat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }),
    [texture],
  );
  const total = useMemo(() => terminal.code.join('\n').length, []);
  const state = useRef<TerminalState>({
    typed: 0,
    log: [],
    time: formatIST(new Date(), true),
    blink: true,
    running: false,
  });
  const acc = useRef(0);
  const lastDraw = useRef('');
  const runQueue = useRef<number[]>([]);
  const agentRuns = useUI((s) => s.agentRuns);
  const setLines = useUI((s) => s.setTerminalLines);

  useEffect(() => () => texture.dispose(), [texture]);

  // a click on the screen (or the HTML button) queues an agent run
  useEffect(() => {
    if (agentRuns === 0) return;
    const st = state.current;
    st.typed = total; // finish typing instantly if mid-way
    st.log = [];
    st.running = true;
    runQueue.current.forEach(clearTimeout);
    runQueue.current = terminal.agentRun.map((l, i) =>
      window.setTimeout(
        () => {
          st.log = [...st.log, l];
          play('key');
          if (i === terminal.agentRun.length - 1) {
            st.running = false;
            play('success');
            setLines(terminal.agentRun.map((x) => `${x.tag}: ${x.text}`));
          }
        },
        380 + i * 420,
      ),
    );
    const q = runQueue.current;
    return () => q.forEach(clearTimeout);
  }, [agentRuns, total, setLines]);

  const hov = useHoverable('run', 'Run the agent');
  useFrame((_, dt) => {
    screenMat.color.setScalar(sceneState.power);
    const st = state.current;
    if (st.typed < total) {
      acc.current += dt * typingSpeed;
      const n = Math.floor(acc.current);
      if (n > 0) {
        acc.current -= n;
        st.typed = Math.min(total, st.typed + n);
        if (st.typed === total) setLines(terminal.code);
      }
    }
    st.blink = Math.floor(performance.now() / 530) % 2 === 0;
    st.time = formatIST(new Date(), true);
    const key = `${st.typed}|${st.log.length}|${st.blink}|${st.time}|${st.running}`;
    if (key !== lastDraw.current) {
      lastDraw.current = key;
      drawTerminal(ctx, terminal, st);
      texture.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 0.75, -0.38]}>
      {/* stand: weighted base + tilted neck */}
      <mesh
        position={[0, 0.012, -0.03]}
        geometry={rbox(0.46, 0.022, 0.25, 0.01)}
        material={mats.metal}
        castShadow
        receiveShadow
      />
      <mesh
        position={[0, 0.22, -0.1]}
        rotation={[-0.12, 0, 0]}
        geometry={rbox(0.08, 0.42, 0.03, 0.012)}
        material={mats.metal}
        castShadow
      />
      <mesh
        position={[0, 0.46, -0.075]}
        geometry={rbox(0.16, 0.08, 0.05, 0.01)}
        material={mats.dark}
      />
      {/* bezel, back shell + screen */}
      <mesh
        geometry={backGeo}
        position={[0, SCREEN.y - 0.75, -0.035]}
        material={mats.dark}
        castShadow
      />
      <mesh
        geometry={bezelGeo}
        position={[0, SCREEN.y - 0.75, -0.012]}
        material={mats.bezel}
        castShadow
      />
      <mesh
        position={[0, SCREEN.y - 0.75 - SCREEN.h / 2 - 0.03, 0.01]}
        geometry={rbox(0.12, 0.012, 0.01, 0.004, 1)}
        material={mats.keyAccent}
      />
      <group ref={hov.ref}>
        <mesh
          geometry={screenGeo}
          position={[0, SCREEN.y - 0.75, 0]}
          material={screenMat}
          name="screen"
          onClick={(e) => {
            e.stopPropagation();
            useUI.getState().runAgent();
          }}
          onPointerOver={hov.over}
          onPointerOut={hov.out}
        />
      </group>
    </group>
  );
}
