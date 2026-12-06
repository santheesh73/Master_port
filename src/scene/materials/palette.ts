import * as THREE from 'three';

/**
 * Shared, theme-aware materials. Each entry holds a night and a day colour; `applyDayness`
 * blends them every frame while the theme transition runs (~800 ms), so every prop relights together.
 * To swap a prop for a Blender .glb, reuse these materials by name on the loaded meshes.
 */
type Spec = {
  night: string;
  day: string;
  emissiveNight?: string;
  emissiveDay?: string;
  ei?: [number, number];
  rough?: number;
  metal?: number;
};

const specs = {
  wall: { night: '#0a1022', day: '#ece6da', rough: 1 },
  floor: { night: '#070b18', day: '#d9cfbd', rough: 0.95 },
  desk: { night: '#151d36', day: '#e9e1d1', rough: 0.7 },
  deskEdge: {
    night: '#2ee6c5',
    day: '#0f8f7e',
    emissiveNight: '#2ee6c5',
    emissiveDay: '#000000',
    ei: [1.4, 0],
  },
  dark: { night: '#0b1020', day: '#2a2f3d', rough: 0.5, metal: 0.3 },
  metal: { night: '#3a4563', day: '#9aa3b5', rough: 0.35, metal: 0.8 },
  bezel: { night: '#05070f', day: '#1b1f2b', rough: 0.4, metal: 0.4 },
  key: { night: '#1a2340', day: '#f7f4ee', rough: 0.6 },
  keyAccent: {
    night: '#2ee6c5',
    day: '#0f8f7e',
    emissiveNight: '#2ee6c5',
    emissiveDay: '#000000',
    ei: [0.6, 0],
  },
  ember: {
    night: '#ff8a3d',
    day: '#e0641e',
    emissiveNight: '#ff8a3d',
    emissiveDay: '#000000',
    ei: [1.2, 0],
  },
  mug: { night: '#e8ecf5', day: '#0e1222', rough: 0.4 },
  pot: { night: '#ff8a3d', day: '#c4572a', rough: 0.8 },
  leaf: { night: '#1f6b5c', day: '#3f8f5a', rough: 0.8 },
  paper: { night: '#c9ceda', day: '#fffdf8', rough: 0.9 },
  notebook: { night: '#22304f', day: '#0f8f7e', rough: 0.8 },
  robot: { night: '#d7dce8', day: '#f2efe8', rough: 0.4, metal: 0.2 },
  joint: {
    night: '#2ee6c5',
    day: '#0f8f7e',
    emissiveNight: '#2ee6c5',
    emissiveDay: '#000000',
    ei: [0.8, 0],
  },
  cube: {
    night: '#ff8a3d',
    day: '#e0641e',
    emissiveNight: '#ff8a3d',
    emissiveDay: '#e0641e',
    ei: [2.2, 0.25],
  },
  server: { night: '#0e1426', day: '#2b3142', rough: 0.45, metal: 0.5 },
  lamp: { night: '#2a3354', day: '#0e1222', rough: 0.4, metal: 0.5 },
  bulb: {
    night: '#ffd7a8',
    day: '#fff4e0',
    emissiveNight: '#ffcf96',
    emissiveDay: '#fff1d8',
    ei: [3, 0.4],
  },
  blind: { night: '#141c33', day: '#f8f5ef', rough: 0.8 },
} satisfies Record<string, Spec>;

export type MatName = keyof typeof specs;

const tmpA = new THREE.Color();
const tmpB = new THREE.Color();

export const mats = Object.fromEntries(
  Object.entries(specs).map(([k, s]) => {
    const sp = s as Spec;
    const m = new THREE.MeshStandardMaterial({
      color: sp.night,
      roughness: sp.rough ?? 0.6,
      metalness: sp.metal ?? 0,
      flatShading: true,
    });
    if (sp.emissiveNight) {
      m.emissive.set(sp.emissiveNight);
      m.emissiveIntensity = sp.ei?.[0] ?? 1;
    }
    m.name = k;
    return [k, m];
  }),
) as Record<MatName, THREE.MeshStandardMaterial>;

export function applyDayness(d: number) {
  for (const [k, s] of Object.entries(specs) as [MatName, Spec][]) {
    const m = mats[k];
    m.color.copy(tmpA.set(s.night)).lerp(tmpB.set(s.day), d);
    if (s.emissiveNight) {
      m.emissive.copy(tmpA.set(s.emissiveNight)).lerp(tmpB.set(s.emissiveDay ?? '#000'), d);
      const [n, dy] = s.ei ?? [1, 0];
      m.emissiveIntensity = n + (dy - n) * d;
    }
  }
}
