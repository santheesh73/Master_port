import { useRef } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { play } from '@/lib/sound';
import { clearHover, setHover } from './hover';

export const DESK = { top: 0.75, minX: -1.5, maxX: 1.5, minZ: -0.5, maxZ: 0.5 };
const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -DESK.top);
const hit = new THREE.Vector3();

/** Pointer-drag an object across the desk plane, clamped to the desk. */
export function useDeskDrag(
  ref: React.RefObject<THREE.Object3D | null>,
  radius = 0.08,
  label = 'Drag me',
  onHover?: (on: boolean) => void,
) {
  const dragging = useRef(false);
  const offset = useRef(new THREE.Vector3());
  return {
    dragging,
    handlers: {
      onPointerDown: (e: ThreeEvent<PointerEvent>) => {
        if (!ref.current) return;
        e.stopPropagation();
        (e.target as Element | null)?.setPointerCapture?.(e.pointerId);
        dragging.current = true;
        e.ray.intersectPlane(plane, hit);
        offset.current.set(ref.current.position.x - hit.x, 0, ref.current.position.z - hit.z);
        setHover('drag', label);
        play('pop');
      },
      onPointerMove: (e: ThreeEvent<PointerEvent>) => {
        if (!dragging.current || !ref.current) return;
        e.stopPropagation();
        if (!e.ray.intersectPlane(plane, hit)) return;
        ref.current.position.x = THREE.MathUtils.clamp(
          hit.x + offset.current.x,
          DESK.minX + radius,
          DESK.maxX - radius,
        );
        ref.current.position.z = THREE.MathUtils.clamp(
          hit.z + offset.current.z,
          DESK.minZ + radius,
          DESK.maxZ - radius,
        );
      },
      onPointerUp: (e: ThreeEvent<PointerEvent>) => {
        dragging.current = false;
        (e.target as Element | null)?.releasePointerCapture?.(e.pointerId);
        play('tick');
      },
      onPointerOver: (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHover('drag', label);
        onHover?.(true);
      },
      onPointerOut: () => {
        onHover?.(false);
        if (!dragging.current) clearHover();
      },
    },
  };
}
