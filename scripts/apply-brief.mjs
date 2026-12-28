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
// polarity, typographyVoice/voice, fonts {display, body, mono},
// v20.6: brief.character + bespoke_params constrain derivation (single roll/apply derivation).
//
// v20 role tokens: every derived theme also carries the full role set —
// success/warning/destructive/info as subtle-tint + border pairs whose
// status colour is solved to >= 4.6:1 as text on its own subtle tint,
// an accent-brand foreground solved against the brand accent, and a
// categorical --chart-1..5 set (hue offsets [0,95,240,275,145] from the
// primary with lightness steps, so categories stay distinguishable
// under deuteranopia/protanopia simulation — gated by
// scripts/check-palettes.mjs). Given values always win over derived.

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseOklch, formatOklch, contrastRatio, solveLightness, hexToOklch, gamutMapOklch } from './lib/color.mjs'
import { loadPaletteRegistry, characterFromBrief, combinationById, NEUTRAL_TEMPLATES, inBands, normHue } from './lib/palette-character.mjs'
import { sanitizeFontFamily } from './lib/safe-path.mjs'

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
// Font families are allowlisted (letters/digits/space/hyphen) before they
// reach CSS or a URL — a brief font like `x";}body{display:none` or
// `Inter&family=Evil` must never break out of its token/link.
const fontStack = (family, kind) => {
  const safe = sanitizeFontFamily(family)
  if (!safe) throw new Error(`apply-brief: font family ${JSON.stringify(family)} is not an allowed family name (letters, digits, spaces, hyphens)`)
  return kind === 'mono'
    ? `"${safe}",ui-monospace,SFMono-Regular,monospace`
    : `${safe.includes(' ') ? `"${safe}"` : safe},system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`
}
export function googleFontsHref({ display, body, mono }) {
  const fams = [...new Set([display, body, mono].map(sanitizeFontFamily).filter(Boolean))]
  const parts = fams.map((f) => 'family=' + f.split(' ').map(encodeURIComponent).join('+') + ':wght@400;500;600;700')
  return 'https://fonts.googleapis.com/css2?' + parts.join('&') + '&display=swap'
}
// Token name/value allowlists: names are kebab-case; values may be colours,
// color-mix/gradient/var() compositions, lengths, or font stacks — never
// declaration/block breakouts (`;`, `{`, `}`), markup, or url()/expression().
export const TOKEN_NAME_RE = /^[a-z][a-z0-9-]*$/
export function assertTokenValue(name, value) {
  const v = String(value)
  if (!TOKEN_NAME_RE.test(name)) throw new Error(`apply-brief: token name ${JSON.stringify(name)} is not kebab-case — refused`)
  if (v.length > 300 || /[;{}<>\\\n\r]/.test(v) || /url\s*\(|image-set\s*\(|expression\s*\(|javascript:|\/\*|\*\/|!important|['\"]/i.test(v))
    throw new Error(`apply-brief: token --${name} value ${JSON.stringify(v.slice(0, 80))} is not an allowed token value — refused`)
  return v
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

// ---------- v20 role tokens: status pairs + chart palette ----------
// Status hues are semantic and fixed (success green, warning amber,
// danger red, info blue) — they never follow the brand hue, or a pink
// brand would make danger invisible. The status colour itself is the
// text colour on its subtle tint, so its lightness is solved against
// the tint (approximated as an OKLCH mix, matching color-mix in oklch)
// to >= 4.6:1; the solid-fill foreground is whichever of white/ink
// clears 4.5:1 against the solved colour (the better one wins).
export const STATUS_HUES = { success: 155, warning: 78, destructive: 27, info: 245 }
const mixOklch = (a, b, shareA) => ({
  l: a.l * shareA + b.l * (1 - shareA),
  c: a.c * shareA + b.c * (1 - shareA),
  h: a.h,
})
export function statusTokens(bgStr, polarity) {
  const bg = parseOklch(bgStr)
  const dark = polarity === 'dark'
  const out = {}
  for (const [name, hue] of Object.entries(STATUS_HUES)) {
    const seed = { l: dark ? 0.72 : 0.55, c: name === 'destructive' ? 0.17 : 0.13, h: hue }
    const subtleApprox = mixOklch(seed, bg, dark ? 0.12 : 0.10)
    const solved = solveLightness(seed, subtleApprox, 4.6)
    const white = WHITE, inkFg = ink(hue)
    const fg = contrastRatio(white, fmt(solved)) >= contrastRatio(inkFg, fmt(solved)) ? white : inkFg
    out[name] = fmt(solved)
    out[name + '-foreground'] = fg
    out[name + '-subtle'] = `color-mix(in oklch, var(--${name}) ${dark ? 12 : 10}%, var(--background))`
    out[name + '-border'] = `color-mix(in oklch, var(--${name}) ${dark ? 40 : 35}%, var(--background))`
  }
  return out
}
// Categorical chart palette: fixed hue offsets from the primary plus
// per-category lightness steps. The lightness steps are the
// colourblind mechanism — hue alone collapses blue/violet and
// red/green under deuteranopia/protanopia simulation, lightness does
// not. Chroma is capped (character cap when the brief states one).
export const CHART_OFFSETS = [0, 95, 240, 275, 145]
export function chartTokens(primaryStr, polarity, chromaCap, character = null) {
  const p = parseOklch(primaryStr)
  const dark = polarity === 'dark'
  const H = p.c < 0.03 ? 230 : p.h // neutral primary: anchor charts on azure
  const cap = chromaCap ?? character?.chartChromaCap ?? (dark ? 0.14 : 0.13)
  const lightness = dark ? [0.60, 0.88, 0.70, 0.88, 0.75] : [0.45, 0.75, 0.55, 0.75, 0.60]
  // v20.6: serious characters exclude avoid-band series hues (no purple
  // chart series on a clinic/finance dashboard by default). Offending
  // offsets are reflected/shifted until outside the avoid band while
  // keeping >=25deg separation; distinction/CVD gates unchanged.
  const hues = []
  for (const offset of CHART_OFFSETS) {
    let h = normHue(H + offset)
    if (character?.serious) {
      let tries = 0
      while (inBands(h, character.hueBands.avoid) && tries < 12) { h = normHue(h + (tries % 2 ? -55 : 55)); tries++ }
      let guard = 0
      while (hues.some((x) => Math.min(Math.abs(x - h), 360 - Math.abs(x - h)) < 25) && guard < 12) { h = normHue(h + 30); guard++ }
    }
    hues.push(h)
  }
  const out = {}
  hues.forEach((h, i) => {
    out['chart-' + (i + 1)] = ok(lightness[i], Math.min(cap, dark ? 0.14 : 0.13), h)
  })
  return out
}

// Fill every semantic token for one polarity from a partial palette block.
// Given values win; missing ones derive from the background/primary hue.
export function expandBlock(partial, polarity, opts = {}) {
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
  // v20 role tokens (given values win; only missing ones derive)
  const status = statusTokens(t.background, polarity)
  for (const [k, v] of Object.entries(status)) t[k] ??= v
  if (!t['accent-brand-foreground']) {
    // Foreground for the brand accent AS GIVEN (curated accents are not
    // re-solved): white vs deep ink, whichever contrasts more. The
    // extremes guarantee >= 4.5:1 against any accent colour.
    const brand = t['accent-brand']
    const parsed = parseOklch(brand)
    const deepInk = ok(0.08, 0.01, parsed ? parsed.h : bg.h)
    t['accent-brand-foreground'] = contrastRatio(WHITE, brand) >= contrastRatio(deepInk, brand) ? WHITE : deepInk
  }
  const chart = chartTokens(t.primary, polarity, opts.chartChromaCap, opts.character || null)
  for (const [k, v] of Object.entries(chart)) t[k] ??= v
  t.glow ??= fmt({ ...parseOklch(t.primary), alpha: 0.28 })
  t['gradient-surface'] ??= dark ? 'linear-gradient(180deg, var(--elevated), var(--card))' : 'linear-gradient(180deg, var(--card), var(--surface))'
  return t
}

// Derive the opposite polarity from the primary seed hue (neutrals tinted
// to that hue, ladder per the matrix bespoke derivation).
export function oppositeBlock(primaryStr, polarity, accentStr, opts = {}) {
  const p = parseOklch(primaryStr)
  const H = p.c < 0.03 ? 255 : p.h
  const dark = polarity === 'dark'
  const capC = opts.character?.chromaCap?.primary ?? Infinity
  const floorC = opts.character?.richness?.chromaFloor ?? 0.03
  const seed = { l: dark ? 0.7 : 0.56, c: Math.min(Math.max(p.c, Math.min(floorC, capC)), capC === Infinity ? Math.max(p.c, 0.03) : capC), h: H }
  const { primary, fg } = primaryWithForeground(seed, polarity)
  const base = dark
    ? { background: ok(0.145, 0.012, H), surface: ok(0.17, 0.013, H), card: ok(0.2, 0.014, H), elevated: ok(0.24, 0.015, H),
        foreground: ok(0.94, 0.008, H), 'muted-foreground': ok(0.68, 0.014, H), border: ok(0.325, 0.015, H) }
    : { background: ok(0.97, 0.006, H), surface: ok(0.95, 0.007, H), card: ok(0.995, 0.003, H), elevated: ok(1, 0, 0),
        foreground: ok(0.2, 0.014, H), 'muted-foreground': ok(0.5, 0.016, H), border: ok(0.83, 0.008, H) }
  // v20.6: opposite-polarity accent is re-solved (lightness for polarity,
  // chroma capped by character), never copied verbatim.
  let accent = accentStr
  if (accentStr) {
    const a = parseOklch(accentStr)
    if (a) accent = ok(dark ? Math.max(a.l, 0.68) : Math.min(a.l, 0.58),
      Math.min(a.c, opts.character?.chromaCap?.accent ?? a.c), a.h)
  }
  return expandBlock({ ...base, primary, 'primary-foreground': fg, ...(accent ? { accent } : {}) }, polarity, opts)
}

// Curated palette -> { light, dark } full token maps.
export function expandPalette(palette, opts = {}) {
  const own = expandBlock(palette.tokens, palette.polarity, opts)
  const otherPol = palette.polarity === 'dark' ? 'light' : 'dark'
  const other = oppositeBlock(palette.tokens.primary, otherPol, palette.tokens.accent, opts)
  return palette.polarity === 'dark' ? { light: other, dark: own } : { light: own, dark: other }
}

// Bespoke seed hue -> { light, dark } (matrix derivation, contrast-solved).
// opts.chroma {light, dark} carries the v20 character chroma cap from
// the roll; without it the legacy 0.15/0.13 seed chroma stands.
// opts.combination is a rich-combination seed from
// core/palette-characters.json (ink-brass, plum-cream, ...): it moves
// the background tint hue/chroma and the accent hue/chroma relative to
// the seed hue, so bespoke generation produces rich combinations, not
// one-hue tints. Full role tokens derive in expandBlock either way.
export function deriveBespoke(hue, opts = {}) {
  const H = ((hue % 360) + 360) % 360
  const character = opts.character || null
  const params = opts.bespokeParams || opts.params || null
  const combo = opts.combination || (params?.combination ? combinationById(params.combination) : null)
  const mk = (polarity) => {
    const dark = polarity === 'dark'
    const seedC = params?.chroma ? (dark ? params.chroma.dark : params.chroma.light)
      : opts.chroma ? (dark ? opts.chroma.dark : opts.chroma.light)
      : character ? Math.round(((character.richness.chromaFloor + character.chromaCap.primary) / 2) * 1000) / 1000
      : (dark ? 0.13 : 0.15)
    const seed = { l: dark ? 0.7 : 0.56, c: seedC, h: H }
    // Neutral bespoke (business family "neutral"): monochrome primary with a
    // calibrated domain accent at the seed hue, instead of ignoring neutral.
    const { primary, fg } = params?.neutralPrimary
      ? (dark ? { primary: ok(0.96, 0.003, H), fg: ok(0.14, 0.005, H) } : { primary: ok(0.16, 0.006, H), fg: WHITE })
      : primaryWithForeground(seed, polarity)
    const harmony = params?.harmony || (character ? { template: 'analogous', offset: 35, accentScale: 0.7 } : { template: 'analogous', offset: 40, accentScale: 0.8 })
    const accentOffset = combo ? combo.accentHueOffset : harmony.offset
    const accentScale = combo ? Math.min(combo.accentChromaScale, 0.95) : harmony.accentScale
    let accentC = params?.neutralPrimary ? Math.min(seed.c, character?.chromaCap?.accent ?? seed.c) : seed.c * accentScale
    if (character) accentC = Math.min(accentC, character.chromaCap.accent, harmony.template === 'neutral-accent' ? 0.02 : Infinity)
    // Serious characters: accent hue never lands in the avoid band
    // (rich-combination offsets are reflected toward analogous if needed).
    let accentHue = H + accentOffset
    if (character?.serious && accentC > 0.05) {
      let guard = 0
      while (inBands(accentHue, character.hueBands.avoid) && guard < 12) { accentHue = normHue(accentHue - 45); guard++ }
    }
    const accent = params?.neutralPrimary
      ? ok(dark ? 0.74 : 0.52, accentC, H)
      : harmony.template === 'neutral-accent' && !combo
      ? ok(dark ? 0.78 : 0.42, Math.min(accentC, 0.02), H)
      : ok(parseOklch(primary).l, accentC, accentHue)
    const neutralTemplate = params?.neutral?.template || (character ? character.neutralTemplates[0] : 'same-hue')
    const bgH = combo ? H + combo.bgHueOffset : (NEUTRAL_TEMPLATES[neutralTemplate] || NEUTRAL_TEMPLATES['same-hue'])(H)
    const bgCap = character?.bgChromaCap?.[polarity] ?? (dark ? 0.016 : 0.012)
    const bgC = Math.min(combo ? (dark ? combo.bgChromaDark : combo.bgChromaLight) : (dark ? 0.012 : 0.01), character ? bgCap : Infinity)
    const base = dark
      ? { background: ok(0.15, bgC, bgH), surface: ok(0.175, bgC + 0.001, bgH), card: ok(0.205, bgC + 0.002, bgH), elevated: ok(0.245, bgC + 0.003, bgH),
          foreground: ok(0.93, 0.01, bgH), 'muted-foreground': ok(0.67, 0.014, bgH), border: ok(0.325, 0.015, bgH) }
      : { background: ok(0.96, bgC, bgH), surface: ok(0.94, bgC + 0.001, bgH), card: ok(0.985, Math.max(0.003, bgC - 0.004), bgH), elevated: ok(1, 0, 0),
          foreground: ok(0.23, 0.02, bgH), 'muted-foreground': ok(0.51, 0.02, bgH), border: ok(0.825, 0.012, bgH) }
    return expandBlock({ ...base, primary, 'primary-foreground': fg, accent }, polarity, { ...opts, character })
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
      const value = typeof v === 'string' && v.trim().startsWith('#') ? fmt(hexToOklch(v.trim())) : String(v).trim()
      out[key] = assertTokenValue(key, value)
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
      assertTokenValue(name, value)
      const re = new RegExp(`(--${name}\\s*:\\s*)([^;]+)(;)`)
      const cur = re.exec(body)
      if (cur) {
        if (cur[2].trim() !== value) { changes.push(`${label} --${name}: ${cur[2].trim()} -> ${value}`); body = body.replace(re, (_m, g1, _g2, g3) => `${g1}${value}${g3}`) }
      } else {
        changes.push(`${label} --${name}: (new) ${value}`)
        body = body.replace(/\s*$/, () => '') + `\n  --${name}:${value};\n`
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
  // v20.6: character constraint + recorded bespoke params drive derivation,
  // so roll-emitted primary/accent/background are byte-identical to what
  // apply writes (single derivation). Explicit/preservation briefs without
  // a character keep legacy defaults.
  const { character } = characterFromBrief(brief)
  const deriveOpts = {
    ...(brief.primary?.chroma && !brief.bespoke_params ? { chroma: brief.primary.chroma } : {}),
    ...(character ? { character } : {}),
    ...(brief.bespoke_params ? { bespokeParams: brief.bespoke_params } : {}),
    ...(brief.combination ? { combination: combinationById(brief.combination) } : {}),
  }
  const extracted = brief.tokens || brief.extractedTokens
  if (extracted) {
    themes = expandExtracted(extracted); sourceDesc = 'extracted tokens'
  } else if (brief.palette && !String(brief.palette).startsWith('bespoke')) {
    const matrixPath = findMatrix(projectDir, opt('matrix'))
    if (!matrixPath) { console.error('apply-brief: palette matrix not found (pass --matrix <layout-and-diversity-matrix.md>)'); process.exit(2) }
    const palettes = parseMatrix(readFileSync(matrixPath, 'utf8'))
    const palette = palettes.get(brief.palette)
    if (!palette) { console.error(`apply-brief: unknown palette "${brief.palette}". Known: ${[...palettes.keys()].join(', ')}`); process.exit(2) }
    themes = expandPalette(palette, deriveOpts); sourceDesc = `palette ${brief.palette} (${palette.polarity})`
  } else {
    const hue = brief.seedHue ?? brief.hue ?? (String(brief.palette || '').match(/bespoke-(\d+)/) || [])[1]
    if (hue === undefined || hue === null) { console.error('apply-brief: brief needs palette, seedHue/hue, or tokens — none found'); process.exit(2) }
    themes = deriveBespoke(Number(hue), deriveOpts); sourceDesc = `bespoke seed hue ${hue}`
  }

  // fonts from the voice (explicit brief.fonts wins)
  const voice = VOICES[brief.typographyVoice || brief.voice]
  const fonts = { ...(voice || {}), ...(brief.fonts || {}) }
  for (const [slot, fam] of Object.entries(fonts)) {
    if (fam !== undefined && !sanitizeFontFamily(fam)) { console.error(`apply-brief: brief.fonts.${slot} ${JSON.stringify(fam)} is not an allowed font family name`); process.exit(2) }
  }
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
      indexAfter = html.replace(/https:\/\/fonts\.googleapis\.com\/css2\?[^"']*/, () => href)
    } else if (html.includes('</head>')) {
      indexAfter = html.replace('</head>', () => `    <link href="${href}" rel="stylesheet" />\n  </head>`)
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
