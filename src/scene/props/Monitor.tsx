import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { terminal } from '@/content';
import { useUI } from '@/store/ui';
import { formatIST } from '@/hooks/useIST';
import { play } from '@/lib/sound';
import { mats } from '../materials/palette';
import { canvasTexture } from '../materials/textures';
import { drawTerminal, SCREEN_H, SCREEN_W, type TerminalState } from './terminalCanvas';

export const SCREEN = { w: 1.5, h: 0.6, y: 1.24, z: -0.38, bend: 2.4 };

/** A plane bent into a gentle cylinder (concave toward the viewer). */
function curvedPlane(w: number, h: number, radius: number, segs = 48) {
  const g = new THREE.PlaneGeometry(w, h, segs, 1);
  const p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setZ(i, (x * x) / (2 * radius));
  }
  g.computeVertexNormals();
  return g;
}

export function Monitor({ typingSpeed = 38 }: { typingSpeed?: number }) {
  const { texture, ctx } = useMemo(() => canvasTexture(SCREEN_W, SCREEN_H, () => {}), []);
  const screenGeo = useMemo(() => curvedPlane(SCREEN.w, SCREEN.h, SCREEN.bend), []);
  const bezelGeo = useMemo(() => curvedPlane(SCREEN.w + 0.06, SCREEN.h + 0.06, SCREEN.bend), []);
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

  useFrame((_, dt) => {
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
      {/* stand */}
      <mesh position={[0, 0.2, -0.06]} material={mats.metal} castShadow>
        <boxGeometry args={[0.06, 0.4, 0.04]} />
      </mesh>
      <mesh position={[0, 0.012, -0.02]} material={mats.metal} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.024, 0.22]} />
      </mesh>
      {/* bezel + screen */}
      <mesh
        geometry={bezelGeo}
        position={[0, SCREEN.y - 0.75, -0.012]}
        material={mats.bezel}
        castShadow
      />
      <mesh
        geometry={screenGeo}
        position={[0, SCREEN.y - 0.75, 0]}
        material={screenMat}
        name="screen"
        onClick={(e) => {
          e.stopPropagation();
          useUI.getState().runAgent();
        }}
        onPointerOver={() => (document.body.dataset.sceneHover = 'run')}
        onPointerOut={() => delete document.body.dataset.sceneHover}
      />
      {/* back shell */}
      <mesh position={[0, SCREEN.y - 0.75, -0.05]} material={mats.dark}>
        <boxGeometry args={[SCREEN.w * 0.8, SCREEN.h * 0.8, 0.06]} />
      </mesh>
    </group>
  );
}
