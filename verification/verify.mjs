// verify.mjs --url <url> [--routes /,/x] — Playwright gate.
// Per route x viewport (1440x900, 390x844) x theme (light, dark):
// console/page errors, HTTP>=400, horizontal overflow, basic a11y, WCAG contrast,
// theme-toggle persistence, dialog open/Escape smoke test. Screenshots + verify-report.json.
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
let chromium
try {
  ;({ chromium } = await import('playwright'))
} catch {
  // Fallback (Mac, Windows, any OS): Playwright is not installed. Print the
  // manual checklist and exit 0 with a warning - never crash.
  console.warn('WARNING: Playwright is not installed, so the automated browser gate cannot run.')
  console.warn('Install it with: bun add -d playwright && bun x playwright install chromium')
  console.warn('Until then, run this manual checklist instead:\n')
  try { console.log(readFileSync(new URL('./visual-checklist.md', import.meta.url), 'utf8')) } catch { console.log('(verification/visual-checklist.md not found next to verify.mjs)') }
  process.exit(0)
}
const args = process.argv.slice(2)
const get = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d }
const base = get('--url', 'http://localhost:5173')
const routes = get('--routes', '/').split(',').map(s => s.trim()).filter(Boolean)
mkdirSync('.verify-artifacts', { recursive: true })
const report = { url: base, startedAt: new Date().toISOString(), results: [], chartChecks: [], motionAudits: [] }
let failures = 0
const browser = await chromium.launch()
const lum = (r, g, b) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4) }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
for (const route of routes) {
  for (const [vname, w, h] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
    for (const theme of ['light', 'dark']) {
      const page = await browser.newPage({ viewport: { width: w, height: h } })
      const errs = []
      page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()) })
      page.on('pageerror', e => errs.push('pageerror: ' + e.message))
      page.on('response', r => { if (r.status() >= 400) errs.push('http ' + r.status() + ': ' + r.url()) })
      await page.goto(base + route, { waitUntil: 'networkidle' }).catch(e => errs.push('goto: ' + e.message))
      if (theme === 'dark') { await page.evaluate(() => { document.documentElement.classList.add('dark'); document.documentElement.dataset.theme = 'dark' }); await page.waitForTimeout(150) }
      const checks = await page.evaluate(() => {
        const issues = []
        if (document.documentElement.scrollWidth > window.innerWidth) issues.push('horizontal overflow')
        if (document.querySelectorAll('h1').length > 1) issues.push('multiple h1 elements')
        document.querySelectorAll('img').forEach(i => { if (!i.hasAttribute('alt')) issues.push('img missing alt: ' + (i.getAttribute('src') || 'inline')) })
        document.querySelectorAll('button').forEach(b => { const name = (b.getAttribute('aria-label') || b.textContent || '').trim(); if (!name) issues.push('button without accessible name') })
        return issues
      })
      // Contrast sanity (WCAG 2.1): body text >= 4.5, primary button >= 3.0
      const colours = await page.evaluate(() => {
        const parse = (s) => { const m = s.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : null }
        const body = getComputedStyle(document.body)
        const out = { fg: parse(body.color), bg: parse(body.backgroundColor), btnFg: null, btnBg: null }
        const btn = [...document.querySelectorAll('button')].find(b => b.offsetParent && /primary/i.test(b.className)) || document.querySelector('button')
        if (btn) { const cs = getComputedStyle(btn); out.btnFg = parse(cs.color); out.btnBg = parse(cs.backgroundColor) }
        return out
      })
      const ratio = (a, b) => { if (!a || !b) return null; const l1 = lum(...a), l2 = lum(...b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05) }
      const bodyRatio = ratio(colours.fg, colours.bg); const btnRatio = ratio(colours.btnFg, colours.btnBg)
      if (bodyRatio !== null && bodyRatio < 4.5) checks.push('contrast: body text ' + bodyRatio.toFixed(2) + ':1 < 4.5:1')
      if (btnRatio !== null && btnRatio < 3.0) checks.push('contrast: primary button ' + btnRatio.toFixed(2) + ':1 < 3.0:1')
      // Interactive smoke tests run once per route on desktop/light to avoid repetition side effects
      const interactive = []
      if (vname === 'desktop' && theme === 'light') {
        const hasToggle = await page.locator('[data-theme-toggle]').count()
        if (hasToggle) {
          const before = await page.evaluate(() => ({ cls: document.documentElement.className, bg: getComputedStyle(document.body).backgroundColor }))
          await page.click('[data-theme-toggle]'); await page.waitForTimeout(200)
          const after = await page.evaluate(() => ({ cls: document.documentElement.className, attr: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor }))
          if (before.bg === after.bg && before.cls === after.cls && !after.attr) interactive.push('theme toggle did not change theme')
          await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(150)
          const persisted = await page.evaluate(() => ({ cls: document.documentElement.className, attr: document.documentElement.dataset.theme, bg: getComputedStyle(document.body).backgroundColor }))
          if (persisted.bg !== after.bg) interactive.push('theme did not persist after reload')
        }
        const hasTrigger = await page.locator('[data-dialog-trigger]').count()
        if (hasTrigger) {
          const errCount = errs.length
          await page.click('[data-dialog-trigger]'); await page.waitForTimeout(300)
          const open = await page.evaluate(() => { const d = document.querySelector('dialog[open], [role="dialog"]'); return !!d && (d.open === true || d.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) })
          if (!open) interactive.push('dialog did not open from [data-dialog-trigger]')
          else { await page.keyboard.press('Escape'); await page.waitForTimeout(300); const closed = await page.evaluate(() => { const d = document.querySelector('dialog[open]'); const r = document.querySelector('[role="dialog"]'); return !d && (!r || !r.checkVisibility()) }); if (!closed) interactive.push('dialog did not close on Escape') }
          if (errs.length > errCount) interactive.push('console errors during dialog smoke test')
        }
      }
      const all = [...errs, ...checks, ...interactive]
      const slug = (route === '/' ? 'home' : route.replace(/\//g, '_')) + '-' + vname + '-' + theme
      const shot = '.verify-artifacts/' + slug + '.png'
      await page.screenshot({ path: shot, fullPage: true })
      const status = all.length ? 'FAIL' : 'PASS'
      if (all.length) failures++
      report.results.push({ route, viewport: vname, theme, status, failures: all, screenshot: shot, contrast: { body: bodyRatio, button: btnRatio } })
      console.log(status + ' ' + route + ' ' + vname + '/' + theme + (all.length ? ': ' + all.join(' | ') : ''))
      await page.close()
    }
  }
}

// Chart render + motion/stuck-opacity audits per route (normal + reduced motion)
for (const route of routes) {
  for (const reduced of [false, true]) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' })
    const errs = []
    page.on('pageerror', e => errs.push('pageerror: ' + e.message))
    await page.goto(base + route, { waitUntil: 'networkidle' }).catch(e => errs.push('goto: ' + e.message))
    const chart = await page.evaluate(() => { const w = document.querySelector('[data-chart], .recharts-wrapper'); if (!w) return null; const svg = w.querySelector('svg'); if (!svg) return { ok: false, reason: 'chart container without svg' }; const r = svg.getBoundingClientRect(); return { ok: r.width > 50 && r.height > 50, width: r.width, height: r.height } })
    if (chart) { report.chartChecks.push({ route, reducedMotion: reduced, ...chart }); if (!chart.ok) { failures++; console.log('FAIL chart ' + route + ' reduced=' + reduced + ': ' + JSON.stringify(chart)) } else console.log('PASS chart ' + route + ' reduced=' + reduced) }
    await page.evaluate(async () => { const step = window.innerHeight; for (let y = 0; y <= document.body.scrollHeight; y += step) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)) } window.scrollTo(0, 0) })
    await page.waitForTimeout(600)
    const stuck = await page.evaluate(() => {
      const bad = []
      document.querySelectorAll('main section, h1, h2, [data-motion-reveal], .card, [class*="rounded-lg"][class*="border"]').forEach(el => { const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); if (r.height > 0 && (cs.opacity === '0' || cs.visibility === 'hidden')) bad.push(el.tagName + '.' + (el.className && el.className.baseVal !== undefined ? '' : String(el.className).slice(0, 40))) })
      return bad.slice(0, 10)
    })
    const audit = { route, reducedMotion: reduced, stuck, errors: errs }
    report.motionAudits.push(audit)
    if (stuck.length || errs.length) { failures++; console.log('FAIL motion ' + route + ' reduced=' + reduced + ': stuck=' + stuck.join(', ') + ' ' + errs.join(' | ')) } else console.log('PASS motion ' + route + ' reduced=' + reduced)
    await page.close()
  }
}
await browser.close()
report.finishedAt = new Date().toISOString(); report.failures = failures
writeFileSync('.verify-artifacts/verify-report.json', JSON.stringify(report, null, 2))
console.log(failures ? 'verify: FAIL (' + failures + ' combinations) — see .verify-artifacts/verify-report.json' : 'verify: PASS — see .verify-artifacts/verify-report.json')
process.exit(failures ? 1 : 0)
