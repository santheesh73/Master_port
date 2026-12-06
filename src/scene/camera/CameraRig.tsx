import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useUI } from '@/store/ui';
import { SCREEN } from '../props/Monitor';

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const look = new THREE.Vector3();
const pos = new THREE.Vector3();

/**
 * Scroll-scrubbed camera: wide shot → push toward the monitor → through the screen.
 * Progress comes from the hero ScrollTrigger (store.heroProgress, read without re-rendering).
 * `offsetX` shifts the frame so the desk sits right of the hero copy on desktop.
 */
export function CameraRig({ offsetX, mobile }: { offsetX: number; mobile: boolean }) {
  const { camera, size } = useThree();
  const path = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        mobile
          ? [
              new THREE.Vector3(1.4, 2.3, 5.2),
              new THREE.Vector3(0.5, 1.6, 2.4),
              new THREE.Vector3(0.05, 1.28, 0.9),
              new THREE.Vector3(0, SCREEN.y, SCREEN.z + 0.26),
            ]
          : [
              new THREE.Vector3(2.1, 2.0, 3.9),
              new THREE.Vector3(0.9, 1.6, 2.2),
              new THREE.Vector3(0.1, 1.3, 0.8),
              new THREE.Vector3(0, SCREEN.y, SCREEN.z + 0.3),
            ],
        false,
        'centripetal',
      ),
    [mobile],
  );
  const targets = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.1, -0.35),
        new THREE.Vector3(0, 1.18, -0.38),
        new THREE.Vector3(0, SCREEN.y, -0.4),
        new THREE.Vector3(0, SCREEN.y, -0.5),
      ]),
    [],
  );
  const cam = camera as THREE.PerspectiveCamera;

  useFrame((s, dt) => {
    const p = ease(THREE.MathUtils.clamp(useUI.getState().heroProgress, 0, 1));
    path.getPoint(p, pos);
    targets.getPoint(p, look);
    // pointer parallax fades out as we fly in
    const par = (1 - p) * 0.25;
    pos.x += s.pointer.x * par;
    pos.y += s.pointer.y * par * 0.5;
    cam.position.lerp(pos, 1 - Math.exp(-dt * 8));
    cam.lookAt(look);
    const shift = offsetX * (1 - Math.min(1, p * 1.6));
    if (Math.abs(shift) > 0.001)
      cam.setViewOffset(size.width, size.height, -shift * size.width, 0, size.width, size.height);
    else cam.clearViewOffset();
  });
  return null;
}
