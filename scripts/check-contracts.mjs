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
//   tokens.css|src/tokens.css|app/tokens.css). Missing header or hash
//   mismatch = drift (hand-edited or stale; regenerate). Inputs not
//   found beside it = warning (unverifiable here), never a silent pass.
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
const cssFiles = []; // token-pairing evidence for the theme rule
function collect(path) {
  if (files.length >= MAX_FILES) return;
  let st;
  try { st = statSync(path); } catch { return; }
  if (st.isDirectory()) {
    let entries = [];
    try { entries = readdirSync(path, { withFileTypes: true }); } catch { return; }
    for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (e.isDirectory() && SKIP_DIRS.has(e.name)) continue;
      // Harness tooling copies at a scaffolded project root are not build
      // evidence (their source mentions the patterns they check for).
      if (e.isDirectory() && resolve(path) === root && ['scripts', 'verification'].includes(e.name)) continue;
      if (e.name.startsWith('.') && e.name !== '.') continue;
      collect(join(path, e.name));
    }
  } else if (SOURCE_EXT.test(path) || basename(path) === 'AI_RULES.md' || /\.css$/i.test(path)) {
    if (st.size > MAX_BYTES) return;
    try {
      const entry = {
        path,
        rel: rootStat.isDirectory() ? relative(root, path) : basename(path),
        text: readFileSync(path, 'utf8'),
      };
      if (/\.css$/i.test(path)) cssFiles.push(entry);
      else files.push(entry);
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
function report(file, rule, index, message, opts = {}) {
  const entry = { rule, file: file.rel, line: lineOf(file.text, index), message };
  const allow = opts.noSuppress ? undefined : file.allow?.get(rule);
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
  const ENTRY = /(^|\/)(index\.html|app\.html)$|(^|\/)App\.(tsx|jsx|vue|svelte)$|(^|\/)app\/_layout\.(tsx|jsx)$|(^|\/)app\/layout\.(tsx|jsx)$|(^|\/)__root\.(tsx|jsx)$|(^|\/)\+layout\.svelte$|(^|\/)layouts\/[^/]+\.astro$|(^|\/)app\.component\.ts$/;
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
    const allText = sourceFiles.map((f) => f.text).join('\n');
    const toggleFile = sourceFiles.find((f) => /testID\s*=\s*["']theme-toggle["']/.test(f.text));
    if (!toggleFile) {
      themeReport('theme-toggle-missing',
        'no visible theme toggle (testID="theme-toggle") in this Expo build — the light/dark toggle ships by default in the header (system first, persisted, accessibilityState); opt out only via brief theme{mode:"single-explicit",rationale:"..."}');
    } else {
      const missing = [];
      if (!/accessibilityLabel\s*=/.test(toggleFile.text)) missing.push('accessibilityLabel naming the next state');
      if (!/accessibilityState\s*=/.test(toggleFile.text)) missing.push('accessibilityState (selected = dark active)');
      if (!/\bonPress\s*=/.test(toggleFile.text)) missing.push('onPress handler');
      if (missing.length) {
        themeReport('theme-toggle-a11y',
          `native theme toggle is missing ${missing.join(' + ')} — accessible name + state + handler are part of the default law (Lucide Sun/Moon via lucide-react-native)`,
          toggleFile, toggleFile.text.search(/testID\s*=\s*["']theme-toggle["']/));
      }
      if (!/useColorScheme|Appearance\.getColorScheme/.test(allText)) {
        themeReport('theme-system-missing',
          'no useColorScheme/Appearance handling — first load must respect the OS appearance until the user chooses');
      }
      const persists = sourceFiles.some((f) =>
        /(AsyncStorage|SecureStore)\.(setItem|setItemAsync)\(/.test(f.text) && /theme/.test(f.text));
      if (!persists) {
        themeReport('theme-persistence-missing',
          'theme choice is not persisted (no AsyncStorage/SecureStore write for the theme) — the toggle must remember the explicit choice across restarts');
      }
      const paired = /lightTokens|light\s*[:=]/.test(allText) && /darkTokens|dark\s*[:=]/.test(allText)
        && /background/.test(allText);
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
      for (const m of f.text.matchAll(/data-theme-toggle(?![-\w])/g)) {
        const lt = f.text.lastIndexOf('<', m.index);
        if (lt < 0 || m.index - lt > 400) continue;
        const head = f.text.slice(lt, m.index);
        if (head.includes('>') || !/^<\/?[A-Za-z]/.test(head)) continue;
        const gt = f.text.indexOf('>', m.index);
        markerTags.push({ file: f, index: lt, tag: f.text.slice(lt, gt < 0 ? m.index + 20 : gt) });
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
      const allText = sourceFiles.map((f) => f.text).join('\n');
      const nextThemes = /from\s+['"]next-themes['"]/.test(allText) && /\bsetTheme\s*\(/.test(allText);
      const handlerInMarkerFile = markerTags.some((t) =>
        /\bonClick\s*=|@click|onclick\s*=|on:click|\(click\)|addEventListener\(\s*['"]click['"]/.test(t.file.text));
      const handlerBySelector = /addEventListener\(\s*['"]click['"][\s\S]{0,200}?data-theme-toggle|data-theme-toggle[\s\S]{0,200}?addEventListener\(\s*['"]click['"]/.test(allText);
      // Flip evidence excludes the pre-paint script itself: head/layout
      // files are dropped, and <head> is stripped from HTML so a
      // single-file vanilla page's body script still counts.
      const flipText = sourceFiles
        .filter((f) => !/(^|\/)app\/layout\.(tsx|jsx)$|(^|\/)__root\.(tsx|jsx)$/.test(posix(f)))
        .map((f) => (/\.html?$/i.test(f.path) ? f.text.replace(/<head[\s\S]*?<\/head>/i, '') : f.text))
        .join('\n');
      const flips = nextThemes
        || /classList\.(toggle|add|remove)\(\s*['"]dark['"]/.test(flipText)
        || /\.dataset\.theme\s*=/.test(flipText)
        || /setAttribute\(\s*['"]data-theme['"]/.test(flipText);
      const unwired = [];
      if (!handlerInMarkerFile && !handlerBySelector) unwired.push('no click handler on/near the toggle');
      if (!flips) unwired.push('nothing flips .dark/data-theme (marker-only or non-switching toggle)');
      if (unwired.length) {
        themeReport('theme-toggle-unwired',
          `theme toggle does not switch: ${unwired.join('; ')} — wire it to flip .dark + data-theme on <html> (catalogue sections-theme-toggle / starter theme module)`,
          markerTags[0].file, markerTags[0].index);
      }
      const persists = nextThemes
        || sourceFiles.some((f) => /localStorage\.setItem\(/.test(f.text) && /theme/.test(f.text));
      if (!persists) {
        themeReport('theme-persistence-missing',
          'theme choice is not persisted (no localStorage.setItem for the theme) — the toggle must remember the explicit choice across reloads');
      }
      if (!nextThemes && !/prefers-color-scheme/.test(allText)) {
        themeReport('theme-system-missing',
          'no prefers-color-scheme handling — first load must respect the system preference until the user chooses');
      }
      const headFiles = sourceFiles.filter((f) =>
        /(^|\/)(index\.html|app\.html)$|(^|\/)app\/layout\.(tsx|jsx)$|(^|\/)__root\.(tsx|jsx)$|(^|\/)layouts\/[^/]+\.astro$/.test(posix(f)));
      const hasFouc = headFiles.some((f) =>
        /localStorage\.getItem\(/.test(f.text) && /prefers-color-scheme/.test(f.text)
        && (/dataset\.theme/.test(f.text) || /classList/.test(f.text)));
      if (!headFiles.length) {
        warnings.push({ rule: 'theme-fouc-unverified', file: anchor.rel, line: 1,
          message: 'no index.html/app.html/layout file in target — pre-paint theme script unverifiable here; run check-contracts at the project root' });
      } else if (!hasFouc) {
        themeReport('theme-fouc-missing',
          'no pre-paint theme script in the head/layout file (localStorage + prefers-color-scheme applied before first paint) — stored/system theme will flash wrong on load; use the canonical inline script (catalogue THEME_INIT_SCRIPT)',
          headFiles[0], 0);
      }
      const tokenCss = cssFiles.filter((f) => /--background\s*:/.test(f.text));
      const paired = cssFiles.some((f) =>
        /(\.dark|\[data-theme=["']dark["']\])[^{]*\{[^}]*--background\s*:/.test(f.text));
      if (!tokenCss.length) {
        warnings.push({ rule: 'theme-tokens-unverified', file: anchor.rel, line: 1,
          message: 'no token CSS (--background) in target — paired light+dark tokens unverifiable here; run check-contracts at the project root (verify contrast matrix gates AA in both themes)' });
      } else if (!paired) {
        themeReport('theme-tokens-unpaired',
          'token CSS defines --background with no .dark/[data-theme="dark"] counterpart — light and dark token sets ship as a pair (AA in both, verify contrast matrix)',
          { ...tokenCss[0], allow: new Map() }, tokenCss[0].text.indexOf('--background'));
      }
    }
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
