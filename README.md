# Santheesh S — 3D interactive portfolio

A dark/light, cinematic portfolio whose hero is a real-time 3D "AI Lab / Command Deck".
Scrolling flies the camera into the terminal screen, and the screen dissolves into the rest of the site.

- **Hero:** a procedural Three.js scene built only from primitives and canvas textures. It has a curved terminal that types `santheesh.agent.ts` and runs a mock agent, a robot arm that follows the cursor and picks up a cube, a server tower with LEDs and a fan, a wall lever that switches the theme, four orbiting holo panels (one per case study), a draggable mug and plant, a keyboard that reacts to your real keypresses, a sticky note in Tamil, and a window with a skyline.
- **Sections:** stats strip · stacking case-study cards with animated pipelines · Lab carousel · Journey circuit trace with a travelling signal · Skills · Contact workbench (draggable dossier, ID badge with a QR code, a business card that flips, a stamp you drag onto a hire request, a sticky note) with a form · footer · 404 page.
- **Global UI:** signature wordmark, sun/moon theme toggle, floating pill nav with a live IST clock, ⌘K / Ctrl+K command palette, custom cursor, synthesized UI sounds (off by default), and a kolam loader (வணக்கம் → Hello → Booting the lab…). Type `sudo hire santheesh` anywhere for a surprise.

## Stack

Vite · React 18 · TypeScript (strict) · Tailwind CSS (CSS-variable tokens, default palette removed) ·
three + @react-three/fiber + drei + postprocessing · GSAP ScrollTrigger + Lenis · Motion · Zustand ·
react-helmet-async · Zod (build-time content validation) · Vitest + Testing Library · Playwright + axe.

## Local setup

Requires Node 20+.

```bash
npm ci
```

```bash
npm run dev
```

## Scripts

| Script                                                  | What it does                                                                                       |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `npm run dev`                                           | Dev server at http://localhost:5173                                                                |
| `npm run build`                                         | Fetches GitHub metadata (never fails), validates content with Zod, type-checks, builds to `dist/`  |
| `npm run preview`                                       | Serves `dist/` at http://localhost:4173                                                            |
| `npm run lint` / `npm run typecheck` / `npm run format` | ESLint, `tsc --noEmit`, Prettier                                                                   |
| `npm run test`                                          | Unit tests (Vitest)                                                                                |
| `npm run test:e2e`                                      | Playwright smoke, interaction and axe tests (builds must exist; starts `preview` itself)           |
| `npm run render:still`                                  | Re-captures `public/images/hero-still-{dark,light}.webp` from the live scene (run `preview` first) |
| `npx tsx scripts/generate-brand-assets.ts`              | Re-renders the OG image and icons                                                                  |

Test URL flags: `?still` forces the reduced-motion still image and `?nowebgl` forces the no-WebGL fallback.

## Editing content

All copy lives in `src/content/`: `profile.ts`, `projects.ts`, `lab.ts`, `journey.ts`, `skills.ts`, `stats.ts`, `terminal.ts` and `sections.ts`. Components contain no hard-coded copy.
Schemas are in `schemas.ts`, and types come from them in `types.ts`. `npm run build` fails on invalid content.
A link whose `href` is `TODO(santheesh): …` renders as "· soon" and never as a dead link.
Every placeholder is listed in [`CONTENT_TODO.md`](CONTENT_TODO.md).

## Environment

Copy `.env.example` to `.env`:

- `VITE_FORM_ENDPOINT`: a Formspree-compatible endpoint that accepts JSON POSTs. If it is empty, the contact form opens a prefilled `mailto:`.
- `GITHUB_TOKEN` (optional, build time only): raises the GitHub API rate limit for star, language and last-updated metadata. If the fetch fails, the committed `src/content/github.generated.json` is used.

## Deploying (Vercel)

`vercel.json` sets the build command, SPA rewrites (unknown paths show the themed 404), immutable caching for hashed `/assets/*`, and security headers.
Before going live, set your real domain in `profile.siteUrl`, `index.html`, `public/robots.txt` and `public/sitemap.xml`.

## Swapping a prop for a Blender `.glb`

Each prop is its own component in `src/scene/props/` and is mounted in `src/scene/LabScene.tsx`. To replace one:

1. Export the model as `.glb` (Draco-compressed if large) to `public/models/robot-arm.glb`.
2. In the prop component, load it with `const { nodes } = useGLTF('/models/robot-arm.glb')` and render `nodes.*` meshes in place of the primitives.
3. Reuse the shared, theme-aware materials from `src/scene/materials/palette.ts` (for example `material={mats.robot}`) so the prop still relights between night and day.
4. Keep the existing group names, refs and pointer handlers. The arm's joints (`yaw`, `shoulder`, `elbow`) and its `tipRef` drive the pick-up animation.
5. Re-run `npm run render:still` to refresh the fallback images.

## Performance and accessibility notes

- The 3D scene is lazy-loaded (`LabScene` chunk). Lab and Journey are code-split as well. The main JS is ~165 KB gzip.
- `dpr` is capped at 1.75. `PerformanceMonitor` drops post-processing and particles when FPS dips. Rendering pauses when the hero is off-screen.
- Phones and low-power devices get a lite scene: no post-processing, no shadows and fewer props.
- With `prefers-reduced-motion` or without WebGL, the hero shows a pre-rendered still and plain fades.
- Every scene interaction has a keyboard or touch-friendly button. The terminal output is mirrored to an `aria-live` region.

## Credits

- Fonts: Syne, Manrope, JetBrains Mono, Fraunces and Noto Sans Tamil, self-hosted via [Fontsource](https://fontsource.org) (SIL Open Font License).
- Sounds: synthesized at runtime with the Web Audio API (`src/lib/sound.ts`). No audio files are shipped.
- 3D models, textures, the kolam, the signature, the OG image and the icons are all generated in code in this repository.
- The sticky-note line கற்றது கைமண் அளவு is attributed to Avvaiyar.

© 2026 Santheesh S
