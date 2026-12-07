import * as THREE from 'three';

/**
 * Points that must stay on screen (and clear of the hero copy) in the opening shot:
 * the desk, monitor, holo-panel arc, server tower, lamp, shelf, window and lever.
 * Keep this in step with the props when the set changes.
 */
export const FRAME_POINTS: THREE.Vector3[] = [
  // desk top + legs
  [-1.62, 0.0, 0.62],
  [1.62, 0.0, 0.62],
  [-1.62, 0.8, 0.62],
  [1.62, 0.8, 0.62],
  [-1.62, 0.8, -0.6],
  [1.62, 0.8, -0.6],
  // holo panels arc (outer corners)
  [-1.28, 2.42, -0.62],
  [1.28, 2.42, -0.62],
  [-1.28, 1.76, -0.5],
  [1.28, 1.76, -0.5],
  // server tower
  [2.3, 0.0, 0.0],
  [2.3, 1.15, -0.1],
  // lamp
  [-1.3, 1.25, -0.3],
  // wall shelf
  [-1.64, 1.3, -1.25],
  [-1.64, 1.62, -1.25],
  // window frame
  [2.25, 2.4, -1.38],
  [2.25, 1.1, -1.38],
].map(([x, y, z]) => new THREE.Vector3(x, y, z));

const v = new THREE.Vector3();

export interface FrameFit {
  zoom: number;
  dx: number;
  dy: number;
}

/**
 * Solve a zoom + view offset so the projected FRAME_POINTS fit inside
 * [left, width - pad] × [top, height - bottom], centred in that box.
 * `cam` must already sit at the opening pose (position + lookAt, zoom 1, no view offset).
 */
export function fitFrame(
  cam: THREE.PerspectiveCamera,
  width: number,
  height: number,
  box: { left: number; top: number; bottom: number; pad: number },
): FrameFit {
  cam.updateMatrixWorld();
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of FRAME_POINTS) {
    v.copy(p).project(cam);
    const x = (v.x * 0.5 + 0.5) * width;
    const y = (-v.y * 0.5 + 0.5) * height;
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const L = box.left + box.pad;
  const R = width - box.pad;
  const T = box.top + box.pad * 0.5;
  const B = height - box.bottom;
  const zoom = Math.min(1.25, (R - L) / (maxX - minX), (B - T) / (maxY - minY));
  const cx = width / 2;
  const cy = height / 2;
  const dx = (L + R) / 2 - (cx + ((minX + maxX) / 2 - cx) * zoom);
  const dy = (T + B) / 2 - (cy + ((minY + maxY) / 2 - cy) * zoom);
  return { zoom, dx, dy };
}
