// micro-interactions.mjs — classifier + registry validation for the
// micro-interaction DEFAULT LAYER (v20.8.0 workstream B2).
//
// Registry: core/micro-interactions.json — one spec per interactive family
// (press / hover / focus / state_change + touch + reduced-motion + Expo
// Reanimated/haptics mapping). build-catalogue.mjs stamps every interactive
// catalogue entry with micro_interaction {spec, also?, evidence};
// check-catalogue.mjs validates the registry and the references, FAILs new
// or micro-interactions entries without a spec/evidence, and WARNs (ratchet
// baseline) on legacy interactive entries with no detectable transition.
//
// "Evidence" is deliberately narrow and honest: a transition/animation/
// motion construct detectable in the file itself. A spec reference without
// evidence means "this family spec is the declared contract for this entry",
// not "the file already implements it" — the ratchet count is that gap.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export const MICRO_FAMILIES = [
  'button', 'toggle-switch', 'menu', 'tabs', 'accordion', 'dialog-sheet',
  'toast', 'input', 'card-press', 'nav', 'table-row', 'slider',
  'checkbox-radio', 'tooltip', 'pagination', 'list', 'value-change',
  'page-transition',
]

export const DURATION_TOKENS = {
  '--duration-instant': 75, '--duration-fast': 150, '--duration-normal': 250,
  '--duration-slow': 450, '--duration-cinematic': 800,
}
export const EASING_TOKENS = ['--ease-out', '--ease-in-out', '--ease-snappy', '--ease-spring']
// Perf budget: movement is transform/opacity; colour/border/clip-path/filter
// are paint-cheap state tints. Layout properties are never animated.
export const ANIMATED_PROPERTIES = [
  'transform', 'opacity', 'clip-path', 'filter',
  'color', 'background-color', 'border-color',
]
const LAYOUT_PROPERTIES = [
  'width', 'height', 'top', 'left', 'right', 'bottom', 'inset',
  'margin', 'padding', 'font-size', 'letter-spacing', 'transition-all',
]

// Interactive signals: a real control, a click/pointer handler, a pointer
// cursor, or hover affordance. Hover counts because card-press/nav specs
// govern hover-only surfaces too (their touch equivalent is in the spec).
export const INTERACTIVE_RE =
  /<button\b|<a\s|onClick|on:click|@click|onPointerDown|onMouseEnter|role="(?:button|tab|menu|menuitem|switch|checkbox|radio|slider|option|link|tablist)"|<input\b|<select\b|<textarea\b|cursor-pointer|tabIndex|tabindex=|hover:|group-hover|addEventListener\(\s*['"](?:click|pointerdown|keydown)['"]/

// Transition/spec evidence in-file. `data-micro-interaction` is the explicit
// spec-reference attribute a build may stamp when the motion lives in a
// shared stylesheet/primitive the file itself does not repeat.
export const EVIDENCE_RE =
  /\btransition(?:-|\[|\s|:)|motion\.|animate-|@keyframes|animation\s*:|active:scale|whileTap|whileHover|requestAnimationFrame|data-micro-interaction/

export function loadRegistry(kitRoot) {
  const path = join(kitRoot, 'core', 'micro-interactions.json')
  return { path, registry: JSON.parse(readFileSync(path, 'utf8')) }
}

// Structural validation of the registry. Returns a list of error strings
// (empty = valid). Used by check-catalogue (FAIL) and the test suite.
export function validateRegistry(registry) {
  const errors = []
  if (!registry || typeof registry !== 'object') return ['registry is not an object']
  if (!/^\d+\.\d+\.\d+$/.test(registry.version || '')) errors.push(`version "${registry.version}" is not semver`)
  const families = registry.families || {}
  for (const id of MICRO_FAMILIES) if (!families[id]) errors.push(`family "${id}" missing from registry`)
  for (const id of Object.keys(families)) if (!MICRO_FAMILIES.includes(id)) errors.push(`family "${id}" is not a known micro-interaction family`)
  const springs = (registry.tokens && registry.tokens.springs) || {}
  for (const [name, s] of Object.entries(springs)) {
    if (!s || !['stiffness', 'damping', 'mass'].every((k) => typeof s[k] === 'number' && s[k] > 0))
      errors.push(`tokens.springs.${name} must be {stiffness, damping, mass} positive numbers`)
  }
  for (const [id, fam] of Object.entries(families)) {
    const at = `families.${id}`
    if (!fam.label) errors.push(`${at}.label missing`)
    if (!['css', 'motion', 'raf', 'waapi'].includes(fam.owner)) errors.push(`${at}.owner "${fam.owner}" not in [css, motion, raf, waapi]`)
    for (const phase of ['press', 'hover', 'focus', 'state_change']) {
      const p = fam[phase]
      if (!p || typeof p !== 'object') { errors.push(`${at}.${phase} missing`); continue }
      if (!p.effect) errors.push(`${at}.${phase}.effect missing`)
      if (!(p.duration_token in DURATION_TOKENS)) errors.push(`${at}.${phase}.duration_token "${p.duration_token}" is not a kit duration token`)
      else if (p.duration_ms !== DURATION_TOKENS[p.duration_token])
        errors.push(`${at}.${phase}.duration_ms ${p.duration_ms} != token value ${DURATION_TOKENS[p.duration_token]}`)
      if (!EASING_TOKENS.includes(p.easing_token)) errors.push(`${at}.${phase}.easing_token "${p.easing_token}" is not a kit easing token`)
      if (p.spring !== null) {
        const s = p.spring || {}
        if (!springs[s.name]) errors.push(`${at}.${phase}.spring.name "${s.name}" is not a named spring in tokens.springs`)
        else if (['stiffness', 'damping', 'mass'].some((k) => s[k] !== springs[s.name][k]))
          errors.push(`${at}.${phase}.spring values drift from tokens.springs.${s.name}`)
      }
      if (!Array.isArray(p.properties) || !p.properties.length) errors.push(`${at}.${phase}.properties must be a non-empty array`)
      else for (const prop of p.properties) {
        if (LAYOUT_PROPERTIES.includes(prop)) errors.push(`${at}.${phase}.properties animates layout property "${prop}" — transform/opacity only (perf budget)`)
        else if (!ANIMATED_PROPERTIES.includes(prop)) errors.push(`${at}.${phase}.properties "${prop}" is outside the GPU/paint allowlist [${ANIMATED_PROPERTIES.join(', ')}]`)
      }
    }
    // Touch equivalent must exist and must not be hover in disguise.
    if (!fam.touch || typeof fam.touch !== 'string') errors.push(`${at}.touch equivalent missing (no hover-only feedback)`)
    if (!fam.reduced_motion || typeof fam.reduced_motion !== 'string') errors.push(`${at}.reduced_motion fallback missing`)
    const expo = fam.expo || {}
    for (const k of ['reanimated', 'haptics', 'gesture'])
      if (!expo[k] || typeof expo[k] !== 'string') errors.push(`${at}.expo.${k} mapping missing (Expo/Reanimated + haptics per family)`)
  }
  const budget = registry.perf_budget || {}
  for (const prop of budget.animated_properties || [])
    if (!ANIMATED_PROPERTIES.includes(prop)) errors.push(`perf_budget.animated_properties "${prop}" is outside the allowlist`)
  return errors
}

// --- classification ---------------------------------------------------------
// Primary family by strongest signal: component name, then ARIA/input
// content, then catalogue family hint, then button (the generic pressable).
// `also` collects the other families the file demonstrably contains, so a
// section with tabs + inputs records both contracts. Deterministic.
const NAME_RULES = [
  [/tooltip/, 'tooltip'],
  [/toast|snackbar/, 'toast'],
  [/pagetransition|transitionveil|routeveil/, 'page-transition'],
  [/numbermorph|numberticker|animatednumber|statscounter|countup/, 'value-change'],
  [/staggered|reveal-list|reveallist/, 'list'],
  [/checkbox|radio/, 'checkbox-radio'],
  [/toggle|switch/, 'toggle-switch'],
  [/tabs|segmented/, 'tabs'],
  [/accordion|disclosure|collapsible|faq/, 'accordion'],
  [/dialog|modal|sheet|drawer/, 'dialog-sheet'],
  [/slider|range|knob|compareslider|beforeafter/, 'slider'],
  [/pagination|pager|stepper|carousel/, 'pagination'],
  [/datatable|table|ledger/, 'table-row'],
  [/commandpalette|commandmenu|commandsearch|dropdown|contextmenu|popover|menu/, 'menu'],
  [/input|textarea|masked|otp|datepicker|date-picker|searchfield|searchbar/, 'input'],
  [/navbar|topnav|appnav|sidebar|dock|breadcrumb|header|footer|navigation|navmenu|megamenu/, 'nav'],
  [/holdtoconfirm|ripplepress|magnetic.*button|button|cta|press/, 'button'],
  [/card|bento|tile|gallery|grid/, 'card-press'],
  [/list|feed|timeline|activity/, 'list'],
]
// (?<!\[) keeps shared vanilla CSS boilerplate selectors like
// .switch[aria-checked="true"] from classifying every twin as a toggle.
const CONTENT_RULES = [
  [/(?<!\[)role="tooltip"/, 'tooltip'],
  [/(?<!\[)role="(?:tab|tablist)"/, 'tabs'],
  [/(?<!\[)role="switch"|(?<!\[)aria-checked\s*=/, 'toggle-switch'],
  [/(?<!\[)type="checkbox"|(?<!\[)type="radio"|(?<!\[)role="(?:checkbox|radio)"/, 'checkbox-radio'],
  [/(?<!\[)type="range"|(?<!\[)role="slider"/, 'slider'],
  [/(?<!\[)role="(?:dialog|alertdialog)"/, 'dialog-sheet'],
  [/(?<!\[)role="(?:menu|menuitem|listbox)"/, 'menu'],
  [/(?<!\[)aria-expanded\s*=/, 'accordion'],
  [/<table\b|(?<!\[)role="grid"/, 'table-row'],
  [/<input\b|<select\b|<textarea\b/, 'input'],
  [/<nav\b|(?<!\[)role="navigation"/, 'nav'],
]
const FAMILY_HINTS = {
  nav: 'nav', footer: 'nav', sticky: 'nav', announcement: 'toast',
  faq: 'accordion', booking: 'input',
  comparison: 'table-row', gallery: 'card-press', menu: 'list',
  'before-after': 'slider', testimonials: 'card-press', product: 'card-press',
  cta: 'button', hero: 'button', stats: 'value-change',
}

const squash = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

// classifyMicroInteraction(text, {name, family, force}) ->
//   null when the file shows no interactive signal (and force is unset), else
//   {spec, also?: string[], evidence: 'transition'|'none'}
// `force` is for micro-interactions source entries whose motion is the point
// even when no control is present (number morph, reveal list, veil).
export function classifyMicroInteraction(text, { name = '', family = '', force = false } = {}) {
  const interactive = INTERACTIVE_RE.test(text)
  if (!interactive && !force) return null
  const flat = squash(name)
  const found = []
  const push = (id) => { if (id && !found.includes(id)) found.push(id) }
  for (const [re, id] of NAME_RULES) if (re.test(flat)) push(id)
  const namePrimary = found[0]
  for (const [re, id] of CONTENT_RULES) if (re.test(text)) push(id)
  if (!found.length) push(FAMILY_HINTS[family])
  if (!found.length) push('button')
  // A name match is the component's identity; content rules only add `also`.
  const spec = namePrimary || found[0]
  const also = found.filter((id) => id !== spec).slice(0, 4)
  return {
    spec,
    ...(also.length ? { also } : {}),
    evidence: EVIDENCE_RE.test(text) ? 'transition' : 'none',
  }
}
