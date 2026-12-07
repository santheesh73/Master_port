/**
 * QA screenshot pass: scrolls the whole page in 0.9 × viewport steps and saves a PNG per step.
 * Usage: npm run build && npm run preview  (another terminal)  then
 *   npx tsx scripts/qa-shots.ts qa/after [url]
 * Writes <dir>/<config>/NN.png for desktop-dark, desktop-light and mobile-dark.
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.argv[2] ?? 'qa/after';
const url = process.argv[3] ?? 'http://localhost:4173/';
const only = process.env.QA_ONLY?.split(',');

const configs = [
  { name: 'desktop-dark', w: 1440, h: 900, theme: 'dark', mobile: false },
  { name: 'desktop-light', w: 1440, h: 900, theme: 'light', mobile: false },
  { name: 'mobile-dark', w: 390, h: 844, theme: 'dark', mobile: true },
] as const;

async function main() {
  const browser = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  for (const c of configs) {
    if (only && !only.includes(c.name)) continue;
    const dir = join(outDir, c.name);
    mkdirSync(dir, { recursive: true });
    const ctx = await browser.newContext({
      viewport: { width: c.w, height: c.h },
      deviceScaleFactor: 1,
      isMobile: c.mobile,
      hasTouch: c.mobile,
    });
    const page = await ctx.newPage();
    await page.addInitScript((t) => {
      localStorage.setItem('ss-theme', t);
      sessionStorage.setItem('ss-booted', '1');
    }, c.theme);
    await page.goto(url);
    await page.waitForTimeout(6000);
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    const step = Math.round(c.h * 0.9);
    let i = 0;
    for (let y = 0; y < total - c.h / 2; y += step) {
      await page.evaluate((y) => window.scrollTo(0, y), y);
      await page.waitForTimeout(y === 0 ? 300 : 1100);
      await page.screenshot({ path: join(dir, `${String(i).padStart(2, '0')}.png`) });
      i++;
    }
    console.log(`✓ ${c.name}: ${i} shots (page ${total}px)`);
    await ctx.close();
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
