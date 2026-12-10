# CONTENT_TODO — placeholders for Santheesh to fill

Everything the site shows comes from `src/content/*`. Items below are either missing facts
(shown as `TODO(santheesh): …` in the code, and rendered as disabled/hidden UI) or drafts I wrote
from your repos that you should confirm. Search the codebase for `TODO(santheesh)` to find each one.

## Assets

- [ ] **Résumé PDF** — replace `public/resume.pdf` (a placeholder page) with your real résumé. Keep the path.
- [ ] **Profile photo** — add `public/images/profile.webp` (square, ≥ 480 px). Until then the ID badge shows your initials.
- [ ] **Production domain** — `profile.siteUrl` in `src/content/profile.ts`, plus `index.html` (canonical, og:url, og:image, JSON-LD), `public/robots.txt`, `public/sitemap.xml`. Currently `https://santheesh.vercel.app`.

## Links (rendered as "demo coming soon" until filled)

- [ ] Kural live demo — `src/content/projects.ts`
- [ ] ClaimPilot live demo — `src/content/projects.ts`
- [ ] CodeSentra live demo — `src/content/projects.ts`
- [ ] Pulse live demo — `src/content/projects.ts` (README says a Render blueprint exists but it is not deployed)

## Facts to confirm

- [ ] **Project statuses** (`projects.ts`) — set from each README: Kural `Prototype` (v1 runs against a practice site), ClaimPilot `Prototype` (no deployment), CodeSentra `In progress` (Phase 11), Pulse `In progress` (not deployed).
- [ ] **Stats are now outcomes, not self-counts** (`stats.ts`). Each number is quoted from a repo doc; confirm you are happy to show them:
  - ClaimPilot **98%** — "59/60 verdicts correct" over three passes of 20 cases (`Agentic-AI-hack-ClaimPilot/README.md`; one model, one day, a stand-in policy).
  - Kural **0** — "0 reads proposed as writes" across 200 dialect utterances (`Kural-version1/docs/evals.md`; transcripts, keyword planner).
  - Pulse **694** — backend tests at 95% statement and branch coverage (`PagerDuty/docs/AUDIT.md`).
  - **Weak — replace if you can:** "3 solo HackerRank Orchestrate entries" is a self-count and only the September (Buy or Wait) and October (GHOSTTRACE) repos were found. Name the August entry or swap in an outcome (for example a GHOSTTRACE validation result or a CraftLyst false-positive rate, 9.4% on held-out repos per its README).
- [ ] **Journey → "Three solo HackerRank Orchestrate entries"** (`journey.ts`) — same as above.
- [ ] **Journey → AI Club platform date** (`journey.ts`) — shown as `2026`; the `AI-Club-Website` repo was last pushed Oct 2026. Confirm year/month.
- [ ] **Journey → "Open-sourced CraftLyst · Oct 2026"** — CraftLyst’s README says the v1.0.0 tag is held; confirm "open-sourced" wording.
- [ ] **Skills** (`skills.ts`) — added from your repos: Next.js, FastAPI, Redis, Playwright, Evals. Remove anything you would not want to be interviewed on.
- [ ] **Sticky note attribution** — "கற்றது கைமண் அளவு" attributed to Avvaiyar in the English tooltip; edit if you prefer no attribution.
- [ ] **Hero / about copy** — the sub-headline, body and footer sign-off are your drafts from the brief; edit freely in `profile.ts`.

## Headings & covers (refinement pass)

- [ ] **Shorter heading options** (H2/H3 should stay ≤ 2 lines). Current copy is unchanged; swap in `sections.ts` / `projects.ts` if you prefer:
  - Work: "Four systems I’m building end to end." → "Four systems, end to end."
  - Journey: "From curious student to AI engineer." → "Student to AI engineer."
  - Pulse title: "When production breaks, the right person knows in seconds." → "The right person paged, in seconds."
  - ClaimPilot title: "Fighting claim rejections with an agent." → "An agent that appeals rejections."
- [ ] **Lab covers** (`lab.ts`) — the CraftLyst before/after thumbnail, GHOSTTRACE timeline and Buy or Wait price chart are **illustrative** (labelled as such on the card), not screenshots or real data. Replace with real captures if you have them.
- [ ] **Orchestrate-skill checklist** — the four steps (understand / build / measure / verify) paraphrase its README; confirm wording.
- [ ] **All-rounder repo stats** — 16 playbooks, 21 routing cases, 5 agent CLI adapters (README/CHANGELOG); re-check after new releases.
- [ ] **Work pipeline captions** (`projects.ts → pipelineCaption`) — one-line summaries written from each README; edit freely.

## Optional

- [ ] `VITE_FORM_ENDPOINT` — set a Formspree/Web3Forms endpoint in Vercel env vars; without it the form opens a prefilled `mailto:`.
- [ ] `GITHUB_TOKEN` — optional at build time; raises the GitHub rate limit for star/language metadata.

## Desk theme (Dec 2026)
- [ ] Desk photo (`public/images/desk-*.webp`): confirm you have the right to use it (it looks like a stock or shared photo). If it isn't yours, add a credit line in the footer or swap in a photo of your own desk; the screen corners are set in `src/sections/Hero/Hero.tsx` (`SCREEN`).
- [ ] Portrait (`public/images/portrait-*.webp`, `profile.webp`): location data was stripped. Check the crop on `profile.webp`.
- [ ] Read the new About text in `src/content/profile.ts` (`about`) and correct anything that isn't how you'd say it.
