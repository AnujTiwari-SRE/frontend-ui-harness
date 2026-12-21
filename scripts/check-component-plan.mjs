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
// overlap > 0.8, same-project concept repeat; with --strict also on
// warnings, e.g. an unreadable catalogue), 0 otherwise, 2 on usage/IO.
// A brief with no component_plan is a FAIL here: pipeline law says every
// build carries a plan (enhance-brief authors it).

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import {
  planEntriesFromBrief, markersFromHtml, evaluateComponentPlan,
  stackFromBrief, conceptFromBrief,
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
} catch (e) {
  catalogueReadable = false;
  catalogue = null;
  catalogueWarning = 'check-component-plan: catalogue unreadable at ' + cataloguePath +
    ' (' + e.message + ') — import/twin verification skipped, markers only (strict mode fails on this)';
}
const catalogueById = new Map((catalogue?.components || []).filter((c) => c?.id).map((c) => [c.id, c]));

// Vanilla twin sources (html-css-js behaviour check), read from the kit
// tree via the catalogue path. Missing twin file: behaviour unverified.
const twinSources = {};
if (stackInfo.resolved === 'html-css-js') {
  for (const entry of planEntries) {
    const comp = catalogueById.get(entry.catalogue_id);
    if (!comp?.path) continue;
    try { twinSources[entry.catalogue_id] = readFileSync(join(KIT_ROOT, comp.path), 'utf8'); }
    catch { /* twin source unreadable; inclusion + marker still checked */ }
  }
}

const TEXT_EXT = /\.(html?|jsx?|tsx?|mts|cts|mjs|cjs|vue|svelte|astro|mdx?)$/i;
function collect(path, out) {
  if (!existsSync(path)) { console.error('check-component-plan: target not found: ' + path); process.exit(2); }
  const st = statSync(path);
  if (st.isFile()) { out.push(path); return; }
  for (const e of readdirSync(path, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = join(path, e.name);
    if (e.isDirectory()) collect(p, out);
    else if (TEXT_EXT.test(e.name)) out.push(p);
  }
}
const files = [];
for (const t of targets) collect(t, files);
const sourceFiles = files.map((f) => ({ path: f, text: readFileSync(f, 'utf8') }));
const built = [];
for (const f of sourceFiles) built.push(...markersFromHtml(f.text));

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
  concept,
  project,
  conceptBuilds: windowBuilds,
});
if (!catalogueReadable) result.warnings.unshift(catalogueWarning);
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
console.log(JSON.stringify({
  brief: briefPath,
  filesScanned: files.length,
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
