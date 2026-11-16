// PPRS mockup screenshots: the Report page (browser frame) and the Track page (phone frame),
// captured from the live demo. Skips (and reports) any page that does not load.
// Usage: node scripts/capture-pprs-pages.mjs
import { chromium } from 'playwright'
import sharp from 'sharp'

const BASE = process.env.PPRS_URL || 'https://municipal-board-system-zta4.onrender.com'
const OUT = 'src/assets/projects'
const shots = [
  { path: '/', file: 'pprs-home-desktop', vw: 1440, vh: 900, scale: 1, outW: 1280, tall: { file: 'pprs-home-desktop-tall', outW: 1200, maxH: 3600 } },
  { path: '/report', file: 'pprs-desktop', vw: 1440, vh: 900, scale: 1, outW: 1280, tall: { file: 'pprs-desktop-tall', outW: 1200, maxH: 3600 } },
  { path: '/track', file: 'pprs-mobile', vw: 390, vh: 844, scale: 2, outW: 390, mobile: true, tall: { file: 'pprs-mobile-tall', outW: 520, maxH: 3200 } },
]
const b = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' })
for (const s of shots) {
  const ctx = await b.newContext({ viewport: { width: s.vw, height: s.vh }, deviceScaleFactor: s.scale, isMobile: !!s.mobile })
  const page = await ctx.newPage()
  const res = await page.goto(BASE + s.path, { waitUntil: 'networkidle', timeout: 120000 }).catch(() => null)
  await page.waitForTimeout(6000)
  const body = (await page.textContent('body')) ?? ''
  if (!res || !res.ok() || /waking up|application loading/i.test(body.slice(0, 500))) {
    console.log('SKIP (did not load)', s.path, res?.status())
    await ctx.close()
    continue
  }
  const view = await page.screenshot({ type: 'png' })
  const a = await sharp(view).resize({ width: s.outW }).webp({ quality: 78 }).toFile(`${OUT}/${s.file}.webp`)
  const h = await page.evaluate(() => document.documentElement.scrollHeight)
  const tall = await page.screenshot({ type: 'png', fullPage: true, clip: { x: 0, y: 0, width: s.vw, height: Math.min(h, s.tall.maxH) } })
  const t = await sharp(tall).resize({ width: s.tall.outW }).webp({ quality: 74 }).toFile(`${OUT}/${s.tall.file}.webp`)
  console.log(s.path, `${s.file} ${a.width}x${a.height}`, `${s.tall.file} ${t.width}x${t.height}`, '|', await page.title())
  await ctx.close()
}
await b.close()
