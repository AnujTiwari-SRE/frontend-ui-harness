#!/usr/bin/env node
// check-component-plan.mjs — v20.1 component-plan gate (static route).
// Compares the brief's component_plan (sections -> catalogue ids) against
// data-component="<catalogue-id>" markers in built HTML/source files, and
// measures component overlap vs recent builds in the diversity history.
// verification/verify.mjs runs the same evaluation on the rendered DOM;
// this script is the no-browser route (static builds, CI, quick demos).
//
// Usage:
//   node scripts/check-component-plan.mjs [--brief design-brief.json]
//        [--memory-dir <path>] <file-or-dir> [more...]
// Exit 1 on FAIL (missing planned markers, overlap > 0.8), 0 otherwise.
// A brief with no component_plan is a FAIL here: v20.1 pipeline law says
// every build carries a plan (enhance-brief authors it).

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, basename } from 'node:path';
import { homedir } from 'node:os';
import { planIdsFromBrief, markersFromHtml, evaluateComponentPlan } from './lib/component-plan.mjs';

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf('--' + name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : dflt;
};
const targets = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && ['--brief', '--memory-dir'].includes(args[i - 1])));
if (args.includes('--help') || args.includes('-h') || !targets.length) {
  console.log('Usage: node scripts/check-component-plan.mjs [--brief design-brief.json] [--memory-dir <path>] <file-or-dir> [more...]');
  process.exit(targets.length ? 0 : 2);
}

const briefPath = opt('brief', 'design-brief.json');
if (!existsSync(briefPath)) {
  console.error('check-component-plan: FAIL no brief at ' + briefPath + ' — v20.1 pipeline law: author the brief (enhance-brief) before building; a build without a component plan cannot pass.');
  process.exit(1);
}
let brief;
try { brief = JSON.parse(readFileSync(briefPath, 'utf8')); }
catch (e) { console.error('check-component-plan: FAIL brief is not valid JSON: ' + e.message); process.exit(1); }
const planned = planIdsFromBrief(brief);
if (!planned.length) {
  console.error('check-component-plan: FAIL brief has no component_plan — map sections to catalogue ids (core/components-library/catalogue.json) before building.');
  process.exit(1);
}

const TEXT_EXT = /\.(html?|jsx?|tsx?|vue|svelte|astro|mdx?)$/i;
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
const built = [];
for (const f of files) built.push(...markersFromHtml(readFileSync(f, 'utf8')));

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
const recentBuilds = (hist.builds || []).slice(-WINDOW).filter((b) => b.project !== project);

const result = evaluateComponentPlan({ planned, built, recentBuilds });
console.log(JSON.stringify({ brief: briefPath, filesScanned: files.length, ...result }, null, 2));
for (const w of result.warnings) console.log('WARN ' + w);
for (const f of result.failures) console.log('FAIL ' + f);
console.log(result.failures.length
  ? 'check-component-plan: FAIL — planned components must appear as data-component markers in the built markup'
  : 'check-component-plan: PASS (' + result.planned.length + ' planned, ' + result.built.length + ' built unique, max overlap ' + result.maxOverlap + ')');
process.exit(result.failures.length ? 1 : 0);
