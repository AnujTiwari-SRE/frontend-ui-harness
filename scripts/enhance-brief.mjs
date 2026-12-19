#!/usr/bin/env node
// enhance-brief.mjs — deterministic validator + auditor for enhance-brief
// briefs (skills/enhance-brief/SKILL.md, canonical detail:
// core/references/enhance-brief-and-brief-audit.md).
//
// The agent authors the brief; this script never authors design. It checks
// the brief against the kit registries (core/components-library/
// catalogue.json, core/business-themes.json, core/font-pairings.json), the
// facts ledger, the anti-slop lexicon and the diversity baton, and emits a
// JSON report whose `brief_audit` block is the filled audit to paste back
// into the brief. Adapted pattern: Google enhance-prompt (Apache-2.0, see
// THIRD-PARTY-NOTICES.md) — standalone, no Stitch MCP/account/service.
//
// Usage:
//   node scripts/enhance-brief.mjs validate <brief.json>
//        [--facts <facts.json>] [--previous <prev-brief.json>]
//        [--strict] [--repair] [--out <repaired-brief.json>]
//        [--memory-dir <path>]  (diversity history for concept repeats;
//        default: $UI_HARNESS_MEMORY_DIR > ~/.ui-harness/memory > ./memory)
//
// v20.2: brief.stack is a picker value (not-specified | html-css-js |
// react-tailwind | nextjs | vue | astro | svelte; legacy aliases
// react/next/html normalised, request.stack still read as fallback),
// brief.concept {id, metaphor, scene} is required in strict mode, and
// the component plan must meet the source-mix quota (>=40% of coverable
// planned ids from vengeance/skiper/twentyfirst or vanilla lineage
// thereof, >=1 shadcn when interactive families are planned; exceptions
// only via source_mix_exceptions[{rule, reason}], audited). Shared logic
// lives in scripts/lib/component-plan.mjs.
//   node scripts/enhance-brief.mjs audit <brief.json> [same flags]
//        (audit is an alias: identical checks, identical output)
//   Registry overrides (installed projects / tests):
//        [--catalogue <path>] [--business-themes <path>]
//        [--font-pairings <path>]
//
// Exit codes: 0 = verdict pass, 1 = verdict fail, 2 = usage / IO / parse
// error. The JSON report always goes to stdout; usage text to stderr.
//
// --repair is a 1-shot deterministic repair with a closed action list
// (drop unknown catalogue ids, correct a wrong family from the catalogue,
// normalise fallback_reason "none" -> null, recompute the diversity
// difference + brief_audit, set fallback_reason for what it actually did).
// It NEVER rewrites facts, copy, palette, typography or archetype: slop,
// invented facts and diversity repeats stay failures for the agent to fix.
// No silent fallback: every repair action is listed in report.repairs and
// any fallback taken sets fallback_reason + fallback_note.
//
// v20.5: additive brief fields after art_direction —
// motion_choreography {engine, ownership, pin_budget, reduced_motion}
// (Blueprint 34), scene_3d {route: r3f|spline|distilled|none, fallback,
// poster, budget_kb} (Blueprints 35/37), contracts {editor_hygiene: true,
// ai_rules_digest: <hex digest>|"pending"} (contracts 33/36, beside the
// router cap). Missing warns (strict fails) ONLY when the blueprint
// trigger is present (declared id or intent keywords); present-but-
// invalid always errors. Schema stays 1.0; old briefs keep validating.

import { readFileSync, writeFileSync, existsSync, realpathSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import {
  STACKS, STACK_ALIASES, STACK_FRAMEWORK, stackFromBrief, conceptFromBrief,
  conceptNamePriming, evaluateConceptRepeat, evaluateSourceMix,
} from './lib/component-plan.mjs';
import { loadPaletteRegistry, characterFromBrief, resolveBriefPalette, judgePalette, PALETTE_FAMILIES, bucketOf } from './lib/palette-character.mjs';
import { evaluateComposition, componentLessSections } from './lib/composition.mjs';
import { createHash } from 'node:crypto';

const KIT_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export { STACKS, STACK_ALIASES };
export const SURFACES = [
  'workspace', 'dashboard', 'landing', 'commerce',
  'local-business', 'portfolio', 'devtools', 'editorial', 'game',
];
// Canonical "no fallback taken" is null. "none" is accepted as an alias
// and normalised to null in the audit (repair rewrites it in the brief).
export const FALLBACK_REASONS = [
  'none', 'missing-facts', 'missing-catalogue-match', 'contrast-repair',
  'diversity-repair', 'stack-constraint',
];
export const SCHEMA_VERSION = '1.0';

// Anti-slop lexicon: the enhance-brief list merged with the kit's existing
// lexical list (scripts/lint-ui.sh slop-lexical + anti-slop-copy, and
// core/references/human-craft-and-unslop-gate.md Pass 1). Case-insensitive,
// word-boundary matched. Phrases allow a comma / "and" between adjectives
// ("clean, minimal", "sophisticated and trustworthy").
const SLOP = [
  'clean minimal', 'sophisticated trustworthy', 'elevate experience',
  'seamless solutions', 'elevate your', "in today's fast-paced",
  'in todays fast-paced', 'fast-paced world', 'world-class', 'revolutionary',
  'unlock', 'seamless', 'cutting-edge', 'supercharge', 'delve', 'tapestry',
  // lint-ui.sh / human-craft gate list:
  'unleash', 'elevate', 'next-gen', 'next-generation', 'empower',
  'testament', 'revolutionize', 'streamline', 'all-in-one',
  'built for modern teams', 'lorem ipsum', 'john doe', 'jane doe',
  'acme corp', 'acme inc',
];
const slopRegex = (phrase) => {
  const parts = phrase.split(' ').map((w) =>
    w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, "['’]"));
  const body = parts.join('(?:\\s*,\\s*(?:and\\s+)?|\\s+(?:and\\s+)?)');
  return new RegExp(`(?<![\\w-])${body}(?![\\w-])`, 'i');
};
const SLOP_PATTERNS = SLOP.map((phrase) => ({ phrase, re: slopRegex(phrase) }));

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const normId = (v) => (isObj(v) ? v.id : v);
const lower = (v) => String(v ?? '').trim().toLowerCase();

// ---------- registries ----------
function loadJson(path, label) {
  if (!existsSync(path)) return { error: `${label} registry not found: ${path}` };
  try { return { data: JSON.parse(readFileSync(path, 'utf8')) }; }
  catch (e) { return { error: `${label} registry is not valid JSON (${path}): ${e.message}` }; }
}

export function loadRegistries(overrides = {}) {
  const cat = loadJson(overrides.catalogue || join(KIT_ROOT, 'core/components-library/catalogue.json'), 'catalogue');
  const themes = loadJson(overrides.businessThemes || join(KIT_ROOT, 'core/business-themes.json'), 'business-themes');
  const fonts = loadJson(overrides.fontPairings || join(KIT_ROOT, 'core/font-pairings.json'), 'font-pairings');
  const conceptsReg = loadJson(overrides.concepts || join(KIT_ROOT, 'core/concepts.json'), 'concepts');
  // A missing catalogue downgrades source-mix / catalogue checks to a
  // recorded warning (strict mode fails on it) rather than a hard error:
  // the audit must say the quota was not verified, never silently pass.
  const errors = [themes, fonts].filter((r) => r.error).map((r) => r.error);
  const catalogueError = cat.error || null;
  const components = new Map();
  for (const c of cat.data?.components || []) if (c?.id) components.set(c.id, c);
  const themeById = new Map();
  for (const t of themes.data?.themes || []) {
    if (!t?.id) continue;
    themeById.set(t.id, t);
    for (const a of t.aliases || []) themeById.set(a, t);
  }
  const pairingById = new Map();
  for (const p of fonts.data?.pairings || []) if (p?.id) pairingById.set(p.id, p);
  const conceptSeeds = new Map();
  for (const c of conceptsReg.data?.concepts || []) if (c?.id) conceptSeeds.set(c.id, c);
  return { components, themeById, pairingById, conceptSeeds, catalogueError, errors };
}

// ---------- facts ledger ----------
function normaliseLedger(raw) {
  const ledger = { known: {}, inferred: {}, assumed: [] };
  if (!isObj(raw)) return ledger;
  if (isObj(raw.known)) ledger.known = raw.known;
  if (isObj(raw.inferred)) ledger.inferred = raw.inferred;
  if (Array.isArray(raw.assumed)) ledger.assumed = raw.assumed;
  else if (isObj(raw.assumed)) {
    ledger.assumed = Object.entries(raw.assumed).map(([field, value]) => ({ field, value }));
  }
  return ledger;
}

// A --facts file is either a ledger ({known,inferred,assumed}) or a flat
// object of known facts. It supplements the brief ledger; a conflicting
// value for the same known/inferred key is an error, never an override —
// the ledger is immutable once authored.
function mergeFacts(ledger, factsRaw, errors) {
  if (!isObj(factsRaw)) return ledger;
  const ext = (isObj(factsRaw.known) || isObj(factsRaw.inferred) || factsRaw.assumed !== undefined)
    ? normaliseLedger(factsRaw)
    : { known: factsRaw, inferred: {}, assumed: [] };
  for (const bucket of ['known', 'inferred']) {
    for (const [k, v] of Object.entries(ext[bucket])) {
      if (k in ledger[bucket] && JSON.stringify(ledger[bucket][k]) !== JSON.stringify(v)) {
        errors.push({ code: 'facts-conflict', field: `facts_ledger.${bucket}.${k}`,
          message: `--facts value for "${k}" conflicts with the brief ledger; the ledger is immutable, resolve it in the brief` });
      } else ledger[bucket][k] = v;
    }
  }
  const seen = new Set(ledger.assumed.map((a) => JSON.stringify(a)));
  for (const a of ext.assumed) if (!seen.has(JSON.stringify(a))) ledger.assumed.push(a);
  return ledger;
}

// ---------- numeral / claim extraction ----------
// Claims are numerals, optionally dressed as currency, percent, rating
// (n/5, n stars), multiplier (nx) or magnitude (nk / nM, normalised).
// Matching is by numeric value against the ledger, so a ledger price of
// 499 backs "₹499" and a ledger discount of 20 backs "20%". Structural
// enumeration ("step 2", "part 3", "2 of 5" paging) is not a claim.
const NUM_RE = /(?<![\w.])(?:(₹|\$|€|£|Rs\.?|INR|USD|EUR|GBP)\s*)?(\d(?:[\d,]*\d)?(?:\.\d+)?)(\s*(?:%|percent\b|stars?\b|\/\s*5\b|x\b|\+|k\b|M\b))?/gi;
const STRUCTURAL_BEFORE = /\b(step|part|phase|section|chapter|stage|level|tier)\s*$/i;

export function extractClaims(text) {
  const claims = [];
  const s = String(text);
  for (const m of s.matchAll(NUM_RE)) {
    const before = s.slice(Math.max(0, m.index - 16), m.index);
    const after = s.slice(m.index + m[0].length, m.index + m[0].length + 10);
    if (STRUCTURAL_BEFORE.test(before)) continue;
    if (/^\s+of\s+\d+\b/.test(after) && !m[3]) continue; // "2 of 5" paging
    let value = parseFloat(m[2].replace(/,/g, ''));
    if (/\bk\b/i.test(m[3] || '')) value *= 1e3;
    if (/\bM\b/.test(m[3] || '')) value *= 1e6;
    claims.push({ token: m[0].trim(), value });
  }
  return claims;
}

function ledgerValues(ledger, rawRequest) {
  const solid = new Set();   // known + inferred + the user's own words
  const assumed = new Set(); // assumed bucket only: must be flagged in copy
  const add = (set, v) => {
    if (typeof v === 'number') set.add(v);
    else if (typeof v === 'string') for (const c of extractClaims(v)) set.add(c.value);
    else if (Array.isArray(v)) v.forEach((x) => add(set, x));
    else if (isObj(v)) Object.values(v).forEach((x) => add(set, x));
  };
  Object.values(ledger.known).forEach((v) => add(solid, v));
  Object.values(ledger.inferred).forEach((v) => add(solid, v));
  if (typeof rawRequest === 'string') add(solid, rawRequest);
  for (const a of ledger.assumed) add(assumed, isObj(a) ? (a.value ?? a) : a);
  return { solid, assumed };
}

// Copy-bearing subtrees. Direction fields (tone, imagery, constraints)
// are not claims and are not fact-scanned.
const COPY_KEYS = ['copy', 'headline', 'subhead', 'body', 'text', 'stats',
  'claims', 'examples', 'cta', 'ctas', 'title', 'label', 'price', 'rating'];
const COPY_SKIP_KEYS = new Set(['avoid', 'banned', 'do_not_use', 'tone', 'motion_choreography', 'scene_3d', 'contracts', 'ai_rules_digest',
  'register', 'description', 'direction', 'id', 'catalogue_id', 'family',
  'section', 'assumed_ids', 'data_assumed']);

function scanCopy(node, path, flagged, visit) {
  if (typeof node === 'string') { visit(node, path, flagged); return; }
  if (Array.isArray(node)) { node.forEach((v, i) => scanCopy(v, `${path}[${i}]`, flagged, visit)); return; }
  if (!isObj(node)) return;
  const here = flagged || node.assumed === true ||
    (Array.isArray(node.assumed_ids) && node.assumed_ids.length > 0) ||
    (typeof node.data_assumed === 'string' && node.data_assumed.length > 0);
  for (const [k, v] of Object.entries(node)) {
    if (COPY_SKIP_KEYS.has(k)) continue;
    scanCopy(v, `${path}.${k}`, here, visit);
  }
}

function copyRoots(brief) {
  const roots = [];
  // copy_voice as a string is example copy; as an object only its
  // examples/do lists are copy (tone/register are direction).
  if (typeof brief.copy_voice === 'string') roots.push(['copy_voice', brief.copy_voice]);
  else if (isObj(brief.copy_voice)) {
    for (const k of ['examples', 'do']) {
      if (brief.copy_voice[k] !== undefined) roots.push([`copy_voice.${k}`, brief.copy_voice[k]]);
    }
  }
  for (const k of ['copy', 'sections', 'section_copy', 'stats', 'claims']) {
    if (brief[k] !== undefined) roots.push([k, brief[k]]);
  }
  if (Array.isArray(brief.component_plan)) {
    brief.component_plan.forEach((entry, i) => {
      if (!isObj(entry)) return;
      for (const k of COPY_KEYS) {
        if (entry[k] !== undefined) roots.push([`component_plan[${i}].${k}`, entry[k]]);
      }
      if (entry.assumed === true) roots.push([`component_plan[${i}].__assumed`, { assumed: true }]);
    });
  }
  return roots;
}

// ---------- anti-slop scan ----------
// Everything except the user's raw words, the facts ledger, the audit,
// the previous-build baton, constraints (which legitimately name bans)
// and id/enum/token fields.
const SLOP_SKIP_PATHS = [/^request\.raw$/, /^facts_ledger(\.|$)/,
  /^brief_audit(\.|$)/, /^diversity_baton\.previous(\.|$)/, /^constraints(\.|$)/];
const SLOP_SKIP_KEYS = new Set(['id', 'catalogue_id', 'family', 'stack',
  'rule', 'surface', 'business_theme', 'typography_pairing', 'fallback_reason',
  'palette_family', 'archetype_seed', 'schema_version', 'source', 'character',
  'avoid', 'banned', 'do_not_use', 'assumed_ids', 'data_assumed', 'section',
  'motion_choreography', 'scene_3d', 'contracts', 'engine', 'ownership',
  'pin_budget', 'reduced_motion', 'route', 'poster', 'budget_kb',
  'editor_hygiene', 'ai_rules_digest', 'active_blueprints', 'blueprints',
  'blueprint_ids', 'intent_blueprints', 'intent']);

function scanSlop(node, path, hits) {
  if (typeof node === 'string') {
    if (SLOP_SKIP_PATHS.some((re) => re.test(path))) return;
    for (const { phrase, re } of SLOP_PATTERNS) {
      const m = node.match(re);
      if (m) hits.push({ phrase, field: path,
        excerpt: node.slice(Math.max(0, m.index - 24), m.index + m[0].length + 24).trim() });
    }
    return;
  }
  if (Array.isArray(node)) { node.forEach((v, i) => scanSlop(v, `${path}[${i}]`, hits)); return; }
  if (!isObj(node)) return;
  for (const [k, v] of Object.entries(node)) {
    if (SLOP_SKIP_KEYS.has(k)) continue;
    if (path === 'palette_roles') continue; // token names, not copy
    scanSlop(v, path ? `${path}.${k}` : k, hits);
  }
}

// ---------- diversity baton ----------
// Diversity history resolution — same as check-component-plan / verify:
// --memory-dir > $UI_HARNESS_MEMORY_DIR > ~/.ui-harness/memory (when it
// exists) > ./memory. opts.history (array or {builds}) overrides the
// file read; opts.history === null disables it (tests / first builds).
function loadDiversityHistory(opts = {}) {
  if (opts.history === null) return { builds: [], window: 3, source: 'disabled' };
  if (opts.history !== undefined) {
    const builds = Array.isArray(opts.history) ? opts.history : (opts.history?.builds || []);
    return { builds, window: Math.max(1, Number(opts.diversityWindow) || 3), source: 'option' };
  }
  const mem = opts.memoryDir || process.env.UI_HARNESS_MEMORY_DIR ||
    (existsSync(join(homedir(), '.ui-harness', 'memory'))
      ? join(homedir(), '.ui-harness', 'memory') : 'memory');
  const read = (file, dflt) => {
    try {
      const path = join(mem, file);
      return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : dflt;
    } catch { return dflt; }
  };
  const state = read('diversity-state.json', { diversityWindow: 3 });
  const hist = read('generation-history.json', { builds: [] });
  return {
    builds: Array.isArray(hist.builds) ? hist.builds : [],
    window: Math.max(1, Number(state.diversityWindow) || 3),
    source: opts.memoryDir || process.env.UI_HARNESS_MEMORY_DIR ? 'memory-dir'
      : mem === 'memory' ? 'project-memory' : 'global-memory',
  };
}

function normalisePrevious(raw) {
  if (!isObj(raw)) return null;
  const ids = Array.isArray(raw.component_ids) ? raw.component_ids
    : Array.isArray(raw.component_plan)
      ? raw.component_plan.map((e) => (isObj(e) ? e.catalogue_id : e)).filter(Boolean)
      : [];
  const prev = {
    project: raw.project ?? null,
    concept: raw.concept ?? raw.conceptId ?? null,
    archetype: raw.archetype ?? raw.archetype_seed ?? null,
    palette_family: raw.palette_family ?? null,
    font_pairing: normId(raw.font_pairing ?? raw.typography_pairing) ?? null,
    component_ids: ids,
  };
  return (prev.archetype || prev.palette_family || prev.font_pairing || ids.length) ? prev : null;
}

function measureDiversity(brief, previous, previousSource) {
  const currentIds = [...new Set((Array.isArray(brief.component_plan) ? brief.component_plan : [])
    .map((e) => (isObj(e) ? e.catalogue_id : null)).filter(Boolean))];
  if (!previous) {
    return { measured: false, previous_source: previousSource, pass: null,
      archetype_differs: null, palette_family_differs: null,
      font_pairing_differs: null,
      component_overlap: { shared: 0, current: currentIds.length, previous: 0, ratio: null, jaccard: null } };
  }
  const prevIds = [...new Set(previous.component_ids)];
  const shared = currentIds.filter((id) => prevIds.includes(id)).length;
  const union = new Set([...currentIds, ...prevIds]).size;
  const ratio = currentIds.length ? shared / currentIds.length : 0;
  const archetypeDiffers = lower(brief.archetype_seed) !== lower(previous.archetype);
  const paletteDiffers = lower(brief.palette_family) !== lower(previous.palette_family);
  const fontDiffers = lower(normId(brief.typography_pairing)) !== lower(previous.font_pairing);
  // Rule (documented in the reference): (archetype OR palette family
  // differs) AND font pairing differs AND component overlap <= 50% of
  // the current plan. A repeat on any leg fails.
  const pass = (archetypeDiffers || paletteDiffers) && fontDiffers && ratio <= 0.5;
  return { measured: true, previous_source: previousSource, pass,
    archetype_differs: archetypeDiffers, palette_family_differs: paletteDiffers,
    font_pairing_differs: fontDiffers,
    component_overlap: { shared, current: currentIds.length, previous: prevIds.length,
      ratio: Math.round(ratio * 1000) / 1000,
      jaccard: union ? Math.round((shared / union) * 1000) / 1000 : 0 } };
}

// ---------- repair (closed action list, see header) ----------
function repairBrief(brief, registries) {
  const repaired = JSON.parse(JSON.stringify(brief));
  const actions = [];
  const stackInfo = stackFromBrief(repaired);
  if (stackInfo.valid && !stackInfo.missing && repaired.stack !== stackInfo.stack) {
    actions.push({ action: 'normalise-stack', from: repaired.stack ?? repaired.request?.stack ?? null,
      to: stackInfo.stack, ...(stackInfo.aliasFrom ? { alias_from: stackInfo.aliasFrom } : {}) });
    repaired.stack = stackInfo.stack;
  }
  if (typeof repaired.concept === 'string' && repaired.concept.trim()) {
    const concept = conceptFromBrief(repaired);
    repaired.concept = { id: concept.id, metaphor: concept.metaphor, scene: concept.scene };
    actions.push({ action: 'normalise-concept', to: concept.id });
  }
  if (Array.isArray(repaired.component_plan) && !registries.catalogueError) {
    const kept = [];
    for (const entry of repaired.component_plan) {
      const id = isObj(entry) ? entry.catalogue_id : null;
      const comp = id ? registries.components.get(id) : null;
      if (!comp) {
        actions.push({ action: 'drop-unknown-component', catalogue_id: id ?? null,
          reason: 'id not in catalogue.json; dropped, not substituted' });
        continue;
      }
      if (entry.family !== undefined && lower(entry.family) !== lower(comp.family)) {
        actions.push({ action: 'correct-family', catalogue_id: id,
          from: entry.family, to: comp.family });
        entry.family = comp.family;
      }
      kept.push(entry);
    }
    repaired.component_plan = kept;
  }
  if (repaired.fallback_reason === 'none') {
    repaired.fallback_reason = null;
    actions.push({ action: 'normalise-fallback-reason', from: 'none', to: null });
  }
  const dropped = actions.some((a) => a.action === 'drop-unknown-component');
  if (dropped && (repaired.fallback_reason === null || repaired.fallback_reason === undefined)) {
    repaired.fallback_reason = 'missing-catalogue-match';
    repaired.fallback_note = 'enhance-brief --repair dropped catalogue ids that do not exist; no substitute was invented.';
    actions.push({ action: 'set-fallback-reason', to: 'missing-catalogue-match' });
  } else if (dropped) {
    actions.push({ action: 'keep-fallback-reason', kept: repaired.fallback_reason,
      note: 'components were also dropped; existing fallback_reason left untouched' });
  }
  return { repaired, actions };
}

// ---------- main validation ----------
export function validateBrief(inputBrief, opts = {}) {
  const registries = opts.registries || loadRegistries(opts.registryOverrides);
  const errors = [];
  const warnings = [];
  const err = (code, field, message) => errors.push({ code, field, message });
  const warn = (code, field, message) => warnings.push({ code, field, message });

  let brief = inputBrief;
  let repairs = [];
  if (opts.repair && isObj(brief)) {
    const r = repairBrief(brief, registries);
    brief = r.repaired;
    repairs = r.actions;
  }
  if (!isObj(brief)) {
    err('schema', '(root)', 'brief must be a JSON object');
    brief = {};
  }
  for (const e of registries.errors) err('registry-missing', '(registry)', e + ' — failing closed, registry checks cannot run');
  if (registries.catalogueError) {
    warn('catalogue-unreadable', '(registry)',
      registries.catalogueError + ' — catalogue, source-mix quota and family-coverage checks ' +
      'cannot run and are recorded unverified in the audit (strict mode fails on this)');
  }

  // --- schema shape / enums ---
  if (brief.schema_version !== SCHEMA_VERSION) {
    err('schema-version', 'schema_version',
      `schema_version must be "${SCHEMA_VERSION}", got ${JSON.stringify(brief.schema_version ?? null)}`);
  }
  const req = isObj(brief.request) ? brief.request : {};
  if (!isObj(brief.request)) err('schema', 'request', 'request {raw, surface, stack} is required');
  if (typeof req.raw !== 'string' || !req.raw.trim()) err('schema', 'request.raw', 'request.raw (the user prompt, verbatim) is required');
  if (!SURFACES.includes(req.surface)) err('enum', 'request.surface', `surface must be one of ${SURFACES.join('|')}, got ${JSON.stringify(req.surface ?? null)}`);
  // --- stack picker (v20.2) ---
  const stackInfo = stackFromBrief(brief);
  if (!stackInfo.valid) {
    err('enum', 'stack',
      `stack must be one of ${STACKS.join('|')} (legacy aliases ${Object.entries(STACK_ALIASES).map(([a, c]) => a + '->' + c).join(', ')} accepted), got ${JSON.stringify(stackInfo.raw ?? null)}`);
  } else if (stackInfo.missing) {
    warn('stack-missing', 'stack',
      'brief.stack is missing; component-rich builds default to react-tailwind ' +
      '(recorded as not-specified in the audit) — commit the picker value in the brief (strict mode fails on this)');
  }
  if (stackInfo.mismatch) {
    err('stack-mismatch', 'stack',
      `brief.stack "${stackInfo.mismatch.brief_stack}" disagrees with request.stack "${stackInfo.mismatch.request_stack}"; commit one stack`);
  }
  if (stackInfo.stack_reason_raw !== null && stackInfo.stack_reason_raw !== undefined &&
      typeof stackInfo.stack_reason_raw !== 'string') {
    err('schema', 'stack_reason', 'stack_reason must be a string');
  } else if (stackInfo.valid && stackInfo.resolved !== 'react-tailwind' && !stackInfo.stack_reason) {
    warn('stack-reason-missing', 'stack_reason',
      `stack "${stackInfo.stack}" is not the react-tailwind default and carries no stack_reason — ` +
      'state why this stack was chosen (strict mode fails on this)');
  }
  const backendConstraints = (Array.isArray(brief.constraints) ? brief.constraints : [])
    .filter((c) => typeof c === 'string' && /express|postgres|backend/i.test(c));
  // --- concept (v20.2) ---
  const concept = conceptFromBrief(brief);
  if (!concept) {
    warn('concept-missing', 'concept',
      'brief.concept {id, metaphor, scene} is missing — commit a concept/motif ' +
      '(core/concepts.json seeds are a starting set, not a ceiling; strict mode fails on this)');
  } else if (concept.invalid || !concept.id) {
    err('schema', 'concept', 'concept must be {id, metaphor, scene} or a plain string naming the motif');
  } else if (concept.plain_string) {
    warn('concept-plain-string', 'concept',
      'plain-string concept no longer passes strict (v20.6): commit {id, metaphor, scene} with a concrete scene');
  } else if (!concept.metaphor || !concept.scene) {
    warn('concept-incomplete', 'concept',
      'concept needs both a metaphor and a scene (what the surface is, and the concrete scene the sections stage)');
  }

  if (!isObj(brief.facts_ledger)) err('schema', 'facts_ledger', 'facts_ledger {known, inferred, assumed} is required');
  const ledger = mergeFacts(normaliseLedger(brief.facts_ledger), opts.facts, errors);

  if (!('business_theme' in brief)) err('schema', 'business_theme', 'business_theme is required (a theme id, or null with the roll unconstrained)');
  if (typeof brief.archetype_seed !== 'string' || !brief.archetype_seed.trim()) {
    err('schema', 'archetype_seed', 'archetype_seed is required (e.g. "L3" from roll-brief)');
  } else if (!/^L[1-8]\b/i.test(brief.archetype_seed.trim())) {
    warn('archetype-seed', 'archetype_seed', `archetype_seed "${brief.archetype_seed}" is not an L1-L8 matrix archetype; diversity comparison is string equality`);
  }
  if (typeof brief.palette_family !== 'string' || !brief.palette_family.trim()) {
    err('schema', 'palette_family', 'palette_family (hue family, e.g. "rose") is required for the diversity baton');
  } else if (!PALETTE_FAMILIES.includes(lower(brief.palette_family))) {
    err('palette-family-enum', 'palette_family',
      `palette_family "${brief.palette_family}" is not one of ${PALETTE_FAMILIES.join('|')} (v20.6 measured validator)`);
  }
  if (!isObj(brief.palette_roles)) err('schema', 'palette_roles', 'palette_roles {background, surface, primary, accent, ...} is required');
  if (normId(brief.typography_pairing) === undefined || normId(brief.typography_pairing) === null) {
    err('schema', 'typography_pairing', 'typography_pairing (an id from core/font-pairings.json) is required');
  }
  if (!Array.isArray(brief.component_plan) || brief.component_plan.length === 0) {
    err('schema', 'component_plan', 'component_plan must be a non-empty array of {catalogue_id, family, section}');
  }
  if (!Array.isArray(brief.section_order) || brief.section_order.length === 0) {
    err('schema', 'section_order', 'section_order must be a non-empty array of section names');
  }
  if (!Array.isArray(brief.motion_presets)) err('schema', 'motion_presets', 'motion_presets must be an array (empty only for a deliberate Tier-0 surface)');
  else if (brief.motion_presets.length === 0 &&
      !/tier-?0|no motion|static/i.test((Array.isArray(brief.constraints) ? brief.constraints : []).join(' '))) {
    warn('motion-empty', 'motion_presets', 'motion_presets is empty; state the Tier-0 reason in constraints if deliberate');
  }
  if (typeof brief.imagery_direction !== 'string' || !brief.imagery_direction.trim()) {
    err('schema', 'imagery_direction', 'imagery_direction is required (or "none — <reason>")');
  }
  if (brief.copy_voice === undefined) err('schema', 'copy_voice', 'copy_voice is required (string, or {tone, examples[]})');
  if (!Array.isArray(brief.constraints)) err('schema', 'constraints', 'constraints must be an array of strings');
  if (!isObj(brief.diversity_baton)) err('schema', 'diversity_baton', 'diversity_baton {previous, difference} is required (previous: null on a first build)');

  // fallback_reason: null = no fallback taken; an enum value = a fallback
  // WAS taken and must be documented. Anything else is rejected.
  if (!('fallback_reason' in brief)) {
    err('schema', 'fallback_reason', 'fallback_reason is required: null if no fallback was taken, else one of ' + FALLBACK_REASONS.slice(1).join('|'));
  } else if (brief.fallback_reason !== null && !FALLBACK_REASONS.includes(brief.fallback_reason)) {
    err('enum', 'fallback_reason', `fallback_reason must be null or one of ${FALLBACK_REASONS.join('|')}, got ${JSON.stringify(brief.fallback_reason)}`);
  }
  const fallbackTaken = brief.fallback_reason !== null && brief.fallback_reason !== 'none' &&
    FALLBACK_REASONS.includes(brief.fallback_reason);
  if (fallbackTaken && !brief.fallback_note && !isObj(brief.brief_audit) && repairs.length === 0) {
    warn('fallback-undocumented', 'fallback_reason',
      `fallback_reason "${brief.fallback_reason}" claims a fallback but no fallback_note / brief_audit documents it; no silent fallback`);
  }

  // --- palette roles: token names only ---
  const brandHexes = new Set();
  const collectHex = (v) => {
    if (typeof v === 'string') for (const m of v.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) brandHexes.add(m[0].toLowerCase());
    else if (Array.isArray(v)) v.forEach(collectHex);
    else if (isObj(v)) Object.values(v).forEach(collectHex);
  };
  collectHex(ledger.known); collectHex(ledger.inferred);
  const CSS_COLOURS = new Set(['red', 'blue', 'green', 'black', 'white', 'gray', 'grey',
    'purple', 'violet', 'pink', 'orange', 'yellow', 'brown', 'gold', 'silver', 'transparent']);
  if (isObj(brief.palette_roles)) {
    for (const role of ['background', 'surface', 'primary', 'accent']) {
      if (!(role in brief.palette_roles)) err('palette-role-missing', `palette_roles.${role}`, `palette_roles.${role} is required`);
    }
    for (const role of ['foreground', 'border']) {
      if (!(role in brief.palette_roles)) warn('palette-role-optional', `palette_roles.${role}`, `palette_roles.${role} not stated; the builder will take the token default`);
    }
    for (const [role, value] of Object.entries(brief.palette_roles)) {
      if (role.startsWith('__')) continue; // flags, e.g. __brand_hex
      if (typeof value !== 'string' || !value.trim()) {
        err('palette-role', `palette_roles.${role}`, 'palette role value must be a token name string');
        continue;
      }
      const v = value.trim();
      if (/^#[0-9a-fA-F]{3,8}$/.test(v)) {
        if (brandHexes.has(v.toLowerCase()) && brief.palette_roles.__brand_hex === true) {
          warn('palette-brand-hex', `palette_roles.${role}`, `raw brand hex ${v} used under __brand_hex flag; prefer a token that resolves to it`);
        } else {
          err('palette-raw-hex', `palette_roles.${role}`,
            `raw hex ${v} in palette_roles; roles carry token names only (a brand hex is allowed only if it is in facts_ledger known/inferred AND palette_roles.__brand_hex is true)`);
        }
      } else if (/^(rgb|rgba|hsl|hsla|oklch|oklab|color)\(/i.test(v) || CSS_COLOURS.has(v.toLowerCase())) {
        err('palette-raw-colour', `palette_roles.${role}`, `"${v}" is a raw colour, not a token name`);
      } else if (!/^--?[a-z][a-z0-9-]*$/i.test(v)) {
        err('palette-token-name', `palette_roles.${role}`, `"${v}" is not a token name (expected e.g. "--primary" or "primary")`);
      }
    }
  }

  // --- registries: theme / pairing / catalogue ---
  let theme = null;
  if (brief.business_theme !== null && brief.business_theme !== undefined) {
    theme = registries.themeById.get(lower(brief.business_theme)) || null;
    if (!theme && registries.themeById.size) {
      err('unknown-business-theme', 'business_theme',
        `"${brief.business_theme}" is not in core/business-themes.json (${[...new Set([...registries.themeById.values()].map((t) => t.id))].join(', ')})`);
    }
  } else if (brief.business_theme === null) {
    // v20.6: theme-null is not a strict failure when a character is
    // classified (dashboard/luxury/kids/finance have characters, and
    // forcing a misfit theme was a perverse incentive).
    if (!characterFromBrief(brief).class) {
      warn('theme-null', 'business_theme', 'business_theme is null and no palette character is classified; classify character or pick a theme');
    }
  }
  if (theme && Array.isArray(theme.paletteDirection?.avoid) &&
      theme.paletteDirection.avoid.map(lower).includes(lower(brief.palette_family))) {
    warn('theme-palette-avoid', 'palette_family',
      `palette_family "${brief.palette_family}" is in theme "${theme.id}" paletteDirection.avoid (${theme.paletteDirection.avoid.join(', ')})`);
  }
  const pairingId = normId(brief.typography_pairing);
  if (pairingId && registries.pairingById.size && !registries.pairingById.has(pairingId)) {
    err('unknown-typography-pairing', 'typography_pairing',
      `"${pairingId}" is not in core/font-pairings.json (${[...registries.pairingById.keys()].join(', ')})`);
  }

  const plan = Array.isArray(brief.component_plan) ? brief.component_plan : [];
  const catalogue = { planned: plan.length, valid: 0, unknown: [], family_mismatches: [],
    readable: !registries.catalogueError };
  const seenIds = new Set();
  const frameworkKey = STACK_FRAMEWORK[stackInfo.resolved] || 'react';
  plan.forEach((entry, i) => {
    const field = `component_plan[${i}]`;
    if (!isObj(entry) || typeof entry.catalogue_id !== 'string') {
      err('schema', field, 'component_plan entries must be {catalogue_id, family, section}');
      return;
    }
    if (seenIds.has(entry.catalogue_id)) warn('duplicate-component', field, `catalogue_id "${entry.catalogue_id}" planned twice`);
    seenIds.add(entry.catalogue_id);
    const comp = registries.components.get(entry.catalogue_id);
    if (!comp && registries.catalogueError) {
      if (typeof entry.section !== 'string' || !entry.section.trim()) {
        err('schema', `${field}.section`, 'section is required (which section_order slot this fills)');
      }
      return; // catalogue unverifiable; warned once above, strict fails
    }
    if (!comp) {
      catalogue.unknown.push(entry.catalogue_id);
      err('unknown-component', `${field}.catalogue_id`,
        `"${entry.catalogue_id}" is not in catalogue.json; drop it (--repair) or pick a registered id — never invent one`);
      return;
    }
    if (entry.family === undefined) {
      err('schema', `${field}.family`, 'family is required and must match the catalogue');
    } else if (lower(entry.family) !== lower(comp.family)) {
      catalogue.family_mismatches.push({ catalogue_id: entry.catalogue_id, planned: entry.family, catalogue: comp.family });
      err('family-mismatch', `${field}.family`,
        `"${entry.catalogue_id}" is family "${comp.family}" in the catalogue, not "${entry.family}"`);
      return;
    }
    if (typeof entry.section !== 'string' || !entry.section.trim()) {
      err('schema', `${field}.section`, 'section is required (which section_order slot this fills)');
      return;
    }
    catalogue.valid += 1;
    if (comp.frameworks && frameworkKey && comp.frameworks[frameworkKey] === false &&
        brief.fallback_reason !== 'stack-constraint') {
      warn('stack-framework', field,
        `"${entry.catalogue_id}" has no ${stackInfo.resolved} route in the catalogue; port it clean-room or record fallback_reason "stack-constraint" with a note`);
    }
  });

  // section_order <-> component_plan coherence
  if (Array.isArray(brief.section_order) && plan.length) {
    const plannedSections = new Set(plan.filter(isObj).map((e) => lower(e.section)));
    const ordered = brief.section_order.map((s) => lower(isObj(s) ? s.id ?? s.name : s));
    const componentLess = componentLessSections(brief);
    for (const s of ordered) {
      if (s && !plannedSections.has(s) && !componentLess.has(s)) warn('section-unplanned', 'section_order', `section "${s}" has no component_plan entry (declare it frameless/typographic in composition.section_map if deliberate)`);
    }
    for (const s of plannedSections) {
      if (s && !ordered.includes(s)) warn('section-unordered', 'component_plan', `planned section "${s}" is not in section_order`);
    }
  }

  // --- source-mix quota (v20.2) ---
  if (brief.source_mix_exceptions !== undefined && !Array.isArray(brief.source_mix_exceptions)) {
    err('schema', 'source_mix_exceptions', 'source_mix_exceptions must be an array of {rule, reason}');
  }
  const sourceMix = evaluateSourceMix({
    plan,
    catalogue: registries.components,
    resolvedStack: stackInfo.resolved || 'react-tailwind',
    exceptions: Array.isArray(brief.source_mix_exceptions) ? brief.source_mix_exceptions : [],
    catalogueReadable: !registries.catalogueError,
    surface: req.surface, composition: brief.composition || null,
  });
  for (const f of sourceMix.failures) {
    const code = f.includes('has no reason') ? 'source-mix-exception'
      : f.includes('shadcn rule') ? 'source-mix-shadcn' : 'source-mix-quota';
    err(code, 'component_plan', f);
  }
  for (const w of sourceMix.warnings) {
    if (registries.catalogueError && w.includes('catalogue unreadable')) continue; // warned once above
    warn('source-mix', 'source_mix_exceptions', w);
  }

  // --- facts: invented / unflagged-assumed claims in copy ---
  const { solid, assumed } = ledgerValues(ledger, req.raw);
  const invented = [];
  const assumedUsed = [];
  for (const [rootPath, root] of copyRoots(brief)) {
    const flaggedRoot = isObj(root) && root.__assumed === true;
    scanCopy(root, rootPath, flaggedRoot, (text, path, flagged) => {
      const markerFlagged = flagged || /\[assumed\]/i.test(text);
      for (const claim of extractClaims(text)) {
        if (solid.has(claim.value)) continue;
        if (assumed.has(claim.value)) {
          if (markerFlagged) {
            // Flagged assumed content is the honest path (badged +
            // disclosed), so it is recorded in the audit, not warned:
            // --strict must remain passable for a correct brief.
            assumedUsed.push({ token: claim.token, field: path });
          } else {
            invented.push({ token: claim.token, field: path, reason: 'assumed-unflagged' });
            err('unflagged-assumed-fact', path,
              `"${claim.token}" comes only from facts_ledger.assumed but the copy is not flagged assumed:true (or assumed_ids / "[assumed]")`);
          }
        } else {
          invented.push({ token: claim.token, field: path, reason: 'not-in-ledger' });
          err('invented-fact', path,
            `"${claim.token}" appears in copy but no matching value exists in facts_ledger known/inferred/assumed or the raw request; ledger it or delete the claim`);
        }
      }
    });
  }

  // --- anti-slop ---
  const slopHits = [];
  scanSlop(brief, '', slopHits);
  for (const hit of slopHits) {
    err('slop', hit.field, `banned phrase "${hit.phrase}" — rewrite with a concrete mechanism, domain noun or real constraint`);
  }

  // --- diversity baton ---
  let previous = null;
  let previousSource = 'none';
  if (opts.previous !== undefined && opts.previous !== null) {
    previous = normalisePrevious(opts.previous);
    previousSource = previous ? 'previous-file' : 'none';
    if (!previous) warn('previous-empty', '--previous', 'previous brief carried no archetype/palette_family/font_pairing/component ids; diversity unmeasured');
  } else if (isObj(brief.diversity_baton) && brief.diversity_baton.previous) {
    previous = normalisePrevious(brief.diversity_baton.previous);
    previousSource = previous ? 'diversity_baton.previous' : 'none';
  }
  const diversity = measureDiversity(brief, previous, previousSource);
  if (!diversity.measured) {
    warn('diversity-unmeasured', 'diversity_baton.previous',
      'no previous build supplied; diversity cannot be measured (legitimate on a first build, recorded as unmeasured)');
  } else if (!diversity.pass) {
    err('diversity-repeat', 'diversity_baton',
      `too close to the previous build: archetype_differs=${diversity.archetype_differs}, palette_family_differs=${diversity.palette_family_differs}, font_pairing_differs=${diversity.font_pairing_differs}, component_overlap=${diversity.component_overlap.ratio} (rule: (archetype OR palette) differs AND font differs AND overlap <= 0.5)`);
  }
  const suppliedDiff = isObj(brief.diversity_baton) ? brief.diversity_baton.difference : null;
  if (diversity.measured && isObj(suppliedDiff)) {
    const stale = ['archetype_differs', 'palette_family_differs', 'font_pairing_differs']
      .some((k) => k in suppliedDiff && suppliedDiff[k] !== diversity[k]) ||
      (typeof suppliedDiff.component_overlap_ratio === 'number' &&
        Math.abs(suppliedDiff.component_overlap_ratio - diversity.component_overlap.ratio) > 0.001);
    if (stale) warn('diversity-difference-stale', 'diversity_baton.difference',
      'supplied difference disagrees with the measured difference; the audit values are authoritative (--repair recomputes)');
  }

  // --- palette (v20.6 measured character fit) ---
  // Character is a constraint around the v18 roll; the validator recomputes
  // fit from resolved colours. Serious avoid-band/over-cap = error; dull or
  // non-serious misfit = warning (strict fails). Explicit user colour /
  // preservation / allow-loud with a recorded reason bypasses, recorded.
  const paletteReg = loadPaletteRegistry();
  const charInfo = characterFromBrief(brief, { registry: paletteReg });
  if (charInfo.unknown) {
    err('palette-character-unknown', 'character',
      `character "${charInfo.unknown}" is not in core/palette-characters.json (${[...paletteReg.byId.keys()].join(', ')})`);
  }
  const paletteId = typeof brief.palette === 'string' ? brief.palette : brief.palette?.id;
  if (paletteId && !paletteReg.curatedPalettes[paletteId] && !/^bespoke-(neutral-)?\d+$/.test(paletteId)) {
    err('palette-unknown', 'palette', `palette "${paletteId}" is not a curated preset or bespoke-<hue> (v20.6)`);
  }
  const resolvedPalette = resolveBriefPalette(brief, { registry: paletteReg });
  const overrideReason = brief.colour_override_reason || brief.color_override_reason ||
    brief.character?.override_reason || brief.override_reason || null;
  const colourBypass = Boolean(brief.explicit_colour || brief.explicit_color || brief.preservationMode ||
    brief.character?.allow_loud || brief.allow_loud);
  let paletteCharacter;
  if (!charInfo.character) {
    paletteCharacter = { class: null, fit: 'unmeasured', accent_budget_pct: null, loud: null,
      loudness: null, selection: 'legacy-no-character', reasons: [] };
    if (req.surface) warn('palette-character-missing', 'character',
      'no palette character classified for a surfaced brief — roll with --surface/--business/--character so colour fit is measured (strict fails)');
  } else if (!resolvedPalette) {
    paletteCharacter = { class: charInfo.class, source: charInfo.source, fit: 'unmeasured',
      accent_budget_pct: charInfo.character.accentAreaBudgetPct, loud: null, loudness: null,
      selection: 'character-constraint', reasons: ['palette not resolvable from brief'] };
    warn('palette-unresolved', 'palette',
      'character is classified but the palette cannot be resolved (need palette id, seedHue+primary, or palette_resolved) — fit cannot be measured (strict fails)');
  } else {
    const judged = judgePalette(charInfo.character, { ...resolvedPalette, bespoke: resolvedPalette.bespoke });
    paletteCharacter = { class: charInfo.class, source: charInfo.source, fit: judged.fit,
      accent_budget_pct: judged.accent_budget_pct, loud: judged.loud, dull: judged.dull,
      loudness: judged.loudness, richness_chroma: judged.richness_chroma,
      selection: 'character-constraint', reasons: judged.reasons,
      resolved: { primary: resolvedPalette.primary, accent: resolvedPalette.accent,
        polarity: resolvedPalette.polarity, source: resolvedPalette.source },
      ...(colourBypass ? { bypass: true, override_reason: overrideReason } : {}) };
    if (judged.fit !== 'pass') {
      if (colourBypass && overrideReason) {
        // recorded bypass: audited above, not an error
      } else if (colourBypass && !overrideReason) {
        warn('palette-override-unrecorded', 'character',
          'colour bypass (allow-loud/explicit/preservation) without a recorded override_reason (strict fails)');
      } else if (charInfo.character.serious && judged.loud) {
        err('palette-character-fit', 'palette',
          `palette does not fit serious character ${charInfo.class}: ${judged.reasons.join('; ')} — re-roll inside character or record an explicit user-colour override`);
      } else {
        warn('palette-character-fit', 'palette',
          `palette does not fit character ${charInfo.class}: ${judged.reasons.join('; ')} (strict fails)`);
      }
    }
    // palette_family must agree with resolved primary hue bucket
    if (resolvedPalette.primary.c >= 0.03 && lower(brief.palette_family) !== bucketOf(resolvedPalette.primary.h)) {
      warn('palette-family-mismatch', 'palette_family',
        `palette_family "${brief.palette_family}" disagrees with resolved primary hue ${Math.round(resolvedPalette.primary.h)} (${bucketOf(resolvedPalette.primary.h)})`);
    }
  }
  // Colour choice: when colour is a real choice and unspecified, roll-3
  // options must be recorded in the brief.
  const colourChoice = isObj(brief.colour_choice) ? brief.colour_choice : isObj(brief.color_choice) ? brief.color_choice : null;
  const colourChoiceAudit = { present: Boolean(colourChoice), mode: colourChoice?.mode || null,
    options: Array.isArray(colourChoice?.options) ? colourChoice.options.length : 0,
    chosen: colourChoice?.chosen || null };
  if (/colou?r[^.]{0,40}(options|choose|choice|pick)|roll 3|three colou?r/i.test(req.raw || '') && !colourChoice) {
    warn('colour-choice-missing', 'colour_choice',
      'request makes colour a real choice but brief.colour_choice {mode:"roll-3-options", options[3], chosen} is not recorded (strict fails)');
  }
  if (colourChoice?.mode === 'roll-3-options' && (!Array.isArray(colourChoice.options) || colourChoice.options.length !== 3)) {
    err('colour-choice-options', 'colour_choice.options', 'roll-3-options must record exactly 3 options');
  }
  // Composition axis + predicted box budget (v20.6).
  const compositionEval = evaluateComposition(brief, { catalogue: registries.components });
  for (const e of compositionEval.errors) err(e.code, e.field, e.message);
  for (const w of compositionEval.warnings) warn(w.code, w.field, w.message);
  const compositionAudit = compositionEval.audit;

  const paletteRationale = typeof brief.palette_rationale === 'string' && brief.palette_rationale.trim()
    ? brief.palette_rationale.trim() : null;
  const typographyRationale = typeof brief.typography_rationale === 'string' && brief.typography_rationale.trim()
    ? brief.typography_rationale.trim() : null;
  const diversityDistance = diversity.measured ? {
    measured: true,
    score: Math.round((((diversity.archetype_differs ? 1 : 0) + (diversity.palette_family_differs ? 1 : 0) +
      (diversity.font_pairing_differs ? 1 : 0) + (1 - diversity.component_overlap.ratio)) / 4) * 1000) / 1000,
    archetype_differs: diversity.archetype_differs,
    palette_family_differs: diversity.palette_family_differs,
    font_pairing_differs: diversity.font_pairing_differs,
    component_overlap_ratio: diversity.component_overlap.ratio,
    pass: diversity.pass,
  } : { measured: false, score: null, pass: null };

  // --- concept anti-repetition + name-priming (v20.2) ---
  const projectName = brief.project ?? brief.name ??
    ledger.known.business_name ?? ledger.known.project_name ?? ledger.known.name ?? null;
  const history = loadDiversityHistory(opts);
  const conceptHistoryBuilds = history.builds.slice(-history.window);
  if (previous?.concept) {
    conceptHistoryBuilds.push({ project: previous.project ?? null, concept: previous.concept });
  }
  const conceptRepeat = {
    ...evaluateConceptRepeat({ concept, project: projectName, recentBuilds: conceptHistoryBuilds }),
    window: history.window,
    history_source: history.source,
  };
  for (const f of conceptRepeat.failures) err('concept-repeat', 'concept', f);
  for (const w of conceptRepeat.warnings) warn('concept-repeat', 'concept', w);
  const namePriming = conceptNamePriming({
    concept,
    projectNames: [brief.project, brief.name, ledger.known.business_name,
      ledger.known.project_name, ledger.known.name],
  });
  if (namePriming.primed) {
    // v20.6: trade vocabulary is not name-priming (bakery concept may say
    // bake); only warn when the metaphor is derived from the name alone.
    const tradeWords = new Set(['bake','bakery','salon','clinic','gym','cafe','restaurant','shop','store','law','repair']);
    if (!namePriming.tokens.every((t) => tradeWords.has(t))) warn('concept-name-priming', 'concept', namePriming.note);
  }
  if (concept && !concept.plain_string) {
    if (concept.metaphor && concept.metaphor.length < 30) warn('concept-incomplete', 'concept.metaphor', 'metaphor must be concrete (>=30 chars)');
    if (concept.scene && concept.scene.length < 30) warn('concept-incomplete', 'concept.scene', 'scene must be concrete (>=30 chars)');
    const seed = registries.conceptSeeds?.get(concept.id);
    if (seed?.composition_modes?.length && brief.composition?.mode &&
        seed.composition_modes.every((m) => ['workspace-panel', 'bento-boxed'].includes(m)) &&
        ['frameless-editorial', 'ledger-hairline', 'monumental-type', 'product-stage', 'split-bleed'].includes(brief.composition.mode)) {
      warn('concept-composition-mismatch', 'concept',
        `concept seed "${concept.id}" stages ${seed.composition_modes.join('|')}, not composition mode "${brief.composition.mode}" (panel concepts refused for editorial modes; strict fails)`);
    }
    if (concept.scene && Array.isArray(brief.composition?.section_map)) {
      const fams = [...new Set(brief.composition.section_map.map((e) => lower(e.family)))];
      const sceneLow = concept.scene.toLowerCase();
      if (fams.length && !fams.some((f) => sceneLow.includes(f.replace(/-/g, ' ')) || sceneLow.includes(f))) {
        warn('concept-scene-unmapped', 'concept.scene',
          'concept scene names none of the composition section families it stages (strict fails)');
      }
    }
  }


  // --- art direction (v20.3; distilled from frontend-design Apache-2.0 +
  // ai-design-skills MIT — own-words rules, machine-checked) ---
  // brief.art_direction {rationale, anti_default{cluster, declaration},
  // orchestrated_moment{section, description, reduced_motion_fallback},
  // type_layout_intent{display_role, layout_rhythm}}
  // Missing = warning (strict fails, backward compatible); present but
  // generic/incomplete = error. Generic = stock phrases with no subject.
  const DEFAULT_CLUSTERS = ['cream-serif-terracotta','near-black-acid-accent','broadsheet-hairline','purple-gradient-saas','generic-card-grid','dark-glass-neon','none-justified'];
  const GENERIC_ART = /\b(modern and clean|clean and modern|looks professional|professional look|visually appealing|eye-catching|stunning design|beautiful website|user-friendly design|sleek and modern|polished digital experience|showcases? (our|your|the) (product )?(features|benefits)|features and benefits|thoughtful layout|engaging (and|&) contemporary|contemporary design|nice website|sections with headings|cards and buttons|card grids throughout|consistent spacing,? equal section padding)\b/i;
  const lowEntropy = (t) => { const v = String(t || '').trim(); if (v.length < 15) return false;
    const uniq = new Set(v.toLowerCase().replace(/\s+/g, '')).size;
    return uniq <= 4 || /(.)\1{9,}/.test(v) || new Set(v.toLowerCase().split(/\s+/)).size <= 3; };
  const subjectTokens = () => {
    const stop = new Set(['the','and','for','with','from','your','our','website','site','page','product','business','service','services','company','online','digital','new','best']);
    const text = [req.raw, ...Object.values(ledger.known).filter((v) => typeof v === 'string'),
      brief.project, comp => comp].filter((v) => typeof v === 'string').join(' ');
    return [...new Set(text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !stop.has(w)))];
  };
  const art = isObj(brief.art_direction) ? brief.art_direction : null;
  const artAudit = { present: Boolean(art), cluster: null, moment_section: null, pass: false };
  if (!art) {
    warn('art-direction-missing', 'art_direction',
      'brief.art_direction {rationale, anti_default, orchestrated_moment, type_layout_intent} is missing — commit the art direction (strict mode fails on this; v20.3)');
  } else {
    const rationale = typeof art.rationale === 'string' ? art.rationale.trim() : '';
    if (rationale.length < 60) err('art-direction', 'art_direction.rationale',
      'rationale must be >=60 chars naming the subject/audience reason for this direction, not a stock phrase');
    else if (GENERIC_ART.test(rationale)) err('art-direction-generic', 'art_direction.rationale',
      'rationale uses a generic stock phrase; name the concrete subject, material or audience constraint instead');
    if (lowEntropy(rationale)) err('art-direction-generic', 'art_direction.rationale',
      'rationale is low-entropy filler (repeated characters/words), not art direction');
    else if (rationale.length >= 60) {
      const toks = subjectTokens();
      const hits = toks.filter((t) => rationale.toLowerCase().includes(t));
      artAudit.subject_token_hits = hits.length;
      if (toks.length && hits.length < 2) err('art-direction-subject', 'art_direction.rationale',
        `rationale shares ${hits.length} subject token(s) with facts_ledger/request (floor 2) — bind the direction to this subject, not any product`);
    }
    const ad = isObj(art.anti_default) ? art.anti_default : {};
    artAudit.cluster = typeof ad.cluster === 'string' ? ad.cluster : null;
    if (!DEFAULT_CLUSTERS.includes(ad.cluster)) err('art-direction-cluster', 'art_direction.anti_default.cluster',
      `cluster must be one of ${DEFAULT_CLUSTERS.join('|')} (the default look this build consciously avoids, or none-justified)`);
    if (typeof ad.declaration !== 'string' || ad.declaration.trim().length < 30)
      err('art-direction', 'art_direction.anti_default.declaration',
        'declaration must state (>=30 chars) what replaces the avoided default cluster');
    const om = isObj(art.orchestrated_moment) ? art.orchestrated_moment : {};
    artAudit.moment_section = typeof om.section === 'string' ? om.section : null;
    const orderedSections = (Array.isArray(brief.section_order) ? brief.section_order : [])
      .map((x) => lower(isObj(x) ? x.id ?? x.name : x));
    if (!om.section || !orderedSections.includes(lower(om.section)))
      err('art-direction-moment', 'art_direction.orchestrated_moment.section',
        'orchestrated_moment.section must name a section in section_order (one orchestrated moment, placed)');
    if (typeof om.description !== 'string' || om.description.trim().length < 30)
      err('art-direction', 'art_direction.orchestrated_moment.description',
        'description must state (>=30 chars) the single orchestrated moment; scattered effects everywhere fail this intent');
    if (typeof om.reduced_motion_fallback !== 'string' || om.reduced_motion_fallback.trim().length < 15)
      err('art-direction', 'art_direction.orchestrated_moment.reduced_motion_fallback',
        'reduced_motion_fallback is required (>=15 chars): what the moment becomes with prefers-reduced-motion');
    const tl = isObj(art.type_layout_intent) ? art.type_layout_intent : {};
    if (typeof tl.display_role !== 'string' || tl.display_role.trim().length < 15)
      err('art-direction', 'art_direction.type_layout_intent.display_role',
        'display_role must state (>=15 chars) the display type job (voice/weight/scale), not just a font name');
    if (typeof tl.layout_rhythm !== 'string' || tl.layout_rhythm.trim().length < 15)
      err('art-direction', 'art_direction.type_layout_intent.layout_rhythm',
        'layout_rhythm must state (>=15 chars) the spacing/section rhythm intent');
    for (const [field, val] of [['anti_default.declaration', ad.declaration],
      ['orchestrated_moment.description', om.description],
      ['orchestrated_moment.reduced_motion_fallback', om.reduced_motion_fallback],
      ['type_layout_intent.display_role', tl.display_role],
      ['type_layout_intent.layout_rhythm', tl.layout_rhythm]]) {
      if (typeof val === 'string' && lowEntropy(val)) err('art-direction-generic', `art_direction.${field}`,
        'field is low-entropy filler (repeated characters/words), not direction');
    }
    if (typeof tl.layout_rhythm === 'string' && /card grids throughout|equal section padding|cards? (in a row|throughout)/i.test(tl.layout_rhythm) &&
        brief.composition?.mode && brief.composition.mode !== 'bento-boxed') {
      err('art-direction-rhythm-contradiction', 'art_direction.type_layout_intent.layout_rhythm',
        'layout_rhythm declares card grids/equal padding throughout, contradicting the frameless composition mode');
    }
    if (ad.cluster === 'generic-card-grid' && compositionAudit.boxed_share > 1 / 3) {
      err('art-direction-cluster-contradiction', 'art_direction.anti_default.cluster',
        'anti_default claims to avoid generic-card-grid but composition boxed share is over budget');
    }
    // Cross-build art_direction hash diversity (v20.3/4/5 verbatim reuse).
    artAudit.hash = createHash('sha256').update(JSON.stringify(art)).digest('hex').slice(0, 16);
    const prevArtHash = brief.diversity_baton?.previous?.art_direction_hash ||
      (brief.diversity_baton?.previous?.art_direction
        ? createHash('sha256').update(JSON.stringify(brief.diversity_baton.previous.art_direction)).digest('hex').slice(0, 16) : null);
    const histArtHashes = history.builds.slice(-history.window).map((b) => b.artDirectionHash || b.art_direction_hash).filter(Boolean);
    if ((prevArtHash && prevArtHash === artAudit.hash) || histArtHashes.includes(artAudit.hash)) {
      err('art-direction-repeat', 'art_direction',
        'art_direction is byte-identical to a recent build inside the diversity window — re-direct for this subject');
    }
    artAudit.pass = !errors.some((e) => String(e.field || '').startsWith('art_direction'));
  }


  // --- v20.5 additive fields: motion_choreography (Blueprint 34),
  // scene_3d (Blueprints 35/37), contracts (33/36 beside the cap) ---
  // Trigger = declared blueprint id (active_blueprints / blueprints /
  // blueprint_ids, strings, numbers or {id}) or explicit intent keywords
  // in request.raw / intent. Missing field warns (strict fails) ONLY when
  // its trigger is present; a present-but-invalid field is always an
  // error. No trigger + no field = silent (old briefs keep validating).
  const declaredBp = new Set();
  for (const src of [brief.active_blueprints, brief.blueprints, brief.blueprint_ids,
                     brief.intent_blueprints, req.active_blueprints]) {
    for (const v of (Array.isArray(src) ? src : src == null ? [] : [src])) {
      const m = String(isObj(v) ? (v.id ?? '') : v).match(/^(\d{2})\b/);
      if (m) declaredBp.add(m[1]);
    }
  }
  const intentText = [req.raw, brief.intent, req.intent, brief.motion_intent, brief.scene_intent]
    .flatMap((v) => (Array.isArray(v) ? v : [v]))
    .filter((v) => typeof v === 'string').join(' ');
  const trig34 = declaredBp.has('34') ||
    /\b(gsap|scrolltrigger|scroll-trigger|scrub|kinetic (?:type|typography)|pinned (?:scroll|stage|section)|scroll choreography|motion choreography)\b/i.test(intentText);
  const trig35 = declaredBp.has('35') ||
    /\b(r3f|react three fiber|three\.js|webgl|real 3d|3d (?:scene|model|canvas|hero|product))\b/i.test(intentText);
  const trig37 = declaredBp.has('37') ||
    /\b(spline|distilled (?:scene|3d)|scene_3d)\b/i.test(intentText);
  const trigContracts = declaredBp.has('33') || declaredBp.has('36') ||
    /\b(editor hygiene|editor contract|onlook|ai_rules|ai rules digest)\b/i.test(intentText);

  const mc = isObj(brief.motion_choreography) ? brief.motion_choreography : null;
  const motionAudit = { present: Boolean(mc), trigger: trig34, engine: null, pass: false };
  if (brief.motion_choreography !== undefined && !mc)
    err('motion-choreography', 'motion_choreography', 'motion_choreography must be an object {engine, ownership, pin_budget, reduced_motion}');
  else if (!mc) {
    if (trig34) warn('motion-choreography-missing', 'motion_choreography',
      'Blueprint 34 intent present but brief.motion_choreography {engine, ownership, pin_budget, reduced_motion} is missing — commit the choreography contract (strict mode fails on this; v20.5)');
    motionAudit.pass = !trig34;
  } else {
    const engine = lower(mc.engine).replace('gsap-motion', 'gsap+motion').replace('motion/react', 'motion');
    motionAudit.engine = engine || null;
    if (!['gsap', 'motion', 'gsap+motion', 'css'].includes(engine))
      err('motion-choreography-engine', 'motion_choreography.engine',
        `engine must be one of gsap|motion|gsap+motion|css (one named owner engine per element; got ${JSON.stringify(mc.engine ?? null)})`);
    const own = mc.ownership;
    const ownOk = (typeof own === 'string' && own.trim().length >= 10) ||
      (isObj(own) && ['owner', 'engine_owner', 'section'].some((k) => typeof own[k] === 'string' && own[k].trim()));
    if (!ownOk) err('motion-choreography-ownership', 'motion_choreography.ownership',
      'ownership must state (>=10 chars, or {owner|engine_owner|section}) which single engine owns each animated element/section — two engines on one element is banned');
    const pinRaw = isObj(mc.pin_budget)
      ? (mc.pin_budget.max_pinned ?? mc.pin_budget.pinned_stages ?? mc.pin_budget.pins ?? mc.pin_budget.max)
      : mc.pin_budget;
    const pin = typeof pinRaw === 'string' && /\d/.test(pinRaw) ? Number(pinRaw.match(/\d+(?:\.\d+)?/)[0]) : pinRaw;
    if (typeof pin !== 'number' || !Number.isFinite(pin) || pin < 0 || pin > 5)
      err('motion-choreography-pin-budget', 'motion_choreography.pin_budget',
        'pin_budget must be a number 0-5 (or {max_pinned|pinned_stages|pins|max}) — the pinned-stage budget; no pinning below 1024px');
    if (typeof mc.reduced_motion !== 'string' || mc.reduced_motion.trim().length < 15)
      err('motion-choreography-reduced-motion', 'motion_choreography.reduced_motion',
        'reduced_motion must state (>=15 chars) what the choreography becomes with prefers-reduced-motion (settled final states, no pin/scrub)');
    motionAudit.pass = !errors.some((e) => String(e.field || '').startsWith('motion_choreography'));
  }

  const sc = isObj(brief.scene_3d) ? brief.scene_3d : null;
  const sceneAudit = { present: Boolean(sc), trigger: trig35 || trig37, route: null, pass: false };
  if (brief.scene_3d !== undefined && !sc)
    err('scene-3d', 'scene_3d', 'scene_3d must be an object {route, fallback, poster, budget_kb}');
  else if (!sc) {
    if (trig35 || trig37) warn('scene-3d-missing', 'scene_3d',
      'Blueprint 35/37 intent present but brief.scene_3d {route: r3f|spline|distilled|none, fallback, poster, budget_kb} is missing — commit the scene route (strict mode fails on this; v20.5)');
    sceneAudit.pass = !(trig35 || trig37);
  } else {
    const route = lower(sc.route);
    sceneAudit.route = route || null;
    if (!['r3f', 'spline', 'distilled', 'none'].includes(route))
      err('scene-3d-route', 'scene_3d.route', `route must be one of r3f|spline|distilled|none (got ${JSON.stringify(sc.route ?? null)})`);
    else if (route === 'none') {
      if (typeof sc.budget_kb === 'number' && sc.budget_kb > 0)
        err('scene-3d-budget', 'scene_3d.budget_kb', 'route "none" ships no scene: budget_kb must be 0 or omitted');
    } else {
      if (typeof sc.fallback !== 'string' || sc.fallback.trim().length < 10)
        err('scene-3d-fallback', 'scene_3d.fallback',
          'fallback must state (>=10 chars) the non-WebGL / reduced-motion / load-failure rendering (poster or static scene, never a blank canvas)');
      if (typeof sc.poster !== 'string' || !sc.poster.trim())
        err('scene-3d-poster', 'scene_3d.poster', 'poster must name the poster image/asset shown before/without the scene');
      if (typeof sc.budget_kb !== 'number' || !Number.isFinite(sc.budget_kb) || sc.budget_kb <= 0 || sc.budget_kb > 4096)
        err('scene-3d-budget', 'scene_3d.budget_kb', 'budget_kb must be a number >0 and <=4096 (scene payload budget in KB, lazy-loaded off the critical path)');
    }
    sceneAudit.pass = !errors.some((e) => String(e.field || '').startsWith('scene_3d'));
  }

  const ct = isObj(brief.contracts) ? brief.contracts : null;
  const contractsAudit = { present: Boolean(ct), trigger: trigContracts, pass: false };
  if (brief.contracts !== undefined && !ct)
    err('contracts', 'contracts', 'contracts must be an object {editor_hygiene: true, ai_rules_digest}');
  else if (!ct) {
    if (trigContracts) warn('contracts-missing', 'contracts',
      'Blueprint 33/36 contract intent present but brief.contracts {editor_hygiene: true, ai_rules_digest} is missing (strict mode fails on this; v20.5)');
    contractsAudit.pass = !trigContracts;
  } else {
    if (ct.editor_hygiene !== true)
      err('contracts-editor-hygiene', 'contracts.editor_hygiene',
        'contracts.editor_hygiene must be exactly true (Blueprint 33 editor/agent hygiene contract is not opt-out once declared)');
    const digest = typeof ct.ai_rules_digest === 'string' ? ct.ai_rules_digest.trim() : '';
    if (digest !== 'pending' && !/^(sha256:)?[0-9a-f]{32,128}$/i.test(digest))
      err('contracts-ai-rules-digest', 'contracts.ai_rules_digest',
        'contracts.ai_rules_digest must be "pending" (not yet emitted) or a hex digest (32-128 chars, optional sha256: prefix) of the generated AI_RULES');
    contractsAudit.pass = !errors.some((e) => String(e.field || '').startsWith('contracts'));
  }

  // --- brief_audit completeness (validator-filled; strict fails closed) ---
  const AUDIT_FIELDS = ['source', 'facts', 'slop_hits', 'theme', 'diversity', 'catalogue',
    'stack', 'concept', 'source_mix', 'concept_repeat', 'art_direction',
    'motion_choreography', 'scene_3d', 'contracts', 'composition', 'colour_choice', 'verdict', 'fallback_reason'];
  if (!isObj(brief.brief_audit)) {
    warn('audit-missing', 'brief_audit',
      'brief_audit not filled yet; paste report.brief_audit from this run into the brief before building');
  } else {
    const missing = AUDIT_FIELDS.filter((f) => !(f in brief.brief_audit));
    if (missing.length) warn('audit-incomplete', 'brief_audit', `brief_audit is missing field(s): ${missing.join(', ')}`);
  }

  const strict = opts.strict === true;
  const verdict = errors.length === 0 && (!strict || warnings.length === 0) ? 'pass' : 'fail';
  if (isObj(brief.brief_audit) && 'verdict' in brief.brief_audit &&
      brief.brief_audit.verdict !== verdict && !strict) {
    warn('audit-stale', 'brief_audit.verdict',
      `brief_audit.verdict "${brief.brief_audit.verdict}" disagrees with this run ("${verdict}"); re-paste the audit`);
  }

  const briefAudit = {
    source: typeof brief.source === 'string' ? brief.source : 'agent',
    facts: {
      known: Object.keys(ledger.known).length,
      inferred: Object.keys(ledger.inferred).length,
      assumed: ledger.assumed.length,
      assumed_used: assumedUsed,
      invented,
    },
    slop_hits: slopHits,
    theme: theme ? theme.id : (brief.business_theme ?? null),
    typography_pairing: pairingId ?? null,
    palette_family: brief.palette_family ?? null,
    palette_character: paletteCharacter,
    palette_rationale: paletteRationale,
    typography_rationale: typographyRationale,
    diversity_distance: diversityDistance,
    archetype: brief.archetype_seed ?? null,
    diversity,
    catalogue,
    stack: stackInfo.stack,
    resolved_stack: stackInfo.resolved,
    stack_reason: stackInfo.stack_reason,
    stack_alias_from: stackInfo.aliasFrom,
    stack_note: stackInfo.stack === 'not-specified'
      ? 'not-specified resolves to the react-tailwind front-end default' +
        (backendConstraints.length
          ? '; backend recorded in constraints (' + backendConstraints.join('; ') +
            ') is not built by the harness — design/component work targets the React front end'
          : '')
      : null,
    backend_constraints: backendConstraints,
    concept: concept && concept.id ? {
      id: concept.id, metaphor: concept.metaphor, scene: concept.scene,
      registered_seed: Boolean(registries.conceptSeeds?.has(concept.id)),
    } : null,
    concept_name_priming: namePriming,
    concept_repeat: conceptRepeat,
    source_mix: sourceMix,
    art_direction: artAudit,
    composition: compositionAudit,
    colour_choice: colourChoiceAudit,
    motion_choreography: motionAudit,
    scene_3d: sceneAudit,
    contracts: contractsAudit,
    verdict,
    fallback_reason: brief.fallback_reason === 'none' ? null : (brief.fallback_reason ?? null),
    repairs,
  };

  const report = {
    verdict,
    strict,
    errors,
    warnings,
    repairs,
    brief_audit: briefAudit,
  };
  if (opts.repair) {
    const repairedBrief = JSON.parse(JSON.stringify(brief));
    repairedBrief.diversity_baton = isObj(repairedBrief.diversity_baton) ? repairedBrief.diversity_baton : {};
    repairedBrief.diversity_baton.difference = {
      archetype_differs: diversity.archetype_differs,
      palette_family_differs: diversity.palette_family_differs,
      font_pairing_differs: diversity.font_pairing_differs,
      component_overlap_ratio: diversity.component_overlap.ratio,
      measured: diversity.measured,
      pass: diversity.pass,
    };
    repairedBrief.brief_audit = briefAudit;
    report.repaired_brief = repairedBrief;
  }
  return report;
}

// ---------- CLI ----------
function usage() {
  console.error('Usage: node scripts/enhance-brief.mjs validate|audit <brief.json> [--facts <facts.json>] [--previous <prev-brief.json>] [--strict] [--repair] [--out <file>] [--memory-dir <path>]');
}

function main(argv) {
  const [command, briefPath, ...rest] = argv;
  if (!['validate', 'audit'].includes(command) || !briefPath) { usage(); return 2; }
  const opt = (name) => {
    const i = rest.indexOf('--' + name);
    return i >= 0 && rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[i + 1] : undefined;
  };
  const readArg = (path, label) => {
    try { return { data: JSON.parse(readFileSync(resolve(path), 'utf8')) }; }
    catch (e) { return { error: `${label} ${path}: ${e.message}` }; }
  };
  const briefFile = readArg(briefPath, 'brief');
  if (briefFile.error) {
    console.log(JSON.stringify({ verdict: 'fail', errors: [{ code: 'io', field: briefPath, message: briefFile.error }] }, null, 2));
    return 2;
  }
  const opts = {
    strict: rest.includes('--strict'),
    repair: rest.includes('--repair'),
    memoryDir: opt('memory-dir'),
    registryOverrides: {
      catalogue: opt('catalogue'), businessThemes: opt('business-themes'),
      fontPairings: opt('font-pairings'), concepts: opt('concepts'),
    },
  };
  if (opt('facts')) {
    const f = readArg(opt('facts'), 'facts');
    if (f.error) { console.log(JSON.stringify({ verdict: 'fail', errors: [{ code: 'io', field: '--facts', message: f.error }] }, null, 2)); return 2; }
    opts.facts = f.data;
  }
  if (opt('previous')) {
    const p = readArg(opt('previous'), 'previous');
    if (p.error) { console.log(JSON.stringify({ verdict: 'fail', errors: [{ code: 'io', field: '--previous', message: p.error }] }, null, 2)); return 2; }
    opts.previous = p.data;
  }
  const report = validateBrief(briefFile.data, opts);
  report.command = command;
  report.brief_file = briefPath;
  if (opts.repair && opt('out')) {
    writeFileSync(resolve(opt('out')), JSON.stringify(report.repaired_brief, null, 2) + '\n');
    report.repaired_brief_file = opt('out');
    delete report.repaired_brief;
  }
  console.log(JSON.stringify(report, null, 2));
  return report.verdict === 'pass' ? 0 : 1;
}

// Main guard must survive symlinked invocation paths (kit reached via a
// symlink): compare realpaths, not literal resolved paths, or the CLI
// silently exits 0 with no output (fail-open validator).
function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(resolve(process.argv[1])) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}
if (isMainModule()) {
  process.exit(main(process.argv.slice(2)));
}
