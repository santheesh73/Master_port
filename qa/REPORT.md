# QA report

Screenshots are produced by `npx tsx scripts/qa-shots.ts <dir>` against `npm run preview`
(Chromium with SwiftShader WebGL; 1440×900 dark, 1440×900 light, 390×844 dark; 0.9 × viewport steps).
`qa/baseline/` and `qa/after/` are gitignored.

Lighthouse 13 runs headless against `npm run preview` in this container. WebGL is software-rendered
(SwiftShader) here, so the main thread is far busier than on a real GPU; Total Blocking Time and
therefore Performance are pessimistic. Accessibility, Best Practices, SEO and CLS are not affected.

## Baseline (main @ dd0a668)

| Run     | Perf | A11y | BP  | SEO | CLS   | LCP   | TBT      |
| ------- | ---- | ---- | --- | --- | ----- | ----- | -------- |
| Desktop | 64   | 100  | 100 | 100 | 0.03  | 1.4 s | 1,730 ms |
| Mobile  | 47   | 100  | 100 | 100 | 0.003 | 6.0 s | 4,990 ms |

Bundles (gzip): main `index` 164.4 KB · `LabScene` 242.8 KB.
Page height: desktop 15,380 px · mobile 16,977 px.

## After the refinement pass (claude/dreamy-heisenberg-gyz0if)

| Run                             | Perf | A11y | BP  | SEO | CLS   | LCP   | TBT       |
| ------------------------------- | ---- | ---- | --- | --- | ----- | ----- | --------- |
| Desktop                         | 66   | 100  | 100 | 100 | 0.019 | 1.3 s | 4,450 ms  |
| Mobile                          | 56   | 100  | 100 | 100 | 0.012 | 3.8 s | 14,320 ms |
| Desktop, `?nowebgl` (page only) | 93   | 100  | 100 | 100 | 0.019 | 0.9 s | 170 ms    |
| Mobile, `?nowebgl` (page only)  | 86   | 100  | 100 | 100 | 0.01  | 3.5 s | 250 ms    |

Almost all blocking time is one task in the `LabScene` chunk: building the set and compiling
its shaders under software WebGL. With the 3D scene off, the page itself meets the targets
(desktop ≥ 90, mobile ≥ 75, CLS < 0.05). Spreading the scene mount over several frames was
tried and made TBT worse (each batch triggered its own shader compiles), so it was reverted.
**Re-measure on real hardware (or PageSpeed Insights) before judging the 3D Performance score.**

Bundles (gzip): main `index` **162.1 KB** (budget 170) · `LabScene` **250.4 KB** (budget 260).
Lazy chunks: Contact 13.1 · AgentRun 6.4 · Lab 4.8 · DossierReader 3.9 · Journey 3.0 · PowerMenu 1.6 KB.
Scene (high tier): 146 draw calls, ~60k triangles (`?stats`).
Page height: desktop 12,435 px · mobile 14,098 px.

Checks:

- `npm run lint`, `npx tsc --noEmit`, `npx vitest run` (36 tests), `npx playwright test`
  (desktop + Pixel 7, incl. axe on the page in both themes and inside the reader, power menu
  and game) all pass.
- No horizontal overflow at 360, 390, 768, 1024, 1440 and 1920 px (scripted sweep).
- No blank frames in `qa/after` (every shot has a stddev above the blank threshold; the darkest is
  the intended fly-into-the-terminal frame).
- **Not run:** Firefox and WebKit. Only Chromium is installed in this environment.

Before/after pairs are in `qa/compare/` (gitignored, regenerate from `qa/baseline` + `qa/after`).
