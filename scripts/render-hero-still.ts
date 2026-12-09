/**
 * Captures a still of the live 3D hero (both themes) for reduced-motion / no-WebGL visitors.
 * Usage: npm run build && npm run preview  (in another terminal)  then  npm run render:still
 * Writes public/images/hero-still-{dark,light}.webp (1920×1080).
 */
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const url = process.argv[2] ?? 'http://localhost:4173/';

async function main() {
  const browser = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  for (const theme of ['dark', 'light'] as const) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.addInitScript((t) => {
      localStorage.setItem('ss-theme', t);
      sessionStorage.setItem('ss-booted', '1');
    }, theme);
    await page.goto(url);
    await page.addStyleTag({
      content:
        // keep the copy in layout (visibility only) so the camera frames the set beside it
        'header, nav, [data-hero-ui], [data-rain-glass], [data-cursor-ring], .grain::before, .grain::after { visibility: hidden !important; }',
    });
    await page.mouse.move(960, 540);
    await page.waitForTimeout(9000); // let typing finish
    const png = await page.locator('canvas:not([data-rain])').first().screenshot({ type: 'png' });
    const webp = await page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      c.getContext('2d')!.drawImage(img, 0, 0);
      return c.toDataURL('image/webp', 0.82).split(',')[1]!;
    }, png.toString('base64'));
    const out = fileURLToPath(
      new URL(`../public/images/hero-still-${theme}.webp`, import.meta.url),
    );
    writeFileSync(out, Buffer.from(webp, 'base64'));
    console.log(`✓ ${out}`);
    await page.close();
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
