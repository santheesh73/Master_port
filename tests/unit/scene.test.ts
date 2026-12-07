import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { FRAME_POINTS, fitFrame } from '@/scene/camera/frame';
import { heroFrame, setHeroFrame } from '@/scene/hooks/sceneState';

import { arcSlot, PANEL } from '@/scene/props/HoloPanels';

describe('camera framing', () => {
  const cam = () => {
    const c = new THREE.PerspectiveCamera(38, 1440 / 900, 0.05, 40);
    c.position.set(2.1, 2.0, 3.9);
    c.lookAt(0.1, 1.15, -0.35);
    c.updateProjectionMatrix();
    return c;
  };

  it('keeps every frame point right of the hero copy and inside the viewport', () => {
    const W = 1440;
    const H = 900;
    const box = { left: 720, top: 84, bottom: 150, pad: 36 };
    const probe = cam();
    const fit = fitFrame(probe, W, H, box);
    // apply the fit the way the rig does and re-project
    const live = cam();
    live.zoom = fit.zoom;
    live.setViewOffset(W, H, -fit.dx, -fit.dy, W, H);
    live.updateProjectionMatrix();
    live.updateMatrixWorld();
    for (const p of FRAME_POINTS) {
      const v = p.clone().project(live);
      const x = (v.x * 0.5 + 0.5) * W;
      const y = (-v.y * 0.5 + 0.5) * H;
      expect(x).toBeGreaterThanOrEqual(box.left + box.pad - 1);
      expect(x).toBeLessThanOrEqual(W - box.pad + 1);
      expect(y).toBeGreaterThanOrEqual(box.top - 1);
      expect(y).toBeLessThanOrEqual(H - box.bottom + 1);
    }
  });

  it('only bumps the frame version when a value really changes', () => {
    const v0 = heroFrame.version;
    setHeroFrame({ textRight: 700, safeTop: 84, safeBottom: 150 });
    const v1 = heroFrame.version;
    setHeroFrame({ textRight: 700.2 });
    expect(heroFrame.version).toBe(v1);
    expect(v1).toBeGreaterThan(v0);
  });
});

describe('holo panel arc', () => {
  it('spaces neighbouring panels wider than a panel, so they never overlap', () => {
    const a = arcSlot(0, 4);
    const b = arcSlot(1, 4);
    expect(b.x - a.x).toBeGreaterThan(PANEL.w);
    // symmetric around the monitor
    expect(arcSlot(0, 4).x).toBeCloseTo(-arcSlot(3, 4).x);
  });
});
