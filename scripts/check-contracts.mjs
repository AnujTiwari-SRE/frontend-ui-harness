#!/usr/bin/env node
// check-contracts.mjs — v20.5 static contract gate (Blueprints 33/34/35/36)
// + v20.6.1 theme-button default law (below).
// One zero-dependency Node checker for the editor/agent hygiene, motion
// choreography, real-3D and AI_RULES contracts. lint-ui.sh/.ps1 delegate
// here (catalogue-gate precedent) instead of growing grep twins.
//
//   node scripts/check-contracts.mjs <dir> [--json]
//
// Exit 1 on any violation, 0 clean (warnings allowed), 2 usage/IO.
// Rules (all heuristic, file-level, no AST — limits documented per rule):
//
// dynamic-class — a Tailwind class built by interpolation inside a
//   className/class template literal: a ${...} touching class-name
//   characters on either side (`bg-${tone}-500`, `${size}rem`-style
//   suffixes), or string concatenation of a partial class
//   ('bg-' + tone). Interpolating whole static class names is fine
//   (`${active ? 'bg-primary' : 'bg-muted'}` — the scanner can see
//   them). Limit: only className/class attributes are inspected;
//   classes assembled in variables/cn() calls elsewhere are not seen.
//
// unreverted-gsap — gsap/ScrollTrigger used inside useEffect/
//   useLayoutEffect with no cleanup evidence in the file, or a
//   gsap.context() that is never reverted. Evidence accepted:
//   useGSAP(...) (@gsap/react auto-reverts), any .revert() call
//   (ctx/mm cleanup), or a returned cleanup calling .kill()/.revert().
//   Limit: file-level heuristic — cleanup living in a custom hook in
//   another file false-positives; prefer useGSAP, or suppress (below).
//
// canvas-isolation — <Canvas> imported from @react-three/fiber or used
//   inside a *Scene file (basename *Scene.tsx/jsx/ts/js, or any file
//   under a scenes/ directory). Canvas belongs to the ProductStage
//   wrapper (poster + Suspense fallback + reduced-motion gate + lazy
//   mount); scene files hold scene content only, so they stay
//   editor/Triplex-loadable and the page survives without WebGL.
//
// scene-fallback — a 3D *Scene file (imports three/@react-three/*)
//   with no wrapper fallback marker: neither a poster/fallback marker
//   in the scene file itself nor a sibling file that imports the scene
//   and carries poster/fallback/Suspense markup.
//
// missing-fallback / missing-reduced-motion — Spline/R3F usage
//   (<spline-viewer>, @splinetool/react-spline, <Spline>, <Canvas>,
//   @react-three/fiber import) without BOTH a poster/fallback marker
//   and reduced-motion handling (prefers-reduced-motion /
//   useReducedMotion / matchMedia) in the same file or in a sibling
//   wrapper that imports it. Poster-first is the contract: the page is
//   complete with the scene runtime absent, blocked or removed, and
//   reduced-motion users get the poster (Spline study, 2026-12-16).
//
// ai-rules-length / ai-rules-drift — AI_RULES.md must stay under 120 lines
//   and carry the emit-ai-rules.mjs source-sha256 header matching
//   sha256(briefBytes + NUL + tokensBytes) of the brief + tokens.css
//   found beside it (design-brief.json|enhance-brief.json and
//   tokens.css|src/tokens.css|app/tokens.css). The BODY is verified by
//   regenerating with emit-ai-rules.mjs --check and comparing — a copied
//   header over a hand-edited body is drift (security group D). Missing
//   inputs beside a project-shaped target FAIL; beside a lone AI_RULES.md
//   they warn (unverifiable here), never a silent pass.
//
// theme-* (v20.6.1, theme-button default law) — every project-shaped
// target (entry file: index.html/app.html/App.*/app/layout/__root/
// +layout.svelte/layouts/*.astro/app.component.ts, or a brief beside
// source files) ships a VISIBLE light/dark toggle by default. Brief
// theme{mode,default_theme,rationale} is read when present; absent
// theme (or absent brief) defaults to toggle-required. Evidence, not
// marker-only: a data-theme-toggle tag with aria-label + aria-pressed,
// a click handler, a real flip (.dark class / data-theme), localStorage
// persistence, prefers-color-scheme system respect, a pre-paint FOUC
// script in the head/layout file, and paired light+dark --background
// tokens. next-themes (setTheme) counts as flip+persist+system.
// Opt-out is ONLY brief theme{mode:"single-explicit",rationale:"..."}
// (explicit user instruction / single-theme art piece); without a
// rationale it fails, and theme rules ignore check-contracts-allow
// suppression — the brief is the only audited exit. Limits: project-
// wide heuristic evidence (handler/flip may live in a theme module);
// no head/layout file or no token CSS in the target = warning
// (unverifiable here, run at project root), never a silent pass.
// Library/component-only targets (no entry, no brief) are out of scope.
//
// Suppression (audited, never silent; security group D): a REAL comment
//   check-contracts-allow: <rule> — <reason of at least 20 characters>
// downgrades exactly ONE violation of that rule (same line, next line,
// or one anywhere for a header comment in the first 5 lines) to a
// warning naming the reason. Cap 5 per file; invalid/excess suppressions
// are reported and waive nothing; a suppression inside a string is not
// a suppression. Marker evidence is read with comments/strings masked:
// a theme toggle, fallback marker or cleanup inside a comment or string
// literal proves nothing. Hidden directories are scanned except .git;
// skipped/truncated/unreadable scan entries are reported (JSON `scan`).

import { readFileSync, readdirSync, statSync, existsSync, lstatSync, realpathSync } from 'node:fs';
import { join, basename, dirname, relative, resolve, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const json = args.includes('--json');
const targets = args.filter((a) => !a.startsWith('--'));
if (targets.length !== 1) {
  console.error('usage: node scripts/check-contracts.mjs <dir> [--json]');
  process.exit(2);
}
const root = resolve(targets[0]);
let rootStat;
try {
  rootStat = statSync(root);
} catch (e) {
  console.error(`check-contracts: cannot read target: ${e.message}`);
  process.exit(2);
}

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'out',
  '.next', '.turbo', 'coverage', '.verify-artifacts', 'vendor', 'memory']);
const SOURCE_EXT = /\.(tsx?|jsx?|mjs|cjs|vue|svelte|astro|html?)$/i;
const MAX_FILES = 5000;
const MAX_BYTES = 1000000;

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


const files = []; // {path, rel, text, lex, suppressions}
const cssFiles = []; // token-pairing evidence for the theme rule
const scan = { skipped: [], skippedCount: 0, truncated: false, unreadable: [] };
const noteSkipped = (path, why) => {
  scan.skippedCount++;
  if (scan.skipped.length < 50) {
    scan.skipped.push({ path: rootStat.isDirectory() ? relative(root, path) : basename(path), why });
  }
};
const rootReal = (() => { try { return realpathSync(root); } catch { return root; } })();
const visitedDirs = new Set();
function collect(path) {
  if (files.length + cssFiles.length >= MAX_FILES) { scan.truncated = true; return; }
  let lst;
  try { lst = lstatSync(path); } catch (e) {
    scan.unreadable.push({ path: basename(path), error: e.message });
    return;
  }
  if (lst.isSymbolicLink()) {
    let real;
    try { real = realpathSync(path); } catch { noteSkipped(path, 'broken symlink'); return; }
    const rel = relative(rootReal, real);
    if (rel.startsWith('..' + sep) || rel === '..') {
      noteSkipped(path, 'symlink escapes scan root');
      return;
    }
  }
  let st;
  try { st = statSync(path); } catch (e) {
    scan.unreadable.push({ path: basename(path), error: e.message });
    return;
  }
  if (st.isDirectory()) {
    let realDir;
    try { realDir = realpathSync(path); } catch { realDir = resolve(path); }
    if (visitedDirs.has(realDir)) { noteSkipped(path, 'directory cycle'); return; }
    visitedDirs.add(realDir);
    let entries = [];
    try { entries = readdirSync(path, { withFileTypes: true }); }
    catch (e) { scan.unreadable.push({ path: relative(root, path), error: e.message }); return; }
    for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      const child = join(path, e.name);
      if (e.isDirectory() && SKIP_DIRS.has(e.name)) { noteSkipped(child, 'skipped directory'); continue; }
      // Harness tooling copies at a scaffolded project root are not build
      // evidence (their source mentions the patterns they check for).
      if (e.isDirectory() && resolve(path) === root && ['scripts', 'verification'].includes(e.name)) {
        noteSkipped(child, 'harness tooling copy');
        continue;
      }
      // Hidden files/directories ARE scanned (except .git, in SKIP_DIRS):
      // a violation does not become invisible by dot-prefixing its folder.
      collect(child);
      if (files.length + cssFiles.length >= MAX_FILES) { scan.truncated = true; return; }
    }
  } else if (SOURCE_EXT.test(path) || basename(path) === 'AI_RULES.md' || /\.css$/i.test(path)) {
    if (st.size > MAX_BYTES) { noteSkipped(path, 'over ' + MAX_BYTES + ' bytes'); return; }
    try {
      const text = readFileSync(path, 'utf8');
      const entry = {
        path,
        rel: rootStat.isDirectory() ? relative(root, path) : basename(path),
        text,
        lex: lexedText(text),
      };
      if (/\.css$/i.test(path)) cssFiles.push(entry);
      else files.push(entry);
    } catch (e) {
      scan.unreadable.push({ path: basename(path), error: e.message });
    }
  }
}
collect(root);

const violations = [];
const warnings = [];
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

// --- suppressions (security group D) ---------------------------------------
// A suppression is a REAL comment (never a string), naming an exact rule
// with a reason of >= 20 chars. Each comment instance downgrades exactly
// ONE violation, on its own line or the next line (a header comment in
// the first 5 lines may cover one violation anywhere in the file).
// At most SUPPRESSION_CAP per file; invalid/excess suppressions are
// reported and waive nothing. Every used suppression is reported.
const SUPPRESSION_CAP = 5;
function parseSuppressions(file, marker) {
  const valid = [];
  const invalid = [];
  const re = new RegExp(marker + ':\\s*([a-z][a-z-]*)\\s*(?:—|--|-|:)\\s*([^\\n]*?)(?:\\*\\/|-->)?\\s*$');
  for (const comment of file.lex.commentSpans) {
    const commentLine = lineOf(file.text, comment.start);
    const commentLines = comment.text.split('\n');
    for (let li = 0; li < commentLines.length; li++) {
      const rawLine = commentLines[li];
      const at = rawLine.indexOf(marker);
      if (at < 0) continue;
      const m = rawLine.slice(at).match(re);
      const line = commentLine + li;
      if (!m) {
        invalid.push({ file: file.rel, line, message: 'malformed suppression (want "' + marker + ': <rule> — <reason of at least 20 characters>"); waives nothing' });
        continue;
      }
      const reason = m[2].trim().replace(/(?:\*\/|-->)\s*$/, '').trim();
      if (reason.length < 20) {
        invalid.push({ file: file.rel, line, rule: m[1], message: 'suppression for "' + m[1] + '" has a reason under 20 characters ("' + reason + '"); waives nothing' });
        continue;
      }
      valid.push({ rule: m[1], reason, line, header: line <= 5, used: false, file: file.rel });
    }
  }
  return { valid, invalid };
}
const suppressionStats = { used: 0, cap: SUPPRESSION_CAP, invalid: [], excess: [] };
function takeSuppression(file, rule, violationLine) {
  const list = file.suppressions?.valid || [];
  const match = list.find((s) => !s.used && s.rule === rule &&
    (s.header || s.line === violationLine || s.line === violationLine - 1));
  if (!match) return null;
  const usedInFile = list.filter((s) => s.used).length;
  if (usedInFile >= SUPPRESSION_CAP) {
    suppressionStats.excess.push({ file: file.rel, line: match.line, rule,
      message: 'suppression cap of ' + SUPPRESSION_CAP + ' per file reached; "' + rule + '" suppression waives nothing' });
    match.used = true; // do not report the same excess repeatedly
    return null;
  }
  match.used = true;
  suppressionStats.used++;
  return match;
}

function report(file, rule, index, message, opts = {}) {
  const line = lineOf(file.text, index);
  const entry = { rule, file: file.rel, line, message };
  const allow = opts.noSuppress ? null : takeSuppression(file, rule, line);
  if (allow) warnings.push({ ...entry, message: `${message} [suppressed: ${allow.reason}]` });
  else violations.push(entry);
}
for (const f of [...files, ...cssFiles]) {
  f.suppressions = parseSuppressions(f, 'check-contracts-allow');
  suppressionStats.invalid.push(...f.suppressions.invalid);
}

// Evidence search helpers: `code` = comments masked, strings kept (for
// attribute/specifier values, rejecting matches that START inside a
// string); `masked` = comments+strings masked (identifiers/tags only).
function codeSearch(file, re) {
  const flags = re.flags.includes('g') ? re.flags : re.flags + 'g';
  for (const m of file.lex.code.matchAll(new RegExp(re.source, flags))) {
    if (!file.lex.insideString(m.index)) return m.index;
  }
  return -1;
}
const maskedSearch = (file, re) => file.lex.masked.search(re);
const codeTest = (file, re) => codeSearch(file, re) >= 0;
const maskedTest = (file, re) => maskedSearch(file, re) >= 0;
// storage.setItem(KEY, ...) / getItem(KEY) where KEY is defined in the
// same file as a theme key string.
const storageThemeKey = (file, storeRe, method) =>
  [...file.lex.masked.matchAll(new RegExp(storeRe + '\\.' + method + '\\(\\s*([A-Za-z_$][\\w$]*)', 'g'))]
    .some((m) => new RegExp('\\b' + m[1] + '\\s*=\\s*["\'][^"\']*theme').test(file.lex.code));

// Sibling-wrapper lookup: files that import a given file's basename.
function importersOf(file) {
  const base = basename(file.path).replace(/\.[^.]+$/, '');
  const re = new RegExp(`from\\s+['"][^'"]*/${base}(\\.[a-z]+)?['"]|import\\(\\s*['"][^'"]*/${base}(\\.[a-z]+)?['"]`);
  return files.filter((other) => other !== file
    && dirname(other.path) === dirname(file.path)
    && codeTest(other, re));
}
const hasFallbackMarker = (file) =>
  maskedTest(file, /data-scene-fallback|fallback\s*=|<Suspense|\bposter\b/i)
  || codeTest(file, /(?:src|poster|alt)\s*=\s*["'][^"']*poster/i);
const hasReducedMotionMarker = (file) =>
  maskedTest(file, /useReducedMotion|reducedMotion/)
  || codeTest(file, /(?:matchMedia|\.add)\s*\(\s*['"][^'"]*(prefers-reduced-motion|reduced)/)
  || codeTest(file, /@media[^{]*prefers-reduced-motion/);
const hasMarker = (file, kind) => {
  const test = kind === 'fallback' ? hasFallbackMarker : hasReducedMotionMarker;
  return test(file) || importersOf(file).some((w) => test(w));
};
const ENTRY_RE = /(^|\/)(index\.html|app\.html)$|(^|\/)App\.(tsx|jsx|vue|svelte)$|(^|\/)app\/_layout\.(tsx|jsx)$|(^|\/)app\/layout\.(tsx|jsx)$|(^|\/)__root\.(tsx|jsx)$|(^|\/)\+layout\.svelte$|(^|\/)layouts\/[^/]+\.astro$|(^|\/)app\.component\.ts$/;

// --- dynamic-class ---------------------------------------------------------
const CLASS_CHAR = /[A-Za-z0-9\-_:/.[\]%#]/;
for (const f of files) {
  if (!SOURCE_EXT.test(f.path)) continue;
  for (const m of f.lex.code.matchAll(/\b(?:className|class)\s*=\s*\{\s*`([\s\S]*?)`\s*\}/g)) {
    if (f.lex.insideString(m.index)) continue;
    const tpl = m[1];
    const tplStart = m.index + m[0].indexOf('`') + 1;
    let i = 0;
    while (i < tpl.length) {
      const open = tpl.indexOf('${', i);
      if (open < 0) break;
      // Find the matching close brace (nested braces counted, strings skipped roughly).
      let depth = 1;
      let j = open + 2;
      while (j < tpl.length && depth > 0) {
        if (tpl[j] === '{') depth++;
        else if (tpl[j] === '}') depth--;
        j++;
      }
      const expr = tpl.slice(open + 2, j - 1);
      const before = open > 0 ? tpl[open - 1] : '';
      const after = j < tpl.length ? tpl[j] : '';
      const partialConcat = /['"`][^'"`]*[-_/]['"`]\s*\+|\+\s*['"`][-_/]/.test(expr);
      if (CLASS_CHAR.test(before) || CLASS_CHAR.test(after) || partialConcat) {
        report(f, 'dynamic-class', tplStart + open,
          'Tailwind class built by interpolation in className template literal — write full static class names and choose with a ternary/map (dynamic fragments are invisible to the class scanner)');
      }
      i = j;
    }
  }
}

// --- unreverted-gsap -------------------------------------------------------
for (const f of files) {
  if (!SOURCE_EXT.test(f.path)) continue;
  const gsapUse = Math.min(
    ...[maskedSearch(f, /\bgsap\s*\.|\bScrollTrigger\b/),
      codeSearch(f, /from\s+['"](?:gsap|@gsap\/react)/)].filter((n) => n >= 0),
    Infinity);
  if (gsapUse === Infinity) continue;
  if (maskedTest(f, /\buseGSAP\s*\(/)) continue; // @gsap/react auto-reverts
  const hasRevert = maskedTest(f, /\.revert\s*\(/);
  const hasCleanupKill = /return\s*(?:\(\s*\)\s*=>|function)[\s\S]{0,300}?\.(?:kill|revert)\s*\(/.test(f.lex.masked);
  if (hasRevert || hasCleanupKill) continue;
  const inEffect = maskedTest(f, /\buse(?:Layout)?Effect\s*\(/);
  const hasContext = maskedTest(f, /\bgsap\s*\.\s*context\s*\(/);
  if (inEffect || hasContext) {
    report(f, 'unreverted-gsap', gsapUse,
      'GSAP used in an effect/context with no cleanup evidence — use useGSAP (@gsap/react) or a gsap.context/matchMedia whose cleanup calls .revert()');
  }
}

// --- canvas-isolation + scene-fallback -------------------------------------
const isSceneFile = (f) => /Scene\.(tsx?|jsx?)$/.test(basename(f.path))
  || f.rel.split(sep).includes('scenes');
const CANVAS_IMPORT = /import\s*\{[^}]*\bCanvas\b[^}]*\}\s*from\s+['"]@react-three\/fiber['"]/;
const CANVAS_TAG = /<Canvas[\s>]/;
const canvasSearch = (f) => Math.min(
  ...[codeSearch(f, CANVAS_IMPORT), maskedSearch(f, CANVAS_TAG)].filter((n) => n >= 0),
  Infinity);
for (const f of files) {
  if (!SOURCE_EXT.test(f.path)) continue;
  const canvasAt = canvasSearch(f);
  if (isSceneFile(f) && canvasAt !== Infinity) {
    report(f, 'canvas-isolation', canvasAt,
      '<Canvas> inside a *Scene file — Canvas belongs to the ProductStage wrapper (poster + fallback + reduced-motion gate); scene files hold scene content only');
  }
  const is3dScene = isSceneFile(f)
    && codeTest(f, /from\s+['"](?:three|@react-three\/[a-z-]+)['"]/);
  if (is3dScene && !hasMarker(f, 'fallback')) {
    report(f, 'scene-fallback', 0,
      '3D scene file has no wrapper fallback marker — wrap it in a ProductStage with poster/fallback markup (or mark data-scene-fallback) so the page is complete without WebGL');
  }
}

// --- Spline / R3F fallback + reduced-motion --------------------------------
const SCENE_RUNTIME_MASKED = [/<spline-viewer[\s>]/, /<Spline[\s>]/, CANVAS_TAG];
const SCENE_RUNTIME_CODE = [
  /from\s+['"]@splinetool\/react-spline(?:\/next)?['"]/,
  /from\s+['"]@react-three\/fiber['"]/,
];
for (const f of files) {
  if (!SOURCE_EXT.test(f.path)) continue;
  const hits = [
    ...SCENE_RUNTIME_MASKED.map((re) => maskedSearch(f, re)),
    ...SCENE_RUNTIME_CODE.map((re) => codeSearch(f, re)),
  ].filter((n) => n >= 0);
  if (!hits.length) continue;
  const at = Math.min(...hits);
  if (!hasMarker(f, 'fallback')) {
    report(f, 'missing-fallback', at,
      'Spline/R3F scene usage without a poster/fallback marker — ship a poster (real img, reserved aspect box) shown until load, on error/timeout, and when the runtime is absent');
  }
  if (!hasMarker(f, 'reduced')) {
    report(f, 'missing-reduced-motion', at,
      'Spline/R3F scene usage without reduced-motion handling — prefers-reduced-motion users get the poster, not the animated scene');
  }
}

// --- AI_RULES length + drift ------------------------------------------------
{
  const posixRel = (f) => f.rel.split(sep).join('/');
  const hasEntry = files.some((f) => SOURCE_EXT.test(f.path) && ENTRY_RE.test(posixRel(f)));
  const emitPath = join(dirname(fileURLToPath(import.meta.url)), 'emit-ai-rules.mjs');
  for (const f of files) {
    if (basename(f.path) !== 'AI_RULES.md') continue;
    const lineCount = f.text.split('\n').length;
    if (lineCount >= 120) {
      report(f, 'ai-rules-length', 0,
        `AI_RULES.md is ${lineCount} lines (contract: under 120) — it is a digest, not a second brief; regenerate with emit-ai-rules.mjs`);
    }
    const header = f.text.match(/source-sha256:\s*([0-9a-f]{64})/);
    if (!header) {
      report(f, 'ai-rules-drift', 0,
        'AI_RULES.md has no source-sha256 header — it was not generated (or was hand-edited); regenerate with emit-ai-rules.mjs');
      continue;
    }
    const dir = dirname(f.path);
    const briefPath = ['design-brief.json', 'enhance-brief.json']
      .map((n) => join(dir, n)).find((p) => existsSync(p));
    const tokensPath = ['tokens.css', join('src', 'tokens.css'), join('app', 'tokens.css')]
      .map((n) => join(dir, n)).find((p) => existsSync(p));
    const projectShaped = hasEntry || Boolean(briefPath) || Boolean(tokensPath)
      || existsSync(join(root, 'design-brief.json')) || existsSync(join(root, 'package.json'));
    if (!briefPath || !tokensPath) {
      const message = `AI_RULES.md unverifiable: ${!briefPath ? 'no design-brief.json' : 'no tokens.css'} beside it — ` +
        'the digest cannot be regenerated/compared here; run emit-ai-rules.mjs where the inputs live';
      if (projectShaped) report(f, 'ai-rules-drift', 0, message + ' (project-shaped target: missing inputs FAIL)');
      else warnings.push({ rule: 'ai-rules-drift', file: f.rel, line: 1, message });
      continue;
    }
    const actual = createHash('sha256')
      .update(readFileSync(briefPath)).update('\0').update(readFileSync(tokensPath))
      .digest('hex');
    if (actual !== header[1]) {
      report(f, 'ai-rules-drift', f.text.indexOf(header[0]),
        'AI_RULES.md source-sha256 does not match the brief + tokens.css beside it — stale or hand-edited; regenerate with emit-ai-rules.mjs, do not patch');
      continue;
    }
    // Regenerate-and-compare the body: the header hash alone does not
    // prove the digest text below it was generated.
    if (!existsSync(emitPath)) {
      const message = 'AI_RULES.md body unverifiable: emit-ai-rules.mjs not found beside check-contracts.mjs — regenerate-and-compare cannot run';
      if (projectShaped) report(f, 'ai-rules-drift', 0, message);
      else warnings.push({ rule: 'ai-rules-drift', file: f.rel, line: 1, message });
      continue;
    }
    const regen = spawnSync(process.execPath,
      [emitPath, '--brief', briefPath, '--tokens', tokensPath, '--out', f.path, '--check'],
      { encoding: 'utf8' });
    if (regen.status === 1) {
      report(f, 'ai-rules-drift', 0,
        'AI_RULES.md body does not match a fresh regeneration from the brief + tokens.css beside it — hand-edited digest (a copied source-sha256 header does not make it generated); regenerate with emit-ai-rules.mjs, do not patch');
    } else if (regen.status !== 0) {
      const detail = String(regen.stderr || regen.stdout || '').trim().split('\n')[0];
      const message = `AI_RULES.md body unverifiable: emit-ai-rules.mjs --check exited ${regen.status}${detail ? ' (' + detail + ')' : ''}`;
      if (projectShaped) report(f, 'ai-rules-drift', 0, message);
      else warnings.push({ rule: 'ai-rules-drift', file: f.rel, line: 1, message });
    }
  }
}

// --- theme-button default law (v20.6.1) -------------------------------------
{
  const posix = (f) => f.rel.split(sep).join('/');
  // Harness tooling copies inside a scaffolded project are not build
  // evidence (their source mentions the marker/keys they check for).
  const sourceFiles = files.filter((f) => SOURCE_EXT.test(f.path)
    && !/(^|\/)scripts\/check-contracts\.mjs$/.test(posix(f))
    && !/(^|\/)verification\/verify\.mjs$/.test(posix(f)));
  const briefName = ['design-brief.json', 'enhance-brief.json']
    .find((n) => existsSync(join(root, n)));
  let brief = null;
  let briefTheme = null;
  const briefFile = { rel: briefName || 'design-brief.json', text: '', allow: new Map() };
  if (briefName) {
    try {
      brief = JSON.parse(readFileSync(join(root, briefName), 'utf8'));
      briefTheme = brief && typeof brief.theme === 'object' ? brief.theme : null;
    } catch {
      warnings.push({ rule: 'theme-brief-unparseable', file: briefName, line: 1,
        message: 'brief JSON unparseable here — theme mode unreadable, defaulting to toggle-required (the brief validator owns the parse error)' });
    }
  }
  const ENTRY = ENTRY_RE;
  const entryFiles = sourceFiles.filter((f) => ENTRY.test(posix(f)));
  const projectShaped = entryFiles.length > 0 || (brief !== null && sourceFiles.length > 0);
  const anchor = entryFiles[0] || sourceFiles[0] || briefFile;
  const themeReport = (rule, message, file = anchor, index = 0) =>
    report(file, rule, index, message, { noSuppress: true });

  let singleExplicit = false;
  if (briefTheme) {
    const mode = briefTheme.mode;
    if (mode !== undefined && !['toggle', 'dual', 'light-dark', 'system', 'single-explicit'].includes(mode)) {
      themeReport('theme-mode-unknown',
        `brief theme.mode "${mode}" is not toggle|single-explicit — the toggle ships by default; opt out only as theme{mode:"single-explicit",rationale:"..."}`, briefFile);
    }
    if (briefTheme.default_theme !== undefined
      && !['light', 'dark', 'system'].includes(briefTheme.default_theme)) {
      themeReport('theme-default-unknown',
        `brief theme.default_theme "${briefTheme.default_theme}" is not light|dark|system`, briefFile);
    }
    if (mode === 'single-explicit') {
      const rationale = typeof briefTheme.rationale === 'string' ? briefTheme.rationale.trim() : '';
      if (rationale.length < 12) {
        themeReport('theme-opt-out-rationale',
          'brief theme.mode is "single-explicit" without a rationale — single-theme is allowed only on explicit user instruction / single-theme art piece, recorded as theme{mode:"single-explicit",rationale:"<why>"}; never silent', briefFile);
      } else singleExplicit = true;
    }
  }

  // Expo (stack 09) native form: no DOM, so data-theme-toggle / FOUC /
  // localStorage evidence cannot apply. Native evidence instead:
  // testID="theme-toggle" + accessibilityLabel naming next state +
  // accessibilityState, onPress handler, system scheme
  // (useColorScheme/Appearance), persisted explicit choice
  // (AsyncStorage/SecureStore key "theme"), paired light+dark tokens.
  const briefStack = typeof brief?.stack === 'string' ? brief.stack.toLowerCase() : '';
  let pkgExpo = false;
  try {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    pkgExpo = Boolean(pkg.dependencies?.expo || pkg.dependencies?.['expo-router']);
  } catch { /* no package.json in target */ }
  const isExpo = ['expo', 'react-native', 'react-native-expo'].includes(briefStack) || pkgExpo;
  if (projectShaped && !singleExplicit && isExpo) {
    const toggleFile = sourceFiles.find((f) => codeTest(f, /testID\s*=\s*["']theme-toggle["']/));
    if (!toggleFile) {
      themeReport('theme-toggle-missing',
        'no visible theme toggle (testID="theme-toggle") in this Expo build — the light/dark toggle ships by default in the header (system first, persisted, accessibilityState); opt out only via brief theme{mode:"single-explicit",rationale:"..."}');
    } else {
      const missing = [];
      if (!maskedTest(toggleFile, /accessibilityLabel\s*=/)) missing.push('accessibilityLabel naming the next state');
      if (!maskedTest(toggleFile, /accessibilityState\s*=/)) missing.push('accessibilityState (selected = dark active)');
      if (!maskedTest(toggleFile, /\bonPress\s*=/)) missing.push('onPress handler');
      if (missing.length) {
        themeReport('theme-toggle-a11y',
          `native theme toggle is missing ${missing.join(' + ')} — accessible name + state + handler are part of the default law (Lucide Sun/Moon via lucide-react-native)`,
          toggleFile, codeSearch(toggleFile, /testID\s*=\s*["']theme-toggle["']/));
      }
      if (!sourceFiles.some((f) => maskedTest(f, /useColorScheme|Appearance\.getColorScheme/))) {
        themeReport('theme-system-missing',
          'no useColorScheme/Appearance handling — first load must respect the OS appearance until the user chooses');
      }
      const persists = sourceFiles.some((f) =>
        codeTest(f, /(AsyncStorage|SecureStore)\.(setItem|setItemAsync)\(\s*["'][^"']*theme/)
        || maskedTest(f, /(AsyncStorage|SecureStore)\.(setItem|setItemAsync)\(\s*[A-Za-z_$]*[Tt]heme/)
        // setItem(STORAGE_KEY, ...) where the constant is defined as a
        // theme key in the same file.
        || [...f.lex.masked.matchAll(/(?:AsyncStorage|SecureStore)\.(?:setItem|setItemAsync)\(\s*([A-Za-z_$][\w$]*)/g)]
          .some((m) => new RegExp('\\b' + m[1] + '\\s*=\\s*["\'][^"\']*theme').test(f.lex.code)));
      if (!persists) {
        themeReport('theme-persistence-missing',
          'theme choice is not persisted (no AsyncStorage/SecureStore write for the theme) — the toggle must remember the explicit choice across restarts');
      }
      const allMasked = sourceFiles.map((f) => f.lex.masked).join('\n');
      const paired = /lightTokens|light\s*[:=]/.test(allMasked) && /darkTokens|dark\s*[:=]/.test(allMasked)
        && /background/.test(allMasked);
      if (!paired) {
        warnings.push({ rule: 'theme-tokens-unverified', file: anchor.rel, line: 1,
          message: 'paired light+dark token objects not found in target — native tokens ship as a pair (lib/tokens.ts lightTokens/darkTokens); run check-contracts at the project root' });
      }
    }
  }

  if (projectShaped && !singleExplicit && !isExpo) {
    // Marker tags only: a querySelector("[data-theme-toggle]") reference
    // is wiring, not a toggle. Tag = '<name ... data-theme-toggle ... >'
    // with no '>' between '<' and the marker.
    const markerTags = [];
    for (const f of sourceFiles) {
      for (const m of f.lex.code.matchAll(/data-theme-toggle(?![-\w])/g)) {
        if (f.lex.insideString(m.index)) continue;
        const lt = f.lex.code.lastIndexOf('<', m.index);
        if (lt < 0 || m.index - lt > 400) continue;
        const head = f.lex.code.slice(lt, m.index);
        if (head.includes('>') || !/^<\/?[A-Za-z]/.test(head)) continue;
        const gt = f.lex.code.indexOf('>', m.index);
        markerTags.push({ file: f, index: lt, tag: f.lex.code.slice(lt, gt < 0 ? m.index + 20 : gt) });
      }
    }
    if (!markerTags.length) {
      themeReport('theme-toggle-missing',
        'no visible theme toggle (data-theme-toggle) in this build — the light/dark toggle ships by default in the shell/header (system first load, persisted, aria-pressed); opt out only via brief theme{mode:"single-explicit",rationale:"..."}');
    } else {
      for (const t of markerTags) {
        const missing = [];
        if (!/aria-label\]?\s*=/.test(t.tag)) missing.push('aria-label naming the next state');
        if (!/aria-pressed\]?\s*=/.test(t.tag)) missing.push('aria-pressed');
        if (missing.length) {
          themeReport('theme-toggle-a11y',
            `theme toggle is missing ${missing.join(' + ')} — accessible name + pressed state are part of the default law (keyboard-native <button>, Lucide Sun/Moon)`,
            t.file, t.index);
        }
      }
      const nextThemes = sourceFiles.some((f) => codeTest(f, /from\s+['"]next-themes['"]/))
        && sourceFiles.some((f) => maskedTest(f, /\bsetTheme\s*\(/));
      const clickHandler = (f) => maskedTest(f, /\bonClick\s*=|@click|onclick\s*=|on:click|\(click\)/)
        || codeTest(f, /addEventListener\(\s*['"]click['"]/);
      const handlerInMarkerFile = markerTags.some((t) => clickHandler(t.file));
      const handlerBySelector = sourceFiles.some((f) => clickHandler(f)
        && codeTest(f, /querySelector(?:All)?\s*\(\s*['"][^'"]*data-theme-toggle/));
      // Flip evidence excludes the pre-paint script itself: head/layout
      // files are dropped, and <head> is stripped from HTML so a
      // single-file vanilla page's body script still counts.
      const flipFiles = sourceFiles
        .filter((f) => !/(^|\/)app\/layout\.(tsx|jsx)$|(^|\/)__root\.(tsx|jsx)$/.test(posix(f)));
      // Flip evidence excludes the pre-paint script: for HTML the <head>
      // is blanked (offsets kept) so a body script still counts.
      const flipLex = (f) => {
        if (!/\.html?$/i.test(f.path)) return f;
        const blanked = f.text.replace(/<head[\s\S]*?<\/head>/i,
          (h) => h.replace(/[^\n]/g, ' '));
        return { ...f, text: blanked, lex: lexedText(blanked) };
      };
      const flips = nextThemes || flipFiles.some((raw) => {
        const f = flipLex(raw);
        return codeTest(f, /classList\.(toggle|add|remove)\(\s*['"]dark['"]/)
          || maskedTest(f, /\.dataset\.theme\s*=/)
          || codeTest(f, /setAttribute\(\s*['"]data-theme['"]/);
      });
      const unwired = [];
      if (!handlerInMarkerFile && !handlerBySelector) unwired.push('no click handler on/near the toggle');
      if (!flips) unwired.push('nothing flips .dark/data-theme (marker-only or non-switching toggle)');
      if (unwired.length) {
        themeReport('theme-toggle-unwired',
          `theme toggle does not switch: ${unwired.join('; ')} — wire it to flip .dark + data-theme on <html> (catalogue sections-theme-toggle / starter theme module)`,
          markerTags[0].file, markerTags[0].index);
      }
      const persists = nextThemes
        || sourceFiles.some((f) =>
          codeTest(f, /localStorage\.setItem\(\s*['"][^'"]*theme/)
          || maskedTest(f, /localStorage\.setItem\(\s*[A-Za-z_$]*[Tt]heme/)
          || storageThemeKey(f, 'localStorage', 'setItem'));
      if (!persists) {
        themeReport('theme-persistence-missing',
          'theme choice is not persisted (no localStorage.setItem for the theme) — the toggle must remember the explicit choice across reloads');
      }
      if (!nextThemes && !sourceFiles.some((f) =>
        codeTest(f, /matchMedia\s*\([^)]*prefers-color-scheme/)
        || codeTest(f, /@media[^{]*prefers-color-scheme/))) {
        themeReport('theme-system-missing',
          'no prefers-color-scheme handling — first load must respect the system preference until the user chooses');
      }
      const headFiles = sourceFiles.filter((f) =>
        /(^|\/)(index\.html|app\.html)$|(^|\/)app\/layout\.(tsx|jsx)$|(^|\/)__root\.(tsx|jsx)$|(^|\/)layouts\/[^/]+\.astro$/.test(posix(f)));
      const foucInText = (t) =>
        /localStorage\.getItem\(\s*['"][^'"]*theme/.test(t)
        && /matchMedia\s*\([^)]*prefers-color-scheme/.test(t)
        && /dataset\.theme|classList/.test(t);
      const hasFouc = headFiles.some((f) =>
        // Direct inline script in the head/layout file.
        ((codeTest(f, /localStorage\.getItem\(\s*['"][^'"]*theme/)
          || maskedTest(f, /localStorage\.getItem\(\s*[A-Za-z_$]*[Tt]heme/)
          || storageThemeKey(f, 'localStorage', 'getItem'))
        && (codeTest(f, /matchMedia\s*\([^)]*prefers-color-scheme/)
          || codeTest(f, /@media[^{]*prefers-color-scheme/))
        && maskedTest(f, /dataset\.theme|classList/))
        // Or a script-string constant actually injected into the head
        // (dangerouslySetInnerHTML) carrying the whole FOUC logic.
        || (maskedTest(f, /dangerouslySetInnerHTML/)
          && f.lex.stringSpans.some((span) =>
            foucInText(f.lex.code.slice(span.start, span.end)))));
      if (!headFiles.length) {
        warnings.push({ rule: 'theme-fouc-unverified', file: anchor.rel, line: 1,
          message: 'no index.html/app.html/layout file in target — pre-paint theme script unverifiable here; run check-contracts at the project root' });
      } else if (!hasFouc) {
        themeReport('theme-fouc-missing',
          'no pre-paint theme script in the head/layout file (localStorage + prefers-color-scheme applied before first paint) — stored/system theme will flash wrong on load; use the canonical inline script (catalogue THEME_INIT_SCRIPT)',
          headFiles[0], 0);
      }
      const tokenCss = cssFiles.filter((f) => /--background\s*:/.test(f.lex.code));
      const paired = cssFiles.some((f) =>
        /(\.dark|\[data-theme=["']dark["']\])[^{]*\{[^}]*--background\s*:/.test(f.lex.code));
      if (!tokenCss.length) {
        warnings.push({ rule: 'theme-tokens-unverified', file: anchor.rel, line: 1,
          message: 'no token CSS (--background) in target — paired light+dark tokens unverifiable here; run check-contracts at the project root (verify contrast matrix gates AA in both themes)' });
      } else if (!paired) {
        themeReport('theme-tokens-unpaired',
          'token CSS defines --background with no .dark/[data-theme="dark"] counterpart — light and dark token sets ship as a pair (AA in both, verify contrast matrix)',
          tokenCss[0], tokenCss[0].lex.code.indexOf('--background'));
      }
    }
  }
}

// --- report ------------------------------------------------------------------
for (const inv of suppressionStats.invalid) {
  warnings.push({ rule: 'suppression-invalid', file: inv.file, line: inv.line, message: inv.message });
}
for (const exc of suppressionStats.excess) {
  warnings.push({ rule: 'suppression-cap', file: exc.file, line: exc.line, message: exc.message });
}
if (scan.truncated) {
  warnings.push({ rule: 'scan-truncated', file: '.', line: 1,
    message: `scan truncated at ${MAX_FILES} files — files beyond the cap were not checked` });
}
for (const u of scan.unreadable) {
  warnings.push({ rule: 'scan-unreadable', file: u.path, line: 1,
    message: `unreadable during scan (${u.error}) — not checked` });
}
violations.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
warnings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
const ok = violations.length === 0;
if (json) {
  console.log(JSON.stringify({
    target: targets[0], ok, filesScanned: files.length,
    scan, suppressions: suppressionStats, violations, warnings,
  }, null, 2));
} else {
  for (const w of warnings) console.log(`WARN ${w.file}:${w.line}: ${w.rule}: ${w.message}`);
  for (const v of violations) console.log(`${v.file}:${v.line}: ${v.rule}: ${v.message}`);
  const scanNote = (scan.skippedCount || scan.truncated || suppressionStats.used)
    ? ` [scan skipped ${scan.skippedCount}${scan.truncated ? ', truncated' : ''}; suppressions used ${suppressionStats.used}/${SUPPRESSION_CAP} per file]`
    : '';
  console.log(ok
    ? `check-contracts: PASS (${files.length} files, ${warnings.length} warnings)${scanNote}`
    : `check-contracts: FAIL (${violations.length} violations, ${warnings.length} warnings, ${files.length} files)${scanNote}`);
}
process.exit(ok ? 0 : 1);
