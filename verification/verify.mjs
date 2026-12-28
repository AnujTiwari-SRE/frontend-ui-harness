// verify.mjs --url <url> [--routes /,/x] — Playwright gate.
// Per route x viewport (1440x900, 390x844) x theme (light, dark):
// console/page errors, HTTP>=400, horizontal overflow, basic a11y, WCAG contrast,
// theme-toggle persistence, dialog open/Escape smoke test. Screenshots + verify-report.json.
// v18: hard a11y gate (vendored axe, WCAG A/AA fail), token-pair contrast matrix,
// quality gates (dead anchors + example.com canonical hard-fail; voids /
// placeholder media / unmarked proof stats warn), design-lint metrics (warn).
// v20: 390px horizontal overflow, clipped heading/button text
// (scrollWidth > clientWidth) and CLS (PerformanceObserver layout-shift sum,
// fail > 0.1) were already gated above (v7 craft audits); v20 adds a warn-only
// h1/h2 single-word-last-line (orphan) heuristic and records catalogue
// component ids from design-brief.json component_plan into the sameness
// signature (advisory, like the rest of sameness).
// v20.1: palette SELECTION is the v18 roll again — no character-class
// loud/dull gate. Kept sanity gates: accent-area budget (visible
// primary/accent-brand background area vs viewport, warn over 8%,
// fail over 2x — the 90/8/2 budget), chart --chart-1..5 pairwise
// OKLab distinction, long-name heading clipping, token contrast AA.
// v20.1 component-plan gate: brief component_plan ids must appear as
// data-component markers in the rendered DOM (missing = FAIL, extra =
// WARN); component overlap vs recent builds >0.5 WARN, >0.8 FAIL.
// v20.2: markers alone no longer pass — the component-plan gate also
// scans the project source for actual imports (react-tailwind/nextjs/
// vue/svelte/astro per-stack evidence) or vanilla twin inclusion
// (html-css-js), and the auto-recorded history entry carries concept +
// stack (picker values, aliases normalised) alongside builtComponents.
// v20.6.1 theme-button default law (report.themeToggle): every route
// (desktop/light) must render a VISIBLE [data-theme-toggle] with an
// accessible name + aria-pressed; on the first route the probe clicks
// it and requires the resolved theme to flip (.dark/data-theme), a
// token value (--background/body bg) to actually change, aria-pressed
// to flip, the choice to persist across reload, and keyboard Enter to
// flip it back — then restores the pre-probe stored choice so later
// routes still start from the same state. Missing/non-switching =
// FAIL. Brief theme{mode:"single-explicit",rationale} is the only
// opt-out (recorded, skipped); single-explicit without rationale
// FAILs. No Playwright = built-not-run (skipped_no_playwright path).
// v20.5 frame-perf gate (report.framePerf, post-loop): per route x
// viewport (1440x900, 390x844), light theme, scripted scroll-through
// (half-viewport steps to the bottom and back) with a rAF frame-delta
// recorder; median/p95/max frame ms + long-frame (>50ms) count are
// reported. Budget: median frame <= 34ms by default — sustained
// sub-30fps scrolling — overridable via --frame-budget-ms or brief
// perf_budget.frame_ms_median; --skip-frame-perf records a skipped
// status + WARN, never a silent pass. Policy, honestly: headless
// Chromium frame times are a floor/proxy, not the user's laptop
// verdict, so the gate hard-fails only past the budget and WARNs in
// the 20ms..budget band (degradation visible before it is jank).
// v20.6.1 responsiveness law (report.responsive): post-loop viewport
// matrix 320/390/768/1024/1440/2560 + 390 reduced-motion via
// responsive-probes.mjs runResponsiveMatrix — overflow, touch rects,
// toggle visibility on mobile, nav visibility, pinning/parallax state,
// wide geometry. briefThemeMode single-explicit (with rationale) sets
// expectThemeToggle=false; --skip-responsive records skipped + WARN.
// No Playwright = built-not-run in the skipped report, never a pass.
// Reduced motion is respected and checked: the budget pass runs with
// no-preference emulation, plus one desktop reduced-motion pass that
// is warn-only (median still past budget there = animations are not
// actually reduced). Fewer than 10 recorded frames (very short page)
// warns as insufficient data instead of passing or failing.
import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, statSync, realpathSync } from 'node:fs'
import { join, basename, dirname, resolve, sep } from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { homedir } from 'node:os'
import { planIdsFromBrief, planEntriesFromBrief, evaluateComponentPlan, stackFromBrief, conceptFromBrief } from '../scripts/lib/component-plan.mjs'
// Security: Playwright loads ONLY from the kit tree (the parent of this
// verification/ dir). A playwright resolved from the target project, the
// cwd, or any ancestor outside the kit is refused, never executed: the
// target is untrusted input to this gate. Install Playwright in the kit
// root, not in the project under test. (When the kit is installed into a
// project, that project root IS the kit root for its copied verify.mjs.)
const kitRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const isUnderKit = (path) => {
  try {
    const real = realpathSync(path)
    const root = realpathSync(kitRoot)
    return real === root || real.startsWith(root + sep)
  } catch { return false }
}
let chromium
try {
  const resolved = createRequire(import.meta.url).resolve('playwright')
  if (!isUnderKit(resolved)) {
    throw new Error('refused Playwright resolved outside the kit dir: ' + String(resolved).slice(0, 200))
  }
  ;({ chromium } = await import(pathToFileURL(resolved).href))
} catch (loadErr) {
  // Fallback (Mac, Windows, any OS): Playwright is not installed. Record the
  // skip in the report, print the manual checklist, exit 0 - never crash,
  // and never let a skipped gate read as a pass.
  try { mkdirSync('.verify-artifacts', { recursive: true }); writeFileSync('.verify-artifacts/verify-report.json', JSON.stringify({ status: 'skipped_no_playwright', startedAt: new Date().toISOString(), results: [], chartChecks: [], motionAudits: [], spatialChecks: [], framePerf: [], themeToggle: [{ status: 'built-not-run', detail: 'Playwright absent — theme-toggle probe not executed, not a pass' }], responsive: [{ status: 'built-not-run', detail: 'Playwright absent — responsive viewport matrix not executed, not a pass' }], failures: 0 }, null, 2)) } catch {}
  console.warn('WARNING: Playwright is not available from the kit dir (' + kitRoot + '), so the automated browser gate cannot run. ' + String(loadErr && loadErr.message || loadErr).slice(0, 240))
  console.warn('Install it in the KIT root (never the target project; target-resolved Playwright is refused): cd ' + kitRoot + ' && bun add -d playwright && bun x playwright install chromium')
  console.warn('Until then, run this manual checklist instead:\n')
  try { console.log(readFileSync(new URL('./visual-checklist.md', import.meta.url), 'utf8')) } catch { console.log('(verification/visual-checklist.md not found next to verify.mjs)') }
  process.exit(0)
}
const args = process.argv.slice(2)
const get = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d }
const base = get('--url', 'http://localhost:5173')
const routes = get('--routes', '/').split(',').map(s => s.trim()).filter(Boolean)
// v20.5 frame budget: --frame-budget-ms wins, then brief
// perf_budget.frame_ms_median, then the 34ms default (see header).
let briefFrameBudgetMs = null
let briefComposition = null, briefSurface = null, briefCharacter = null, briefTheme = null, briefThemeMode = 'toggle'
try {
  const b = JSON.parse(readFileSync('design-brief.json', 'utf8'))
  briefComposition = b.composition || null
  briefSurface = b.request?.surface || b.surface || null
  briefCharacter = (typeof b.character === 'object' ? b.character?.class : b.character) || null
  briefTheme = (b && typeof b.theme === 'object') ? b.theme : null
  briefThemeMode = briefTheme?.mode === 'single-explicit' ? 'single-explicit' : 'toggle'
  const v = Number(b && b.perf_budget && (b.perf_budget.frame_ms_median ?? b.perf_budget.median_frame_ms))
  if (v > 0) briefFrameBudgetMs = v
} catch {}
const frameBudgetMs = Number(get('--frame-budget-ms', '')) || briefFrameBudgetMs || 34
const skipFramePerf = args.includes('--skip-frame-perf')
mkdirSync('.verify-artifacts', { recursive: true })
const report = { url: base, startedAt: new Date().toISOString(), results: [], chartChecks: [], motionAudits: [], spatialChecks: [], tapTargets: [], mobileInputFontSize: [], cls: [], antiSlopCopy: [], commandPalette: [], craftHierarchy: [], seo: [], geometric: [], diversity: [], slop: [], sameness: [], scrollbar: [], quality: [], designLint: [], a11y: [], orphans: [], paletteCharacter: [], accentArea: [], chartDistinction: [], componentPlan: [], framePerf: [], boxBudget: [], themeToggle: [], responsive: [] }
let failures = 0
const builtMarkersByRoute = {}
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
// v18 facts ledger: numbers recorded in design-brief.json (facts /
// factsLedger / assumedFacts) are grounded; unmarked marketing numbers warn.
let factsLedger = []
try {
  if (existsSync('design-brief.json')) {
    const brief = JSON.parse(readFileSync('design-brief.json', 'utf8'))
    const raw = brief.facts || brief.factsLedger || brief.assumedFacts || brief.assumptions || []
    const flat = (v) => Array.isArray(v) ? v.flatMap(flat) : (v && typeof v === 'object' ? Object.values(v).flatMap(flat) : [String(v)])
    factsLedger = flat(raw)
  }
} catch {}
// v18 axe vendor: unmodified axe-core next to this script (verification/vendor/)
// ONLY. No target node_modules fallback: target code is never loaded by the
// gate, and a vendor path resolving (via symlink) outside verification/vendor
// is refused. Missing vendor = hard failure, never a skip.
const verifyDir = dirname(fileURLToPath(import.meta.url))
const axeCandidate = join(verifyDir, 'vendor', 'axe.min.js')
const axeVendorPath = (() => {
  if (!existsSync(axeCandidate)) return null
  try {
    const real = realpathSync(axeCandidate)
    const vendorRoot = realpathSync(join(verifyDir, 'vendor'))
    return real.startsWith(vendorRoot + sep) ? axeCandidate : null
  } catch { return null }
})()
if (!axeVendorPath) {
  failures++
  report.a11y.push({ status: 'missing_vendor', detail: 'verification/vendor/axe.min.js not found inside the kit (target node_modules axe is refused) — the hard a11y gate cannot run; restore the vendored file (see verification/vendor/README.md)' })
  console.log('FAIL a11y: axe vendor missing (verification/vendor/axe.min.js) — hard a11y gate cannot run, not skipping')
}
// v18 token-pair contrast matrix: computed from the project's tokens.css in
// both themes via scripts/lib/color.mjs. Hard floors per DESIGN.md; the
// decorative border only warns. APCA is advisory only (ui-verify skill) —
// WCAG 2.x ratios are the gate.
try {
  const colorLib = await import(new URL('../scripts/lib/color.mjs', import.meta.url)).catch(() => null)
  const tokensPath = ['tokens.css', 'src/tokens.css', 'app/tokens.css', 'core/tokens.css'].find((c) => existsSync(c))
  if (!colorLib) {
    report.a11y.push({ scope: 'token-contrast', status: 'missing_lib', detail: 'scripts/lib/color.mjs not found next to verification/ — token contrast matrix not run' })
    console.log('WARN a11y token-contrast: scripts/lib/color.mjs missing — matrix not run (axe gate still applies)')
  } else if (!tokensPath) {
    report.a11y.push({ scope: 'token-contrast', status: 'no_tokens', detail: 'no tokens.css in ./, src/, app/ or core/ — token contrast matrix not run' })
    console.log('WARN a11y token-contrast: no tokens.css found — matrix not run (axe gate still applies)')
  } else {
    const css = readFileSync(tokensPath, 'utf8')
    const grab = (re) => {
      const m = re.exec(css); if (!m) return {}
      const open = css.indexOf('{', m.index); let depth = 0, end = open
      for (let i = open; i < css.length; i++) { if (css[i] === '{') depth++; else if (css[i] === '}' && --depth === 0) { end = i; break } }
      const out = {}
      for (const t of css.slice(open, end).matchAll(/--([\w-]+):\s*(oklch\([^)]+\))/g)) out[t[1]] = t[2]
      return out
    }
    const lightT = grab(/^:root\s*\{/m)
    const darkT = { ...lightT, ...grab(/^\.dark[^\n{]*\{/m) }
    const PAIRS = [
      ['foreground/background', 'foreground', 'background', 4.5, true],
      ['muted-foreground/background', 'muted-foreground', 'background', 4.5, true],
      ['primary-foreground/primary', 'primary-foreground', 'primary', 4.5, true],
      ['ring/background', 'ring', 'background', 3.0, true],
      ['input/background', 'input', 'background', 3.0, true],
      ['border/background (decorative)', 'border', 'background', 1.5, false],
    ]
    for (const [theme, t] of [['light', lightT], ['dark', darkT]]) {
      const results = []
      for (const [name, a, b, floor, hard] of PAIRS) {
        if (!t[a] || !t[b]) { results.push({ pair: name, status: 'missing_token' }); continue }
        const r = Math.round(colorLib.contrastRatio(t[a], t[b]) * 100) / 100
        results.push({ pair: name, ratio: r, floor, hard, pass: r >= floor })
        if (r < floor && hard) { failures++; console.log('FAIL a11y token-contrast ' + theme + ' ' + name + ' ' + r + ':1 < ' + floor + ':1 (' + tokensPath + ') — solve the token lightness (apply-brief / check-palettes)') }
        else if (r < floor) console.log('WARN a11y token-contrast ' + theme + ' ' + name + ' ' + r + ':1 < ' + floor + ':1 (decorative, advisory)')
      }
      report.a11y.push({ scope: 'token-contrast', theme, tokens: tokensPath, results })
    }
  }
} catch (e) {
  report.a11y.push({ scope: 'token-contrast', status: 'error', detail: String(e).slice(0, 160) })
  console.log('WARN a11y token-contrast error: ' + String(e).slice(0, 160))
}
// v20.1: fixed 90/8/2 accent-area budget (no character classes).
const ACCENT_AREA_BUDGET_PCT = 8
// sRGB (0-255) -> OKLCH, self-contained (Ottosson matrices) so the
// palette gates never depend on scripts/lib being present.
const rgbToOklch = (r, g, b) => {
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }
  const R = lin(r), G = lin(g), B = lin(b)
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s2 = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s2
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s2
  const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s2
  return { l: L, c: Math.hypot(A, Bb), h: ((Math.atan2(Bb, A) * 180) / Math.PI + 360) % 360, lab: [L, A, Bb] }
}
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
        // v20 orphan heuristic (warn-only): greedy word-wrap simulation with
        // canvas-measured word widths; a multi-line h1/h2 whose last line is
        // a single word reads as an orphan. text-wrap: balance (tokens.css)
        // usually prevents it — this catches headings that opt out / overflow.
        const orphans = []
        try {
          const cv = document.createElement('canvas'); const cx = cv.getContext('2d')
          document.querySelectorAll('h1, h2').forEach((el) => {
            if (!vis(el)) return
            const words = (el.innerText || '').trim().split(/\s+/).filter(Boolean)
            if (words.length < 4) return
            const cs = getComputedStyle(el)
            const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.25
            if (Math.round(el.scrollHeight / lh) < 2) return
            cx.font = cs.font
            const spaceW = cx.measureText(' ').width
            const maxW = el.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0)
            if (maxW <= 0) return
            let lines = 1, lineW = 0, lastLineWords = 0
            for (const w of words) {
              const ww = cx.measureText(w).width
              if (lineW > 0 && lineW + spaceW + ww > maxW) { lines++; lineW = ww; lastLineWords = 1 }
              else { lineW = lineW > 0 ? lineW + spaceW + ww : ww; lastLineWords++ }
            }
            if (lines >= 2 && lastLineWords === 1) orphans.push(desc(el) + ' last line is the single word "' + words[words.length - 1] + '"')
          })
        } catch {}
        return { issues: issues.slice(0, 12), tap, fonts, orphans: orphans.slice(0, 8) }
      }, vname === 'mobile')
      if (craft.tap) report.tapTargets.push({ route, viewport: vname, theme, undersized: craft.tap })
      if (craft.fonts) report.mobileInputFontSize.push({ route, viewport: vname, theme, undersized: craft.fonts })
      if (craft.orphans && craft.orphans.length) { report.orphans.push({ route, viewport: vname, theme, warnings: craft.orphans }); craft.orphans.forEach((w) => console.log('WARN ' + route + ' [' + vname + '/' + theme + '] orphan heading: ' + w + ' — rebalance with text-wrap: balance / a shorter heading (v20 heuristic, advisory)')) }
      checks.push(...craft.issues)
      const clsLoad = await page.evaluate(() => window.__cls || 0)
      report.cls.push({ route, viewport: vname, theme, cls: Math.round(clsLoad * 1000) / 1000 })
      // Interactive smoke tests run once per route on desktop/light to avoid repetition side effects
      const interactive = []
      if (vname === 'desktop' && theme === 'light') {
        // v20.6.1 theme-button default law probe (see header).
        const singleExplicit = briefTheme && briefTheme.mode === 'single-explicit'
        const rationale = singleExplicit && typeof briefTheme.rationale === 'string' ? briefTheme.rationale.trim() : ''
        if (singleExplicit && rationale.length >= 12) {
          report.themeToggle.push({ route, status: 'single-explicit', rationale })
        } else {
          if (singleExplicit && route === routes[0]) interactive.push('theme single-explicit without rationale in brief — opt-out must record theme{mode:"single-explicit",rationale:"..."} (explicit user instruction / single-theme art piece), never silent')
          const toggleLoc = page.locator('[data-theme-toggle]:visible').first()
          const toggleCount = await page.locator('[data-theme-toggle]').count()
          const visibleCount = await page.locator('[data-theme-toggle]:visible').count()
          if (!visibleCount) {
            interactive.push(toggleCount
              ? 'theme toggle present but not visible — the light/dark toggle ships visible in the shell/header by default'
              : 'theme toggle missing ([data-theme-toggle]) — every build ships a visible light/dark toggle by default (system first load, persisted, aria-pressed); opt out only via brief theme{mode:"single-explicit",rationale:"..."}')
            report.themeToggle.push({ route, status: 'missing', count: toggleCount, visible: 0 })
          } else {
            const themeState = () => page.evaluate(() => {
              const btn = [...document.querySelectorAll('[data-theme-toggle]')].find((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 })
              let stored = null; try { stored = window.localStorage.getItem('theme') } catch {}
              return {
                dark: document.documentElement.classList.contains('dark') || document.documentElement.dataset.theme === 'dark',
                attr: document.documentElement.dataset.theme || null,
                bg: getComputedStyle(document.body).backgroundColor,
                token: getComputedStyle(document.documentElement).getPropertyValue('--background').trim(),
                pressed: btn ? btn.getAttribute('aria-pressed') : null,
                label: btn ? (btn.getAttribute('aria-label') || btn.textContent || '').trim() : '',
                stored,
              }
            })
            const before = await themeState()
            if (!before.label) interactive.push('theme toggle has no accessible name (aria-label naming the next state required)')
            if (before.pressed !== 'true' && before.pressed !== 'false') interactive.push('theme toggle missing aria-pressed (pressed state must track dark mode)')
            if (route === routes[0]) {
              const entry = { route, status: 'probed', before: { dark: before.dark, attr: before.attr, pressed: before.pressed, stored: before.stored } }
              try {
                await toggleLoc.click({ timeout: 3000 }); await page.waitForTimeout(250)
                const after = await themeState()
                entry.afterClick = { dark: after.dark, attr: after.attr, pressed: after.pressed, stored: after.stored, tokenChanged: after.token !== before.token || after.bg !== before.bg }
                if (after.dark === before.dark) interactive.push('theme toggle did not switch theme (.dark/data-theme unchanged after click — non-switching toggle)')
                if (after.token === before.token && after.bg === before.bg) interactive.push('theme toggle flipped state but no token value changed (--background/body background identical — tokens not paired light+dark)')
                if (before.pressed !== null && after.pressed === before.pressed) interactive.push('theme toggle aria-pressed did not flip with the theme')
                if (!after.stored) interactive.push('theme choice not persisted (localStorage "theme" unset after toggle)')
                await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(200)
                const persisted = await themeState()
                entry.afterReload = { dark: persisted.dark, attr: persisted.attr, stored: persisted.stored }
                if (persisted.dark !== after.dark || persisted.bg !== after.bg) interactive.push('theme did not persist after reload (resolved theme reverted)')
                // Keyboard: Enter on the focused toggle flips it back.
                await page.locator('[data-theme-toggle]:visible').first().focus()
                await page.keyboard.press('Enter'); await page.waitForTimeout(250)
                const keyed = await themeState()
                entry.afterKeyboard = { dark: keyed.dark, pressed: keyed.pressed }
                if (keyed.dark === persisted.dark) interactive.push('theme toggle does not respond to keyboard Enter (must be a keyboard-native button)')
                // Restore the pre-probe stored choice for later routes.
                await page.evaluate((stored) => { try { if (stored === null) window.localStorage.removeItem('theme'); else window.localStorage.setItem('theme', stored) } catch {} }, before.stored)
                await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(150)
              } catch (e) {
                entry.error = String(e).slice(0, 160)
                interactive.push('theme toggle probe error: ' + String(e).slice(0, 120))
              }
              report.themeToggle.push(entry)
            } else {
              report.themeToggle.push({ route, status: 'present', visible: visibleCount, pressed: before.pressed })
            }
          }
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
      // v20.1 component-plan markers (evaluated after all routes)
      if (vname === 'desktop' && theme === 'light') {
        try { builtMarkersByRoute[route] = await page.evaluate(() => [...document.querySelectorAll('[data-component]')].map((el) => el.getAttribute('data-component')).filter(Boolean)) } catch { builtMarkersByRoute[route] = [] }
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
            const markers = [...document.querySelectorAll('[data-component]')].map((el) => el.getAttribute('data-component')).filter(Boolean)
            return { hues, primaryHue: primary ? primary.hue : null, layoutSignature, markers }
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
          // v20: catalogue component ids from the brief's component_plan join
          // the sameness signature. Entries may be id strings or objects
          // ({id|component|catalogue_id|catalogueId, family?}); order is kept
          // (page sequence is part of the identity). Advisory like sameness:
          // a repeat warns, never fails, and adds no strike axis.
          let componentPlan = []
          try {
            const rawPlan = brief && (brief.component_plan || brief.componentPlan || brief.components)
            if (Array.isArray(rawPlan)) componentPlan = rawPlan.map((x) => typeof x === 'string' ? x : (x && (x.id || x.component || x.catalogue_id || x.catalogueId)) || null).filter(Boolean)
          } catch {}
          const componentPlanSignature = componentPlan.length ? componentPlan.join(' > ') : null
          if (componentPlanSignature) {
            const hit = recentBuilds.find((b) => b.componentPlanSignature === componentPlanSignature)
            report.sameness.push({ route, componentPlan, componentPlanSignature, builtComponents: ident.markers || [], repeatOf: hit ? (hit.project || hit.date || 'unknown') : null })
            if (hit) console.log('WARN ' + route + ' sameness component-plan: catalogue component sequence "' + componentPlanSignature + '" matches recent build "' + (hit.project || hit.date || 'unknown') + '" inside the diversity window (' + winN + ') — re-roll a section variant (diversity gate)')
          }
          const briefStack = stackFromBrief(brief || {})
          const briefConcept = conceptFromBrief(brief || {})
          const entry = {
            project: (brief && brief.project) || basename(process.cwd()), date: new Date().toISOString().slice(0, 10),
            concept: briefConcept ? briefConcept.id : null, conceptId: briefConcept ? briefConcept.id : null,
            stack: briefStack.stack, resolvedStack: briefStack.resolved,
            layoutArchetype: (brief && brief.layoutArchetype) || null, palette: (brief && brief.palette) || null,
            hueFamily: (brief && brief.hueFamily) || myBucket, typographyVoice: (brief && brief.typographyVoice) || null,
            motionTier: brief && brief.motionTier !== undefined ? brief.motionTier : null,
            source: 'verify-measured', route,
            primaryHue: ident.primaryHue, primaryHueBucket: myBucket, hues: ident.hues, layoutSignature: ident.layoutSignature,
            componentPlan, componentPlanSignature, builtComponents: ident.markers || [],
            samenessSignature: ident.layoutSignature + (componentPlanSignature ? ' :: plan: ' + componentPlanSignature : ''),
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
      if (/^https:\/\/(www\.)?example\.(com|org|net)(\/|$)/.test(seoGate.canonical)) checks.push('quality example.com canonical: starter placeholder origin shipped — set the production canonical/og:url/sitemap origin before launch (v18 hard gate)')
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
      // v18 hard a11y gate: vendored axe, WCAG 2.0/2.1/2.2 A+AA violations
      // hard-fail; best-practice warns; incomplete is reported, never passed.
      // Runs desktop light + desktop dark + mobile light per route.
      let axeState = 'not_run'
      if (axeVendorPath && (vname === 'desktop' || theme === 'light')) {
        try {
          await page.addScriptTag({ path: axeVendorPath })
          const axeRes = await page.evaluate(async () => {
            const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } })
            const slim = (v) => ({ id: v.id, impact: v.impact, tags: v.tags, nodes: v.nodes.length, help: v.help, sample: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) })
            return { violations: r.violations.map(slim), incomplete: r.incomplete.map(slim) }
          })
          const wcag = axeRes.violations.filter((v) => v.tags.some((t) => t.startsWith('wcag')))
          const bestPractice = axeRes.violations.filter((v) => !v.tags.some((t) => t.startsWith('wcag')))
          axeState = wcag.length
          report.a11y.push({ scope: 'axe', route, viewport: vname, theme, wcagViolations: wcag, bestPractice, incomplete: axeRes.incomplete })
          if (wcag.length) checks.push('a11y axe WCAG A/AA violations: ' + wcag.map((v) => v.id + ' x' + v.nodes + ' (' + (v.sample[0] || '') + ')').join('; ') + ' — fix the markup/tokens, never weaken the gate')
          bestPractice.forEach((v) => console.log('WARN ' + route + ' [' + vname + '/' + theme + '] a11y best-practice: ' + v.id + ' x' + v.nodes + ' — ' + v.help))
          if (axeRes.incomplete.length) console.log('WARN ' + route + ' [' + vname + '/' + theme + '] a11y incomplete (needs manual check, not a pass): ' + axeRes.incomplete.map((v) => v.id + ' x' + v.nodes).join('; '))
        } catch (e) {
          axeState = 'error'
          report.a11y.push({ scope: 'axe', route, viewport: vname, theme, status: 'error', detail: String(e).slice(0, 160) })
          checks.push('a11y axe error: ' + String(e).slice(0, 120))
        }
      }
      report.geometric.push({ route, viewport: vname, theme, ...geoGate, axe: axeState })
      if (geoGate.brokenImgs.length) checks.push('geometric broken media: ' + geoGate.brokenImgs.join(', ') + ' (naturalWidth 0)')
      if (geoGate.imgNoDims.length) checks.push('geometric img dimensions: ' + geoGate.imgNoDims.join(', ') + ' missing width/height or aspect-ratio')
      if (geoGate.ctaCount > 0 && !geoGate.ctaAboveFold && !geoGate.workspace) checks.push('geometric above-fold: page has a primary CTA but none is visible in the initial viewport')
      if (geoGate.fixedHits.length) checks.push('geometric fixed collision: ' + geoGate.fixedHits.join(', ') + ' intersects a heading')
      if (geoGate.labelFails.length) checks.push('geometric stacked labels: label not above control for #' + geoGate.labelFails.join(', #'))
      if (vname === 'mobile' && geoGate.headerTall.length) checks.push('geometric mobile header: control height ' + geoGate.headerTall.join(', ') + ' > 48px (wrapped CTA?)')
      if (geoGate.voids.length) checks.push('geometric placeholder void: ' + geoGate.voids.join(', ') + 'px tall empty placeholder region')
      if (!geoGate.reducedMotion) checks.push('geometric reduced motion: no prefers-reduced-motion block found in loaded stylesheets')
      // axe failures are pushed by the v18 a11y gate above (geometric.axe keeps the count for compatibility)
      // v18 quality gates + design-lint metrics (desktop/light + mobile/light).
      // Hard-fail: dead in-page anchors (example.com canonical is gated in the
      // SEO section). Warn with fix hints: bare "#" links, empty regions/voids,
      // placeholder media (icon-well), unmarked proof stats, rhythm/type/
      // colour/density/icon metrics. Proof numbers are grounded when wrapped
      // in [data-assumed] or recorded in the brief facts ledger.
      if (theme === 'light') {
        const q = await page.evaluate((facts) => {
          const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' }
          const desc = (el) => el.tagName.toLowerCase() + '.' + String(el.className && el.className.baseVal === undefined ? el.className : '').split(' ').filter(Boolean).slice(0, 3).join('.')
          const out = { deadAnchors: [], bareHash: [], voids: [], placeholderMedia: [], proofStats: [], metrics: {}, designWarnings: [] }
          // dead anchors + bare placeholder links
          document.querySelectorAll('a[href^="#"]').forEach((a) => {
            const href = a.getAttribute('href')
            if (href === '#') { out.bareHash.push((a.textContent || '').trim().slice(0, 40) || desc(a)); return }
            const id = decodeURIComponent(href.slice(1))
            if (id && !document.getElementById(id) && !document.querySelector('a[name="' + CSS.escape(id) + '"]')) out.deadAnchors.push(href)
          })
          // empty regions / voids: tall visible blocks with almost no content
          document.querySelectorAll('main section, main div, body > section, figure').forEach((el) => {
            if (!vis(el) || el.closest('header, footer, nav')) return
            const r = el.getBoundingClientRect()
            if (r.height < 260 || r.width < 300) return
            const text = (el.innerText || '').trim()
            const meaningful = el.querySelector('img, video, canvas, svg, button, a[href], input, table, ul, ol')
            if (text.length < 30 && !meaningful) out.voids.push(desc(el) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + 'px, ' + text.length + ' chars')
          })
          // placeholder media: large tinted box holding only an icon (icon-well)
          document.querySelectorAll('div, figure, section').forEach((el) => {
            if (!vis(el) || el.closest('button, a')) return
            const r = el.getBoundingClientRect()
            if (r.width < 140 || r.height < 90) return
            if ((el.innerText || '').trim().length > 0) return
            if (el.querySelector('img, video, canvas, picture')) return
            const svgs = el.querySelectorAll('svg')
            if (svgs.length !== 1) return
            if (el.getAttribute('role') === 'img' && el.getAttribute('aria-label')) return
            const bg = getComputedStyle(el).backgroundColor
            if (!bg || bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)') return
            out.placeholderMedia.push(desc(el) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + 'px icon-only')
          })
          // unmarked proof stats: marketing numbers with no data-assumed / facts grounding
          const statRe = /(\d[\d,]*(\.\d+)?\s*(%|x\b|\+|k\b|million|billion|users|customers|clients|teams|companies|businesses|reviews|stars?)|\d(\.\d)?\s*\/\s*5\b|★)/i
          const seenStats = new Set()
          document.querySelectorAll('p, span, li, h2, h3, h4, strong, div').forEach((el) => {
            if (el.children.length > 2 || el.closest('table, code, pre, header, footer, nav, [data-assumed]')) return
            const text = (el.innerText || '').trim()
            if (!text || text.length > 90 || seenStats.has(text)) return
            const m = text.match(statRe)
            if (!m) return
            const num = m[0].replace(/[^\d.]/g, '')
            if (num && facts.some((f) => f.replace(/[^\d.]/g, '') === num || f.includes(m[0].trim()))) return
            seenStats.add(text)
            out.proofStats.push(text.slice(0, 70))
          })
          // design-lint metrics
          const scaleOk = (v) => { const r = Math.abs(v % 4); return r <= 1 || r >= 3 }
          const paddings = []
          document.querySelectorAll('main section, body > section').forEach((sec) => {
            if (!vis(sec)) return
            const cs = getComputedStyle(sec)
            ;[parseFloat(cs.paddingTop) || 0, parseFloat(cs.paddingBottom) || 0].forEach((v) => { if (v > 0) paddings.push(Math.round(v)) })
          })
          out.metrics.sectionPaddings = [...new Set(paddings)].sort((a, b) => a - b)
          out.metrics.sectionPaddingSequence = paddings
          out.metrics.paddingTiers = out.metrics.sectionPaddings.length
          const offScale = out.metrics.sectionPaddings.filter((v) => !scaleOk(v) || v < 16)
          if (offScale.length) out.designWarnings.push('design-lint rhythm: section padding ' + offScale.join('/') + 'px off the spacing scale (tiers: 32/48/64/96/128 via --space-section-*) — use a section tier token')
          const gaps = new Set()
          document.querySelectorAll('main *').forEach((el) => {
            const cs = getComputedStyle(el)
            if (cs.display !== 'grid' && cs.display !== 'flex') return
            ;[parseFloat(cs.rowGap) || 0, parseFloat(cs.columnGap) || 0].forEach((v) => { if (v > 0) gaps.add(Math.round(v)) })
          })
          out.metrics.gaps = [...gaps].sort((a, b) => a - b)
          const offGaps = out.metrics.gaps.filter((v) => !scaleOk(v))
          if (offGaps.length) out.designWarnings.push('design-lint rhythm: grid/flex gaps ' + offGaps.join('/') + 'px off the 4px scale — use --gap-card/--gap-grid or 4/8/12/16/24/32')
          const bodySize = parseFloat(getComputedStyle(document.body).fontSize) || 16
          const sizeOf = (sel) => { let mx = 0; document.querySelectorAll(sel).forEach((el) => { if (vis(el)) mx = Math.max(mx, parseFloat(getComputedStyle(el).fontSize) || 0) }); return mx }
          const h1 = sizeOf('h1'), h2 = sizeOf('h2')
          out.metrics.type = { body: bodySize, h1, h2, h1Ratio: h1 ? Math.round(h1 / bodySize * 100) / 100 : null, h2Ratio: h2 ? Math.round(h2 / bodySize * 100) / 100 : null }
          if (h1 && (h1 / bodySize < 1.5 || h1 / bodySize > 8)) out.designWarnings.push('design-lint type: h1/body ratio ' + out.metrics.type.h1Ratio + ' outside 1.5-8 — use --text-display tokens')
          if (h2 && h2 / bodySize > 1 && h2 / bodySize < 1.15) out.designWarnings.push('design-lint type: h2/body ratio ' + out.metrics.type.h2Ratio + ' too flat — section heads need --text-h2 (ratio >= 1.15)')
          const families = new Set()
          document.querySelectorAll('h1, h2, h3, p, button, a').forEach((el) => { if (vis(el)) families.add(getComputedStyle(el).fontFamily.split(',')[0].trim()) })
          out.metrics.fontFamilies = [...families]
          if (families.size > 3) out.designWarnings.push('design-lint type: ' + families.size + ' font families rendered (' + [...families].join(', ') + ') — max display + body + mono')
          const colours = new Set()
          let sampled = 0
          document.querySelectorAll('body *').forEach((el) => {
            if (sampled >= 800 || !vis(el)) return
            sampled++
            const cs = getComputedStyle(el)
            if (cs.color) colours.add(cs.color)
            if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') colours.add(cs.backgroundColor)
          })
          out.metrics.renderedColours = colours.size
          if (colours.size > 28) out.designWarnings.push('design-lint colour: ' + colours.size + ' distinct rendered colours — the 90/8/2 budget expects a tight token set; hunt raw values / one-off tints')
          const chars = (document.body.innerText || '').length
          const pageH = Math.max(document.body.scrollHeight, 1)
          out.metrics.density = { chars, pageHeight: pageH, charsPer1000px: Math.round(chars / pageH * 1000) }
          if (chars > 0 && out.metrics.density.charsPer1000px < 200) out.designWarnings.push('design-lint density: ' + out.metrics.density.charsPer1000px + ' chars/1000px — page reads as voids; tighten section tiers or add real content')
          const iconSizes = new Set()
          document.querySelectorAll('a svg, button svg').forEach((svg) => { const r = svg.getBoundingClientRect(); if (r.width >= 10 && r.width <= 32) iconSizes.add(Math.round(r.width)) })
          out.metrics.iconSizes = [...iconSizes].sort((a, b) => a - b)
          if (iconSizes.size > 3) out.designWarnings.push('design-lint icons: ' + iconSizes.size + ' icon sizes in controls (' + out.metrics.iconSizes.join('/') + 'px) — standardise on size-4 (16px) / size-3.5 (14px)')
          out.deadAnchors = [...new Set(out.deadAnchors)].slice(0, 12)
          out.bareHash = out.bareHash.slice(0, 12)
          out.voids = [...new Set(out.voids)].slice(0, 8)
          out.placeholderMedia = [...new Set(out.placeholderMedia)].slice(0, 8)
          out.proofStats = out.proofStats.slice(0, 8)
          return out
        }, factsLedger)
        report.quality.push({ route, viewport: vname, theme, deadAnchors: q.deadAnchors, bareHashLinks: q.bareHash, voids: q.voids, placeholderMedia: q.placeholderMedia, proofStats: q.proofStats })
        report.designLint.push({ route, viewport: vname, theme, metrics: q.metrics, warnings: q.designWarnings })
        if (vname === 'desktop' && q.deadAnchors.length) checks.push('quality dead anchors: ' + q.deadAnchors.join(', ') + ' — href="#x" must resolve to an element id (v18 hard gate)')
        if (q.bareHash.length) console.log('WARN ' + route + ' [' + vname + '] quality bare "#" placeholder links x' + q.bareHash.length + ' (' + q.bareHash.slice(0, 4).join('; ') + ') — point them at real routes/ids or use a button')
        q.voids.forEach((v) => console.log('WARN ' + route + ' [' + vname + '] quality empty region/void: ' + v + ' — fill it, shrink it, or remove the section'))
        q.placeholderMedia.forEach((v) => console.log('WARN ' + route + ' [' + vname + '] quality placeholder media (icon-well): ' + v + ' — use real media, a product miniature, or drop the box'))
        q.proofStats.forEach((v) => console.log('WARN ' + route + ' [' + vname + '] quality unmarked proof stat: "' + v + '" — ground it in the brief facts ledger or mark data-assumed'))
        q.designWarnings.forEach((w) => console.log('WARN ' + route + ' [' + vname + '] ' + w))
      }

      // v20.6 rendered box budget: computed styles, not class names.
      // Boxed = area >=0.5% viewport AND (border >=3 sides OR (bg != section
      // bg AND (radius>0 OR shadow))). Excludes buttons/badges/inputs/media/
      // code/tables/dialogs/nav/header/footer. Marketing hard-fails over
      // budget; workspace reports only.
      try {
        const box = await page.evaluate(() => {
          const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
            return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' }
          const sections = [...document.querySelectorAll('main section, body > section')].filter(vis)
          const vw = window.innerWidth, vh = window.innerHeight
          const perSection = []
          let boxedArea = 0, sectionArea = 0, maxNesting = 0
          for (const sec of sections) {
            const sr = sec.getBoundingClientRect(); sectionArea += sr.width * sr.height
            const secBg = getComputedStyle(sec).backgroundColor
            const boxed = []
            sec.querySelectorAll('*').forEach((el) => {
              if (!vis(el)) return
              if (el.closest('button, input, select, textarea, table, code, pre, dialog, nav, header, footer, [role="dialog"]')) return
              if (['IMG','VIDEO','CANVAS','SVG','BUTTON','INPUT','A'].includes(el.tagName)) return
              const r = el.getBoundingClientRect()
              if (r.width * r.height < vw * vh * 0.005) return
              const cs = getComputedStyle(el)
              const sides = [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth]
                .filter((v) => parseFloat(v) > 0).length
              const bgDiff = cs.backgroundColor !== secBg && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent'
              const isBoxed = sides >= 3 || (bgDiff && (parseFloat(cs.borderRadius) > 0 || cs.boxShadow !== 'none'))
              if (isBoxed) boxed.push(el)
            })
            const top = boxed.filter((el) => !boxed.some((o) => o !== el && o.contains(el)))
            top.forEach((el) => { const r = el.getBoundingClientRect(); boxedArea += r.width * r.height })
            boxed.forEach((el) => { let d = 0, a = el.parentElement
              while (a && a !== sec) { if (boxed.includes(a)) d++; a = a.parentElement }
              maxNesting = Math.max(maxNesting, d) })
            perSection.push(boxed.length)
          }
          const sorted = [...perSection].sort((a, b) => a - b)
          const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0
          const h1 = Math.max(0, ...[...document.querySelectorAll('h1')].filter(vis).map((el) => parseFloat(getComputedStyle(el).fontSize) || 0))
          const h2sizes = [...new Set([...document.querySelectorAll('h2')].filter(vis).map((el) => Math.round(parseFloat(getComputedStyle(el).fontSize) || 0)))]
          return { sections: sections.length, boxesPerSection: perSection, medianBoxes: median,
            maxBoxes: Math.max(0, ...perSection), maxNesting,
            boxedAreaShare: sectionArea ? Math.round(boxedArea / sectionArea * 1000) / 1000 : 0,
            framelessSections: perSection.filter((n) => n === 0).length,
            framelessShare: sections.length ? Math.round(perSection.filter((n) => n === 0).length / sections.length * 1000) / 1000 : 0,
            h1Px: Math.round(h1), h2Sizes: h2sizes }
        })
        const marketing = ['landing','commerce','local-business','portfolio','editorial','devtools'].includes(briefSurface || '')
          || (briefComposition && briefComposition.mode !== 'workspace-panel' && briefComposition.mode !== 'inventory-demo')
        report.boxBudget.push({ route, viewport: vname, theme, marketing, compositionMode: briefComposition?.mode || null, ...box })
        if (marketing && vname === 'desktop' && theme === 'light') {
          if (box.boxedAreaShare > 0.35) checks.push('box budget: boxed_area_share ' + box.boxedAreaShare + ' > 0.35 marketing ceiling (v20.6)')
          if (box.medianBoxes > 2) checks.push('box budget: median boxes/section ' + box.medianBoxes + ' > 2 (v20.6)')
          if (box.maxNesting > 1) checks.push('box budget: box nesting depth ' + box.maxNesting + ' > 1 — no card-in-panel (v20.6)')
          if (briefComposition && box.h1Px && box.h1Px < 56) checks.push('type floor: marketing hero h1 ' + box.h1Px + 'px < 56px at desktop (v20.6 --text-display-xl/lg)')
          if (briefComposition && box.h2Sizes.length && Math.max(...box.h2Sizes) < 32) checks.push('type floor: marketing h2 max ' + Math.max(...box.h2Sizes) + 'px < 32px (v20.6)')
        }
      } catch (e) { report.boxBudget.push({ route, viewport: vname, theme, status: 'error', error: String(e).slice(0, 140) }) }
      // v20 palette character + accent-area + chart distinction gates
      // (light theme, both viewports). Approximation, documented: accent
      // area sums the bounding boxes of visible elements whose computed
      // background exactly matches the resolved --primary/--accent-brand
      // colour, clipped to the viewport, counting only the outermost
      // matching ancestor (nested matches would double-count), divided
      // by viewport area. It measures first-screen accent share, not
      // painted pixels: gradients/images/translucency are not counted.
      if (theme === 'light') {
        try {
          const measured = await page.evaluate(() => {
            const cv = document.createElement('canvas'); cv.width = cv.height = 1
            const cx = cv.getContext('2d', { willReadFrequently: true })
            const toRgb = (color) => {
              if (!color || color === 'transparent' || color === 'rgba(0, 0, 0, 0)') return null
              cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = color; cx.fillRect(0, 0, 1, 1)
              const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]
            }
            const probe = document.createElement('div')
            probe.style.cssText = 'position:absolute;left:-9999px;top:0;width:4px;height:4px'
            document.body.appendChild(probe)
            const resolveVar = (name) => {
              probe.style.backgroundColor = 'var(' + name + ')'
              return toRgb(getComputedStyle(probe).backgroundColor)
            }
            const primary = resolveVar('--primary')
            const accentBrand = resolveVar('--accent-brand')
            const chart = [1, 2, 3, 4, 5].map((i) => resolveVar('--chart-' + i))
            probe.remove()
            const same = (a, b) => a && b && Math.abs(a[0] - b[0]) <= 2 && Math.abs(a[1] - b[1]) <= 2 && Math.abs(a[2] - b[2]) <= 2
            let accentPx = 0
            const vw = window.innerWidth, vh = window.innerHeight
            document.querySelectorAll('body *').forEach((el) => {
              const cs = getComputedStyle(el)
              if (cs.display === 'none' || cs.visibility === 'hidden') return
              const bg = toRgb(cs.backgroundColor)
              if (!bg || (!same(bg, primary) && !same(bg, accentBrand))) return
              // outermost match only: skip if an ancestor also matches
              let anc = el.parentElement, nested = false
              while (anc && anc !== document.body) {
                const abg = toRgb(getComputedStyle(anc).backgroundColor)
                if (same(abg, primary) || same(abg, accentBrand)) { nested = true; break }
                anc = anc.parentElement
              }
              if (nested) return
              const r = el.getBoundingClientRect()
              const w = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0))
              const h = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0))
              accentPx += w * h
            })
            return { primary, accentBrand, chart, accentAreaPct: Math.round((accentPx / (vw * vh)) * 1000) / 10 }
          })
          const CHARACTER_BUDGETS = { 'calm-professional': 4, 'clean-clinical': 3, 'warm-local': 8, 'expressive-portfolio': 14, 'bold-game': 20, 'editorial': 5, 'commerce-trust': 6, 'playful-consumer': 12, 'luxury': 5, 'kids-education': 14, 'finance-trust': 5 }
          const budget = CHARACTER_BUDGETS[briefCharacter] ?? ACCENT_AREA_BUDGET_PCT
          report.accentArea.push({ route, viewport: vname, theme, accentAreaPct: measured.accentAreaPct, budgetPct: budget })
          if (measured.accentAreaPct > budget * 2) checks.push('accent-area ' + measured.accentAreaPct + '% of viewport > 2x the ' + budget + '% budget — primary/accent is flooding the screen (90/8/2 budget); shrink accent fields to CTA/active/focus')
          else if (measured.accentAreaPct > budget) console.log('WARN ' + route + ' [' + vname + '] accent-area ' + measured.accentAreaPct + '% of viewport over the ' + budget + '% budget (accent budget, advisory)')
          // Long-name safety (v20 addon): headings carrying long
          // business names must wrap, never clip, at any viewport.
          try {
            const longHeads = await page.evaluate(() => [...document.querySelectorAll('h1, h2')]
              .filter((el) => (el.innerText || '').trim().length >= 40)
              .map((el) => ({ text: (el.innerText || '').trim().slice(0, 80),
                clipped: el.scrollWidth > el.clientWidth + 2,
                overflow: document.documentElement.scrollWidth > window.innerWidth })))
            if (longHeads.length) {
              report.paletteCharacter.push({ route, viewport: vname, theme, longHeadings: longHeads })
              longHeads.filter((h) => h.clipped).forEach((h) => checks.push('long-name heading clipped at ' + vname + ': "' + h.text + '" — display type must wrap long business names without overflow/clipping (typography character fit)'))
            }
          } catch {}
          if (measured.primary) {
            const p = rgbToOklch(...measured.primary)
            // Recorded for the report only — v20.1 has no loud/dull gate.
            report.paletteCharacter.push({ route, viewport: vname, theme, selection: 'character-constraint', character: briefCharacter,
              primary: { hue: Math.round(p.h), chroma: Math.round(p.c * 1000) / 1000, lightness: Math.round(p.l * 1000) / 1000 } })
          }
          const chartCols = measured.chart.filter(Boolean)
          if (chartCols.length === 5) {
            const labs = chartCols.map((rgb) => rgbToOklch(...rgb).lab)
            let minPair = Infinity, minAdjacent = Infinity
            for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
              const d = Math.hypot(labs[i][0] - labs[j][0], labs[i][1] - labs[j][1], labs[i][2] - labs[j][2])
              minPair = Math.min(minPair, d)
              if (j === i + 1) minAdjacent = Math.min(minAdjacent, d)
            }
            report.chartDistinction.push({ route, viewport: vname, theme, minPairwiseOklab: Math.round(minPair * 1000) / 1000, minAdjacentOklab: Math.round(minAdjacent * 1000) / 1000 })
            if (minPair < 0.08) checks.push('chart distinction: --chart-1..5 minimum pairwise OKLab distance ' + (Math.round(minPair * 1000) / 1000) + ' < 0.08 — categories are indistinguishable; separate by lightness steps (check-palettes gates the derivation)')
          } else {
            report.chartDistinction.push({ route, viewport: vname, theme, status: 'missing_chart_tokens', resolved: chartCols.length })
          }
        } catch (e) {
          report.paletteCharacter.push({ route, viewport: vname, theme, status: 'error', error: String(e).slice(0, 140) })
          console.log('WARN ' + route + ' [' + vname + '] accent/chart gate error: ' + String(e).slice(0, 140))
        }
      }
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

// v20.2 component-plan gate: plan vs built markers (union over routes;
// entries with a route field only count on that route), overlap vs the
// diversity window excluding this project (verify auto-records itself),
// plus per-stack import / vanilla-twin evidence from a project source
// scan — a data-component marker alone FAILs. Concept repetition is
// gated by enhance-brief + check-component-plan (this run auto-records
// itself into history, so it cannot judge its own concept repeat).
try {
  const brief = existsSync('design-brief.json') ? JSON.parse(readFileSync('design-brief.json', 'utf8')) : null
  const rawPlan = brief && (brief.component_plan || brief.componentPlan || brief.components)
  if (Array.isArray(rawPlan) && rawPlan.length) {
    const planned = []
    for (const entry of rawPlan) {
      const id = typeof entry === 'string' ? entry : entry && (entry.catalogue_id || entry.catalogueId || entry.id || entry.component)
      if (!id) continue
      const entryRoute = entry && typeof entry === 'object' ? entry.route : null
      if (entryRoute && !(builtMarkersByRoute[entryRoute] || []).includes(id)) planned.push(id)
      else if (!entryRoute) planned.push(id)
      else planned.push(id) // present on its route; union check below still applies
    }
    const built = Object.values(builtMarkersByRoute).flat()
    const gmem = process.env.UI_HARNESS_MEMORY_DIR || (existsSync(join(homedir(), '.ui-harness', 'memory')) ? join(homedir(), '.ui-harness', 'memory') : 'memory')
    let ghist = { builds: [] }, dstate = { diversityWindow: 3 }
    try { ghist = JSON.parse(readFileSync(join(gmem, 'generation-history.json'), 'utf8')) } catch {}
    try { dstate = JSON.parse(readFileSync(join(gmem, 'diversity-state.json'), 'utf8')) } catch {}
    const winN = Math.max(1, Number(dstate.diversityWindow) || 3)
    const project = (brief && brief.project) || basename(process.cwd())
    const recentBuilds = (ghist.builds || []).slice(-winN).filter((b) => b.project !== project)
    const stackInfo = stackFromBrief(brief)
    const concept = conceptFromBrief(brief)
    // Catalogue from the kit tree (this script's parent), for import /
    // twin resolution. Unreadable: warning recorded, markers still gate.
    const kitRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
    let catalogue = null, catalogueReadable = true, catalogueWarning = null
    try { catalogue = JSON.parse(readFileSync(join(kitRoot, 'core/components-library/catalogue.json'), 'utf8')) }
    catch (e) { catalogueReadable = false; catalogueWarning = 'component-plan: catalogue unreadable (' + String(e.message).slice(0, 100) + ') — import/twin verification skipped, markers only' }
    const catalogueById = new Map((catalogue?.components || []).filter((c) => c?.id).map((c) => [c.id, c]))
    const twinSources = {}
    if (stackInfo.resolved === 'html-css-js') {
      for (const entry of planEntriesFromBrief(brief)) {
        const comp = catalogueById.get(entry.catalogue_id)
        if (!comp?.path) continue
        try { twinSources[entry.catalogue_id] = readFileSync(join(kitRoot, comp.path), 'utf8') } catch {}
      }
    }
    // Project source scan for import evidence (bounded; build output and
    // dependencies excluded so bundled code cannot fake an import).
    const sourceFiles = []
    const SKIP_DIRS = new Set(['node_modules', '.git', '.verify-artifacts', 'dist', 'build', '.next', 'out', 'coverage', 'memory'])
    const TEXT_EXT = /\.(html?|jsx?|tsx?|mts|cts|mjs|cjs|vue|svelte|astro|mdx?)$/i
    const walk = (dir) => {
      if (sourceFiles.length >= 3000) return
      let entries = []
      try { entries = readdirSync(dir, { withFileTypes: true }) } catch { return }
      for (const e of entries) {
        if (sourceFiles.length >= 3000) return
        if (e.name.startsWith('.') && e.name !== '.') continue
        const path = join(dir, e.name)
        if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(path) }
        else if (TEXT_EXT.test(e.name)) {
          try {
            if (statSync(path).size > 1000000) continue
            sourceFiles.push({ path, text: readFileSync(path, 'utf8') })
          } catch {}
        }
      }
    }
    walk(process.cwd())
    const result = evaluateComponentPlan({
      planned, built, recentBuilds,
      planEntries: planEntriesFromBrief(brief),
      catalogue, catalogueReadable,
      resolvedStack: stackInfo.resolved || 'react-tailwind',
      sourceFiles,
      exceptions: Array.isArray(brief.source_mix_exceptions) ? brief.source_mix_exceptions : [],
      twinSources,
    })
    result.stack = stackInfo.stack
    result.resolvedStack = stackInfo.resolved
    result.concept = concept ? concept.id : null
    result.sourceFilesScanned = sourceFiles.length
    if (catalogueWarning) result.warnings.unshift(catalogueWarning)
    if (stackInfo.missing) result.warnings.push('component-plan: brief.stack missing — resolved to react-tailwind default; commit the picker value')
    if (stackInfo.valid && stackInfo.resolved !== 'react-tailwind' && !stackInfo.stack_reason) result.warnings.push('component-plan: stack "' + stackInfo.stack + '" has no stack_reason')
    if (!concept) result.warnings.push('component-plan: brief.concept missing — commit concept {id, metaphor, scene}')
    if (!stackInfo.valid) result.failures.push('component-plan: brief stack "' + stackInfo.raw + '" is not a picker value (not-specified|html-css-js|react-tailwind|nextjs|vue|astro|svelte; aliases react/next/html accepted)')
    const routeMissing = rawPlan.filter((entry) => entry && typeof entry === 'object' && entry.route &&
      !(builtMarkersByRoute[entry.route] || []).includes(entry.catalogue_id || entry.catalogueId || entry.id || entry.component))
      .map((entry) => (entry.catalogue_id || entry.catalogueId || entry.id || entry.component) + ' @ ' + entry.route)
    if (routeMissing.length) result.failures.push('component-plan: planned components missing on their route: ' + routeMissing.join(', '))
    if (result.failures.length) result.status = 'FAIL'
    report.componentPlan.push({ routes: Object.keys(builtMarkersByRoute), ...result })
    result.warnings.forEach((w) => console.log('WARN ' + w))
    result.failures.forEach((f) => console.log('FAIL ' + f))
    if (result.failures.length) failures++
    else console.log('PASS component-plan (' + result.planned.length + ' planned, ' + result.built.length + ' built unique, max overlap ' + result.maxOverlap + ')')
  } else {
    report.componentPlan.push({ status: 'no_plan' })
    console.log('WARN component-plan: no component_plan in design-brief.json — v20.1 pipeline law requires a plan (enhance-brief); legacy builds warn, new builds must plan')
  }
} catch (e) {
  report.componentPlan.push({ status: 'error', error: String(e).slice(0, 160) })
  console.log('WARN component-plan gate error: ' + String(e).slice(0, 160))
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
// v20.5 frame-perf gate: scripted scroll-through rAF frame budget,
// post-loop (theme is irrelevant to frame cost, so no 4x main-loop
// multiplication). Budget + warn/fail policy in the header comment.
if (skipFramePerf) {
  report.framePerf.push({ status: 'skipped_flag', budgetMs: frameBudgetMs })
  console.log('WARN framePerf: skipped via --skip-frame-perf (budget median <= ' + frameBudgetMs + 'ms not measured)')
} else {
  const frameWarnMs = Math.min(20, frameBudgetMs * 0.75)
  const framePasses = [
    { viewport: 'desktop', size: { width: 1440, height: 900 }, reduced: false },
    { viewport: 'mobile', size: { width: 390, height: 844 }, reduced: false },
    { viewport: 'desktop', size: { width: 1440, height: 900 }, reduced: true },
  ]
  for (const route of routes) {
    for (const pass of framePasses) {
      const page = await browser.newPage({ viewport: pass.size })
      await page.emulateMedia({ reducedMotion: pass.reduced ? 'reduce' : 'no-preference' })
      const errs = []
      page.on('pageerror', e => errs.push('pageerror: ' + e.message))
      await page.addInitScript(() => {
        window.__frames = []
        let last = null
        const tick = (t) => {
          if (last !== null) window.__frames.push(t - last)
          last = t
          requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      })
      await page.goto(base + route, { waitUntil: 'networkidle' }).catch(e => errs.push('goto: ' + e.message))
      // Scroll through: half-viewport steps to the bottom and back,
      // rAF-paced settle between steps; bounded so tall pages terminate.
      await page.evaluate(async () => {
        const step = Math.max(200, Math.floor(window.innerHeight / 2))
        const settle = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
        let guard = 0
        for (let y = 0; y <= document.body.scrollHeight && guard < 200; y += step, guard++) {
          window.scrollTo(0, y)
          await settle()
          await new Promise(r => setTimeout(r, 40))
        }
        for (let y = document.body.scrollHeight; y >= 0 && guard < 400; y -= step, guard++) {
          window.scrollTo(0, y)
          await settle()
          await new Promise(r => setTimeout(r, 40))
        }
        window.scrollTo(0, 0)
      }).catch(e => errs.push('scroll: ' + e.message))
      await page.waitForTimeout(300)
      const stats = await page.evaluate(() => {
        // Drop the first delta (recorder warm-up) and >1s gaps
        // (navigation/idle stalls are not frame cost).
        const deltas = (window.__frames || []).slice(1).filter(d => d > 0 && d <= 1000).sort((a, b) => a - b)
        if (!deltas.length) return { frames: 0, medianMs: null, p95Ms: null, maxMs: null, longFrames: 0 }
        const at = (q) => Math.round(deltas[Math.min(deltas.length - 1, Math.floor(q * deltas.length))] * 10) / 10
        return {
          frames: deltas.length,
          medianMs: at(0.5),
          p95Ms: at(0.95),
          maxMs: Math.round(deltas[deltas.length - 1] * 10) / 10,
          longFrames: deltas.filter(d => d > 50).length,
        }
      }).catch(() => ({ frames: 0, medianMs: null, p95Ms: null, maxMs: null, longFrames: 0 }))
      const entry = { route, viewport: pass.viewport, reducedMotion: pass.reduced, budgetMs: frameBudgetMs, warnMs: frameWarnMs, ...stats, errors: errs }
      const label = 'framePerf ' + route + ' ' + pass.viewport + (pass.reduced ? ' reduced-motion' : '')
        + ': median ' + stats.medianMs + 'ms p95 ' + stats.p95Ms + 'ms max ' + stats.maxMs
        + 'ms longFrames ' + stats.longFrames + '/' + stats.frames + ' (budget median <= ' + frameBudgetMs + 'ms, headless proxy)'
      if (stats.frames < 10 || stats.medianMs === null) {
        entry.status = 'insufficient_frames'
        console.log('WARN ' + label + ' — too few frames recorded to judge (short page?)')
      } else if (stats.medianMs > frameBudgetMs && !pass.reduced) {
        entry.status = 'FAIL'
        failures++
        console.log('FAIL ' + label)
      } else if (stats.medianMs > frameBudgetMs && pass.reduced) {
        entry.status = 'warn_reduced_motion_still_animating'
        console.log('WARN ' + label + ' — reduced-motion pass still past budget: animations are not actually reduced')
      } else if (stats.medianMs > frameWarnMs && !pass.reduced) {
        entry.status = 'warn'
        console.log('WARN ' + label + ' — inside budget but past the ' + frameWarnMs + 'ms warn band')
      } else {
        entry.status = 'PASS'
        console.log('PASS ' + label)
      }
      if (errs.length) console.log('WARN ' + label + ' errors: ' + errs.join(' | '))
      report.framePerf.push(entry)
      await page.close()
    }
  }
}
// v20.6.1 responsive viewport matrix (report.responsive).
if (args.includes('--skip-responsive')) {
  report.responsive.push({ status: 'skipped_flag', detail: 'skipped via --skip-responsive — matrix not measured, not a pass' })
  console.log('WARN responsive: skipped via --skip-responsive (320/390/768/1024/1440/2560 matrix not measured)')
} else {
  try {
    const { runResponsiveMatrix } = await import('./responsive-probes.mjs')
    const matrix = await runResponsiveMatrix({
      browser, baseUrl: base, routes,
      strictTouch44: args.includes('--strict-touch-44'),
      expectThemeToggle: briefThemeMode !== 'single-explicit',
    })
    report.responsive.push({ status: matrix.status, briefThemeMode,
      results: matrix.results, failures: matrix.failures, warnings: matrix.warnings })
    for (const r of matrix.results) {
      console.log(`responsive ${r.route} [${r.viewport.name} ${r.viewport.width}px${r.reducedMotionPass ? ' reduced-motion' : ''}] overflow=${r.overflowPx}px touch-checked=${r.touch?.checked ?? 0} toggle=${r.themeToggle?.present ? (r.themeToggle.visible ? 'visible' : 'HIDDEN') : 'absent'} nav-links=${r.nav?.visibleLinks ?? 0} pinned=${r.pinned?.length ?? 0} parallax=${r.parallax?.length ?? 0}`)
    }
    matrix.warnings.forEach((w) => console.log('WARN responsive ' + w))
    matrix.failures.forEach((f) => console.log('FAIL responsive ' + f))
    if (matrix.status !== 'ran') { console.log('WARN responsive: matrix status ' + matrix.status + ' — built-not-run, not a pass') }
    else if (matrix.failures.length) failures++
    else console.log('PASS responsive matrix (' + matrix.results.length + ' route-viewport passes, ' + matrix.warnings.length + ' warnings)')
  } catch (e) {
    report.responsive.push({ status: 'error', error: String(e).slice(0, 200) })
    console.log('WARN responsive matrix error: ' + String(e).slice(0, 200) + ' — not a pass')
  }
}
await browser.close()
report.finishedAt = new Date().toISOString(); report.failures = failures
writeFileSync('.verify-artifacts/verify-report.json', JSON.stringify(report, null, 2))
console.log(failures ? 'verify: FAIL (' + failures + ' combinations) — see .verify-artifacts/verify-report.json' : 'verify: PASS — see .verify-artifacts/verify-report.json')
process.exit(failures ? 1 : 0)
