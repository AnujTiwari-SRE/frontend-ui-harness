// verify.mjs --url <url> [--routes /,/x] — Playwright gate.
// Per route x viewport (1440x900, 390x844) x theme (light, dark):
// console/page errors, HTTP>=400, horizontal overflow, basic a11y, WCAG contrast,
// theme-toggle persistence, dialog open/Escape smoke test. Screenshots + verify-report.json.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { join, basename } from 'node:path'
import { homedir } from 'node:os'
let chromium
try {
  ;({ chromium } = await import('playwright'))
} catch {
  // Fallback (Mac, Windows, any OS): Playwright is not installed. Record the
  // skip in the report, print the manual checklist, exit 0 - never crash,
  // and never let a skipped gate read as a pass.
  try { mkdirSync('.verify-artifacts', { recursive: true }); writeFileSync('.verify-artifacts/verify-report.json', JSON.stringify({ status: 'skipped_no_playwright', startedAt: new Date().toISOString(), results: [], chartChecks: [], motionAudits: [], spatialChecks: [], failures: 0 }, null, 2)) } catch {}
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
const report = { url: base, startedAt: new Date().toISOString(), results: [], chartChecks: [], motionAudits: [], spatialChecks: [], tapTargets: [], mobileInputFontSize: [], cls: [], antiSlopCopy: [], commandPalette: [], craftHierarchy: [], seo: [], geometric: [], diversity: [], slop: [], sameness: [], scrollbar: [] }
let failures = 0
// v13 diversity gate: the DesignBrief tuple must not repeat any of the
// last 3 builds in memory/generation-history.json (preservation mode bypasses).
try {
  if (existsSync('design-brief.json')) {
    const brief = JSON.parse(readFileSync('design-brief.json', 'utf8'))
    const tuple = [brief.layoutArchetype, brief.hueFamily, brief.typographyVoice]
    if (brief.preservationMode) report.diversity.push({ status: 'preservation', tuple })
    else if (existsSync('memory/generation-history.json')) {
      const hist = JSON.parse(readFileSync('memory/generation-history.json', 'utf8'))
      const dupe = (hist.builds || []).slice(-3).find((b) => b.layoutArchetype === tuple[0] && b.hueFamily === tuple[1] && b.typographyVoice === tuple[2])
      if (dupe) { failures++; report.diversity.push({ status: 'repeat', tuple, repeats: dupe.project }); console.log('FAIL diversity: DesignBrief tuple (' + tuple.join(' / ') + ') repeats recent build "' + dupe.project + '" — pick a different tuple or enable preservationMode') }
      else report.diversity.push({ status: 'ok', tuple })
    } else report.diversity.push({ status: 'no_history', tuple })
  } else report.diversity.push({ status: 'no_brief' })
} catch (e) { report.diversity.push({ status: 'error', error: String(e).slice(0, 120) }) }
const browser = await chromium.launch()
const lum = (r, g, b) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4) }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
for (const route of routes) {
  for (const [vname, w, h] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
    for (const theme of ['light', 'dark']) {
      const page = await browser.newPage({ viewport: { width: w, height: h } })
      await page.addInitScript(() => { window.__cls = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { if (!e.hadRecentInput) window.__cls += e.value } }).observe({ type: 'layout-shift', buffered: true }) } catch {} })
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
        // v5: tokens are OKLCH, and Chromium reports computed colours as oklch() —
        // convert through a 1px canvas to sRGB before any luminance maths.
        const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true })
        const parse = (s) => { if (!s || s === 'transparent') return null; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]] }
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
      // v5 spatial + colour-glare audits (DESIGN.md 90/8/2 + spacing floors)
      const spatial = await page.evaluate(() => {
        const issues = []
        const desc = (el) => el.tagName.toLowerCase() + '.' + String(el.className && el.className.baseVal === undefined ? el.className : '').split(' ').filter(Boolean).slice(0, 3).join('.')
        const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity !== '0' && cs.pointerEvents !== 'none' }
        const effPad = (el) => { const cs = getComputedStyle(el); let pt = parseFloat(cs.paddingTop) || 0, pl = parseFloat(cs.paddingLeft) || 0; if (pt === 0 && pl === 0) { const child = el.querySelector(':scope > *'); if (child) { const c = getComputedStyle(child); pt = parseFloat(c.paddingTop) || 0; pl = parseFloat(c.paddingLeft) || 0 } } return [pt, pl] }
        const cardSet = new Set([...document.querySelectorAll('[data-card], [class*="card"]')].filter(vis))
        // 1. Card padding audit (16px target, 14px floor)
        for (const el of cardSet) {
          const r = el.getBoundingClientRect(); if (r.width < 200 || r.height < 60) continue
          const [pt, pl] = effPad(el); const strict = el.hasAttribute('data-card')
          if ((strict && (pt < 14 || pl < 14)) || (!strict && ((pt > 0 && pt < 14) || (pl > 0 && pl < 14)))) issues.push('card padding ' + pt + '/' + pl + 'px < 14px floor: ' + desc(el))
        }
        // 2. Sibling card gap audit (touching/cramped cards)
        for (const el of cardSet) {
          const sib = el.nextElementSibling; if (!sib || !cardSet.has(sib)) continue
          const a = el.getBoundingClientRect(), b = sib.getBoundingClientRect()
          const sameRow = Math.abs(a.top - b.top) < 4
          const gap = sameRow ? b.left - a.right : b.top - a.bottom
          if (gap > 0 && gap < 8) issues.push('sibling card gap ' + Math.round(gap) + 'px < 8px: ' + desc(el) + ' -> ' + desc(sib))
        }
        // 3. Bottom composer clipping check
        document.querySelectorAll('[data-sticky-composer]').forEach((el) => { const r = el.getBoundingClientRect(); if (r.bottom > window.innerHeight + 1) issues.push('sticky composer clipped: bottom ' + Math.round(r.bottom) + ' > viewport ' + window.innerHeight) })
        document.querySelectorAll('form').forEach((el) => { const r = el.getBoundingClientRect(); if (r.top > window.innerHeight * 0.5 && r.bottom > window.innerHeight + 1) issues.push('bottom form clipped below fold: ' + desc(el)) })
        // 4. Oversized neon background audit (HSL via canvas so oklch colours are measured too)
        const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true })
        const toHsl = (color) => { cx.fillStyle = color; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; const r = d[0] / 255, g = d[1] / 255, b = d[2] / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); const l = (mx + mn) / 2; if (mx === mn) return [0, 0, l * 100]; const dd = mx - mn; const s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn); return [0, s * 100, l * 100] }
        document.querySelectorAll('div, section, article, aside, main, li, tr').forEach((el) => {
          if (!vis(el)) return; const r = el.getBoundingClientRect(); if (r.width <= 240 || r.height <= 44) return
          const bg = getComputedStyle(el).backgroundColor; if (!bg || bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)') return
          const [, s, l] = toHsl(bg)
          if (s > 65 && l >= 35 && l <= 70) issues.push('neon background hsl(' + Math.round(s) + '% sat, ' + Math.round(l) + '% light) on large container: ' + desc(el))
        })
        return issues.slice(0, 12)
      })
      report.spatialChecks.push({ route, viewport: vname, theme, issues: spatial })
      checks.push(...spatial)
      // v7 craft audits: wrap/clipping (all viewports), tap targets + input zoom (mobile), CLS budget
      const craft = await page.evaluate((isMobile) => {
        const issues = []
        const desc = (el) => el.tagName.toLowerCase() + '.' + String(el.className && el.className.baseVal === undefined ? el.className : '').split(' ').filter(Boolean).slice(0, 3).join('.')
        const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' }
        // Orphan / broken wrap & clipping: headings and buttons wrap to at most 3 lines, never clip
        document.querySelectorAll('h1, h2, h3, button').forEach((el) => {
          if (!vis(el)) return
          const cs = getComputedStyle(el)
          if (cs.textOverflow !== 'ellipsis' && cs.whiteSpace !== 'nowrap' && el.scrollWidth > el.clientWidth + 2) issues.push('text clipping (scrollWidth > clientWidth): ' + desc(el))
          const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.25
          const lines = Math.round(el.scrollHeight / lh)
          if (lines > 3) issues.push('text wraps to ' + lines + ' lines (> 3): ' + desc(el))
        })
        let tap = null, fonts = null
        if (isMobile) {
          tap = []
          document.querySelectorAll('button, a[href], input, select, textarea, [role="button"]').forEach((el) => {
            if (!vis(el)) return
            if (el.getAttribute('aria-hidden') === 'true') return // hidden form mirrors (e.g. Radix BubbleSelect) are not tap targets
            if (el.tagName === 'A' && el.closest('p')) return // inline prose links are exempt
            const r = el.getBoundingClientRect()
            if (r.width < 36 || r.height < 36) tap.push(desc(el) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height))
          })
          if (tap.length) issues.push('tap targets < 36px: ' + tap.slice(0, 5).join('; '))
          fonts = []
          document.querySelectorAll('input, textarea, select').forEach((el) => { if (!vis(el)) return; const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 16) fonts.push(desc(el) + ' ' + fs + 'px') })
          if (fonts.length) issues.push('mobile input font-size < 16px (iOS focus-zoom): ' + fonts.slice(0, 5).join('; '))
        }
        return { issues: issues.slice(0, 12), tap, fonts }
      }, vname === 'mobile')
      if (craft.tap) report.tapTargets.push({ route, viewport: vname, theme, undersized: craft.tap })
      if (craft.fonts) report.mobileInputFontSize.push({ route, viewport: vname, theme, undersized: craft.fonts })
      checks.push(...craft.issues)
      const clsLoad = await page.evaluate(() => window.__cls || 0)
      report.cls.push({ route, viewport: vname, theme, cls: Math.round(clsLoad * 1000) / 1000 })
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
      // v9 anti-slop copy scan (overview route) + command palette keyboard/overlay check
      if (route === '/') {
        const slop = await page.evaluate(() => { const text = (document.body.innerText || '').toLowerCase(); return ['lorem ipsum', 'john doe', 'jane doe', 'acme inc', 'acme corp'].filter((s) => text.includes(s)) })
        report.antiSlopCopy.push({ route, found: slop })
        if (slop.length) interactive.push('anti-slop copy found in rendered text: ' + slop.join(', '))
      }
      // v15 human-craft warnings (advisory — never fail the run): lexical cliches in rendered text + structural monotony
      if (vname === 'desktop' && theme === 'light') {
        const slopScan = await page.evaluate(() => {
          const words = ['unleash', 'elevate', 'seamless', 'next-gen', 'next-generation', 'empower', 'supercharge', 'delve', 'tapestry', 'testament', 'revolutionize', 'cutting-edge', 'streamline', 'all-in-one', 'built for modern teams']
          const text = (document.body.innerText || '').toLowerCase()
          const found = words.filter((w) => text.includes(w))
          const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
          const sigs = []
          document.querySelectorAll('main section, body > section').forEach((sec) => {
            if (!vis(sec)) return
            let sig = null
            sec.querySelectorAll('*').forEach((el) => { if (sig) return; const cs = getComputedStyle(el); if (cs.display === 'grid') { const kids = [...el.children].filter(vis); if (kids.length >= 2) { const cols = (cs.gridTemplateColumns || '').split(' ').filter(Boolean).length; if (cols >= 2) sig = cols + ' cols x ' + kids.length + ' cards' } } })
            sigs.push(sig)
          })
          return { found, sigs }
        })
        const warns = []
        if (slopScan.found.length) warns.push('slop lexical: rendered text contains ' + slopScan.found.join(', ') + ' — rewrite or record a reason (human-craft gate)')
        let run = 1
        for (let i = 1; i <= slopScan.sigs.length; i++) {
          if (i < slopScan.sigs.length && slopScan.sigs[i] && slopScan.sigs[i] === slopScan.sigs[i - 1]) run++
          else { if (run >= 3 && slopScan.sigs[i - 1]) warns.push('slop monotony: ' + run + ' consecutive sections share grid signature "' + slopScan.sigs[i - 1] + '" — re-architect one section (human-craft gate)'); run = 1 }
        }
        if (warns.length) { report.slop.push({ route, warnings: warns }); warns.forEach((w) => console.log('WARN ' + route + ' ' + w)) }
      }
      // v16 sameness gate (advisory — never fails the run): on the first route,
      // measure this build's ACTUAL rendered identity (dominant hues from
      // computed styles + a layout signature), compare it against the GLOBAL
      // generation history (~/.ui-harness/memory, project memory/ fallback),
      // warn when colour or layout repeats inside the diversity window, count
      // strikes in diversity-state.json, then AUTO-RECORD this build to the
      // global history — recording no longer depends on the agent's Stage 6.
      if (vname === 'desktop' && theme === 'light' && route === routes[0]) {
        try {
          const ident = await page.evaluate(() => {
            const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true })
            const hslOf = (color) => { if (!color || color === 'transparent' || color === 'rgba(0, 0, 0, 0)') return null; cx.fillStyle = color; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; const r = d[0] / 255, g = d[1] / 255, b = d[2] / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx === mn) return { hue: 0, sat: 0 }; const dd = mx - mn; const l = (mx + mn) / 2; const s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn); let h = 0; if (mx === r) h = ((g - b) / dd) % 6; else if (mx === g) h = (b - r) / dd + 2; else h = (r - g) / dd + 4; return { hue: ((h * 60) + 360) % 360, sat: s } }
            const sample = (role, el, prop) => { if (!el) return null; const v = hslOf(getComputedStyle(el)[prop]); return v && v.sat >= 0.18 ? { role, hue: Math.round(v.hue), sat: Math.round(v.sat * 100) / 100 } : null }
            const cta = [...document.querySelectorAll('a, button')].find((el) => String(el.className).includes('bg-primary')) || document.querySelector('button')
            const hues = [
              sample('cta', cta, 'backgroundColor'),
              sample('heading', document.querySelector('h1'), 'color'),
              sample('header', document.querySelector('header'), 'backgroundColor'),
              sample('body', document.body, 'backgroundColor'),
            ].filter(Boolean)
            const primary = hues.find((x) => x.role === 'cta') || hues.find((x) => x.role === 'heading') || hues[0] || null
            const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
            const sigs = []
            document.querySelectorAll('main section, body > section').forEach((sec) => {
              if (!vis(sec)) return
              let sig = null
              sec.querySelectorAll('*').forEach((el) => { if (sig) return; const cs = getComputedStyle(el); if (cs.display === 'grid') { const kids = [...el.children].filter(vis); if (kids.length >= 2) { const cols = (cs.gridTemplateColumns || '').split(' ').filter(Boolean).length; if (cols >= 2) sig = cols + ' cols x ' + kids.length + ' cards' } } })
              sigs.push(sig)
            })
            const layoutSignature = sigs.length ? sigs.map((x) => x || 'none').join(' | ') + ' :: ' + sigs.length + ' sections' : 'no-sections'
            return { hues, primaryHue: primary ? primary.hue : null, layoutSignature }
          })
          const BUCKETS = ['red', 'orange', 'amber', 'chartreuse', 'green', 'emerald', 'cyan', 'azure', 'blue', 'violet', 'magenta', 'rose']
          const bucketOf = (hue) => hue === null || hue === undefined ? null : BUCKETS[Math.floor(((hue % 360) + 360) % 360 / 30)]
          const gmem = process.env.UI_HARNESS_MEMORY_DIR || (existsSync(join(homedir(), '.ui-harness', 'memory')) ? join(homedir(), '.ui-harness', 'memory') : 'memory')
          const histPath = join(gmem, 'generation-history.json')
          const statePath = join(gmem, 'diversity-state.json')
          let ghist = { version: 1, cap: 25, builds: [] }
          try { if (existsSync(histPath)) ghist = JSON.parse(readFileSync(histPath, 'utf8')) } catch {}
          let dstate = { diversityWindow: 3, samenessStrikes: { colour: 0, layout: 0 } }
          try { if (existsSync(statePath)) dstate = JSON.parse(readFileSync(statePath, 'utf8')) } catch {}
          if (!dstate.samenessStrikes || typeof dstate.samenessStrikes !== 'object') dstate.samenessStrikes = { colour: 0, layout: 0 }
          const winN = Math.max(1, Number(dstate.diversityWindow) || 3)
          const recentBuilds = (ghist.builds || []).slice(-winN)
          const myBucket = bucketOf(ident.primaryHue)
          const sw = []
          if (myBucket) { const hit = recentBuilds.find((b) => b.primaryHueBucket === myBucket); if (hit) sw.push('sameness colour: rendered primary hue bucket "' + myBucket + '" matches recent build "' + (hit.project || hit.date || 'unknown') + '" inside the diversity window (' + winN + ') — re-roll the colour axis (diversity gate)') }
          if (ident.layoutSignature && ident.layoutSignature !== 'no-sections') { const hit = recentBuilds.find((b) => b.layoutSignature === ident.layoutSignature); if (hit) sw.push('sameness layout: rendered layout signature matches recent build "' + (hit.project || hit.date || 'unknown') + '" inside the diversity window (' + winN + ') — re-roll the layout axis (diversity gate)') }
          if (sw.length) { report.sameness.push({ route, warnings: sw }); sw.forEach((w) => console.log('WARN ' + route + ' ' + w)) }
          let struck = false
          if (sw.some((w) => w.startsWith('sameness colour'))) { dstate.samenessStrikes.colour = (Number(dstate.samenessStrikes.colour) || 0) + 1; struck = true }
          if (sw.some((w) => w.startsWith('sameness layout'))) { dstate.samenessStrikes.layout = (Number(dstate.samenessStrikes.layout) || 0) + 1; struck = true }
          let brief = null
          try { if (existsSync('design-brief.json')) brief = JSON.parse(readFileSync('design-brief.json', 'utf8')) } catch {}
          const entry = {
            project: (brief && brief.project) || basename(process.cwd()), date: new Date().toISOString().slice(0, 10),
            layoutArchetype: (brief && brief.layoutArchetype) || null, palette: (brief && brief.palette) || null,
            hueFamily: (brief && brief.hueFamily) || myBucket, typographyVoice: (brief && brief.typographyVoice) || null,
            motionTier: brief && brief.motionTier !== undefined ? brief.motionTier : null,
            source: 'verify-measured', route,
            primaryHue: ident.primaryHue, primaryHueBucket: myBucket, hues: ident.hues, layoutSignature: ident.layoutSignature,
            measuredAt: new Date().toISOString(),
          }
          ghist.builds = ghist.builds || []
          ghist.builds.push(entry)
          while (ghist.builds.length > (ghist.cap || 25)) ghist.builds.shift()
          try {
            mkdirSync(gmem, { recursive: true })
            writeFileSync(histPath, JSON.stringify(ghist, null, 2) + '\n')
            if (struck) writeFileSync(statePath, JSON.stringify(dstate, null, 2) + '\n')
          } catch {}
          if (struck) console.log('sameness: strike recorded (colour ' + dstate.samenessStrikes.colour + ', layout ' + dstate.samenessStrikes.layout + ') in ' + gmem + ' — at >= 2 strikes on one axis run: node scripts/learn-from-feedback.mjs --analyze-sameness')
        } catch {}
      }
      // v17 scrollbar gate (advisory — never fails the run): the universal
      // thin rounded OKLCH scrollbar must measure thin on the root scroller
      // and on a real inner scroll container, in BOTH themes (desktop pass).
      if (vname === 'desktop') {
        try {
          const sb = await page.evaluate(() => {
            const probe = document.createElement('div')
            probe.style.cssText = 'position:absolute;left:-9999px;top:0;width:120px;height:80px;overflow-y:scroll;overflow-x:scroll;visibility:hidden'
            const filler = document.createElement('div'); filler.style.cssText = 'width:300px;height:300px'
            probe.appendChild(filler); document.body.appendChild(probe)
            const probeW = probe.offsetWidth - probe.clientWidth
            const probeH = probe.offsetHeight - probe.clientHeight
            probe.remove()
            const rootCs = getComputedStyle(document.documentElement)
            let innerW = null
            const scrollers = [...document.querySelectorAll('*')].filter((el) => { const cs = getComputedStyle(el); return (cs.overflowY === 'auto' || cs.overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 4 })
            if (scrollers.length) innerW = scrollers[0].offsetWidth - scrollers[0].clientWidth
            return { probeW, probeH, innerW, scrollbarWidthProp: rootCs.scrollbarWidth || '', scrollbarColorProp: rootCs.scrollbarColor || '' }
          })
          const sbWarns = []
          if (sb.probeW > 10) sbWarns.push('scrollbar root: measured scrollbar ' + sb.probeW + 'px wide on a scroll probe — the v17 thin (6px) token scrollbar layer is not active (scrollbar gate)')
          if (sb.innerW !== null && sb.innerW > 10) sbWarns.push('scrollbar inner: measured inner-container scrollbar ' + sb.innerW + 'px wide — scroll containers must inherit the thin token scrollbar (scrollbar gate)')
          if (sb.scrollbarWidthProp && sb.scrollbarWidthProp !== 'thin') sbWarns.push('scrollbar root: computed scrollbar-width is "' + sb.scrollbarWidthProp + '" — expected "thin" from the universal layer (scrollbar gate)')
          report.scrollbar.push({ route, theme, ...sb, warnings: sbWarns })
          sbWarns.forEach((w) => console.log('WARN ' + route + ' [' + theme + '] ' + w))
        } catch (e) { report.scrollbar.push({ route, theme, error: String(e).slice(0, 120) }) }
      }
      const cmdTriggerCount = await page.locator('[data-command-trigger]').count()
      if (cmdTriggerCount > 0) {
        await page.keyboard.press('Control+k')
        await page.waitForTimeout(350)
        const dlgCount = await page.locator('[role="dialog"]:visible').count()
        const cmdOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
        let cmdClosed = false
        if (dlgCount > 0) { await page.keyboard.press('Escape'); await page.waitForTimeout(250); cmdClosed = (await page.locator('[role="dialog"]:visible').count()) === 0 }
        report.commandPalette.push({ route, viewport: vname, theme, trigger: true, opened: dlgCount > 0, overflow: cmdOverflow, closed: cmdClosed })
        if (!dlgCount) interactive.push('command palette did not open on Ctrl+K')
        if (cmdOverflow) interactive.push('command palette caused horizontal overflow')
        if (dlgCount > 0 && !cmdClosed) interactive.push('command palette did not close on Escape')
      } else {
        report.commandPalette.push({ route, viewport: vname, theme, trigger: false })
      }
      // v10 craft gates (Blueprints 00/32): dark canvas must not be chalky; h2 must outrank body text
      const bpGate = await page.evaluate(() => {
        const out = { darkL: null, h2Max: 0, bodySize: 0 }
        const bg = getComputedStyle(document.body).backgroundColor || ''
        const m = bg.match(/oklch\(\s*([0-9.]+)/)
        if (m) out.darkL = parseFloat(m[1])
        out.bodySize = parseFloat(getComputedStyle(document.body).fontSize) || 0
        document.querySelectorAll('h2').forEach((h) => { const r = h.getBoundingClientRect(); if (r.width > 0 && r.height > 0) out.h2Max = Math.max(out.h2Max, parseFloat(getComputedStyle(h).fontSize) || 0) })
        return out
      })
      report.craftHierarchy.push({ route, viewport: vname, theme, ...bpGate })
      if (theme === 'dark' && bpGate.darkL !== null && bpGate.darkL > 0.165) checks.push('dark canvas too chalky: body background L ' + bpGate.darkL + ' > 0.165 (Blueprint 00 ladder)')
      if (bpGate.h2Max > 0 && bpGate.bodySize > 0 && bpGate.h2Max <= bpGate.bodySize) checks.push('flat heading hierarchy: largest h2 ' + bpGate.h2Max + 'px <= body ' + bpGate.bodySize + 'px (Blueprint 00)')
      // v11 SEO gates (ui-seo skill): rendered head contract, exactly one h1, main landmark
      const seoGate = await page.evaluate(() => {
        const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
        const desc = document.querySelector('meta[name="description"]')
        const canon = document.querySelector('link[rel="canonical"]')
        return {
          title: document.title || '',
          descLen: desc ? (desc.getAttribute('content') || '').length : 0,
          canonical: canon ? (canon.getAttribute('href') || '') : '',
          ogTitle: !!document.querySelector('meta[property="og:title"]'),
          ogDesc: !!document.querySelector('meta[property="og:description"]'),
          h1: [...document.querySelectorAll('h1')].filter(vis).length,
          main: document.querySelectorAll('main').length,
        }
      })
      report.seo.push({ route, viewport: vname, theme, ...seoGate })
      if (seoGate.title.length < 10 || seoGate.title.length > 65) checks.push('seo title ' + seoGate.title.length + ' chars - keep 10-65 (ui-seo)')
      if (seoGate.descLen < 50 || seoGate.descLen > 170) checks.push('seo meta description ' + seoGate.descLen + ' chars - keep 50-170 (ui-seo)')
      if (!/^https:\/\//.test(seoGate.canonical)) checks.push('seo canonical missing or not absolute https (ui-seo)')
      if (!seoGate.ogTitle || !seoGate.ogDesc) checks.push('seo og:title / og:description missing (ui-seo)')
      if (seoGate.h1 !== 1) checks.push('seo h1 count ' + seoGate.h1 + ' - exactly one visible h1 per page (ui-seo)')
      if (seoGate.main < 1) checks.push('seo landmark: no <main> element (ui-seo)')
      // v12 geometric QA gates (core/references/layout-and-craft-heuristics.md): broken media, above-fold CTA, fixed collisions, stacked labels, mobile header wrap, placeholder voids, reduced-motion
      const geoGate = await page.evaluate(() => {
        const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' }
        const out = { brokenImgs: [], imgNoDims: [], ctaCount: 0, ctaAboveFold: false, fixedHits: [], labelFails: [], headerTall: [], voids: [], reducedMotion: false }
        document.querySelectorAll('img').forEach((im) => { if (vis(im) && !(im.complete && im.naturalWidth > 0)) out.brokenImgs.push((im.getAttribute('src') || 'img').slice(0, 60)) })
        document.querySelectorAll('img').forEach((im) => { if (!vis(im)) return; const hasAttrs = im.hasAttribute('width') && im.hasAttribute('height'); const ar = getComputedStyle(im).aspectRatio; if (!hasAttrs && (!ar || ar === 'auto')) out.imgNoDims.push((im.getAttribute('src') || 'img').slice(0, 60)) })
        const ctas = [...document.querySelectorAll('a, button')].filter((el) => vis(el) && String(el.className).includes('bg-primary'))
        out.ctaCount = ctas.length
        out.ctaAboveFold = ctas.some((el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.top < window.innerHeight })
        out.workspace = !!document.querySelector('aside nav, aside [role="navigation"]')
        const heads = [...document.querySelectorAll('h1, h2')].filter(vis).map((h) => ({ t: h.tagName, r: h.getBoundingClientRect() }))
        document.querySelectorAll('body *').forEach((el) => { if (vis(el) && getComputedStyle(el).position === 'fixed') { const r = el.getBoundingClientRect(); heads.forEach((h) => { if (r.left < h.r.right && r.right > h.r.left && r.top < h.r.bottom && r.bottom > h.r.top) out.fixedHits.push(el.tagName + ' x ' + h.t) }) } })
        document.querySelectorAll('label[for]').forEach((l) => { const c = document.getElementById(l.getAttribute('for')); if (c && vis(l) && vis(c) && !['checkbox', 'radio'].includes(c.type || '')) { const lr = l.getBoundingClientRect(); const cr = c.getBoundingClientRect(); if (lr.bottom > cr.top + 2) out.labelFails.push(l.getAttribute('for')) } })
        document.querySelectorAll('header a, header button').forEach((el) => { if (vis(el)) { const r = el.getBoundingClientRect(); if (r.height > 48) out.headerTall.push(Math.round(r.height) + 'px') } })
        document.querySelectorAll('div, section, figure').forEach((el) => { if (vis(el)) { const probe = (el.getAttribute('aria-label') || '') + ' ' + (el.children.length === 0 ? (el.textContent || '') : '') + ' ' + (String(el.className).includes('placeholder') ? 'placeholder' : ''); if (/placeholder|no photos/i.test(probe)) { const r = el.getBoundingClientRect(); if (r.height > 120) out.voids.push(Math.round(r.height)) } } })
        try { for (const sh of document.styleSheets) { try { for (const rule of sh.cssRules) { if (rule.conditionText && rule.conditionText.includes('prefers-reduced-motion')) out.reducedMotion = true } } catch (e) {} } } catch (e) {}
        return out
      })
      await page.evaluate(() => window.scrollTo(0, Math.floor(document.body.scrollHeight / 2)))
      const geoScrolled = await page.evaluate(() => {
        const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' }
        const hits = []
        const heads = [...document.querySelectorAll('h1, h2')].filter(vis).map((h) => ({ t: h.tagName, r: h.getBoundingClientRect() }))
        document.querySelectorAll('body *').forEach((el) => { if (vis(el) && getComputedStyle(el).position === 'fixed') { const r = el.getBoundingClientRect(); heads.forEach((h) => { if (r.left < h.r.right && r.right > h.r.left && r.top < h.r.bottom && r.bottom > h.r.top) hits.push(el.tagName + ' x ' + h.t) }) } })
        return hits
      })
      await page.evaluate(() => window.scrollTo(0, 0))
      geoGate.fixedHits = [...new Set([...geoGate.fixedHits, ...geoScrolled])]
      let axeState = 'not_installed'
      try {
        const axePath = 'node_modules/axe-core/axe.min.js'
        if (existsSync(axePath)) { await page.addScriptTag({ path: axePath }); const axeRes = await page.evaluate(async () => { const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag22aa'] } }); return r.violations.length }); axeState = axeRes }
      } catch (e) { axeState = 'error' }
      report.geometric.push({ route, viewport: vname, theme, ...geoGate, axe: axeState })
      if (geoGate.brokenImgs.length) checks.push('geometric broken media: ' + geoGate.brokenImgs.join(', ') + ' (naturalWidth 0)')
      if (geoGate.imgNoDims.length) checks.push('geometric img dimensions: ' + geoGate.imgNoDims.join(', ') + ' missing width/height or aspect-ratio')
      if (geoGate.ctaCount > 0 && !geoGate.ctaAboveFold && !geoGate.workspace) checks.push('geometric above-fold: page has a primary CTA but none is visible in the initial viewport')
      if (geoGate.fixedHits.length) checks.push('geometric fixed collision: ' + geoGate.fixedHits.join(', ') + ' intersects a heading')
      if (geoGate.labelFails.length) checks.push('geometric stacked labels: label not above control for #' + geoGate.labelFails.join(', #'))
      if (vname === 'mobile' && geoGate.headerTall.length) checks.push('geometric mobile header: control height ' + geoGate.headerTall.join(', ') + ' > 48px (wrapped CTA?)')
      if (geoGate.voids.length) checks.push('geometric placeholder void: ' + geoGate.voids.join(', ') + 'px tall empty placeholder region')
      if (!geoGate.reducedMotion) checks.push('geometric reduced motion: no prefers-reduced-motion block found in loaded stylesheets')
      if (typeof axeState === 'number' && axeState > 0) checks.push('geometric axe: ' + axeState + ' WCAG violations (axe-core)')
      // Final CLS read after the interactive theme-toggle test, so toggle-induced shift counts too
      const clsFinal = await page.evaluate(() => window.__cls || 0)
      const clsEntry = report.cls[report.cls.length - 1]; if (clsEntry) clsEntry.cls = Math.round(clsFinal * 1000) / 1000
      if (clsFinal > 0.1) checks.push('CLS ' + clsFinal.toFixed(3) + ' > 0.1 budget')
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
