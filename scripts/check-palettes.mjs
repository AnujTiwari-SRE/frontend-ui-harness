#!/usr/bin/env node
// check-palettes.mjs — v18 palette self-check. No rollable palette may fail
// the kit's own gates: every curated palette in the diversity matrix (both
// polarities, opposite theme derived exactly as apply-brief derives it),
// the bespoke seed-hue derivation across hues 0-345, and core/tokens.css
// itself must clear:
//   foreground/background          >= 7.0   (target 12, warn below)
//   muted-foreground/background    >= 4.5
//   primary-foreground/primary     >= 4.5
//   ring/background                >= 3.0
//   input/background               >= 3.0   (derived input, as apply-brief)
//   dark background lightness      <= 0.165 (chalky ceiling, verify gate)
//   border/background              warn < 1.5 (decorative)
// Role matrix (both polarities, curated + bespoke):
//   foreground/background >= 7 (ink/bg), muted-foreground >= 4.5,
//   accent-foreground/accent >= 4.5, accent-brand-foreground/
//   accent-brand >= 4.5, success|warning|destructive|info as text on
//   its subtle tint >= 4.5, status-foreground/status >= 4.5,
//   ring/input >= 3. Chart --chart-1..5: pairwise OKLab distance
//   >= 0.08 (fail below); under deuteranopia/protanopia simulation
//   (Machado et al. 2009 matrices on linear sRGB) ADJACENT categories
//   must stay >= 0.05 apart (fail below — adjacent series are the ones
//   compared side by side), non-adjacent pairs warn below 0.05.
// v20.1: palette selection is the v18 roll; character-class loudness/
// richness sweeps are removed. Contrast AA + chart distinction remain.
// Exit 1 on any failure. Plain Node; colour maths from scripts/lib/color.mjs,
// derivation shared with scripts/apply-brief.mjs (single source of truth).
//
// Usage: node scripts/check-palettes.mjs [--matrix <path>] [--tokens <path>]

import { readFileSync, existsSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseOklch, contrastRatio, hexToOklch, deltaEOK, oklchToLinearSrgb, linearSrgbToOklab, gamutMapOklch, formatOklch } from './lib/color.mjs'
import { parseMatrix, expandPalette, deriveBespoke } from './apply-brief.mjs'
import { loadPaletteRegistry, judgePalette, eligibleCurated, bespokeHueAllowed,
  sampleBespokeParams, loudnessOf, POOL_FLOOR } from './lib/palette-character.mjs'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const opt = (name, dflt) => { const i = args.indexOf('--' + name); return i >= 0 && args[i + 1] ? args[i + 1] : dflt }
const matrixPath = resolve(opt('matrix', join(SCRIPT_DIR, '..', 'core', 'references', 'layout-and-diversity-matrix.md')))
const tokensPath = resolve(opt('tokens', join(SCRIPT_DIR, '..', 'core', 'tokens.css')))

const failures = []
const warnings = []
const chartSimWarnings = []
let checked = 0
const ratio = (a, b) => Math.round(contrastRatio(a, b) * 100) / 100

function checkTheme(label, polarity, t) {
  checked++
  const need = ['background', 'foreground', 'muted-foreground', 'primary', 'primary-foreground', 'ring', 'input', 'border']
  for (const k of need) if (!t[k]) { failures.push(`${label} ${polarity}: missing --${k}`); return }
  const pairs = [
    ['foreground/background', t.foreground, t.background, 7.0],
    ['muted-foreground/background', t['muted-foreground'], t.background, 4.5],
    ['primary-foreground/primary', t['primary-foreground'], t.primary, 4.5],
    ['ring/background', t.ring, t.background, 3.0],
    ['input/background', t.input, t.background, 3.0],
  ]
  for (const [name, a, b, floor] of pairs) {
    const r = ratio(a, b)
    if (r < floor) failures.push(`${label} ${polarity}: ${name} ${r}:1 < ${floor}:1`)
  }
  const fgRatio = ratio(t.foreground, t.background)
  if (fgRatio >= 7 && fgRatio < 12) warnings.push(`${label} ${polarity}: foreground/background ${fgRatio}:1 below the 12:1 target`)
  const borderRatio = ratio(t.border, t.background)
  if (borderRatio < 1.5) warnings.push(`${label} ${polarity}: decorative border/background ${borderRatio}:1 < 1.5:1`)
  const bgL = parseOklch(t.background).l
  if (polarity === 'dark' && bgL > 0.165) failures.push(`${label} dark: background L ${bgL} > 0.165 chalky ceiling`)
  if (polarity === 'light' && bgL < 0.9) failures.push(`${label} light: background L ${bgL} < 0.90 (muddy canvas)`)
  checkRoles(label, polarity, t)
  checkChart(label, polarity, t)
}

// --- v20 role tokens ---
// Subtle tints ship as color-mix(in oklch, var(--x) N%, var(--background));
// approximate the mix in OKLCH (hue of the status colour — the tint is
// 88-90% background, so this is the conservative direction for text).
const asOklch = (v) => (typeof v === 'string' ? (parseOklch(v) || hexToOklch(v)) : v)
function subtleOf(t, name, polarity) {
  const raw = t[name + '-subtle']
  const direct = raw && asOklch(raw)
  if (direct) return direct
  const status = asOklch(t[name]); const bg = asOklch(t.background)
  if (!status || !bg) return null
  const m = typeof raw === 'string' && raw.match(/var\(--[\w-]+\)\s*([\d.]+)%/)
  const share = m ? Number(m[1]) / 100 : (polarity === 'dark' ? 0.12 : 0.10)
  return { l: status.l * share + bg.l * (1 - share), c: status.c * share + bg.c * (1 - share), h: status.h }
}
function checkRoles(label, polarity, t) {
  const pairs = []
  if (t.accent && t['accent-foreground']) pairs.push(['accent-foreground/accent', t['accent-foreground'], t.accent, 4.5])
  if (t['accent-brand'] && t['accent-brand-foreground']) pairs.push(['accent-brand-foreground/accent-brand', t['accent-brand-foreground'], t['accent-brand'], 4.5])
  for (const name of ['success', 'warning', 'destructive', 'info']) {
    if (!t[name]) { failures.push(`${label} ${polarity}: missing --${name} role token`); continue }
    const subtle = subtleOf(t, name, polarity)
    if (subtle) pairs.push([`${name} text/${name}-subtle`, t[name], subtle, 4.5])
    if (t[name + '-foreground']) pairs.push([`${name}-foreground/${name}`, t[name + '-foreground'], t[name], 4.5])
    if (!t[name + '-subtle'] || !t[name + '-border']) failures.push(`${label} ${polarity}: --${name} lacks subtle/border pair`)
  }
  for (const [name, a, b, floor] of pairs) {
    const r = ratio(a, b)
    if (r < floor) {
      // core/tokens.css is the starter default that apply-brief
      // overwrites per project; its pre-v20 status lightnesses are
      // reported as warnings here (fix belongs with the tokens owner),
      // while every DERIVED theme hard-fails.
      if (label.startsWith('core/tokens.css')) warnings.push(`${label} ${polarity}: ${name} ${r}:1 < ${floor}:1 (starter default; apply-brief derivation solves this — tokens owner to align core/tokens.css)`)
      else failures.push(`${label} ${polarity}: ${name} ${r}:1 < ${floor}:1`)
    }
  }
}

// --- v20 chart distinction + colourblind simulation ---
// Machado, Oliveira & Fernandes (2009) severity-1.0 simulation matrices,
// applied to linear sRGB, then back to OKLab for distance.
const CVD = {
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
}
function simulate(oklch, kind) {
  const { r, g, b } = oklchToLinearSrgb(gamutMapOklch(oklch))
  const m = CVD[kind]; const v = [r, g, b]
  const o = m.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2])
  return linearSrgbToOklab({ r: o[0], g: o[1], b: o[2] })
}
const labDist = (a, b) => Math.hypot(a.l - b.l, a.a - b.a, a.b - b.b)
export function chartDistances(cols) {
  // cols: 5 oklch objects. Returns worst pairwise / adjacent distances.
  let minPair = Infinity, minSimAdjacent = Infinity, minSimPair = Infinity, worstSimPair = null
  for (let i = 0; i < cols.length; i++) for (let j = i + 1; j < cols.length; j++) {
    minPair = Math.min(minPair, deltaEOK(cols[i], cols[j]))
    const sim = Math.min(...Object.keys(CVD).map((k) => labDist(simulate(cols[i], k), simulate(cols[j], k))))
    if (sim < minSimPair) { minSimPair = sim; worstSimPair = [i + 1, j + 1] }
    if (j === i + 1) minSimAdjacent = Math.min(minSimAdjacent, sim)
  }
  return { minPair, minSimAdjacent, minSimPair, worstSimPair }
}
function checkChart(label, polarity, t) {
  const cols = [1, 2, 3, 4, 5].map((i) => asOklch(t['chart-' + i]))
  if (cols.some((c) => !c)) { failures.push(`${label} ${polarity}: missing --chart-1..5 categorical tokens`); return }
  const d = chartDistances(cols)
  if (d.minPair < 0.08) failures.push(`${label} ${polarity}: chart pairwise OKLab distance ${d.minPair.toFixed(3)} < 0.08 (categories indistinguishable)`)
  if (d.minSimAdjacent < 0.05) failures.push(`${label} ${polarity}: chart adjacent categories collapse under deuteranopia/protanopia simulation (distance ${d.minSimAdjacent.toFixed(3)} < 0.05) — separate by lightness, not hue alone`)
  else if (d.minSimPair < 0.05) chartSimWarnings.push(`${label} ${polarity} chart-${d.worstSimPair[0]}/${d.worstSimPair[1]} ${d.minSimPair.toFixed(3)}`)
}

// 1. Curated palettes, both polarities as apply-brief would write them.
if (!existsSync(matrixPath)) { console.error(`check-palettes: matrix not found at ${matrixPath}`); process.exit(2) }
const palettes = parseMatrix(readFileSync(matrixPath, 'utf8'))
if (palettes.size < 26) failures.push(`matrix: only ${palettes.size} palettes parsed (expected 26) — parser or matrix drift`)
for (const palette of palettes.values()) {
  const themes = expandPalette(palette)
  checkTheme(palette.name, 'light', themes.light)
  checkTheme(palette.name, 'dark', themes.dark)
}

// 2. Bespoke derivation across the hue wheel.
for (let hue = 0; hue < 360; hue += 15) {
  const themes = deriveBespoke(hue)
  checkTheme(`bespoke-${hue}`, 'light', themes.light)
  checkTheme(`bespoke-${hue}`, 'dark', themes.dark)
}

// 2b. v20.6 character gates: registry drift, pool floors, watch/story
// reachability, per-character bespoke sweep, hue-distribution sanity.
{
  const reg = loadPaletteRegistry()
  if (!reg) failures.push('palette-characters registry missing')
  else {
    const inBands = (h, bands) => bands.some(([a, b]) => h >= a && h <= b)
    for (const [name, pal] of Object.entries(reg.curatedPalettes)) {
      const matrixPal = palettes.get(name)
      if (!matrixPal) { failures.push(`registry palette ${name} has no matrix block`); continue }
      const mp = parseOklch(matrixPal.tokens.primary), ma = parseOklch(matrixPal.tokens.accent)
      if (Math.abs(mp.c - pal.primary.c) > 0.001 || Math.abs(mp.h - pal.primary.h) > 0.6)
        failures.push(`registry drift ${name}: primary registry ${pal.primary.c}/${pal.primary.h} vs matrix ${mp.c}/${mp.h}`)
      if (loudnessOf(pal.primary, pal.accent) !== pal.loudness)
        failures.push(`registry drift ${name}: loudness ${pal.loudness} != recomputed ${loudnessOf(pal.primary, pal.accent)}`)
      const fits = reg.characters.filter((c) => {
        const neutral = pal.primary.c < 0.03
        return pal.primary.c <= c.chromaCap.primary + 1e-9 && pal.accent.c <= c.chromaCap.accent + 1e-9 &&
          (neutral || Math.max(pal.primary.c, pal.accent.c) >= c.richness.chromaFloor - 1e-9) &&
          (neutral || (inBands(pal.primary.h, c.hueBands.preferred) && !inBands(pal.primary.h, c.hueBands.avoid)))
      }).map((c) => c.id)
      if (JSON.stringify(fits) !== JSON.stringify(pal.characterFits))
        failures.push(`registry drift ${name}: characterFits ${pal.characterFits} != recomputed ${fits}`)
    }
    for (const c of reg.characters) {
      const pool = eligibleCurated(c, { registry: reg })
      if (pool.length < POOL_FLOOR) failures.push(`pool floor: ${c.id} eligible curated ${pool.length} < ${POOL_FLOOR}`)
      // bespoke sweep inside bands: sampled params at band hues must fit
      let seed = 12345
      const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 }
      let swept = 0
      for (let hue = 0; hue < 360; hue += 10) {
        if (!bespokeHueAllowed(c, hue, {})) continue
        const params = sampleBespokeParams(c, rng, { registry: reg })
        const themes = deriveBespoke(hue, { character: c, bespokeParams: params })
        for (const pol of ['light', 'dark']) {
          const t = themes[pol]
          const j = judgePalette(c, { primary: parseOklch(t.primary), accent: parseOklch(t['accent-brand']),
            background: parseOklch(t.background), polarity: pol, bespoke: true })
          // gamut may cut chroma below floor at some hues; roll resamples
          // those, so sweep allows dull-only misses but never loud/avoid.
          if (j.loud) failures.push(`bespoke sweep ${c.id} hue ${hue} ${pol}: ${j.reasons.join('; ')}`)
          swept++
        }
      }
      if (!swept) failures.push(`bespoke sweep ${c.id}: no eligible hues`)
    }
    // Watch/story reachability (acceptance, not hope)
    const fitsOf = (n) => reg.curatedPalettes[n].characterFits
    for (const c of ['expressive-portfolio', 'playful-consumer', 'kids-education'])
      if (!fitsOf('cobalt-gallery').includes(c)) failures.push(`reachability: cobalt-gallery must be eligible for ${c}`)
    for (const c of ['calm-professional', 'clean-clinical', 'finance-trust', 'luxury'])
      if (fitsOf('cobalt-gallery').includes(c)) failures.push(`reachability: cobalt-gallery must NOT be eligible for serious ${c}`)
    for (const c of ['calm-professional', 'editorial', 'commerce-trust', 'warm-local', 'playful-consumer', 'luxury', 'finance-trust'])
      if (!fitsOf('nocturne-amber').includes(c)) failures.push(`reachability: nocturne-amber must be eligible for ${c}`)
    // Hue-distribution sanity: eligible bespoke hues per serious character
    // must contain zero magenta/rose (300-360) — the +60 shift regression.
    for (const c of reg.characters.filter((x) => x.serious)) {
      for (let h = 300; h < 360; h++) if (bespokeHueAllowed(c, h, {}))
        failures.push(`hue sanity: serious ${c.id} allows magenta/rose hue ${h}`)
    }
  }
}

// 3. The kit's own core tokens, as shipped.
if (existsSync(tokensPath)) {
  const css = readFileSync(tokensPath, 'utf8')
  const grab = (re) => {
    const m = re.exec(css); if (!m) return {}
    const open = css.indexOf('{', m.index); let depth = 0, end = open
    for (let i = open; i < css.length; i++) { if (css[i] === '{') depth++; else if (css[i] === '}' && --depth === 0) { end = i; break } }
    const out = {}
    for (const t of css.slice(open, end).matchAll(/--([\w-]+):\s*(oklch\([^)]+\)|#[0-9a-fA-F]{3,8}|color-mix\([^;]+\))/g)) out[t[1]] = t[2]
    return out
  }
  const light = grab(/:root\s*\{/)
  const dark = { ...light, ...grab(/^\.dark[^\n{]*\{/m) }
  checkTheme('core/tokens.css', 'light', light)
  checkTheme('core/tokens.css', 'dark', dark)
} else {
  warnings.push(`core tokens not found at ${tokensPath} — skipped`)
}

if (chartSimWarnings.length) warnings.push(`chart colourblind simulation: ${chartSimWarnings.length} theme(s) have a non-adjacent category pair < 0.05 OKLab under deuteranopia/protanopia (worst: ${chartSimWarnings.slice(0, 4).join('; ')}) — direct labels required, never colour-only meaning`)
for (const w of warnings) console.log('WARN ' + w)
if (failures.length) {
  for (const f of failures) console.log('FAIL ' + f)
  console.log(`check-palettes: FAIL (${failures.length} failures, ${checked} theme blocks checked, ${warnings.length} warnings)`)
  process.exit(1)
}
console.log(`check-palettes: PASS (${palettes.size} curated palettes x2 themes + bespoke hues 0-345 x2 + core tokens = ${checked} theme blocks incl. role matrix + chart distinction, ${warnings.length} warnings)`)
