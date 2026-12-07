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
