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
@font-face{font-family:Urbanist;font-weight:800;src:url(${font('@fontsource/urbanist/files/urbanist-latin-800-normal.woff2')})}
@font-face{font-family:Urbanist;font-weight:500;src:url(${font('@fontsource/urbanist/files/urbanist-latin-500-normal.woff2')})}
@font-face{font-family:Urbanist;font-weight:600;src:url(${font('@fontsource/urbanist/files/urbanist-latin-600-normal.woff2')})}
@font-face{font-family:JBM;font-weight:400;src:url(${font('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2')})}
@font-face{font-family:Tamil;font-weight:600;src:url(${font('@fontsource/noto-sans-tamil/files/noto-sans-tamil-tamil-600-normal.woff2')})}
`;
const favicon = readFileSync(`${root}public/favicon.svg`, 'utf8');

const og = `<!doctype html><html><head><style>${faces}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#18212B;color:#E6EEF2;font-family:Urbanist;font-weight:500;position:relative;overflow:hidden}
.rain{position:absolute;inset:0;background-image:repeating-linear-gradient(102deg,transparent 0 30px,rgba(143,195,214,.07) 30px 31px)}
.glow{position:absolute;right:-160px;top:-200px;width:640px;height:640px;border-radius:50%;background:radial-gradient(rgba(255,159,69,.32),transparent 65%)}
.drop{position:absolute;border-radius:50%;background:rgba(10,16,22,.35);box-shadow:inset 2px 2px 0 rgba(230,238,242,.45)}
.wrap{position:absolute;inset:64px 72px}
.eyebrow{font-weight:600;font-size:26px;color:#FFAE63}
h1{font-weight:800;font-size:112px;white-space:nowrap;letter-spacing:-.045em;line-height:.9;margin-top:26px}
h1 span{color:#8FC3D6}
p{font-size:34px;margin-top:26px;max-width:580px;line-height:1.25;color:#C3D0D9}
.term{position:absolute;right:0;bottom:0;width:440px;border:1px solid rgba(52,66,79,.8);border-radius:28px;background:rgba(230,238,242,.06);box-shadow:inset 0 1px 0 rgba(230,238,242,.16);padding:24px 26px;font-family:JBM;font-size:17px;line-height:1.7;color:#C3D0D9}
.k{color:#8FC3D6}.s{color:#FFD3A3}.m{color:#8A9AA8}
.foot{position:absolute;left:0;bottom:0;font-weight:600;font-size:22px;color:#9AAAB8}
.ta{font-family:Tamil;color:#E6EEF2;margin-right:14px}
</style></head><body><div class="rain"></div><div class="drop" style="left:880px;top:120px;width:14px;height:16px"></div><div class="drop" style="left:1010px;top:70px;width:9px;height:10px"></div><div class="drop" style="left:760px;top:250px;width:7px;height:8px"></div><div class="drop" style="left:1120px;top:200px;width:12px;height:14px"></div><div class="glow"></div><div class="wrap">
<div class="eyebrow">AI software engineer, full-stack</div>
<h1>Santheesh S<span>.</span></h1>
<p>I build AI agents that do real work — in English and in Tamil.</p>
<div class="term"><div class="m">// santheesh.agent.ts</div><div><span class="k">const</span> engineer = {</div><div>&nbsp;&nbsp;base: <span class="s">"Coimbatore, IN"</span>,</div><div>&nbsp;&nbsp;building: [<span class="s">"Kural"</span>, <span class="s">"Pulse"</span>…],</div><div>&nbsp;&nbsp;status: <span class="s">"open_to_internships"</span></div><div>};</div></div>
<div class="foot"><span class="ta">வணக்கம்</span>Coimbatore, India</div>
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
