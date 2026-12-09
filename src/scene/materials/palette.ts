import * as THREE from 'three';
import { canvasTexture, drawRug, drawWallPanels, drawWood, tiled } from './textures';

/**
 * Shared, theme-aware materials. Each entry holds a night and a day colour; `applyDayness`
 * blends them every frame while the theme transition runs (~800 ms), so every prop relights together.
 * Textured entries use greyscale procedural maps tinted by the blended colour.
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
  map?: () => THREE.Texture;
  /** emissive materials that should bloom are not tone-mapped */
  glow?: boolean;
};

const wood = () => tiled(canvasTexture(512, 512, drawWood).texture, 1.4, 1);
const floorWood = () => tiled(canvasTexture(512, 512, drawWood).texture, 3, 6);
const wall = () => tiled(canvasTexture(512, 256, drawWallPanels).texture, 3, 1);
const rug = () => canvasTexture(768, 512, drawRug).texture;

const specs = {
  wall: { night: '#222C36', day: '#C9D2D6', rough: 0.95, map: wall },
  floor: { night: '#161E26', day: '#8D7A68', rough: 0.8, map: floorWood },
  rug: { night: '#2C3A48', day: '#5E7482', rough: 1, map: rug },
  desk: { night: '#3A4450', day: '#A89580', rough: 0.55, map: wood },
  deskEdge: {
    night: '#FF9F45',
    day: '#B4560F',
    emissiveNight: '#FF9F45',
    emissiveDay: '#000000',
    ei: [2.4, 0],
    glow: true,
  },
  dark: { night: '#151D26', day: '#24262d', rough: 0.45, metal: 0.4 },
  metal: { night: '#56636F', day: '#a7adb8', rough: 0.3, metal: 0.85 },
  bezel: { night: '#0E141A', day: '#16181f', rough: 0.35, metal: 0.5 },
  key: {
    night: '#26323F',
    day: '#f4f1ea',
    emissiveNight: '#FF9F45',
    emissiveDay: '#000000',
    ei: [0.12, 0],
    rough: 0.55,
  },
  keyAccent: {
    night: '#FF9F45',
    day: '#B4560F',
    emissiveNight: '#FF9F45',
    emissiveDay: '#000000',
    ei: [1.6, 0],
    glow: true,
  },
  ember: {
    night: '#8FC3D6',
    day: '#2F6F86',
    emissiveNight: '#8FC3D6',
    emissiveDay: '#000000',
    ei: [1.6, 0],
    glow: true,
  },
  mug: { night: '#E6EEF2', day: '#1b4b6b', rough: 0.25 },
  pot: { night: '#c45f2a', day: '#c4572a', rough: 0.75 },
  leaf: { night: '#1f6b5c', day: '#3b8f4f', rough: 0.7 },
  paper: { night: '#9aa1b5', day: '#fffdf8', rough: 0.9 },
  notebook: { night: '#2B3846', day: '#B4560F', rough: 0.7 },
  robot: { night: '#d7dce8', day: '#f2efe8', rough: 0.3, metal: 0.25 },
  joint: {
    night: '#FF9F45',
    day: '#B4560F',
    emissiveNight: '#FF9F45',
    emissiveDay: '#000000',
    ei: [1.2, 0],
    glow: true,
  },
  cube: {
    night: '#8FC3D6',
    day: '#2F6F86',
    emissiveNight: '#8FC3D6',
    emissiveDay: '#2F6F86',
    ei: [2.6, 0.2],
    glow: true,
  },
  server: { night: '#212C38', day: '#2b3142', rough: 0.35, metal: 0.6 },
  lamp: { night: '#2B3642', day: '#1d2a3a', rough: 0.35, metal: 0.6 },
  shade: { night: '#8FC3D6', day: '#2F6F86', rough: 0.4, metal: 0.3 },
  bulb: {
    night: '#ffd7a8',
    day: '#fff4e0',
    emissiveNight: '#ffcf96',
    emissiveDay: '#fff1d8',
    ei: [4, 0.4],
    glow: true,
  },
  blind: { night: '#26323F', day: '#f8f5ef', rough: 0.8 },
  frame: { night: '#16202A', day: '#f3f0e8', rough: 0.6 },
  shelf: { night: '#2E2A2A', day: '#7A6A5A', rough: 0.6, map: wood },
  book: { night: '#ffffff', day: '#ffffff', rough: 0.8 },
  cable: { night: '#10171E', day: '#20232b', rough: 0.6 },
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
      map: sp.map?.() ?? null,
    });
    if (sp.emissiveNight) {
      m.emissive.set(sp.emissiveNight);
      m.emissiveIntensity = sp.ei?.[0] ?? 1;
    }
    if (sp.glow) m.toneMapped = false;
    m.name = k;
    return [k, m];
  }),
) as Record<MatName, THREE.MeshStandardMaterial>;

/** 0..1 room power (the server's power button); dims emissives along with the lights. */
export function applyDayness(d: number, power = 1) {
  for (const [k, s] of Object.entries(specs) as [MatName, Spec][]) {
    const m = mats[k];
    m.color.copy(tmpA.set(s.night)).lerp(tmpB.set(s.day), d);
    if (s.emissiveNight) {
      m.emissive.copy(tmpA.set(s.emissiveNight)).lerp(tmpB.set(s.emissiveDay ?? '#000'), d);
      const [n, dy] = s.ei ?? [1, 0];
      m.emissiveIntensity = (n + (dy - n) * d) * (0.15 + 0.85 * power);
    }
  }
}
