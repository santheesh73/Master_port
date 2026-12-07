import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const cache = new Map<string, THREE.BufferGeometry>();

/** Cached bevelled box: every boxy prop uses rounded edges so highlights catch the edges. */
export function rbox(w: number, h: number, d: number, r = 0.008, seg = 2) {
  const key = `${w}|${h}|${d}|${r}|${seg}`;
  let g = cache.get(key);
  if (!g) {
    g = new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2));
    cache.set(key, g);
  }
  return g;
}

/** A plane bent into a gentle cylinder (concave toward the viewer). */
export function curvedPlane(w: number, h: number, radius: number, segs = 48) {
  const g = new THREE.PlaneGeometry(w, h, segs, 1);
  const p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setZ(i, (x * x) / (2 * radius));
  }
  g.computeVertexNormals();
  return g;
}

/** Tube along a smooth curve through the given points (cables). */
export function cable(points: [number, number, number][], radius = 0.008) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, Math.max(16, points.length * 10), radius, 6, false);
}

type Part = {
  g: THREE.BufferGeometry;
  p?: [number, number, number];
  r?: [number, number, number];
  s?: [number, number, number];
};
const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();

/** Bake several transformed parts into one geometry (one draw call). */
export function merge(parts: Part[]) {
  const list = parts.map(({ g, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] }) => {
    const c = (g.index ? g.toNonIndexed() : g.clone()) as THREE.BufferGeometry;
    for (const k of Object.keys(c.attributes))
      if (!['position', 'normal', 'uv'].includes(k)) c.deleteAttribute(k);
    m4.compose(new THREE.Vector3(...p), q.setFromEuler(e.set(...r)), new THREE.Vector3(...s));
    c.applyMatrix4(m4);
    return c;
  });
  const out = mergeGeometries(list, false)!;
  list.forEach((g) => g.dispose());
  return out;
}
