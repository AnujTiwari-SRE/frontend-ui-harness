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
// Per-element opt-out: data-micro-interaction="none" REQUIRES a reason —
// data-micro-reason="<at least 20 characters>" on the element, or an
// adjacent real comment `micro-interaction-none: <reason >= 20 chars>`.
// Any other data-micro-interaction value must name a registry family
// spec; an invalid value FAILs (even without --strict). Per-file opt-out:
// a real header comment `lint-ui-allow-micro: <reason >= 20 chars>`
// (first 5 lines) suppresses up to 5 findings in the file, reported; a
// mid-file allow comment covers its own/next line. A suppression inside
// a string, or a tag inside a comment/string, proves nothing
// (security group D). Hidden directories are scanned except .git;
// skipped/truncated/unreadable entries are reported.
import { existsSync, readFileSync, readdirSync, statSync, lstatSync, realpathSync } from 'node:fs'
import { extname, join, basename, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

// --- comment/string lexer (security group D) -------------------------------
// Evidence must be real code/markup, never text inside a comment or a
// string literal. maskCommentsAndStrings blanks comment (and optionally
// string/regex/template) spans in place — same length, newlines kept, so
// offsets and line numbers stay true — and reports the spans so callers
// can reject a match that starts inside a string while still reading
// legitimate attribute/specifier values from the comment-masked text.
// Heuristic, no AST: a quote only opens a string after an operator /
// keyword / attribute '=', so JSX-text apostrophes do not blank the file.
const LEX_STRING_KEYWORDS = new Set(['return', 'typeof', 'case', 'in', 'of', 'new',
  'delete', 'void', 'yield', 'await', 'from', 'import', 'export', 'throw']);
function lexPrevSignificant(text, i) {
  let j = i - 1;
  while (j >= 0 && /\s/.test(text[j])) j--;
  if (j < 0) return { ch: '', word: '' };
  let k = j;
  while (k >= 0 && /[A-Za-z_$]/.test(text[k])) k--;
  return { ch: text[j], word: text.slice(k + 1, j + 1) };
}
function lexOpensString(text, i) {
  const { ch, word } = lexPrevSignificant(text, i);
  if (!ch) return true;
  if (LEX_STRING_KEYWORDS.has(word)) return true;
  return '=({[,;:!&|?+-*%<>~^'.includes(ch);
}
export function maskCommentsAndStrings(text, { strings = true, lineComments = true } = {}) {
  const src = String(text || '');
  const out = src.split('');
  const stringSpans = [];
  const commentSpans = [];
  const blank = (a, b) => {
    for (let i = a; i < b && i < out.length; i++) if (out[i] !== '\n') out[i] = ' ';
  };
  // Stack frames: {type:'template'} or {type:'expr', depth} for ${...}.
  const stack = [];
  let i = 0;
  while (i < src.length) {
    const top = stack[stack.length - 1];
    if (top?.type === 'template') {
      if (src[i] === '\\') { i += 2; continue; }
      if (src[i] === '`') {
        top.segments.push([top.segStart, i + 1]);
        stringSpans.push({ start: top.start, end: i + 1, quote: '`', markup: top.markup });
        if (strings && !top.markup) for (const [a, b] of top.segments) blank(a, b);
        stack.pop(); i++; continue;
      }
      if (src[i] === '$' && src[i + 1] === '{') {
        // Keep ${...} as code; blank the template text around it later
        // by recording segments.
        top.segments.push([top.segStart, i]);
        stack.push({ type: 'expr', depth: 1 });
        i += 2; continue;
      }
      i++; continue;
    }
    const two = src.slice(i, i + 2);
    if (src.startsWith('<!--', i)) {
      const end = src.indexOf('-->', i + 4);
      const stop = end < 0 ? src.length : end + 3;
      commentSpans.push({ start: i, end: stop, text: src.slice(i, stop) });
      blank(i, stop); i = stop; continue;
    }
    if (two === '/*') {
      const end = src.indexOf('*/', i + 2);
      const stop = end < 0 ? src.length : end + 2;
      commentSpans.push({ start: i, end: stop, text: src.slice(i, stop) });
      blank(i, stop); i = stop; continue;
    }
    if (lineComments && two === '//' && lexPrevSignificant(src, i).ch !== ':') {
      let stop = src.indexOf('\n', i);
      if (stop < 0) stop = src.length;
      commentSpans.push({ start: i, end: stop, text: src.slice(i, stop) });
      blank(i, stop); i = stop; continue;
    }
    const ch = src[i];
    if (top?.type === 'expr') {
      if (ch === '{') top.depth++;
      else if (ch === '}') {
        top.depth--;
        if (top.depth === 0) {
          stack.pop();
          const tpl = stack[stack.length - 1];
          if (tpl?.type === 'template') tpl.segStart = i + 1;
          i++; continue;
        }
      }
    }
    if (ch === '`' && lexOpensString(src, i)) {
      // Angular inline templates (template: `...`) and Lit html`...`
      // are rendered markup, not string evidence: keep them unmasked.
      const markup = /(?:^|[\s{,])template\s*:\s*$/.test(src.slice(Math.max(0, i - 40), i))
        || /\bhtml\s*$/.test(src.slice(Math.max(0, i - 20), i));
      stack.push({ type: 'template', start: i, segStart: i, segments: [], markup });
      i++; continue;
    }
    if ((ch === '"' || ch === "'") && lexOpensString(src, i)) {
      let j = i + 1;
      while (j < src.length && src[j] !== ch && src[j] !== '\n') {
        if (src[j] === '\\') j++;
        j++;
      }
      const stop = Math.min(j + 1, src.length);
      stringSpans.push({ start: i, end: stop, quote: ch });
      if (strings) blank(i, stop);
      i = stop; continue;
    }
    if (ch === '/' && src[i - 1] !== '<' && lexOpensString(src, i)) { // '</' is a closing tag, never a regex
      // Regex literal (division has an operand before it, handled by
      // lexOpensString): blank it so /data-component="x"/ cannot fake.
      let j = i + 1;
      let inClass = false;
      let closed = false;
      while (j < src.length && src[j] !== '\n') {
        if (src[j] === '\\') { j += 2; continue; }
        if (src[j] === '[') inClass = true;
        else if (src[j] === ']') inClass = false;
        else if (src[j] === '/' && !inClass) { closed = true; break; }
        j++;
      }
      if (closed) {
        stringSpans.push({ start: i, end: j + 1, quote: '/' });
        if (strings) blank(i, j + 1);
        i = j + 1; continue;
      }
    }
    i++;
  }
  for (const frame of stack) {
    if (frame.type !== 'template') continue;
    frame.segments.push([frame.segStart, src.length]);
    stringSpans.push({ start: frame.start, end: src.length, quote: '`', markup: frame.markup });
    if (strings && !frame.markup) for (const [a, b] of frame.segments) blank(a, b);
  }
  return { masked: out.join(''), stringSpans, commentSpans };
}
export function lexedText(text) {
  const full = maskCommentsAndStrings(text, { strings: true });
  const code = maskCommentsAndStrings(text, { strings: false });
  return {
    text: String(text || ''),
    code: code.masked,          // comments blanked, strings kept
    masked: full.masked,        // comments + strings blanked
    stringSpans: full.stringSpans,
    commentSpans: full.commentSpans,
    insideString: (index) => full.stringSpans.some((s) => !s.markup && index >= s.start && index < s.end),
  };
}

const MICRO_SPECS = new Set(['button', 'toggle-switch', 'menu', 'tabs',
  'accordion', 'dialog-sheet', 'toast', 'input', 'card-press', 'nav',
  'table-row', 'slider', 'checkbox-radio', 'tooltip', 'pagination', 'list',
  'value-change', 'page-transition'])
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
  const lex = lexedText(text)
  const lineOf = (i) => text.slice(0, i).split('\n').length
  // Allow-micro suppressions: real comments only, reason >= 20 chars.
  const suppressions = []
  const invalidSuppressions = []
  for (const comment of lex.commentSpans) {
    const commentLine = lineOf(comment.start)
    comment.text.split('\n').forEach((rawLine, li) => {
      const at = rawLine.indexOf('lint-ui-allow-micro')
      if (at < 0) return
      const m = rawLine.slice(at).match(/^lint-ui-allow-micro\s*(?::|—|--|-)\s*(.*?)(?:\*\/|-->)?\s*$/)
      const reason = (m?.[1] || '').trim()
      if (reason.length < 20) {
        invalidSuppressions.push({
          file, line: commentLine + li, severity: 'fail',
          message: 'micro-interaction: lint-ui-allow-micro suppression has a reason under 20 characters ("' + reason + '"); waives nothing',
        })
      } else {
        suppressions.push({ line: commentLine + li, header: commentLine + li <= 5, reason, used: 0 })
      }
    })
  }
  const styleText = [...lex.code.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)]
    .filter((m) => !lex.insideString(m.index)).map((m) => m[1]).join('\n')
  const styled = transitionClasses(lex.masked + '\n' + styleText)
  const rawFindings = []
  for (const m of lex.code.matchAll(TAG_RE)) {
    if (lex.insideString(m.index)) continue
    const chunk = tagChunk(lex.code, m.index)
    const line = lineOf(m.index)
    // data-micro-interaction value validation (any element carrying it).
    const microAttr = chunk.match(/data-micro-interaction\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*["']([^"']*)["']\s*\})/)
    if (microAttr) {
      const value = (microAttr[1] ?? microAttr[2] ?? microAttr[3] ?? '').trim()
      if (value === 'none') {
        const reasonAttr = chunk.match(/data-micro(?:-interaction)?-reason\s*=\s*(?:"([^"]*)"|'([^']*)')/)
        const attrReason = (reasonAttr?.[1] ?? reasonAttr?.[2] ?? '').trim()
        const commentReason = lex.commentSpans.some((c) => {
          const cLine = lineOf(c.start)
          if (cLine !== line && cLine !== line - 1) return false
          const mm = c.text.match(/micro-interaction-none\s*(?::|—|--|-)\s*([^\n]*?)(?:\*\/|-->)?\s*$/m)
          return mm && mm[1].trim().length >= 20
        })
        if (attrReason.length < 20 && !commentReason) {
          rawFindings.push({
            file, line, tag: m[1], severity: 'fail',
            message: 'micro-interaction: data-micro-interaction="none" without a reason — add data-micro-reason="<at least 20 characters>" or an adjacent /* micro-interaction-none: <reason> */ comment; an unreasoned opt-out is a bug',
          })
        }
        continue
      }
      if (!MICRO_SPECS.has(value)) {
        rawFindings.push({
          file, line, tag: m[1], severity: 'fail',
          message: 'micro-interaction: data-micro-interaction="' + value + '" is not a registry family spec (' + [...MICRO_SPECS].join('|') + '|none) — name the family spec from core/micro-interactions.json or remove the attribute',
        })
        continue
      }
      continue // valid spec reference
    }
    const interactive = NATIVE_INTERACTIVE.has(m[1]) || INTERACTIVE_ATTRS.test(chunk)
    if (!interactive) continue
    if (SPEC_EVIDENCE.test(chunk)) continue
    // Variant-class primitives: className={cn(buttonVariants(...))} or a
    // {...props} spread whose transition lives in the cva definition above.
    if (/\w*[Vv]ariants\s*\(/.test(chunk) && /\btransition(?:-|\[|\s|:)/.test(lex.code)) continue
    if (/\{\.\.\.props\}/.test(chunk) && /\btransition(?:-|\[|\s|:)/.test(lex.code)) continue
    const classes = (chunk.match(/class(?:Name)?\s*=\s*(?:\{`([^`]*)`|"([^"]*)"|'([^']*)')/) || [])
      .slice(1).find(Boolean) || ''
    if (classes.split(/\s+/).some((c) => styled.has(c))) continue
    rawFindings.push({
      file, line, tag: m[1],
      message: `micro-interaction: <${m[1]}> has no transition/press feedback or data-micro-interaction spec reference — apply its family spec from core/micro-interactions.json (default layer)`,
    })
  }
  let suppressed = 0
  for (const finding of rawFindings) {
    // Invalid-value / unreasoned-none findings are not suppressible.
    const cover = finding.severity === 'fail' ? null : suppressions.find((sup) =>
      suppressed < 5 && sup.used < 5 && (sup.header || sup.line === finding.line || sup.line === finding.line - 1))
    if (cover) { cover.used++; suppressed++; continue }
    findings.push(finding)
  }
  findings.push(...invalidSuppressions)
  findings.suppressions = {
    used: suppressed, cap: 5,
    invalid: invalidSuppressions.length,
    reasons: suppressions.filter((x) => x.used).map((x) => x.reason),
  }
  return findings
}

const MAX_FILES = 5000
const MAX_BYTES = 1000000
const SKIP_DIRS = new Set(['.git', 'node_modules', '.next', 'dist', 'build',
  'out', 'coverage', 'vendor', '.verify-artifacts'])
const scan = { skipped: [], skippedCount: 0, truncated: false, unreadable: [] }
const noteSkipped = (path, why) => {
  scan.skippedCount++
  if (scan.skipped.length < 50) scan.skipped.push({ path, why })
}
const visitedDirs = new Set()
function collect(target, out, rootReal) {
  if (out.length >= MAX_FILES) { scan.truncated = true; return }
  let lst
  try { lst = lstatSync(target) } catch (e) {
    scan.unreadable.push({ path: target, error: e.message })
    return
  }
  if (lst.isSymbolicLink()) {
    let real
    try { real = realpathSync(target) } catch { noteSkipped(target, 'broken symlink'); return }
    const rel = relative(rootReal, real)
    if (rel.startsWith('..' + sep) || rel === '..') {
      noteSkipped(target, 'symlink escapes scan root')
      return
    }
  }
  const st = statSync(target)
  if (st.isDirectory()) {
    let realDir
    try { realDir = realpathSync(target) } catch { realDir = resolve(target) }
    if (visitedDirs.has(realDir)) { noteSkipped(target, 'directory cycle'); return }
    visitedDirs.add(realDir)
    let entries
    try { entries = readdirSync(target).sort() } catch (e) {
      scan.unreadable.push({ path: target, error: e.message })
      return
    }
    for (const name of entries) {
      const child = join(target, name)
      let childStat
      try { childStat = lstatSync(child) } catch { continue }
      if (childStat.isDirectory() && SKIP_DIRS.has(name)) {
        noteSkipped(child, 'skipped directory')
        continue
      }
      // Hidden files/directories ARE scanned (except .git, in SKIP_DIRS).
      collect(child, out, rootReal)
      if (out.length >= MAX_FILES) { scan.truncated = true; return }
    }
  } else if (CODE_EXT.has(extname(target))) {
    if (st.size > MAX_BYTES) { noteSkipped(target, 'over ' + MAX_BYTES + ' bytes'); return }
    out.push(target)
  }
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
  for (const t of targets) {
    if (!existsSync(t)) {
      console.error('check-micro-interactions: target not found: ' + t)
      process.exit(2)
    }
  }
  const files = []
  for (const t of targets) {
    let rootReal
    try { rootReal = realpathSync(t) } catch { rootReal = resolve(t) }
    collect(t, files, rootReal)
  }
  const findings = []
  let suppressed = 0
  for (const f of files) {
    let text
    try { text = readFileSync(f, 'utf8') } catch (e) {
      scan.unreadable.push({ path: f, error: e.message })
      continue
    }
    const found = scanMicroInteractions(text, f)
    suppressed += found.suppressions?.used || 0
    findings.push(...found)
  }
  const hardFailures = findings.filter((f) => f.severity === 'fail')
  for (const f of findings) {
    console.log(`${strict || f.severity === 'fail' ? 'FAIL' : 'WARN'} ${f.file}:${f.line}: ${f.message}`)
  }
  if (scan.truncated) console.log(`WARN scan truncated at ${MAX_FILES} files — files beyond the cap were not checked`)
  for (const u of scan.unreadable) console.log(`WARN scan unreadable: ${u.path} (${u.error}) — not checked`)
  const scanNote = (scan.skippedCount || scan.truncated || suppressed)
    ? ` [scan skipped ${scan.skippedCount}${scan.truncated ? ', truncated' : ''}; suppressions used ${suppressed}]`
    : ''
  if (hardFailures.length || (findings.length && strict)) {
    console.log(`check-micro-interactions: FAIL (${findings.length} finding(s), ${hardFailures.length} hard failure(s), ${files.length} files)${scanNote}`)
    process.exit(1)
  }
  console.log(`check-micro-interactions: PASS (${files.length} files, ${findings.length} warning(s)${findings.length ? ' — rerun with --strict to gate' : ''})${scanNote}`)
}
