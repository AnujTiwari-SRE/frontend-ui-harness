#!/usr/bin/env node
// check-component-plan.mjs — v20.2 component-plan gate (static route).
// Compares the brief's component_plan (sections -> catalogue ids) against
// the built source tree, and measures component overlap + concept
// repetition vs recent builds in the diversity history.
// verification/verify.mjs runs the same evaluation on the rendered DOM
// plus a source scan; this script is the no-browser route (static
// builds, CI, quick demos).
//
// Evidence law (v20.2): a data-component="<catalogue-id>" marker is
// required but no longer sufficient.
//   - react-tailwind / nextjs: each planned id must resolve to an actual
//     import in the scanned source (relative, @/ alias, library or core
//     path; ES, dynamic, re-export and require forms). Marker-only FAILs.
//     Next.js: an interactive component imported in an App Router server
//     file without 'use client' WARNs.
//   - vue / svelte: the import specifier must be the .vue / .svelte
//     adapter/port file for the planned id.
//   - astro: a native .astro import, or a React island import whose
//     binding is used with a client:* directive in the same file.
//   - html-css-js: each planned vanilla id must show twin inclusion —
//     the twin filename referenced (link/script/iframe/include) or a
//     copy present in the target tree — plus its marker, plus a script
//     tag or data-behaviour attribute when the twin source carries a
//     <script>. A planned non-vanilla id FAILs unless an exception with
//     a reason is recorded in brief.source_mix_exceptions.
// Stack values are the picker enum (not-specified | html-css-js |
// react-tailwind | nextjs | vue | astro | svelte | expo; legacy aliases
// react/next/html/react-native normalised; not-specified resolves to react-tailwind).
// Concept anti-repetition: same project + same concept id inside the
// diversity window FAILs; a different project reusing it WARNs.
//
// Usage:
//   node scripts/check-component-plan.mjs [--brief design-brief.json]
//        [--memory-dir <path>] [--catalogue <path>] [--strict]
//        <file-or-dir> [more...]
// Exit 1 on FAIL (missing markers, missing import/twin evidence,
// overlap > 0.8, same-project concept repeat, unreadable catalogue —
// FAIL by default, security group D; with --strict also on warnings),
// 0 otherwise, 2 on usage/IO. Hidden directories are scanned (except
// .git); tests/docs/fixtures never count as evidence; skipped and
// truncated scan entries are reported in the JSON `scan` field.
// A brief with no component_plan is a FAIL here: pipeline law says every
// build carries a plan (enhance-brief authors it).

import { readFileSync, existsSync, readdirSync, statSync, lstatSync, realpathSync } from 'node:fs';
import { join, basename, dirname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import {
  planEntriesFromBrief, markersFromHtml, evaluateComponentPlan,
  stackFromBrief, conceptFromBrief, isEvidencePath,
} from './lib/component-plan.mjs';

const KIT_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf('--' + name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : dflt;
};
const strict = args.includes('--strict');
const VALUE_FLAGS = ['--brief', '--memory-dir', '--catalogue'];
const targets = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && VALUE_FLAGS.includes(args[i - 1])));
if (args.includes('--help') || args.includes('-h') || !targets.length) {
  console.log('Usage: node scripts/check-component-plan.mjs [--brief design-brief.json] [--memory-dir <path>] [--catalogue <path>] [--strict] <file-or-dir> [more...]');
  process.exit(targets.length ? 0 : 2);
}

const briefPath = opt('brief', 'design-brief.json');
if (!existsSync(briefPath)) {
  console.error('check-component-plan: FAIL no brief at ' + briefPath + ' — pipeline law: author the brief (enhance-brief) before building; a build without a component plan cannot pass.');
  process.exit(1);
}
let brief;
try { brief = JSON.parse(readFileSync(briefPath, 'utf8')); }
catch (e) { console.error('check-component-plan: FAIL brief is not valid JSON: ' + e.message); process.exit(1); }
const planEntries = planEntriesFromBrief(brief);
const planned = planEntries.map((e) => e.catalogue_id);
if (!planned.length) {
  console.error('check-component-plan: FAIL brief has no component_plan — map sections to catalogue ids (core/components-library/catalogue.json) before building.');
  process.exit(1);
}

const stackInfo = stackFromBrief(brief);
const concept = conceptFromBrief(brief);

// Catalogue (kit-relative; --catalogue overrides for installed projects /
// tests). Unreadable catalogue: import/twin verification cannot run —
// recorded as a warning, and --strict fails on it. Never a silent pass.
const cataloguePath = opt('catalogue', join(KIT_ROOT, 'core/components-library/catalogue.json'));
let catalogue = null;
let catalogueReadable = true;
let catalogueWarning = null;
try {
  catalogue = JSON.parse(readFileSync(cataloguePath, 'utf8'));
  if (!catalogue || !Array.isArray(catalogue.components) || !catalogue.components.length) {
    throw new Error('catalogue has no components array');
  }
} catch (e) {
  catalogueReadable = false;
  catalogue = null;
  catalogueWarning = 'check-component-plan: catalogue unreadable at ' + cataloguePath +
    ' (' + e.message + ') — import/twin verification cannot run; FAIL by default';
}
const catalogueById = new Map((catalogue?.components || []).filter((c) => c?.id).map((c) => [c.id, c]));

// Catalogue component sources, read from the kit tree via the catalogue
// path — with containment: a catalogue entry pointing outside the kit
// (../../etc/passwd) is never read. Used for twin behaviour/content and
// copied-in component content verification.
const catalogueContents = {};
const twinSources = {};
const kitReal = (() => { try { return realpathSync(KIT_ROOT); } catch { return resolve(KIT_ROOT); } })();
for (const entry of planEntries) {
  const comp = catalogueById.get(entry.catalogue_id);
  if (!comp?.path) continue;
  const abs = resolve(KIT_ROOT, comp.path);
  const rel = relative(kitReal, abs);
  if (rel.startsWith('..' + sep) || rel === '..') continue;
  try {
    const real = realpathSync(abs);
    const realRel = relative(kitReal, real);
    if (realRel.startsWith('..' + sep) || realRel === '..') continue;
    catalogueContents[entry.catalogue_id] = readFileSync(real, 'utf8');
    if (stackInfo.resolved === 'html-css-js') {
      twinSources[entry.catalogue_id] = catalogueContents[entry.catalogue_id];
    }
  } catch { /* catalogue source unreadable; library-path route still checked */ }
}

const TEXT_EXT = /\.(html?|jsx?|tsx?|mts|cts|mjs|cjs|vue|svelte|astro|mdx)$/i;
const MAX_FILES = 5000;
const MAX_BYTES = 1000000;
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', 'out',
  '.next', 'coverage', 'vendor', '.verify-artifacts']);
const scan = { skipped: [], skippedCount: 0, truncated: false, unreadable: [] };
const noteSkipped = (path, why) => {
  scan.skippedCount++;
  if (scan.skipped.length < 50) scan.skipped.push({ path, why });
};
const visitedDirs = new Set();
function collect(path, out, rootReal) {
  if (out.length >= MAX_FILES) { scan.truncated = true; return; }
  let lst;
  try { lst = lstatSync(path); } catch (e) {
    console.error('check-component-plan: target not found: ' + path);
    process.exit(2);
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
  const st = statSync(path);
  if (st.isFile()) {
    if (st.size > MAX_BYTES) { noteSkipped(path, 'over ' + MAX_BYTES + ' bytes'); return; }
    out.push(path);
    return;
  }
  if (!st.isDirectory()) return;
  let realDir;
  try { realDir = realpathSync(path); } catch { realDir = resolve(path); }
  if (visitedDirs.has(realDir)) { noteSkipped(path, 'directory cycle'); return; }
  visitedDirs.add(realDir);
  let entries;
  try { entries = readdirSync(path, { withFileTypes: true }); }
  catch (e) { scan.unreadable.push({ path, error: e.message }); return; }
  for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const p = join(path, e.name);
    if (e.isDirectory() && SKIP_DIRS.has(e.name)) { noteSkipped(p, 'skipped directory'); continue; }
    if (e.isDirectory() || e.isSymbolicLink()) collect(p, out, rootReal);
    else if (TEXT_EXT.test(e.name)) collect(p, out, rootReal);
    if (out.length >= MAX_FILES) { scan.truncated = true; return; }
  }
}
const files = [];
for (const t of targets) {
  let rootReal;
  try { rootReal = realpathSync(t); } catch { rootReal = resolve(t); }
  collect(t, files, rootReal);
}
const sourceFiles = [];
for (const f of files) {
  try { sourceFiles.push({ path: f, text: readFileSync(f, 'utf8') }); }
  catch (e) { scan.unreadable.push({ path: f, error: e.message }); }
}
// Markers count only from evidence files (not tests/docs/fixtures).
const built = [];
for (const f of sourceFiles) {
  if (isEvidencePath(f.path)) built.push(...markersFromHtml(f.text));
}

// Diversity history (same resolution as roll-brief / verify).
function resolveMemoryDir() {
  const flag = opt('memory-dir');
  if (flag) return flag;
  if (process.env.UI_HARNESS_MEMORY_DIR) return process.env.UI_HARNESS_MEMORY_DIR;
  const global = join(homedir(), '.ui-harness', 'memory');
  if (existsSync(global)) return global;
  return 'memory';
}
const MEM = resolveMemoryDir();
const readJson = (file, dflt) => {
  const p = join(MEM, file);
  try { return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : dflt; } catch { return dflt; }
};
const state = readJson('diversity-state.json', { diversityWindow: 3 });
const WINDOW = Math.max(1, Number(state.diversityWindow) || 3);
const hist = readJson('generation-history.json', { builds: [] });
const project = brief.project || basename(process.cwd());
const windowBuilds = (hist.builds || []).slice(-WINDOW);
// Overlap excludes this project (verify auto-records itself); concept
// repetition includes it — same project + same concept is the FAIL case.
const recentBuilds = windowBuilds.filter((b) => b.project !== project);

const result = evaluateComponentPlan({
  planned,
  built,
  recentBuilds,
  planEntries,
  catalogue,
  catalogueReadable,
  resolvedStack: stackInfo.resolved || 'react-tailwind',
  sourceFiles,
  exceptions: Array.isArray(brief.source_mix_exceptions) ? brief.source_mix_exceptions : [],
  twinSources,
  catalogueContents,
  concept,
  project,
  conceptBuilds: windowBuilds,
});
if (!catalogueReadable) result.failures.unshift(catalogueWarning);
if (stackInfo.missing) result.warnings.push('check-component-plan: brief.stack missing — resolved to react-tailwind default; commit the picker value (strict mode fails on this)');
if (stackInfo.valid && stackInfo.resolved !== 'react-tailwind' && !stackInfo.stack_reason) {
  result.warnings.push('check-component-plan: stack "' + stackInfo.stack + '" has no stack_reason (strict mode fails on this)');
}
if (!concept) result.warnings.push('check-component-plan: brief.concept missing — commit concept {id, metaphor, scene} (strict mode fails on this)');
if (!stackInfo.valid) {
  result.failures.push('check-component-plan: brief stack "' + stackInfo.raw +
    '" is not a picker value (not-specified|html-css-js|react-tailwind|nextjs|vue|astro|svelte; aliases react/next/html accepted)');
}
const failed = result.failures.length > 0 || (strict && result.warnings.length > 0);
if (scan.truncated) result.warnings.push('check-component-plan: scan truncated at ' + MAX_FILES + ' files — evidence beyond the cap was not checked');
for (const u of scan.unreadable) result.warnings.push('check-component-plan: unreadable during scan: ' + u.path + ' (' + u.error + ')');
console.log(JSON.stringify({
  brief: briefPath,
  filesScanned: sourceFiles.length,
  scan,
  stack: stackInfo.stack,
  resolvedStack: stackInfo.resolved,
  concept: concept ? concept.id : null,
  catalogueReadable,
  strict,
  ...result,
}, null, 2));
for (const w of result.warnings) console.log('WARN ' + w);
for (const f of result.failures) console.log('FAIL ' + f);
console.log(failed
  ? 'check-component-plan: FAIL — planned components must appear as data-component markers AND as real imports (framework stacks) or included vanilla twins (html-css-js) in the built source'
  : 'check-component-plan: PASS (' + result.planned.length + ' planned, ' + result.built.length + ' built unique, max overlap ' + result.maxOverlap + ', stack ' + stackInfo.resolved + ')');
process.exit(failed ? 1 : 0);
