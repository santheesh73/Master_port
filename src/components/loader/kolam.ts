/**
 * Generates a kolam-style figure: a square dot grid (pulli) with a single family of
 * rounded loops that weave around the dots. Pure geometry — no image assets.
 */
export interface Kolam {
  dots: { x: number; y: number }[];
  paths: string[];
  size: number;
}

export function makeKolam(n = 5, gap = 28): Kolam {
  const size = (n + 1) * gap;
  const dots: Kolam['dots'] = [];
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) dots.push({ x: (c + 1) * gap, y: (r + 1) * gap });
  const h = gap / 2;
  const paths: string[] = [];
  // a rounded diamond around every dot whose (row+col) is even, joined by S-curves → woven lattice
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if ((r + c) % 2) continue;
      const x = (c + 1) * gap;
      const y = (r + 1) * gap;
      paths.push(
        `M${x} ${y - h} Q${x + h} ${y - h} ${x + h} ${y} Q${x + h} ${y + h} ${x} ${y + h} Q${x - h} ${y + h} ${x - h} ${y} Q${x - h} ${y - h} ${x} ${y - h}Z`,
      );
    }
  }
  // outer petal loops
  const m = size / 2;
  const R = (n * gap) / 2 + h;
  paths.push(
    `M${m} ${m - R} C${m + R} ${m - R} ${m + R} ${m - R} ${m + R} ${m} C${m + R} ${m + R} ${m + R} ${m + R} ${m} ${m + R} C${m - R} ${m + R} ${m - R} ${m + R} ${m - R} ${m} C${m - R} ${m - R} ${m - R} ${m - R} ${m} ${m - R}Z`,
  );
  return { dots, paths, size };
}
