// Captures desktop + mobile screenshots of verified live project sites and
// writes optimized WebP files to src/assets/projects/.
// Usage: node scripts/capture-screenshots.mjs
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const OUT = 'src/assets/projects';
const sites = [
  { id: 'pprs', url: 'https://municipal-board-system-zta4.onrender.com' },
  { id: 'pizza', url: 'https://pizza-eosin-six.vercel.app' },
  { id: 'marinas', url: 'https://marinasclinic.com/' },
  { id: 'zerogravity', url: 'https://zerogravity.photography/' },
  { id: 'portfolio', url: 'https://myportfolio-aj7g.vercel.app/' },
];
const views = [
  { name: 'desktop', width: 1440, height: 900, outW: 1280, scale: 1 },
  { name: 'mobile', width: 390, height: 844, outW: 390, scale: 2 },
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' });
const only = process.env.ONLY?.split(',') // e.g. ONLY=pprs
for (const site of sites.filter((x) => !only || only.includes(x.id))) {
  for (const v of views) {
    const page = await browser.newPage({
      viewport: { width: v.width, height: v.height },
      deviceScaleFactor: v.scale,
      isMobile: v.name === 'mobile',
    });
    try {
      await page.goto(site.url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
      await page.waitForTimeout(8000); // let hero sliders / fonts settle
      // close common cookie / popup overlays if present
      await page.keyboard.press('Escape').catch(() => {});
      const buf = await page.screenshot({ type: 'png' });
      const out = `${OUT}/${site.id}-${v.name}.webp`;
      const info = await sharp(buf).resize({ width: v.outW }).webp({ quality: 78 }).toFile(out);
      console.log(out, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)}KB`);
    } catch (e) {
      console.error('FAILED', site.id, v.name, e.message);
    }
    await page.close();
  }
}
await browser.close();
