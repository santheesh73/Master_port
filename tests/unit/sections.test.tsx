import { render, screen } from '@testing-library/react';
import { mapPoint, quadToMatrix3d } from '@/lib/homography';
import { LabCover } from '@/sections/Lab/LabCover';
import { lab } from '@/content';

describe('screen mapping', () => {
  const quad: [number, number][] = [
    [363, 80],
    [1341, 80],
    [1316, 588],
    [385, 650],
  ];
  it('puts each corner of the window on the matching corner of the screen', () => {
    const corners: [number, number][] = [
      [0, 0],
      [1000, 0],
      [1000, 560],
      [0, 560],
    ];
    corners.forEach(([x, y], i) => {
      const [X, Y] = mapPoint(quad, 1000, 560, x, y);
      expect(X).toBeCloseTo(quad[i]![0], 1);
      expect(Y).toBeCloseTo(quad[i]![1], 1);
    });
  });
  it('is a plain scale for a rectangle', () => {
    expect(
      quadToMatrix3d(
        [
          [0, 0],
          [200, 0],
          [200, 100],
          [0, 100],
        ],
        100,
        50,
      ),
    ).toBe('matrix3d(2,0,0,0,0,2,0,0,0,0,1,0,0,0,0,1)');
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
