// QA: screenshots every section at 390/768/1440, checks console errors,
// horizontal overflow, nav, buttons/links, contact form states, reduced motion.
// Usage: npm run build && npx vite preview --port 4173 & node scripts/qa.mjs
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

const BASE = process.env.QA_URL || 'http://localhost:4173/'
const OUT = 'scripts/out'
await mkdir(OUT, { recursive: true })
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || 'msedge' })
const report = []
const log = (...a) => { console.log(...a); report.push(a.join(' ')) }

const sections = ['home', 'about', 'experience', 'skills', 'projects', 'services', 'contact']

async function settle(page) {
  // scroll through the page so every once-only reveal fires, then return
  await page.evaluate(async () => {
    const h = document.documentElement.scrollHeight
    for (let y = 0; y < h; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)) }
    window.scrollTo(0, 0)
  })
  await page.waitForTimeout(1500)
}

for (const width of [390, 768, 1440]) {
  for (const reduced of [false, true]) {
    if (reduced && width !== 390) continue
    const ctx = await browser.newContext({
      viewport: { width, height: width === 1440 ? 900 : width === 768 ? 1024 : 844 },
      reducedMotion: reduced ? 'reduce' : 'no-preference',
      hasTouch: width < 1024,
    })
    const page = await ctx.newPage()
    const errors = []
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto(BASE, { waitUntil: 'networkidle' })
    await page.waitForTimeout(3500)
    const tag = `${width}${reduced ? '-reduced' : ''}`
    await page.screenshot({ path: `${OUT}/${tag}-00-first-viewport.png` })
    await settle(page)

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    log(`[${tag}] horizontal overflow: ${overflow}px`)

    for (const id of sections) {
      const el = page.locator(`#${id}`)
      await el.scrollIntoViewIfNeeded()
      await page.evaluate((id) => document.getElementById(id).scrollIntoView({ block: 'start', behavior: 'instant' }), id)
      await page.waitForTimeout(900)
      await page.screenshot({ path: `${OUT}/${tag}-${id}.png`, fullPage: false })
    }
    if (width === 1440 && !reduced) {
      await page.screenshot({ path: `${OUT}/${tag}-zz-fullpage.png`, fullPage: true })
    }

    // small tap targets
    const small = await page.evaluate(() =>
      [...document.querySelectorAll('a, button, input, textarea, [role="link"]')]
        .filter((el) => el.offsetParent !== null && !el.closest('.sr-only'))
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.width < 44 || r.height < 44))
        .map(({ el, r }) => `${el.tagName}.${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)} ${Math.round(r.width)}x${Math.round(r.height)}`),
    )
    if (small.length) log(`[${tag}] targets < 44px: ${small.join(' | ')}`)

    if (width === 1440 && !reduced) {
      // nav links scroll + active indicator
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.waitForTimeout(600)
      for (const id of ['projects', 'contact', 'about']) {
        await page.focus(`header nav a[href="#${id}"]`)
        await page.waitForTimeout(500)
        await page.keyboard.press("Enter")
        await page.waitForTimeout(1800)
        const top = await page.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top), id)
        const cur = await page.evaluate(() => document.querySelector('header nav a[aria-current="true"]')?.textContent)
        log(`[nav] ${id}: section top=${top}px, active=${cur}, focused=${await page.evaluate(() => document.activeElement?.id)}`)
      }
    }

    if (width === 390 && !reduced) {
      // mobile menu: open, keyboard close, navigate
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.click('button[aria-controls="mobile-menu"]')
      await page.waitForTimeout(600)
      await page.screenshot({ path: `${OUT}/${tag}-menu-open.png` })
      log(`[menu] open: ${await page.isVisible('#mobile-menu')}, focus: ${await page.evaluate(() => document.activeElement?.textContent)}`)
      await page.keyboard.press('Escape')
      await page.waitForTimeout(1000)
      log(`[menu] after Escape visible: ${await page.isVisible('#mobile-menu')}`)
      await page.click('button[aria-controls="mobile-menu"]')
      await page.waitForTimeout(500)
      await page.click('#mobile-menu a[href="#experience"]')
      await page.waitForTimeout(1600)
      log(`[menu] experience top=${await page.evaluate(() => Math.round(document.getElementById('experience').getBoundingClientRect().top))}`)
    }

    if (width === 768) {
      // contact form states
      await page.evaluate(() => document.getElementById('contact').scrollIntoView({ behavior: 'instant' }))
      await page.waitForTimeout(800)
      await page.click('form button[type="submit"]')
      await page.waitForTimeout(500)
      const errs = await page.$$eval('form [id$="-err"]', (els) => els.map((e) => e.textContent))
      log(`[form] empty submit errors: ${errs.length} (${errs.join(' / ')})`)
      await page.locator('form').screenshot({ path: `${OUT}/${tag}-form-errors.png` })
      await page.fill('#cf-name', 'Test Visitor')
      await page.fill('#cf-email', 'visitor@example.com')
      await page.fill('#cf-subject', 'Hello')
      await page.fill('#cf-message', 'Testing the contact form states.')
      await page.click('form button[type="submit"]')
      await page.waitForTimeout(700)
      log(`[form] valid submit status: ${await page.textContent('#form-status')}`)
      await page.locator('form').screenshot({ path: `${OUT}/${tag}-form-status.png` })
    }

    // external links
    if (width === 1440 && !reduced) {
      const hrefs = await page.$$eval('a[href^="http"]', (as) => [...new Set(as.map((a) => a.href))])
      log(`[links] external: ${hrefs.join(', ')}`)
      const blankNoRel = await page.$$eval('a[target="_blank"]:not([rel*="noopener"])', (as) => as.length)
      log(`[links] target=_blank without noopener: ${blankNoRel}`)
      const h1 = await page.$$eval('h1', (h) => h.length)
      log(`[a11y] h1 count: ${h1}`)
      const imgsNoAlt = await page.$$eval('img:not([alt])', (i) => i.length)
      log(`[a11y] img without alt: ${imgsNoAlt}`)
    }

    log(`[${tag}] console errors: ${errors.length ? errors.join(' | ') : 'none'}`)
    await ctx.close()
  }
}
await browser.close()
