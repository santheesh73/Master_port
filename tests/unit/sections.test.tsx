import { render, screen } from '@testing-library/react';
import { layoutSlots } from '@/sections/Contact/Workbench';
import { LabCover } from '@/sections/Lab/LabCover';
import { lab } from '@/content';

const SIZE: Record<string, [number, number]> = {
  dossier: [208, 150],
  sticky: [176, 112],
  card: [240, 128],
  badge: [224, 152],
  stamp: [140, 150],
  hire: [256, 160],
  github: [96, 96],
};

describe('workbench slots', () => {
  for (const w of [960, 1200, 1300, 1800]) {
    it(`packs every card without overlap at ${w}px`, () => {
      const { slots, height } = layoutSlots(w);
      const ids = Object.keys(slots);
      expect(ids).toHaveLength(7);
      const boxes = ids.map((id) => {
        const s = slots[id as keyof typeof slots]!;
        const [bw, bh] = SIZE[id]!;
        return { id, l: s.left, t: s.top, r: s.left + bw, b: s.top + bh };
      });
      for (const a of boxes) {
        expect(a.l).toBeGreaterThanOrEqual(0);
        expect(a.r).toBeLessThanOrEqual(w);
        expect(a.b).toBeLessThanOrEqual(height);
        for (const b of boxes)
          if (a !== b) expect(a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t).toBe(false);
      }
    });
  }
  it('returns nothing before the board is measured', () => {
    expect(layoutSlots(0).height).toBe(0);
  });
});

describe('lab covers', () => {
  it('renders a cover for every lab item and labels made-up data', () => {
    for (const item of lab) {
      const { container, unmount } = render(<LabCover item={item} />);
      expect(container.firstChild).not.toBeEmptyDOMElement();
      if (item.cover.kind === 'chart') expect(screen.getByText('illustrative')).toBeInTheDocument();
      unmount();
    }
  });
});

import { dossierPages } from '@/sections/Dossier/pages';
import { projects } from '@/content';

describe('dossier pages', () => {
  it('starts with the cover, covers every project and ends on the PDF spread', () => {
    const pages = dossierPages();
    expect(pages[0]!.kind).toBe('cover');
    expect(pages.length % 2).toBe(0);
    expect(pages.filter((p) => p.kind === 'project')).toHaveLength(projects.length);
    expect(pages.slice(-2).map((p) => p.kind)).toEqual(['pdfInfo', 'pdf']);
  });
});
