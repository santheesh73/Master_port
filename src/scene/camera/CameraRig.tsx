import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useUI } from '@/store/ui';
import { SCREEN } from '../props/Monitor';
import { heroFrame } from '../hooks/sceneState';
import { fitFrame, type FrameFit } from './frame';

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const look = new THREE.Vector3();
const pos = new THREE.Vector3();
const probe = new THREE.PerspectiveCamera();
/** Centre of the code block on the terminal (canvas ≈ x 715 / 2048, y 300 / 820). */
const CODE = { x: (715 / 2048 - 0.5) * SCREEN.w, y: SCREEN.y + (0.5 - 300 / 820) * SCREEN.h };

/**
 * Scroll-scrubbed camera: wide shot → push toward the monitor → through the screen.
 * Progress comes from the hero ScrollTrigger (store.heroProgress, read without re-rendering).
 *
 * Opening shot framing: the rig projects the set's key points and solves a zoom + view offset
 * that keeps every prop right of the hero copy (heroFrame.textRight) and inside the viewport.
 * The fit eases out as the camera flies in, so the push into the terminal is unchanged.
 */
export function CameraRig({ mobile }: { mobile: boolean }) {
  const { camera, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const path = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        mobile
          ? [
              new THREE.Vector3(1.6, 2.2, 5.0),
              new THREE.Vector3(0.5, 1.6, 2.4),
              new THREE.Vector3(-0.1, 1.3, 0.9),
              new THREE.Vector3(CODE.x, CODE.y, SCREEN.z + 1.05),
            ]
          : [
              new THREE.Vector3(2.1, 2.0, 3.9),
              new THREE.Vector3(0.9, 1.6, 2.2),
              new THREE.Vector3(0.0, 1.32, 0.8),
              new THREE.Vector3(CODE.x, CODE.y, SCREEN.z + 0.95),
            ],
        false,
        'centripetal',
      ),
    [mobile],
  );
  const targets = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.1, 1.15, -0.35),
        new THREE.Vector3(0, 1.18, -0.38),
        new THREE.Vector3(CODE.x * 0.6, CODE.y, -0.4),
        new THREE.Vector3(CODE.x, CODE.y, -0.5),
      ]),
    [],
  );
  const fit = useRef<FrameFit>({ zoom: 1, dx: 0, dy: 0 });
  const solved = useRef('');
  const focus = useRef(0);

  useFrame((s, dt) => {
    // re-solve the opening framing when the canvas size or the copy's position changes
    const key = `${size.width}x${size.height}|${heroFrame.version}|${cam.fov}`;
    if (key !== solved.current) {
      solved.current = key;
      probe.fov = cam.fov;
      probe.aspect = size.width / size.height;
      probe.near = cam.near;
      probe.far = cam.far;
      probe.updateProjectionMatrix();
      probe.position.copy(path.getPoint(0));
      probe.lookAt(targets.getPoint(0));
      fit.current = fitFrame(probe, size.width, size.height, {
        left: heroFrame.textRight,
        top: heroFrame.safeTop,
        bottom: heroFrame.safeBottom,
        pad: mobile ? 12 : Math.max(24, size.width * 0.025),
      });
    }

    // the move completes at 80% of the pin (terminal fills the frame), then holds for the dissolve
    // the Agent Run game pulls the camera into the monitor wherever the scroll is
    const ui = useUI.getState();
    focus.current += ((ui.gameOn ? 1 : 0) - focus.current) * (1 - Math.exp(-dt * 3.5));
    const p = Math.max(
      ease(THREE.MathUtils.clamp(ui.heroProgress / 0.8, 0, 1)),
      ease(focus.current),
    );
    path.getPoint(p, pos);
    targets.getPoint(p, look);
    // pointer parallax fades out as we fly in
    const par = (1 - p) * 0.18;
    pos.x += s.pointer.x * par;
    pos.y += s.pointer.y * par * 0.5;
    cam.position.lerp(pos, 1 - Math.exp(-dt * 8));
    cam.lookAt(look);

    const k = 1 - Math.min(1, p * 1.6);
    const f = fit.current;
    const zoom = 1 + (f.zoom - 1) * k;
    if (Math.abs(cam.zoom - zoom) > 1e-4) {
      cam.zoom = zoom;
      cam.updateProjectionMatrix();
    }
    const dx = f.dx * k;
    const dy = f.dy * k;
    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5)
      cam.setViewOffset(size.width, size.height, -dx, -dy, size.width, size.height);
    else if (cam.view?.enabled) cam.clearViewOffset();
  });
  return null;
}
