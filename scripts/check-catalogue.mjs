#!/usr/bin/env node
// check-catalogue.mjs — deterministic v20 catalogue gate (Checkpoint 4).
// Usage: node scripts/check-catalogue.mjs [--root <kitRoot>] [--catalogue <path>]
//        [--library <dir>] [--baseline <path>] [--summary]
// Exit: 0 pass · 1 violations. No network, no timestamps, sorted output.
//
// Hard-fails: catalogue schema (id/version/family-in-26/source/licence/
// attribution/route enum/tokens_only/frameworks), duplicate ids/paths, missing
// paths, uncatalogued library files, a family without >=1 React or >=1 vanilla
// entry, raw colours across the library (hex/rgb/hsl/oklch literals + raw
// palette classes; vanilla :root/.dark token-fallback blocks exempt), static
// a11y in sections/+vanilla/ (img alt, button/a accessible-name heuristic,
// label association, fieldset legend in booking/menu, focus-visible in
// interactive vanilla files), transition-all, CSS/keyframe layout animation.
//
// Micro-interaction default layer (v20.8.0 B2): core/micro-interactions.json
// registry is structurally validated; every interactive entry must carry a
// micro_interaction spec reference matching the classifier; micro-interactions
// entries and any NEW interactive entry without in-file transition evidence
// hard-fail, legacy evidence gaps warn via the ratchet baseline below.
//
// Ratchet (verification/catalogue-baseline.json): pre-existing reduced-motion
// and Tailwind layout-transition gaps in the v20 library are listed exactly.
// A baselined gap warns; any NEW gap hard-fails; a fixed gap warns that its
// baseline entry is stale so the baseline only ever shrinks. This keeps the
// gate green on the shipped catalogue without silently blessing the gaps —
// fixing a listed file is the other agents' library work, not this gate's.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { MICRO_FAMILIES, classifyMicroInteraction, validateRegistry } from './lib/micro-interactions.mjs'

const args = process.argv.slice(2)
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 && args[i + 1] ? args[i + 1] : d }
const scriptDir = dirname(fileURLToPath(import.meta.url))
const root = resolve(opt('--root', join(scriptDir, '..')))
const cataloguePath = resolve(opt('--catalogue', join(root, 'core/components-library/catalogue.json')))
const libraryDir = resolve(opt('--library', join(root, 'core/components-library')))
const baselinePath = resolve(opt('--baseline', join(root, 'verification/catalogue-baseline.json')))
const summaryOnly = args.includes('--summary')

const FAMILIES = ['hero', 'nav', 'marquee', 'stats', 'features', 'bento', 'services', 'menu', 'product', 'gallery', 'before-after', 'testimonials', 'logos', 'pricing', 'booking', 'faq', 'cta', 'footer', 'sticky', 'announcement', 'map-hours', 'team', 'timeline', 'comparison', 'offer', 'animation-transition']
const ROUTES = ['adapted', 'clean-room', 'distilled-archetype', 'original', 'remix']
const FRAMEWORKS = ['react', 'next', 'vue', 'svelte', 'astro', 'vanilla']
const CODE_EXT = new Set(['.tsx', '.ts', '.jsx', '.js', '.html', '.vue', '.svelte', '.astro', '.css'])
const LAYOUT_PROPS = new Set(['width', 'height', 'top', 'left', 'right', 'bottom', 'inset', 'margin', 'padding', 'max-width', 'max-height', 'min-width', 'min-height'])
const isLayoutProp = (p) => LAYOUT_PROPS.has(p) || p.startsWith('margin-') || p.startsWith('padding-')

const failures = []
const warnings = []
const fail = (m) => failures.push(m)
const warn = (m) => warnings.push(m)
const rel = (p) => relative(root, p).split(sep).join('/') || p
const lineOf = (text, index) => text.slice(0, index).split('\n').length

// --- baseline (ratchet) -----------------------------------------------------
let baseline = { reducedMotion: [], layoutTransition: [], microInteraction: [] }
if (existsSync(baselinePath)) {
  try {
    const b = JSON.parse(readFileSync(baselinePath, 'utf8'))
    baseline = { reducedMotion: b.reducedMotion || [], layoutTransition: b.layoutTransition || [], microInteraction: b.microInteraction || [] }
  } catch (e) { fail(`${rel(baselinePath)}: baseline: unparseable JSON (${String(e).slice(0, 80)})`) }
}
const baselineSeen = { reducedMotion: new Set(), layoutTransition: new Set(), microInteraction: new Set() }
function ratchet(kind, key, message) {
  if (baseline[kind].includes(key)) { baselineSeen[kind].add(key); warn(`${message} (baselined in verification/catalogue-baseline.json — fix the file, then delete the entry)`) }
  else fail(message)
}

// --- catalogue schema -------------------------------------------------------
let catalogue = null
if (!existsSync(cataloguePath)) fail(`${rel(cataloguePath)}: catalogue: file not found`)
else {
  try { catalogue = JSON.parse(readFileSync(cataloguePath, 'utf8')) }
  catch (e) { fail(`${rel(cataloguePath)}: catalogue: unparseable JSON (${String(e).slice(0, 80)})`) }
}
const components = catalogue && Array.isArray(catalogue.components) ? catalogue.components : []
if (catalogue) {
  if (!/^\d+\.\d+\.\d+$/.test(catalogue.kit_version || '')) fail(`catalogue: kit_version "${catalogue.kit_version}" is not semver`)
  const fams = Array.isArray(catalogue.families) ? catalogue.families : []
  if (fams.length !== 26 || FAMILIES.some((f) => !fams.includes(f))) fail(`catalogue: families must be exactly the 26 known families (got ${fams.length})`)
  if (!components.length) fail('catalogue: components is empty or not an array')
  if (catalogue.totals && catalogue.totals.components !== components.length) fail(`catalogue: totals.components ${catalogue.totals.components} != ${components.length} entries`)
}
const seenIds = new Map()
const seenPaths = new Map()
for (const c of components) {
  const at = `catalogue:${c && c.id ? c.id : '(no id)'}`
  if (!c || typeof c !== 'object') { fail(`${at}: entry is not an object`); continue }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.id || '')) fail(`${at}: id must be kebab-case`)
  if (seenIds.has(c.id)) fail(`${at}: duplicate id (also ${seenIds.get(c.id)})`); else seenIds.set(c.id, c.path)
  if (!/^\d+\.\d+\.\d+$/.test(c.version || '')) fail(`${at}: version "${c.version}" is not semver`)
  if (!FAMILIES.includes(c.family)) fail(`${at}: family "${c.family}" not in the 26`)
  if (!c.source || typeof c.source !== 'string') fail(`${at}: source missing`)
  if (!c.licence || typeof c.licence !== 'string') fail(`${at}: licence missing`)
  if (!c.attribution || typeof c.attribution !== 'string') fail(`${at}: attribution missing`)
  if (!ROUTES.includes(c.route)) fail(`${at}: route "${c.route}" not in [${ROUTES.join(', ')}]`)
  if (c.tokens_only !== true) fail(`${at}: tokens_only must be true`)
  if (!c.frameworks || typeof c.frameworks !== 'object') fail(`${at}: frameworks missing`)
  else {
    for (const f of FRAMEWORKS) if (typeof c.frameworks[f] !== 'boolean') fail(`${at}: frameworks.${f} must be boolean`)
    for (const k of Object.keys(c.frameworks)) if (!FRAMEWORKS.includes(k)) fail(`${at}: frameworks.${k} is not a known framework`)
    if (!FRAMEWORKS.some((f) => c.frameworks[f] === true)) fail(`${at}: no framework is true`)
  }
  for (const k of ['variants', 'states']) if (!Array.isArray(c[k]) || c[k].some((v) => typeof v !== 'string')) fail(`${at}: ${k} must be an array of strings`)
  // v20.6 composition metadata is mandatory.
  if (!['masthead','monumental-type','full-bleed-stage','split-bleed','hairline-index','ledger-rows','prose-column','product-object','frameless-reel','data-table','card-grid','bento','panel'].includes(c.composition_family))
    fail(`${at}: composition_family "${c.composition_family}" missing/invalid (v20.6)`)
  if (!['none','hairline','tint-band','boxed','stage'].includes(c.framing)) fail(`${at}: framing "${c.framing}" missing/invalid (v20.6)`)
  if (!Number.isInteger(c.box_load) || c.box_load < 0 || c.box_load > 3) fail(`${at}: box_load must be integer 0-3 (v20.6)`)
  if (!['owns-section','bare'].includes(c.shell)) fail(`${at}: shell must be owns-section|bare (v20.6)`)
  if (!c.path || typeof c.path !== 'string' || !c.path.startsWith('core/components-library/')) fail(`${at}: path must live under core/components-library/ (got "${c.path}")`)
  else {
    if (seenPaths.has(c.path)) fail(`${at}: duplicate path ${c.path} (also ${seenPaths.get(c.path)})`); else seenPaths.set(c.path, c.id)
    if (!existsSync(join(root, c.path))) fail(`${at}: path does not exist: ${c.path}`)
  }
}
for (const fam of FAMILIES) {
  const inFam = components.filter((c) => c.family === fam)
  if (!inFam.some((c) => c.frameworks && c.frameworks.react)) fail(`catalogue: family ${fam} has no React entry`)
  if (!inFam.some((c) => c.frameworks && c.frameworks.vanilla)) fail(`catalogue: family ${fam} has no vanilla entry`)
  if (catalogue && catalogue.totals && catalogue.totals.by_family && catalogue.totals.by_family[fam] !== inFam.length) fail(`catalogue: totals.by_family.${fam} ${catalogue.totals.by_family[fam]} != ${inFam.length}`)
}

// --- library file inventory -------------------------------------------------
function walk(dir) {
  const out = []
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) out.push(...walk(p)); else out.push(p)
  }
  return out
}
const libraryFiles = existsSync(libraryDir) ? walk(libraryDir) : []
if (!libraryFiles.length) fail(`${rel(libraryDir)}: library: no files found`)
const exclusions = new Set((catalogue && catalogue.exclusions) || [])
for (const ex of exclusions) if (!existsSync(join(root, ex))) fail(`catalogue: exclusion does not exist: ${ex}`)
for (const p of libraryFiles) {
  const r = rel(p)
  if (!seenPaths.has(r) && !exclusions.has(r)) fail(`${r}: library file is neither catalogued nor in catalogue.exclusions (rebuild: node scripts/build-catalogue.mjs)`)
}

// Blank vanilla token-fallback blocks (:root / .dark / [data-theme]) so the
// raw oklch() token values inside them are exempt; line numbers preserved.
function blankTokenFallbacks(text) {
  const chars = [...text]
  const re = /(^|\n)\s*(:root|\.dark|\[data-theme[^\]]*\])[^{]*\{/g
  let m
  while ((m = re.exec(text))) {
    let depth = 0
    for (let i = text.indexOf('{', m.index); i < text.length; i++) {
      if (text[i] === '{') depth++
      else if (text[i] === '}' && --depth === 0) {
        for (let j = m.index; j <= i; j++) if (chars[j] !== '\n') chars[j] = ' '
        re.lastIndex = i + 1
        break
      }
    }
  }
  return chars.join('')
}

const RAW_PATTERNS = [
  ['raw-colour', /#[0-9a-fA-F]{3,8}(?![0-9a-zA-Z-])/g, 'hex literal — tokens only (core/tokens.css)'],
  ['raw-colour', /\b(?:rgb|rgba|hsl|hsla|oklch)\s*\(\s*(?!var\()/g, 'colour-function literal — use var(--*) tokens'],
  ['raw-palette', /\b(?:bg|text|border|ring|from|to|via|fill|stroke|outline|decoration|divide|placeholder|caret|accent|shadow)-(?:red|blue|green|yellow|purple|indigo|violet|pink|gray|slate|zinc|neutral|stone|amber|emerald|teal|cyan|sky|rose|orange|lime|fuchsia)-\d{2,3}\b/g, 'raw palette class — semantic token classes only'],
  ['raw-palette', /\b(?:bg|text|border|ring|from|to|via|fill|stroke)-(?:white|black)\b/g, 'raw white/black class — semantic token classes only'],
]
const ANIMATED = /\banimate-|\btransition(?:-|\[|\s|:)|@keyframes|requestAnimationFrame|\[animation:|animation\s*:|motion\./
const REDUCED = /motion-reduce|prefers-reduced-motion|useReducedMotion|reducedMotion/

for (const p of libraryFiles) {
  const ext = p.slice(p.lastIndexOf('.'))
  if (!CODE_EXT.has(ext)) continue
  const r = rel(p)
  const raw = readFileSync(p, 'utf8')
  const isVanilla = r.includes('/vanilla/')
  const text = isVanilla ? blankTokenFallbacks(raw) : raw

  for (const [kind, re, hint] of RAW_PATTERNS) {
    for (const m of text.matchAll(re)) fail(`${r}:${lineOf(text, m.index)}: ${kind}: ${m[0]} — ${hint}`)
  }

  // Motion CLS-safety: transform/opacity (and colour/shadow/filter) only.
  for (const m of text.matchAll(/\btransition-all\b/g)) fail(`${r}:${lineOf(text, m.index)}: motion-cls: transition-all — name the property (transform/opacity)`)
  for (const m of text.matchAll(/transition-\[([^\]]+)\]/g)) {
    const bad = m[1].split(',').map((s) => s.trim()).filter(isLayoutProp)
    if (bad.length) ratchet('layoutTransition', r, `${r}:${lineOf(text, m.index)}: motion-cls: layout-property transition [${bad.join(',')}] — animate transform/opacity instead (CLS)`)
  }
  for (const m of text.matchAll(/transition(?:-property)?\s*:\s*([^;}]+)/g)) {
    const bad = m[1].split(/[\s,]+/).filter((s) => isLayoutProp(s) || s === 'all')
    if (bad.length) fail(`${r}:${lineOf(text, m.index)}: motion-cls: CSS transition animates [${bad.join(',')}] — transform/opacity only (CLS)`)
  }
  for (const m of text.matchAll(/@keyframes[^{]*\{/g)) {
    let depth = 0, end = m.index
    for (let i = text.indexOf('{', m.index); i < text.length; i++) {
      if (text[i] === '{') depth++
      else if (text[i] === '}' && --depth === 0) { end = i; break }
    }
    const body = text.slice(m.index, end)
    for (const d of body.matchAll(/(?:^|[;{]\s*)([a-z-]+)\s*:/g)) {
      if (isLayoutProp(d[1])) fail(`${r}:${lineOf(text, m.index)}: motion-cls: @keyframes animates layout property "${d[1]}" — transform/opacity only (CLS)`)
    }
  }

  // Reduced-motion presence (ratcheted — see header).
  if (isVanilla && ANIMATED.test(raw) && !REDUCED.test(raw)) {
    ratchet('reducedMotion', r, `${r}:1: reduced-motion: vanilla file animates/transitions with no prefers-reduced-motion block`)
  }
}

// animation-transition React entries must carry a reduced-motion guard.
for (const c of components) {
  if (c.family !== 'animation-transition' || !c.frameworks || !c.frameworks.react) continue
  const p = join(root, c.path)
  if (!existsSync(p)) continue
  const text = readFileSync(p, 'utf8')
  if (ANIMATED.test(text) && !REDUCED.test(text)) {
    ratchet('reducedMotion', c.path, `${c.path}:1: reduced-motion: animation-transition component animates with no motion-reduce / prefers-reduced-motion / useReducedMotion guard`)
  }
}


// v20.8.0 workstream B: micro-interactions entries (React + vanilla twins)
// must carry complete motion metadata and a reduced-motion guard in-file.
const MOTION_OWNERS = ['css', 'raf', 'waapi']
const DURATION_TOKENS = ['--duration-instant', '--duration-fast', '--duration-normal', '--duration-slow', '--duration-cinematic', 'hold-1200ms']
const EASING_TOKENS = ['--ease-out', '--ease-in-out', '--ease-snappy', '--ease-spring', 'linear']
for (const c of components) {
  if (c.source !== 'micro-interactions' && c.lineage !== 'micro-interactions') continue
  const at = `catalogue:${c.id}`
  const m = c.motion
  if (!m || typeof m !== 'object') { fail(`${at}: motion metadata missing (micro-interactions entries must declare owner/duration/easing/spring/reduced_motion)`); continue }
  if (!MOTION_OWNERS.includes(m.owner)) fail(`${at}: motion.owner "${m.owner}" not in [${MOTION_OWNERS.join(', ')}] (one engine owns each element — Blueprint 34)`)
  if (!Number.isInteger(m.duration_ms) || m.duration_ms <= 0) fail(`${at}: motion.duration_ms must be a positive integer`)
  if (!DURATION_TOKENS.includes(m.duration_token)) fail(`${at}: motion.duration_token "${m.duration_token}" is not a kit duration token`)
  if (!EASING_TOKENS.includes(m.easing_token)) fail(`${at}: motion.easing_token "${m.easing_token}" is not a kit easing token`)
  if (m.spring !== null && !(m.spring && ['stiffness', 'damping', 'mass'].every((k) => typeof m.spring[k] === 'number' && m.spring[k] > 0)))
    fail(`${at}: motion.spring must be null or {stiffness, damping, mass} positive numbers`)
  if (!m.reduced_motion || typeof m.reduced_motion !== 'string') fail(`${at}: motion.reduced_motion fallback missing`)
  const p = join(root, c.path)
  if (existsSync(p) && !REDUCED.test(readFileSync(p, 'utf8')))
    fail(`${c.path}:1: reduced-motion: micro-interactions file has no motion-reduce / prefers-reduced-motion guard`)
}

// v20.8.0 workstream B2: micro-interactions as DEFAULT LAYER. Registry
// shape + per-entry spec references + tiered evidence enforcement:
//   micro-interactions source/lineage  -> FAIL without spec or evidence
//   new interactive entry, no evidence -> FAIL (not in ratchet baseline)
//   legacy interactive, no evidence    -> WARN (baselined, count shrinks)
//   classifier disagrees with catalogue -> FAIL (stale; rebuild)
const registryPath = join(root, 'core', 'micro-interactions.json')
if (!existsSync(registryPath)) fail(`${rel(registryPath)}: micro-interactions registry missing (default-layer spec registry, docs/MICRO-INTERACTIONS.md)`)
else {
  try {
    for (const e of validateRegistry(JSON.parse(readFileSync(registryPath, 'utf8'))))
      fail(`${rel(registryPath)}: micro-interactions registry: ${e}`)
  } catch (e) { fail(`${rel(registryPath)}: micro-interactions registry: unparseable JSON (${String(e).slice(0, 80)})`) }
}
let microInteractive = 0
let microEvidence = 0
for (const c of components) {
  const at = `catalogue:${c.id}`
  const isMicro = c.source === 'micro-interactions' || c.lineage === 'micro-interactions'
  const p = join(root, c.path || '')
  const classified = existsSync(p)
    ? classifyMicroInteraction(readFileSync(p, 'utf8'), {
        name: basename(c.path, extname(c.path)), family: c.family, force: isMicro,
      })
    : null
  const ref = c.micro_interaction
  if (ref !== undefined) {
    if (!ref || typeof ref !== 'object') { fail(`${at}: micro_interaction must be an object {spec, also?, evidence}`); continue }
    if (!MICRO_FAMILIES.includes(ref.spec)) fail(`${at}: micro_interaction.spec "${ref.spec}" is not a registry family (core/micro-interactions.json)`)
    if (ref.also !== undefined && (!Array.isArray(ref.also) || ref.also.some((a) => !MICRO_FAMILIES.includes(a))))
      fail(`${at}: micro_interaction.also must be an array of registry families`)
    if (!['transition', 'none'].includes(ref.evidence)) fail(`${at}: micro_interaction.evidence "${ref.evidence}" must be transition|none`)
  }
  if (classified && !ref) {
    fail(`${at}: interactive entry has no micro_interaction spec reference (default layer — rebuild: node scripts/build-catalogue.mjs)`)
    continue
  }
  if (!classified && ref && !isMicro)
    fail(`${at}: micro_interaction reference on a non-interactive entry (stale catalogue — rebuild)`)
  if (!ref) continue
  microInteractive++
  if (classified && (classified.spec !== ref.spec || classified.evidence !== ref.evidence))
    fail(`${at}: micro_interaction {spec:${ref.spec}, evidence:${ref.evidence}} != classifier {spec:${classified.spec}, evidence:${classified.evidence}} (stale catalogue — rebuild)`)
  if (ref.evidence === 'transition') { microEvidence++; continue }
  if (isMicro) fail(`${c.path}:1: micro-interaction: micro-interactions entry has no transition evidence (spec ${ref.spec} must be implemented in-file)`)
  else ratchet('microInteraction', c.path, `${c.path}:1: micro-interaction: interactive entry (spec ${ref.spec}) shows no transition/motion evidence — apply core/micro-interactions.json ${ref.spec} spec or stamp data-micro-interaction`)
}
if (catalogue && catalogue.totals && catalogue.totals.micro_interactions) {
  const t = catalogue.totals.micro_interactions
  if (t.interactive !== microInteractive) fail(`catalogue: totals.micro_interactions.interactive ${t.interactive} != ${microInteractive}`)
  if (t.with_evidence !== microEvidence) fail(`catalogue: totals.micro_interactions.with_evidence ${t.with_evidence} != ${microEvidence}`)
} else if (catalogue) fail('catalogue: totals.micro_interactions missing (rebuild: node scripts/build-catalogue.mjs)')

// --- static a11y: sections/ + vanilla/ --------------------------------------
for (const p of libraryFiles) {
  const r = rel(p)
  if (!/\/(sections|vanilla)\//.test(r)) continue
  const text = readFileSync(p, 'utf8')
  for (const m of text.matchAll(/<img\b([^>]*?)(?:\/>|>)/gs)) {
    if (!/\balt\s*=/.test(m[1]) && !/:alt\s*=/.test(m[1])) fail(`${r}:${lineOf(text, m.index)}: a11y-img-alt: <img> without alt (use alt="" only for decorative media)`)
  }
  for (const tag of ['button', 'a']) {
    for (const m of text.matchAll(new RegExp(`<${tag}\\b([^>]*)>([\\s\\S]*?)</${tag}>`, 'g'))) {
      const [, attrs, inner] = m
      if (/aria-label|aria-labelledby|\btitle\s*=/.test(attrs)) continue
      const named = inner.replace(/<[^>]+>/g, ' ').replace(/\{[^}]*\}/g, ' EXPR ').trim()
      if (!named) fail(`${r}:${lineOf(text, m.index)}: a11y-name: <${tag}> has no accessible name (text, aria-label or aria-labelledby)`)
    }
    for (const m of text.matchAll(new RegExp(`<${tag}\\b([^>]*)/>`, 'g'))) {
      if (!/aria-label|aria-labelledby|\btitle\s*=/.test(m[1])) fail(`${r}:${lineOf(text, m.index)}: a11y-name: self-closing <${tag}/> has no accessible name`)
    }
  }
  // Label association for every form control (booking/menu included).
  const labelFors = new Set([...text.matchAll(/<label\b[^>]*\b(?:for|htmlFor)\s*=\s*(?:\{([^}]+)\}|"([^"]+)"|'([^']+)')/g)].map((m) => (m[1] || m[2] || m[3] || '').trim()))
  for (const m of text.matchAll(/<(input|textarea|select)\b([^>]*?)(?:\/>|>)/gs)) {
    const attrs = m[2]
    if (/aria-label|aria-labelledby/.test(attrs)) continue
    const idM = attrs.match(/\bid\s*=\s*(?:\{([^}]+)\}|"([^"]+)"|'([^']+)')/)
    const id = idM ? (idM[1] || idM[2] || idM[3] || '').trim() : ''
    const wrapped = /<label\b[^>]*>(?:(?!<\/label>)[\s\S])*$/.test(text.slice(0, m.index))
    if (!wrapped && !(id && labelFors.has(id))) fail(`${r}:${lineOf(text, m.index)}: a11y-label: <${m[1]}> has no associated <label> (for/htmlFor, wrapping label, or aria-label)`)
  }
  if (/(booking|menu)/i.test(r)) {
    for (const m of text.matchAll(/<fieldset\b[^>]*>([\s\S]*?)<\/fieldset>/g)) {
      if (!/<legend\b/.test(m[1])) fail(`${r}:${lineOf(text, m.index)}: a11y-label: booking/menu <fieldset> without <legend>`)
    }
  }
  if (r.includes('/vanilla/') && /<(button|a|input|select|textarea)\b/.test(text) && !/:focus-visible/.test(text)) {
    fail(`${r}:1: a11y-focus: interactive vanilla file has no :focus-visible style`)
  }
}

// Stale baseline entries: the gap was fixed — shrink the baseline.
for (const kind of ['reducedMotion', 'layoutTransition', 'microInteraction']) {
  for (const key of baseline[kind]) {
    if (!baselineSeen[kind].has(key)) warn(`${key}: baseline-stale: ${kind} entry no longer reproduces — delete it from verification/catalogue-baseline.json`)
  }
}

failures.sort(); warnings.sort()
if (!summaryOnly) for (const w of warnings) console.log(`WARN ${w}`)
else if (warnings.length) console.log(`check-catalogue: ${warnings.length} baselined/stale warning(s) — run without --summary to list (verification/catalogue-baseline.json)`)
for (const f of failures) console.log(`FAIL ${f}`)
if (failures.length) {
  console.log(`check-catalogue: FAIL (${failures.length} violation(s), ${components.length} components, ${FAMILIES.length} families)`)
  process.exit(1)
}
console.log(`check-catalogue: PASS (${components.length} components, ${FAMILIES.length} families, ${libraryFiles.length} library files, ${warnings.length} baselined warning(s), micro-interactions ${microEvidence}/${microInteractive} interactive entries with transition evidence)`)
