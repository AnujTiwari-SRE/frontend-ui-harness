#!/usr/bin/env node
// check-contracts.mjs — v20.5 static contract gate (Blueprints 33/34/35/36).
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
//   tokens.css|src/tokens.css|app/tokens.css). Missing header or hash
//   mismatch = drift (hand-edited or stale; regenerate). Inputs not
//   found beside it = warning (unverifiable here), never a silent pass.
//
// Suppression (audited, never silent): a file-level comment
//   check-contracts-allow: <rule> — <reason>
// downgrades that rule in that file to a warning naming the reason.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, basename, dirname, relative, resolve, sep } from 'node:path';
import { createHash } from 'node:crypto';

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

const files = []; // {path, rel, text}
function collect(path) {
  if (files.length >= MAX_FILES) return;
  let st;
  try { st = statSync(path); } catch { return; }
  if (st.isDirectory()) {
    let entries = [];
    try { entries = readdirSync(path, { withFileTypes: true }); } catch { return; }
    for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (e.isDirectory() && SKIP_DIRS.has(e.name)) continue;
      if (e.name.startsWith('.') && e.name !== '.') continue;
      collect(join(path, e.name));
    }
  } else if (SOURCE_EXT.test(path) || basename(path) === 'AI_RULES.md') {
    if (st.size > MAX_BYTES) return;
    try {
      files.push({
        path,
        rel: rootStat.isDirectory() ? relative(root, path) : basename(path),
        text: readFileSync(path, 'utf8'),
      });
    } catch { /* unreadable file: skipped, scan continues */ }
  }
}
collect(root);

const violations = [];
const warnings = [];
const lineOf = (text, index) => text.slice(0, index).split('\n').length;

function allowedRules(text) {
  const map = new Map();
  for (const m of text.matchAll(/check-contracts-allow:\s*([a-z-]+)\s*(?:—|--|-)?\s*([^\n*]*)/g)) {
    map.set(m[1], (m[2] || '').trim() || 'no reason given');
  }
  return map;
}
function report(file, rule, index, message) {
  const entry = { rule, file: file.rel, line: lineOf(file.text, index), message };
  const allow = file.allow?.get(rule);
  if (allow) warnings.push({ ...entry, message: `${message} [suppressed: ${allow}]` });
  else violations.push(entry);
}
for (const f of files) f.allow = allowedRules(f.text);

// Sibling-wrapper lookup: files that import a given file's basename.
function importersOf(file) {
  const base = basename(file.path).replace(/\.[^.]+$/, '');
  return files.filter((other) => other !== file
    && dirname(other.path) === dirname(file.path)
    && new RegExp(`from\\s+['"][^'"]*/${base}(\\.[a-z]+)?['"]|import\\(\\s*['"][^'"]*/${base}(\\.[a-z]+)?['"]`).test(other.text));
}
const FALLBACK_MARKER = /data-scene-fallback|poster|fallback\s*=|<Suspense/i;
const REDUCED_MOTION_MARKER = /prefers-reduced-motion|useReducedMotion|reducedMotion|matchMedia\s*\([^)]*reduced/i;
const hasMarker = (file, re) => re.test(file.text)
  || importersOf(file).some((w) => re.test(w.text));

// --- dynamic-class ---------------------------------------------------------
const CLASS_CHAR = /[A-Za-z0-9\-_:/.[\]%#]/;
for (const f of files) {
  if (!SOURCE_EXT.test(f.path)) continue;
  for (const m of f.text.matchAll(/\b(?:className|class)\s*=\s*\{\s*`([\s\S]*?)`\s*\}/g)) {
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
  const gsapUse = f.text.search(/\bgsap\s*\.|\bScrollTrigger\b|from\s+['"](?:gsap|@gsap\/react)/);
  if (gsapUse < 0) continue;
  if (/\buseGSAP\s*\(/.test(f.text)) continue; // @gsap/react auto-reverts
  const hasRevert = /\.revert\s*\(/.test(f.text);
  const hasCleanupKill = /return\s*(?:\(\s*\)\s*=>|function)[\s\S]{0,300}?\.(?:kill|revert)\s*\(/.test(f.text);
  if (hasRevert || hasCleanupKill) continue;
  const inEffect = /\buse(?:Layout)?Effect\s*\(/.test(f.text);
  const hasContext = /\bgsap\s*\.\s*context\s*\(/.test(f.text);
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
for (const f of files) {
  if (!SOURCE_EXT.test(f.path)) continue;
  const canvasAt = Math.min(
    ...[f.text.search(CANVAS_IMPORT), f.text.search(CANVAS_TAG)].filter((n) => n >= 0),
    Infinity,
  );
  if (isSceneFile(f) && canvasAt !== Infinity) {
    report(f, 'canvas-isolation', canvasAt,
      '<Canvas> inside a *Scene file — Canvas belongs to the ProductStage wrapper (poster + fallback + reduced-motion gate); scene files hold scene content only');
  }
  const is3dScene = isSceneFile(f)
    && /from\s+['"](?:three|@react-three\/[a-z-]+)['"]/.test(f.text);
  if (is3dScene && !hasMarker(f, FALLBACK_MARKER)) {
    report(f, 'scene-fallback', 0,
      '3D scene file has no wrapper fallback marker — wrap it in a ProductStage with poster/fallback markup (or mark data-scene-fallback) so the page is complete without WebGL');
  }
}

// --- Spline / R3F fallback + reduced-motion --------------------------------
const SCENE_RUNTIME = [
  /<spline-viewer[\s>]/,
  /from\s+['"]@splinetool\/react-spline(?:\/next)?['"]/,
  /<Spline[\s>]/,
  CANVAS_TAG,
  /from\s+['"]@react-three\/fiber['"]/,
];
for (const f of files) {
  if (!SOURCE_EXT.test(f.path)) continue;
  const hits = SCENE_RUNTIME.map((re) => f.text.search(re)).filter((n) => n >= 0);
  if (!hits.length) continue;
  const at = Math.min(...hits);
  if (!hasMarker(f, FALLBACK_MARKER)) {
    report(f, 'missing-fallback', at,
      'Spline/R3F scene usage without a poster/fallback marker — ship a poster (real img, reserved aspect box) shown until load, on error/timeout, and when the runtime is absent');
  }
  if (!hasMarker(f, REDUCED_MOTION_MARKER)) {
    report(f, 'missing-reduced-motion', at,
      'Spline/R3F scene usage without reduced-motion handling — prefers-reduced-motion users get the poster, not the animated scene');
  }
}

// --- AI_RULES length + drift ------------------------------------------------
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
  if (!briefPath || !tokensPath) {
    warnings.push({
      rule: 'ai-rules-drift', file: f.rel, line: 1,
      message: `AI_RULES.md hash unverifiable here: ${!briefPath ? 'no design-brief.json' : 'no tokens.css'} beside it — run emit-ai-rules.mjs --check where the inputs live`,
    });
    continue;
  }
  const actual = createHash('sha256')
    .update(readFileSync(briefPath)).update('\0').update(readFileSync(tokensPath))
    .digest('hex');
  if (actual !== header[1]) {
    report(f, 'ai-rules-drift', f.text.indexOf(header[0]),
      'AI_RULES.md source-sha256 does not match the brief + tokens.css beside it — stale or hand-edited; regenerate with emit-ai-rules.mjs, do not patch');
  }
  if (!/subordinate to the brief/i.test(f.text)) {
    warnings.push({
      rule: 'ai-rules-drift', file: f.rel, line: 1,
      message: 'AI_RULES.md lacks the subordinate-to-brief note — regenerate with emit-ai-rules.mjs',
    });
  }
}

// --- report ------------------------------------------------------------------
violations.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
warnings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
const ok = violations.length === 0;
if (json) {
  console.log(JSON.stringify({
    target: targets[0], ok, filesScanned: files.length, violations, warnings,
  }, null, 2));
} else {
  for (const w of warnings) console.log(`WARN ${w.file}:${w.line}: ${w.rule}: ${w.message}`);
  for (const v of violations) console.log(`${v.file}:${v.line}: ${v.rule}: ${v.message}`);
  console.log(ok
    ? `check-contracts: PASS (${files.length} files, ${warnings.length} warnings)`
    : `check-contracts: FAIL (${violations.length} violations, ${warnings.length} warnings, ${files.length} files)`);
}
process.exit(ok ? 0 : 1);
