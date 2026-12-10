#!/usr/bin/env node
// apply-brief.mjs — v18: mechanically apply a design-brief.json to a project.
// No hand-copying palette blocks (the audit's leftover-indigo failure): given
// the rolled tuple (curated palette name, bespoke seed hue, or extracted
// tokens) this writes BOTH themes into the project's token stylesheet(s) —
// the imported src/tokens.css (or app/) is canonical; a root tokens.css
// reference copy, when also present, is synced byte-identical so the rolled
// palette can never land in a file the app does not import. Neutrals
// derive from the primary hue (tinted, never leftover starter indigo),
// --primary-foreground / --ring / --input are contrast-solved — and updates
// the Google Fonts link + font tokens from the typographic voice.
// Idempotent: a second run with the same brief produces no diff.
// Plain Node, zero installs. Colour maths: scripts/lib/color.mjs.
//
// Usage:
//   node scripts/apply-brief.mjs [--brief design-brief.json] [--project <dir>]
//                                [--matrix <layout-and-diversity-matrix.md>]
//                                [--dry-run]
// Brief fields read: palette | seedHue/hue (+bespoke) | tokens/extractedTokens,
// polarity, typographyVoice/voice, fonts {display, body, mono}.

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseOklch, formatOklch, contrastRatio, solveLightness, hexToOklch, gamutMapOklch } from './lib/color.mjs'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const round = (n, d = 3) => Math.round(n * 10 ** d) / 10 ** d
export const fmt = (o) => formatOklch(gamutMapOklch({ l: round(o.l), c: round(o.c), h: round(((o.h % 360) + 360) % 360, 1), ...(o.alpha !== undefined && o.alpha < 1 ? { alpha: round(o.alpha, 2) } : {}) }))
const ok = (l, c, h, alpha) => fmt({ l, c, h, alpha })
const WHITE = 'oklch(0.99 0 0)'
const ink = (h) => ok(0.16, 0.02, h)

// ---------- typographic voices (matrix section 3) ----------
export const VOICES = {
  'Swiss Precision': { display: 'Space Grotesk', body: 'Inter', mono: 'JetBrains Mono' },
  'Warm Craft Serif': { display: 'Fraunces', body: 'Plus Jakarta Sans', mono: 'IBM Plex Mono' },
  'Editorial Magazine': { display: 'Instrument Serif', body: 'Manrope', mono: 'JetBrains Mono' },
  'Expressive Modern': { display: 'Bricolage Grotesque', body: 'DM Sans', mono: 'Space Mono' },
  'Approachable Consumer': { display: 'Outfit', body: 'DM Sans', mono: 'JetBrains Mono' },
  'Industrial Technical': { display: 'Archivo', body: 'IBM Plex Sans', mono: 'IBM Plex Mono' },
  'Geist Precision': { display: 'Geist', body: 'Geist', mono: 'Geist Mono' },
}
const fontStack = (family, kind) => kind === 'mono'
  ? `"${family}",ui-monospace,SFMono-Regular,monospace`
  : `${family.includes(' ') ? `"${family}"` : family},system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`
export function googleFontsHref({ display, body, mono }) {
  const fams = [...new Set([display, body, mono].filter(Boolean))]
  const parts = fams.map((f) => 'family=' + f.replace(/ /g, '+') + ':wght@400;500;600;700')
  return 'https://fonts.googleapis.com/css2?' + parts.join('&') + '&display=swap'
}

// ---------- palette matrix parsing ----------
export function parseMatrix(md) {
  const palettes = new Map()
  const re = /\*\*([a-z][a-z-]*)\*\* \((light|dark)[^)]*\)[^\n]*\n```css\n([\s\S]*?)```/g
  let m
  while ((m = re.exec(md))) {
    const tokens = {}
    for (const t of m[3].matchAll(/--([\w-]+):\s*([^;]+);/g)) tokens[t[1]] = t[2].trim()
    palettes.set(m[1], { name: m[1], polarity: m[2], tokens })
  }
  return palettes
}
export function findMatrix(projectDir, explicit) {
  const candidates = [explicit, join(SCRIPT_DIR, '..', 'core', 'references', 'layout-and-diversity-matrix.md'),
    join(projectDir, 'core', 'references', 'layout-and-diversity-matrix.md'),
    join(projectDir, 'references', 'layout-and-diversity-matrix.md')].filter(Boolean)
  return candidates.find((c) => existsSync(c)) || null
}

// ---------- derivation: one polarity block -> full token map ----------
// Solve a primary seed against a chosen text colour to >= 4.6:1.
function solvePrimary(seed, fgStr) {
  const fg = parseOklch(fgStr)
  if (contrastRatio(fgStr, fmt(seed)) >= 4.6) return { primary: fmt(seed), fg: fgStr }
  return { primary: fmt(solveLightness(seed, fg, 4.6)), fg: fgStr }
}
// Pick white vs ink text for a primary seed, solving lightness either way;
// the smaller lightness move wins (identity preserved), white wins ties.
export function primaryWithForeground(seed, polarity) {
  if (seed.c < 0.03) { // monochrome primary (Geist): foreground-inverted
    return polarity === 'dark' ? { primary: ok(0.96, 0.003, seed.h), fg: ok(0.14, 0.005, seed.h) }
                               : { primary: ok(0.16, 0.006, seed.h), fg: WHITE }
  }
  const w = solvePrimary(seed, WHITE)
  const i = solvePrimary(seed, ink(seed.h))
  const dw = Math.abs(parseOklch(w.primary).l - seed.l)
  const di = Math.abs(parseOklch(i.primary).l - seed.l)
  return di < dw - 0.005 ? i : w
}
// Ring: the primary itself when it already clears 3:1 on the background,
// otherwise the primary solved darker/lighter until it does.
export function ringFor(primaryStr, bgStr) {
  if (contrastRatio(primaryStr, bgStr) >= 3.2) return primaryStr
  return fmt(solveLightness(parseOklch(primaryStr), parseOklch(bgStr), 3.2))
}
// Input border: neutral at the background hue, solved to >= 3.3:1 on bg.
export function inputFor(bgStr, polarity) {
  const bg = parseOklch(bgStr)
  const seed = { l: polarity === 'dark' ? 0.5 : 0.64, c: 0.01, h: bg.h }
  return fmt(solveLightness(seed, bg, 3.3))
}

// Fill every semantic token for one polarity from a partial palette block.
// Given values win; missing ones derive from the background/primary hue.
export function expandBlock(partial, polarity) {
  const t = { ...partial }
  const bg = parseOklch(t.background)
  const dark = polarity === 'dark'
  const step = (dl, c = bg.c, h = bg.h) => ok(Math.min(1, Math.max(0, bg.l + dl)), c, h)
  t.surface ??= step(dark ? 0.025 : -0.02)
  t.card ??= step(dark ? 0.055 : 0.02)
  t.elevated ??= dark ? step(0.095) : ok(1, 0, 0)
  t.foreground ??= ok(dark ? 0.93 : 0.23, 0.014, bg.h)
  t['muted-foreground'] ??= ok(dark ? 0.67 : 0.51, 0.016, bg.h)
  t.border ??= step(dark ? 0.175 : -0.13, bg.c + 0.002)
  const border = parseOklch(t.border)
  t['card-foreground'] = t.foreground
  t.popover = t.card; t['popover-foreground'] = t.foreground
  t.muted = step(dark ? 0.06 : -0.03, bg.c + 0.002)
  t.secondary = t.muted; t['secondary-foreground'] = t.foreground
  t.accent = step(dark ? 0.075 : -0.035, bg.c + 0.002); t['accent-foreground'] = t.foreground
  // Matrix --accent is the saturated brand accent; the core --accent token is
  // a hover surface. Preserve the brand accent as --accent-brand.
  t['accent-brand'] = partial.accent || t.primary
  t['border-strong'] = ok(border.l + (dark ? 0.11 : -0.12), border.c + 0.002, border.h)
  t.input = inputFor(t.background, polarity)
  t.ring = t.ring && contrastRatio(t.ring, t.background) >= 3.0 ? t.ring : ringFor(t.primary, t.background)
  t['primary-subtle'] ??= `color-mix(in oklch, var(--primary) ${dark ? 14 : 10}%, var(--background))`
  t['primary-border'] = `color-mix(in oklch, var(--primary) ${dark ? 40 : 35}%, var(--background))`
  t.glow ??= fmt({ ...parseOklch(t.primary), alpha: 0.28 })
  t['gradient-surface'] ??= dark ? 'linear-gradient(180deg, var(--elevated), var(--card))' : 'linear-gradient(180deg, var(--card), var(--surface))'
  return t
}

// Derive the opposite polarity from the primary seed hue (neutrals tinted
// to that hue, ladder per the matrix bespoke derivation).
export function oppositeBlock(primaryStr, polarity, accentStr) {
  const p = parseOklch(primaryStr)
  const H = p.c < 0.03 ? 255 : p.h
  const dark = polarity === 'dark'
  const seed = { l: dark ? 0.7 : 0.56, c: Math.max(p.c, 0.03), h: H }
  const { primary, fg } = primaryWithForeground(seed, polarity)
  const base = dark
    ? { background: ok(0.145, 0.012, H), surface: ok(0.17, 0.013, H), card: ok(0.2, 0.014, H), elevated: ok(0.24, 0.015, H),
        foreground: ok(0.94, 0.008, H), 'muted-foreground': ok(0.68, 0.014, H), border: ok(0.325, 0.015, H) }
    : { background: ok(0.97, 0.006, H), surface: ok(0.95, 0.007, H), card: ok(0.995, 0.003, H), elevated: ok(1, 0, 0),
        foreground: ok(0.2, 0.014, H), 'muted-foreground': ok(0.5, 0.016, H), border: ok(0.83, 0.008, H) }
  return expandBlock({ ...base, primary, 'primary-foreground': fg, ...(accentStr ? { accent: accentStr } : {}) }, polarity)
}

// Curated palette -> { light, dark } full token maps.
export function expandPalette(palette) {
  const own = expandBlock(palette.tokens, palette.polarity)
  const otherPol = palette.polarity === 'dark' ? 'light' : 'dark'
  const other = oppositeBlock(palette.tokens.primary, otherPol, palette.tokens.accent)
  return palette.polarity === 'dark' ? { light: other, dark: own } : { light: own, dark: other }
}

// Bespoke seed hue -> { light, dark } (matrix derivation, contrast-solved).
export function deriveBespoke(hue) {
  const H = ((hue % 360) + 360) % 360
  const mk = (polarity) => {
    const dark = polarity === 'dark'
    const seed = { l: dark ? 0.7 : 0.56, c: dark ? 0.13 : 0.15, h: H }
    const { primary, fg } = primaryWithForeground(seed, polarity)
    const accent = ok(parseOklch(primary).l, seed.c * 0.8, H + 40)
    const base = dark
      ? { background: ok(0.15, 0.012, H), surface: ok(0.175, 0.013, H), card: ok(0.205, 0.014, H), elevated: ok(0.245, 0.015, H),
          foreground: ok(0.93, 0.01, H), 'muted-foreground': ok(0.67, 0.014, H), border: ok(0.325, 0.015, H) }
      : { background: ok(0.96, 0.01, H), surface: ok(0.94, 0.011, H), card: ok(0.985, 0.006, H), elevated: ok(1, 0, 0),
          foreground: ok(0.23, 0.02, H), 'muted-foreground': ok(0.51, 0.02, H), border: ok(0.825, 0.012, H) }
    return expandBlock({ ...base, primary, 'primary-foreground': fg, accent }, polarity)
  }
  return { light: mk('light'), dark: mk('dark') }
}

// Extracted tokens (Homepage-Preservation / brand extraction): normalise
// keys + hex values, fill gaps by expansion when a background+primary exist.
export function expandExtracted(extracted) {
  const norm = (obj) => {
    const out = {}
    for (const [k, v] of Object.entries(obj || {})) {
      const key = k.replace(/^--/, '')
      out[key] = typeof v === 'string' && v.trim().startsWith('#') ? fmt(hexToOklch(v.trim())) : String(v).trim()
    }
    return out
  }
  const lightIn = norm(extracted.light || (extracted.dark ? {} : extracted))
  const darkIn = norm(extracted.dark || {})
  const fill = (input, polarity, fallbackPrimary) => {
    if (input.background && input.primary) {
      const solved = input['primary-foreground'] ? null : primaryWithForeground(parseOklch(input.primary), polarity)
      return expandBlock({ ...input, ...(solved ? { primary: solved.primary, 'primary-foreground': solved.fg } : {}) }, polarity)
    }
    if (fallbackPrimary) return { ...oppositeBlock(fallbackPrimary, polarity), ...input }
    return input
  }
  const light = fill(lightIn, 'light', darkIn.primary)
  const dark = fill(darkIn, 'dark', lightIn.primary)
  return { light, dark }
}

// ---------- tokens.css rewriting (surgical, idempotent) ----------
function blockSpan(css, selectorRe) {
  const m = selectorRe.exec(css)
  if (!m) return null
  const open = css.indexOf('{', m.index)
  let depth = 0
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++
    else if (css[i] === '}' && --depth === 0) return { start: open + 1, end: i }
  }
  return null
}
export function applyTokensToCss(css, light, dark) {
  const changes = []
  let out = css
  const applyBlock = (selectorRe, tokens, label, createSelector) => {
    let span = blockSpan(out, selectorRe)
    if (!span && createSelector) {
      out += `\n${createSelector}{\n}\n`
      span = blockSpan(out, selectorRe)
    }
    if (!span) throw new Error(`tokens.css has no ${label} block to write into`)
    let body = out.slice(span.start, span.end)
    for (const [name, value] of Object.entries(tokens)) {
      if (value === undefined || value === null) continue
      const re = new RegExp(`(--${name}\\s*:\\s*)([^;]+)(;)`)
      const cur = re.exec(body)
      if (cur) {
        if (cur[2].trim() !== value) { changes.push(`${label} --${name}: ${cur[2].trim()} -> ${value}`); body = body.replace(re, `$1${value}$3`) }
      } else {
        changes.push(`${label} --${name}: (new) ${value}`)
        body = body.replace(/\s*$/, '') + `\n  --${name}:${value};\n`
      }
    }
    out = out.slice(0, span.start) + body + out.slice(span.end)
  }
  applyBlock(/^:root\s*\{/m, light, 'light', null)
  if (dark && Object.keys(dark).length) applyBlock(/^\.dark[^\n{]*\{/m, dark, 'dark', '.dark,[data-theme="dark"]')
  return { css: out, changes }
}

function findFile(projectDir, candidates) {
  return candidates.map((c) => join(projectDir, c)).find((c) => existsSync(c)) || null
}
// Every token stylesheet the project actually has, imported locations first
// (src/, app/) and the root reference copy last. A scaffold ships BOTH
// src/tokens.css (imported by src/index.css) and root tokens.css; writing
// only the root copy silently leaves the rendered palette unchanged, so
// callers apply to the canonical (first) file and sync the rest identical.
export function findTokenStylesheets(projectDir) {
  return ['src/tokens.css', 'app/tokens.css', 'src/styles/tokens.css', 'tokens.css']
    .map((c) => join(projectDir, c)).filter((c) => existsSync(c))
}
function findIndexHtml(projectDir) {
  const direct = findFile(projectDir, ['index.html', 'public/index.html', 'src/index.html'])
  if (direct) return direct
  try {
    for (const e of readdirSync(projectDir, { withFileTypes: true })) {
      if (e.isDirectory() && e.name !== 'node_modules' && !e.name.startsWith('.')) {
        const c = join(projectDir, e.name, 'index.html')
        if (existsSync(c)) return c
      }
    }
  } catch { /* unreadable project dir: font link skipped, tokens still applied */ }
  return null
}

// ---------- CLI ----------
function main() {
  const args = process.argv.slice(2)
  const opt = (name, dflt) => { const i = args.indexOf('--' + name); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : dflt }
  const dryRun = args.includes('--dry-run')
  const projectDir = resolve(opt('project', process.cwd()))
  const briefPath = resolve(opt('brief', join(projectDir, 'design-brief.json')))
  if (!existsSync(briefPath)) { console.error(`apply-brief: no brief at ${briefPath} (pass --brief <design-brief.json>)`); process.exit(2) }
  const brief = JSON.parse(readFileSync(briefPath, 'utf8'))

  let themes, sourceDesc
  const extracted = brief.tokens || brief.extractedTokens
  if (extracted) {
    themes = expandExtracted(extracted); sourceDesc = 'extracted tokens'
  } else if (brief.palette && !String(brief.palette).startsWith('bespoke')) {
    const matrixPath = findMatrix(projectDir, opt('matrix'))
    if (!matrixPath) { console.error('apply-brief: palette matrix not found (pass --matrix <layout-and-diversity-matrix.md>)'); process.exit(2) }
    const palettes = parseMatrix(readFileSync(matrixPath, 'utf8'))
    const palette = palettes.get(brief.palette)
    if (!palette) { console.error(`apply-brief: unknown palette "${brief.palette}". Known: ${[...palettes.keys()].join(', ')}`); process.exit(2) }
    themes = expandPalette(palette); sourceDesc = `palette ${brief.palette} (${palette.polarity})`
  } else {
    const hue = brief.seedHue ?? brief.hue ?? (String(brief.palette || '').match(/bespoke-(\d+)/) || [])[1]
    if (hue === undefined || hue === null) { console.error('apply-brief: brief needs palette, seedHue/hue, or tokens — none found'); process.exit(2) }
    themes = deriveBespoke(Number(hue)); sourceDesc = `bespoke seed hue ${hue}`
  }

  // fonts from the voice (explicit brief.fonts wins)
  const voice = VOICES[brief.typographyVoice || brief.voice]
  const fonts = { ...(voice || {}), ...(brief.fonts || {}) }
  const lightTokens = { ...themes.light }
  if (fonts.body) lightTokens['font-sans'] = fontStack(fonts.body, 'sans')
  if (fonts.display) lightTokens['font-display'] = fontStack(fonts.display, 'sans')
  if (fonts.mono) lightTokens['font-mono'] = fontStack(fonts.mono, 'mono')

  const tokensPaths = findTokenStylesheets(projectDir)
  if (!tokensPaths.length) { console.error(`apply-brief: no tokens.css under ${projectDir} (looked in src/, app/, ./)`); process.exit(2) }
  const tokensPath = tokensPaths[0]
  const before = readFileSync(tokensPath, 'utf8')
  const { css, changes } = applyTokensToCss(before, lightTokens, themes.dark)
  // Copies that would still differ from the canonical result (e.g. a stale
  // root tokens.css from before this fix) get synced byte-identical.
  const syncPaths = tokensPaths.filter((p) => readFileSync(p, 'utf8') !== css)

  let fontChange = null
  const indexPath = (fonts.display || fonts.body || fonts.mono) ? findIndexHtml(projectDir) : null
  let indexAfter = null
  if (indexPath) {
    const href = googleFontsHref(fonts)
    const html = readFileSync(indexPath, 'utf8')
    if (/fonts\.googleapis\.com\/css2\?[^"']*/.test(html)) {
      indexAfter = html.replace(/https:\/\/fonts\.googleapis\.com\/css2\?[^"']*/, href)
    } else if (html.includes('</head>')) {
      indexAfter = html.replace('</head>', `    <link href="${href}" rel="stylesheet" />\n  </head>`)
    }
    if (indexAfter !== null && indexAfter !== html) fontChange = `${indexPath}: font link -> ${href}`
  }

  console.log(`apply-brief: ${sourceDesc}${voice ? `, voice "${brief.typographyVoice || brief.voice}"` : ''} -> ${tokensPaths.join(', ')}${dryRun ? ' (dry run)' : ''}`)
  if (!changes.length && !fontChange && !syncPaths.length) console.log('  no changes (already applied — idempotent)')
  for (const p of syncPaths) if (p !== tokensPath) console.log(`  sync ${p} (byte-identical to ${tokensPath})`)
  for (const c of changes) console.log('  ' + c)
  if (fontChange) console.log('  ' + fontChange)
  if (!indexPath && (fonts.display || fonts.body)) console.log('  note: no index.html found — font tokens written, font <link> skipped')
  if (!dryRun) {
    for (const p of syncPaths) writeFileSync(p, css)
    if (indexAfter !== null && fontChange) writeFileSync(indexPath, indexAfter)
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main()
