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
// Exit 1 on any failure. Plain Node; colour maths from scripts/lib/color.mjs,
// derivation shared with scripts/apply-brief.mjs (single source of truth).
//
// Usage: node scripts/check-palettes.mjs [--matrix <path>] [--tokens <path>]

import { readFileSync, existsSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseOklch, contrastRatio } from './lib/color.mjs'
import { parseMatrix, expandPalette, deriveBespoke } from './apply-brief.mjs'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const opt = (name, dflt) => { const i = args.indexOf('--' + name); return i >= 0 && args[i + 1] ? args[i + 1] : dflt }
const matrixPath = resolve(opt('matrix', join(SCRIPT_DIR, '..', 'core', 'references', 'layout-and-diversity-matrix.md')))
const tokensPath = resolve(opt('tokens', join(SCRIPT_DIR, '..', 'core', 'tokens.css')))

const failures = []
const warnings = []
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
}

// 1. Curated palettes, both polarities as apply-brief would write them.
if (!existsSync(matrixPath)) { console.error(`check-palettes: matrix not found at ${matrixPath}`); process.exit(2) }
const palettes = parseMatrix(readFileSync(matrixPath, 'utf8'))
if (palettes.size < 20) failures.push(`matrix: only ${palettes.size} palettes parsed (expected 20) — parser or matrix drift`)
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

// 3. The kit's own core tokens, as shipped.
if (existsSync(tokensPath)) {
  const css = readFileSync(tokensPath, 'utf8')
  const grab = (re) => {
    const m = re.exec(css); if (!m) return {}
    const open = css.indexOf('{', m.index); let depth = 0, end = open
    for (let i = open; i < css.length; i++) { if (css[i] === '{') depth++; else if (css[i] === '}' && --depth === 0) { end = i; break } }
    const out = {}
    for (const t of css.slice(open, end).matchAll(/--([\w-]+):\s*(oklch\([^)]+\))/g)) out[t[1]] = t[2]
    return out
  }
  const light = grab(/:root\s*\{/)
  const dark = { ...light, ...grab(/^\.dark[^\n{]*\{/m) }
  checkTheme('core/tokens.css', 'light', light)
  checkTheme('core/tokens.css', 'dark', dark)
} else {
  warnings.push(`core tokens not found at ${tokensPath} — skipped`)
}

for (const w of warnings) console.log('WARN ' + w)
if (failures.length) {
  for (const f of failures) console.log('FAIL ' + f)
  console.log(`check-palettes: FAIL (${failures.length} failures, ${checked} theme blocks checked, ${warnings.length} warnings)`)
  process.exit(1)
}
console.log(`check-palettes: PASS (${palettes.size} curated palettes x2 themes + bespoke hues 0-345 x2 + core tokens = ${checked} theme blocks, ${warnings.length} warnings)`)
