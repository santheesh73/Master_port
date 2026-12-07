/** Mutable per-frame scene state shared between rigs and props (no React re-renders). */
export const sceneState = {
  dayness: 0,
  /** 0..1 "power" of the room: 1 = on; the power button eases it to 0. */
  power: 1,
};

/**
 * Where the hero copy sits, written by the DOM (Hero) and read by the camera rig.
 * `textRight` is the copy's right edge in canvas pixels (0 = no text to avoid).
 * `safeTop` / `safeBottom` keep props clear of the top bar and the hint row.
 * `version` bumps on every change so the rig knows to re-solve the framing.
 */
export const heroFrame = { textRight: 0, safeTop: 0, safeBottom: 0, version: 0 };

export function setHeroFrame(next: Partial<Omit<typeof heroFrame, 'version'>>) {
  let changed = false;
  for (const [k, v] of Object.entries(next) as [keyof typeof next, number][]) {
    if (Math.abs((heroFrame[k] ?? 0) - v) > 0.5) {
      heroFrame[k] = v;
      changed = true;
    }
  }
  if (changed) heroFrame.version++;
}
