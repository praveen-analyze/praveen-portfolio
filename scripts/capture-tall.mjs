// Captures tall (scrollable) desktop + mobile screenshots of the verified live sites,
// for the hover-scroll device mockups. Skips any site that does not load (status != 2xx or
// a "waking up" interstitial). Usage: node scripts/capture-tall.mjs
import { chromium } from 'playwright'
import sharp from 'sharp'

const OUT = 'src/assets/projects'
const sites = [
  { id: 'pprs', url: 'https://municipal-board-system-zta4.onrender.com', expect: /Municipal Board/i },
  { id: 'pizza', url: 'https://pizza-eosin-six.vercel.app', expect: /Pizza Palace/i },
  { id: 'marinas', url: 'https://marinasclinic.com/', expect: /Marina/i },
  { id: 'zerogravity', url: 'https://zerogravity.photography/', expect: /Zero ?Gravity|Wedding/i },
  { id: 'portfolio', url: 'https://myportfolio-aj7g.vercel.app/', expect: /./ },
]
const views = [
  { name: 'desktop-tall', width: 1440, height: 900, scale: 1, outW: 1200, maxH: 3600 },
  { name: 'mobile-tall', width: 390, height: 844, scale: 2, outW: 520, maxH: 3200 },
]
const b = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' })
const only = process.env.ONLY?.split(',') // e.g. ONLY=pprs
for (const s of sites.filter((x) => !only || only.includes(x.id))) {
  for (const v of views) {
    const page = await b.newPage({ viewport: { width: v.width, height: v.height }, deviceScaleFactor: v.scale, isMobile: v.name.startsWith('mobile') })
    try {
      const res = await page.goto(s.url, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => null)
      await page.waitForTimeout(5000)
      const title = await page.title()
      if (!res || !res.ok() || !s.expect.test(title) || /waking|loading/i.test(await page.textContent('body').then((t) => t.slice(0, 400)))) {
        console.log('SKIP (did not load)', s.id, v.name, res?.status(), title)
        await page.close()
        continue
      }
      // trigger lazy content, then return to top
      await page.evaluate(async () => {
        for (let y = 0; y < Math.min(document.body.scrollHeight, 4000); y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 150)) }
        window.scrollTo(0, 0)
      })
      await page.waitForTimeout(1500)
      const h = await page.evaluate(() => document.documentElement.scrollHeight)
      const buf = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: v.width, height: Math.min(h, v.maxH) }, fullPage: true })
      const info = await sharp(buf).resize({ width: v.outW }).webp({ quality: 74 }).toFile(`${OUT}/${s.id}-${v.name}.webp`)
      console.log(s.id, v.name, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)}KB`, '|', title)
    } catch (e) {
      console.log('FAILED', s.id, v.name, e.message.slice(0, 120))
    }
    await page.close()
  }
}
await b.close()
