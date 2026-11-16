// Content integrity + WebGL fallback + reduced motion checks.
// Usage: QA_URL=http://localhost:4791/ node scripts/verify.mjs
import { chromium } from 'playwright'
import * as site from '../src/data/site.js'
import { experience, experienceHeading } from '../src/data/experience.js'
import { projects, projectsHeading } from '../src/data/projects.js'
import { techGroups, techHeading } from '../src/data/technologies.js'

const BASE = process.env.QA_URL || 'http://localhost:4791/'
const norm = (s) => s.replace(/\s+/g, ' ').replace(/[’]/g, "'").trim().toLowerCase()

// every string the page must show, straight from the data files
const expected = [
  site.hero.intro, site.hero.heading, site.hero.text, site.hero.status, site.hero.primaryCta,
  site.about.heading, ...site.about.paragraphs, ...site.about.highlights,
  experienceHeading, ...experience.flatMap((e) => [e.kind, e.org, e.role, e.currentLabel, e.focus, e.summary, ...(e.points ?? []), ...(e.tags ?? [])]),
  techHeading, ...techGroups.flatMap((g) => [g.title, ...g.items.map((i) => i.name)]),
  projectsHeading, ...projects.flatMap((p) => [p.name, p.category, p.description, p.context, ...(p.features ?? []), ...p.stack, ...(p.roles ?? [])]),
  site.services.heading, ...site.services.items.flatMap((s) => [s.title, s.text]),
  site.contact.heading, site.contact.text, site.footer.credit, site.footer.backToTop,
  ...site.nav.map((n) => n.label), site.navCta,
].filter(Boolean)
const expectedLinks = [site.links.github, site.links.linkedin, ...projects.flatMap((p) => [p.github, p.live])].filter(Boolean)

const b = await chromium.launch({ channel: 'msedge' })
for (const [label, opts, url] of [
  ['desktop', { viewport: { width: 1440, height: 900 } }, BASE],
  ['desktop-nowebgl', { viewport: { width: 1440, height: 900 } }, BASE + '?nowebgl'],
  ['mobile-reduced', { viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true, isMobile: true }, BASE],
]) {
  const ctx = await b.newContext(opts)
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(2500)
  // scroll like a user (wheel events), so Lenis and ScrollTrigger see real scrolling
  await page.mouse.move(200, 400)
  if (opts.isMobile) {
    // first interaction mounts the below-the-fold sections, as a real touch would
    await page.mouse.wheel(0, 10)
    await page.waitForTimeout(1200)
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 250) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)) }
    })
  }
  for (let i = 0; !opts.isMobile && i < 400; i++) {
    await page.mouse.wheel(0, 300)
    await page.waitForTimeout(60)
    const atEnd = await page.evaluate(() => Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2)
    if (atEnd && i > 5) break
  }
  await page.waitForTimeout(4000)
  // text = rendered text + aria-labels (split headings expose their text there)
  const text = norm(await page.evaluate(() => document.body.textContent + ' ' + [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ')))
  const missing = expected.filter((s) => !text.includes(norm(s)))
  const hrefs = await page.$$eval('a[href^="http"]', (as) => [...new Set(as.map((a) => a.getAttribute('href')))])
  const missingLinks = expectedLinks.filter((l) => !hrefs.includes(l))
  const extraLinks = hrefs.filter((h) => !expectedLinks.includes(h))
  const stillHidden = await page.evaluate(() => [...document.querySelectorAll('main *')].filter((el) => {
    if (el.closest('[aria-hidden="true"], .sr-only, [data-collapsible]')) return false // collapsed by design: still in DOM
    if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return false
    let n = el
    while (n && n !== document.body) { const cs = getComputedStyle(n); if (cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) { el.__why = n.tagName + '.' + String(n.className).slice(0, 50) + ' op=' + cs.opacity + ' vis=' + cs.visibility; return true } n = n.parentElement }
    return false
  }).map((el) => el.textContent.trim().slice(0, 30) + ' <' + el.__why + '>'))
  console.log(`[${label}] text still hidden after scrolling: ${stillHidden.length ? stillHidden.join(' | ') : 'none'}`)
  const canvas = await page.$$eval('canvas', (c) => c.length)
  const svgFallback = await page.$$eval('#home [data-fallback]', (s) => s.length)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(800)
  await page.screenshot({ path: `scripts/out/verify-${label}.png` })
  console.log(`[${label}] missing text: ${missing.length ? missing.join(' | ') : 'none'}`)
  console.log(`[${label}] missing links: ${missingLinks.length ? missingLinks.join(' ') : 'none'}; extra links: ${extraLinks.length ? extraLinks.join(' ') : 'none'}`)
  console.log(`[${label}] webgl canvas: ${canvas}, svg fallback: ${svgFallback}, console errors: ${errors.length ? errors.join(' | ') : 'none'}`)
  await ctx.close()
}
await b.close()
