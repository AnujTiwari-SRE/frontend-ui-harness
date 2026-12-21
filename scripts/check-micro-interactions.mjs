#!/usr/bin/env node
// check-micro-interactions.mjs — tag-level lint for the micro-interaction
// DEFAULT LAYER (v20.8.0 B2, docs/MICRO-INTERACTIONS.md).
//
// Usage: node scripts/check-micro-interactions.mjs [--strict] <file-or-dir>...
// Exit: 0 pass (warnings listed) · 1 violations with --strict.
//
// Detectable scope, stated honestly: an interactive opening tag (button, a,
// input, select, textarea, role=button/tab/switch/menuitem/checkbox/radio,
// or any element with onClick/cursor-pointer) whose own attribute chunk
// carries no transition / active: press feedback / motion props /
// data-micro-interaction spec reference. Motion supplied by a primitive
// component (<Button>, <Tabs>) is invisible here and correctly not flagged —
// only raw interactive elements are. A shared stylesheet class also counts
// when the class is defined with a transition in the same file (vanilla).
// Per-element opt-out: data-micro-interaction="none" with the reason in a
// nearby comment. Per-file opt-out: lint-ui-allow-micro.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const CODE_EXT = new Set(['.tsx', '.ts', '.jsx', '.js', '.html', '.vue', '.svelte', '.astro'])
const TAG_RE = /<(button|a|input|select|textarea|div|span|li|tr|article|section)\b/g
const INTERACTIVE_ATTRS = /onClick|on:click|@click|cursor-pointer|role="(?:button|tab|switch|menuitem|checkbox|radio|link)"/
const NATIVE_INTERACTIVE = new Set(['button', 'a', 'input', 'select', 'textarea'])
const SPEC_EVIDENCE = /\btransition(?:-|\[|\s|:)|active:|whileTap|whileHover|motion\.|animate-|data-micro-interaction|onPointerDown|onMouseDown/

// Opening-tag chunk: from `<tag` to its closing `>`, skipping `>` inside
// JSX braces and quoted strings (arrow functions in handlers included).
function tagChunk(text, start) {
  let depth = 0
  let quote = null
  for (let i = start; i < text.length; i++) {
    const ch = text[i]
    if (quote) { if (ch === quote) quote = null; continue }
    if (ch === '"' || ch === "'" || ch === '`') quote = ch
    else if (ch === '{') depth++
    else if (ch === '}') depth = Math.max(0, depth - 1)
    else if (ch === '>' && depth === 0) return text.slice(start, i + 1)
  }
  return text.slice(start)
}

// Classes defined in-file with a transition (vanilla <style> / CSS-in-JS
// strings): `.btn{...transition:...}` makes class="btn" spec-carrying.
function transitionClasses(text) {
  const out = new Set()
  for (const m of text.matchAll(/\.([a-zA-Z][\w-]*)\s*(?::[a-z-]+(?:\([^)]*\))?\s*)?\{([^}]*)\}/g))
    if (/transition\s*:/.test(m[2])) out.add(m[1])
  return out
}

export function scanMicroInteractions(text, file = '<input>') {
  const findings = []
  if (/lint-ui-allow-micro/.test(text)) return findings
  const styled = transitionClasses(text)
  const lineOf = (i) => text.slice(0, i).split('\n').length
  for (const m of text.matchAll(TAG_RE)) {
    const chunk = tagChunk(text, m.index)
    const interactive = NATIVE_INTERACTIVE.has(m[1]) || INTERACTIVE_ATTRS.test(chunk)
    if (!interactive) continue
    if (/data-micro-interaction="none"/.test(chunk)) continue
    if (SPEC_EVIDENCE.test(chunk)) continue
    // Variant-class primitives: className={cn(buttonVariants(...))} or a
    // {...props} spread whose transition lives in the cva definition above.
    if (/\w*[Vv]ariants\s*\(/.test(chunk) && /\btransition(?:-|\[|\s|:)/.test(text)) continue
    if (/\{\.\.\.props\}/.test(chunk) && /\btransition(?:-|\[|\s|:)/.test(text)) continue
    const classes = (chunk.match(/class(?:Name)?\s*=\s*(?:\{`([^`]*)`|"([^"]*)"|'([^']*)')/) || [])
      .slice(1).find(Boolean) || ''
    if (classes.split(/\s+/).some((c) => styled.has(c))) continue
    findings.push({
      file, line: lineOf(m.index), tag: m[1],
      message: `micro-interaction: <${m[1]}> has no transition/press feedback or data-micro-interaction spec reference — apply its family spec from core/micro-interactions.json (default layer)`,
    })
  }
  return findings
}

function collect(target, out) {
  if (!existsSync(target)) return
  if (statSync(target).isDirectory()) {
    for (const name of readdirSync(target).sort()) {
      if (name === 'node_modules' || name === '.next' || name === 'dist') continue
      collect(join(target, name), out)
    }
  } else if (CODE_EXT.has(extname(target))) out.push(target)
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]
if (isMain) {
  const args = process.argv.slice(2)
  const strict = args.includes('--strict')
  const targets = args.filter((a) => a !== '--strict')
  if (!targets.length) {
    console.error('usage: node scripts/check-micro-interactions.mjs [--strict] <file-or-dir>...')
    process.exit(2)
  }
  const files = []
  for (const t of targets) collect(t, files)
  const findings = files.flatMap((f) => scanMicroInteractions(readFileSync(f, 'utf8'), f))
  for (const f of findings) console.log(`${strict ? 'FAIL' : 'WARN'} ${f.file}:${f.line}: ${f.message}`)
  if (findings.length && strict) {
    console.log(`check-micro-interactions: FAIL (${findings.length} interactive element(s) without micro-interaction spec/transition, ${files.length} files)`)
    process.exit(1)
  }
  console.log(`check-micro-interactions: PASS (${files.length} files, ${findings.length} warning(s)${findings.length ? ' — rerun with --strict to gate' : ''})`)
}
