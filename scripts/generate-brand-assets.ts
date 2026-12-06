/**
 * Renders brand raster assets from HTML with Playwright (run once; outputs are committed):
 *   public/og-image.png (1200×630), public/favicon-32.png, public/apple-touch-icon.png,
 *   public/icon-192.png, public/icon-512.png
 */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const font = (p: string) =>
  `data:font/woff2;base64,${readFileSync(`${root}node_modules/${p}`).toString('base64')}`;
const faces = `
@font-face{font-family:Syne;font-weight:800;src:url(${font('@fontsource/syne/files/syne-latin-800-normal.woff2')})}
@font-face{font-family:Manrope;font-weight:400;src:url(${font('@fontsource/manrope/files/manrope-latin-400-normal.woff2')})}
@font-face{font-family:JBM;font-weight:400;src:url(${font('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2')})}
@font-face{font-family:Fraunces;font-style:italic;src:url(${font('@fontsource/fraunces/files/fraunces-latin-400-italic.woff2')})}
@font-face{font-family:Tamil;font-weight:600;src:url(${font('@fontsource/noto-sans-tamil/files/noto-sans-tamil-tamil-600-normal.woff2')})}
`;
const favicon = readFileSync(`${root}public/favicon.svg`, 'utf8');

const og = `<!doctype html><html><head><style>${faces}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#05070F;color:#E8ECF5;font-family:Manrope;position:relative;overflow:hidden}
.dots{position:absolute;inset:0;background-image:radial-gradient(rgba(138,147,168,.28) 1.2px,transparent 1.6px);background-size:26px 26px}
.glow{position:absolute;right:-180px;top:-160px;width:620px;height:620px;border-radius:50%;background:radial-gradient(rgba(46,230,197,.28),transparent 65%)}
.wrap{position:absolute;inset:64px 72px}
.eyebrow{font-family:JBM;font-size:20px;letter-spacing:.22em;color:#2EE6C5;text-transform:uppercase}
h1{font-family:Syne;font-weight:800;font-size:104px;white-space:nowrap;letter-spacing:-.04em;line-height:.9;margin-top:28px}
h1 span{color:#FF8A3D}
p{font-size:32px;margin-top:26px;max-width:560px;line-height:1.25;color:#E8ECF5}
p em{font-family:Fraunces;color:#2EE6C5}
.term{position:absolute;right:0;bottom:0;width:440px;border:1px solid #26304C;border-radius:16px;background:#060A16;padding:22px 24px;font-family:JBM;font-size:17px;line-height:1.7;color:#C9D1E6}
.k{color:#FF8A3D}.s{color:#9EF0DC}.m{color:#6F7891}
.foot{position:absolute;left:0;bottom:0;font-family:JBM;font-size:18px;color:#8A93A8;letter-spacing:.12em}
.ta{font-family:Tamil;color:#E8ECF5;margin-right:14px;letter-spacing:0}
</style></head><body><div class="dots"></div><div class="glow"></div><div class="wrap">
<div class="eyebrow">AI Software Engineer · Full-Stack</div>
<h1>Santheesh S<span>.</span></h1>
<p>I build AI agents that do real work — <em>in English and in Tamil.</em></p>
<div class="term"><div class="m">// santheesh.agent.ts</div><div><span class="k">const</span> engineer = {</div><div>&nbsp;&nbsp;base: <span class="s">"Coimbatore, IN"</span>,</div><div>&nbsp;&nbsp;building: [<span class="s">"Kural"</span>, <span class="s">"Pulse"</span>…],</div><div>&nbsp;&nbsp;status: <span class="s">"open_to_internships"</span></div><div>};</div></div>
<div class="foot"><span class="ta">வணக்கம்</span>COIMBATORE · IST</div>
</div></body></html>`;

const icon = (size: number) =>
  `<!doctype html><html><body style="margin:0;width:${size}px;height:${size}px;background:transparent">${favicon.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`;

async function main() {
  const browser = await chromium.launch();
  const shot = async (html: string, w: number, h: number, out: string, transparent = false) => {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${root}public/${out}`, omitBackground: transparent });
    await page.close();
    console.log(`✓ public/${out}`);
  };
  await shot(og, 1200, 630, 'og-image.png');
  await shot(icon(32), 32, 32, 'favicon-32.png', true);
  await shot(icon(180), 180, 180, 'apple-touch-icon.png');
  await shot(icon(192), 192, 192, 'icon-192.png', true);
  await shot(icon(512), 512, 512, 'icon-512.png', true);
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
