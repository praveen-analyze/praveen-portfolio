// Renders public/og-image.png (1200x630) and public/apple-touch-icon.png from HTML using the site fonts.
// Usage: node scripts/make-og.mjs
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
const font = (p) => readFileSync(p).toString('base64')
const sg = font('node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2')
const inter = font('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2')
const css = `@font-face{font-family:SG;src:url(data:font/woff2;base64,${sg})}@font-face{font-family:IN;src:url(data:font/woff2;base64,${inter})}
*{margin:0;box-sizing:border-box}body{background:#0B0B0D;color:#F5F5F5;font-family:IN}`
const og = `<style>${css}</style><div style="width:1200px;height:630px;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between;background:radial-gradient(700px 420px at 85% 20%,rgba(183,255,90,.08),transparent 60%),#0B0B0D">
<div style="font-family:SG;font-weight:700;letter-spacing:.08em;font-size:26px">PRAVEEN<span style="color:#B7FF5A">.</span></div>
<div><div style="font-family:SG;font-weight:600;font-size:86px;line-height:.98;letter-spacing:-.035em">Praveen Kumar E.</div>
<div style="margin-top:22px;font-size:32px;color:#A1A1AA">Web Developer | Full Stack Developer | MERN Stack Developer</div></div>
<div style="display:flex;align-items:center;gap:14px;font-size:20px;letter-spacing:.14em;text-transform:uppercase"><span style="width:14px;height:14px;border-radius:50%;background:#B7FF5A"></span>Currently working — Web Developer · ZeroGravity Technologies · Chennai</div></div>`
const icon = `<style>${css}</style><div style="width:180px;height:180px;background:#0B0B0D;display:flex;align-items:center;justify-content:center;font-family:SG;font-weight:700;font-size:104px;letter-spacing:-.04em">P<span style="color:#B7FF5A">.</span></div>`
const b = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' })
for (const [html, w, h, out] of [[og, 1200, 630, 'public/og-image.png'], [icon, 180, 180, 'public/apple-touch-icon.png']]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  await p.setContent(html)
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({ path: out })
  console.log('wrote', out)
}
await b.close()
