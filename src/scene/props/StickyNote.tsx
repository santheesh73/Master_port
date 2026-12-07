import { useEffect, useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { profile } from '@/content';
import { canvasTexture } from '../materials/textures';
import { setHover as setSceneHover, clearHover } from '../hooks/hover';

/** Tamil sticky note on the monitor bezel, with an English tooltip on hover/focus. */
export function StickyNote() {
  const [hover, setHover] = useState(false);
  const [fontReady, setFontReady] = useState(false);
  useEffect(() => {
    document.fonts.load('600 34px "Noto Sans Tamil"', profile.stickyNote.tamil).then(
      () => setFontReady(true),
      () => setFontReady(true),
    );
  }, []);
  const tex = useMemo(
    () =>
      canvasTexture(256, 256, (ctx, w, h) => {
        ctx.fillStyle = '#ffd36b';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(0,0,0,0.06)';
        ctx.fillRect(0, 0, w, 34);
        ctx.fillStyle = '#2a1d05';
        ctx.font = '600 34px "Noto Sans Tamil", "Latha", sans-serif';
        ctx.textAlign = 'center';
        const words = profile.stickyNote.tamil.split(' ');
        words.forEach((wd, i) => ctx.fillText(wd, w / 2, 100 + i * 50));
      }).texture,
    // redraw once the Tamil webfont has loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fontReady],
  );
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), [tex]);
  return (
    <group position={[0.68, 1.03, -0.33]} rotation={[0, -0.25, -0.08]}>
      <mesh
        material={mat}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
          setSceneHover('read', 'Read the note');
        }}
        onPointerOut={() => {
          setHover(false);
          clearHover();
        }}
      >
        <planeGeometry args={[0.12, 0.12]} />
      </mesh>
      {hover && (
        <Html position={[0, 0.11, 0]} center distanceFactor={1.4} zIndexRange={[30, 0]}>
          <p className="panel w-56 px-3 py-2 text-center font-body text-xs text-ink shadow-xl">
            {profile.stickyNote.english}
          </p>
        </Html>
      )}
    </group>
  );
}
