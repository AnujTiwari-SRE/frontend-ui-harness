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

import { readFileSync, writeFileSync, existsSync, realpathSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const KIT_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export const STACKS = ['react', 'next', 'vue', 'svelte', 'astro', 'html'];
export const SURFACES = [
  'workspace', 'dashboard', 'landing', 'commerce',
  'local-business', 'portfolio', 'devtools', 'editorial',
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
  const errors = [cat, themes, fonts].filter((r) => r.error).map((r) => r.error);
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
  return { components, themeById, pairingById, errors };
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
const COPY_SKIP_KEYS = new Set(['avoid', 'banned', 'do_not_use', 'tone',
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
  'surface', 'business_theme', 'typography_pairing', 'fallback_reason',
  'palette_family', 'archetype_seed', 'schema_version', 'source', 'character',
  'avoid', 'banned', 'do_not_use', 'assumed_ids', 'data_assumed', 'section']);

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
function normalisePrevious(raw) {
  if (!isObj(raw)) return null;
  const ids = Array.isArray(raw.component_ids) ? raw.component_ids
    : Array.isArray(raw.component_plan)
      ? raw.component_plan.map((e) => (isObj(e) ? e.catalogue_id : e)).filter(Boolean)
      : [];
  const prev = {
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
  if (Array.isArray(repaired.component_plan)) {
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

  // --- schema shape / enums ---
  if (brief.schema_version !== SCHEMA_VERSION) {
    err('schema-version', 'schema_version',
      `schema_version must be "${SCHEMA_VERSION}", got ${JSON.stringify(brief.schema_version ?? null)}`);
  }
  const req = isObj(brief.request) ? brief.request : {};
  if (!isObj(brief.request)) err('schema', 'request', 'request {raw, surface, stack} is required');
  if (typeof req.raw !== 'string' || !req.raw.trim()) err('schema', 'request.raw', 'request.raw (the user prompt, verbatim) is required');
  if (!SURFACES.includes(req.surface)) err('enum', 'request.surface', `surface must be one of ${SURFACES.join('|')}, got ${JSON.stringify(req.surface ?? null)}`);
  if (!STACKS.includes(req.stack)) err('enum', 'request.stack', `stack must be one of ${STACKS.join('|')}, got ${JSON.stringify(req.stack ?? null)}`);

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
    warn('theme-null', 'business_theme', 'business_theme is null; the roll is industry-unconstrained');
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
  const catalogue = { planned: plan.length, valid: 0, unknown: [], family_mismatches: [] };
  const seenIds = new Set();
  const frameworkKey = req.stack === 'html' ? 'vanilla' : req.stack;
  plan.forEach((entry, i) => {
    const field = `component_plan[${i}]`;
    if (!isObj(entry) || typeof entry.catalogue_id !== 'string') {
      err('schema', field, 'component_plan entries must be {catalogue_id, family, section}');
      return;
    }
    if (seenIds.has(entry.catalogue_id)) warn('duplicate-component', field, `catalogue_id "${entry.catalogue_id}" planned twice`);
    seenIds.add(entry.catalogue_id);
    const comp = registries.components.get(entry.catalogue_id);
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
        `"${entry.catalogue_id}" has no ${req.stack} route in the catalogue; port it clean-room or record fallback_reason "stack-constraint" with a note`);
    }
  });

  // section_order <-> component_plan coherence
  if (Array.isArray(brief.section_order) && plan.length) {
    const plannedSections = new Set(plan.filter(isObj).map((e) => lower(e.section)));
    const ordered = brief.section_order.map((s) => lower(isObj(s) ? s.id ?? s.name : s));
    for (const s of ordered) {
      if (s && !plannedSections.has(s)) warn('section-unplanned', 'section_order', `section "${s}" has no component_plan entry`);
    }
    for (const s of plannedSections) {
      if (s && !ordered.includes(s)) warn('section-unordered', 'component_plan', `planned section "${s}" is not in section_order`);
    }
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

  // --- palette character (v20) ---
  // Optional brief.character (id string or {class, allowLoud}) from
  // core/palette-characters.json. When present and the class is
  // serious, a palette_family/hue in the avoid bands — or a stated
  // primary chroma over the cap — fails closed: a loud pink dashboard
  // brief is rejected before code, not after screenshots. An explicit
  // user colour override (allow_loud / character.allowLoud, recorded
  // in the brief) lifts the check. Absent character = legacy brief,
  // audited as unclassified, never warned (strict stays passable).
  const paletteCharacter = (() => {
    const rawChar = brief.character ?? brief.palette_character ?? null;
    const classId = lower(isObj(rawChar) ? (rawChar.class ?? rawChar.id) : rawChar) || null;
    const allowLoud = brief.allow_loud === true || (isObj(rawChar) && rawChar.allowLoud === true);
    if (!classId) return { class: null, fit: 'pass', accent_budget_pct: 8, loud: false };
    let registry = null;
    try {
      const regPath = join(KIT_ROOT, 'core/palette-characters.json');
      if (existsSync(regPath)) registry = JSON.parse(readFileSync(regPath, 'utf8'));
    } catch { registry = null; }
    const ch = (registry?.characters || []).find((c) => c.id === classId);
    if (!ch) {
      err('unknown-palette-character', 'character',
        `"${classId}" is not in core/palette-characters.json (${(registry?.characters || []).map((c) => c.id).join(', ') || 'registry missing'})`);
      return { class: classId, fit: 'fail', accent_budget_pct: 8, loud: false };
    }
    // Hue evidence, strongest first: numeric hue/seedHue, curated
    // palette name in the registry, palette_family bucket centre.
    const BUCKET_CENTRE = { red: 15, orange: 45, amber: 75, chartreuse: 105, green: 135,
      emerald: 165, cyan: 195, azure: 225, blue: 255, violet: 285, magenta: 315, rose: 345 };
    let hue = null, chroma = null;
    if (typeof brief.hue === 'number') hue = brief.hue;
    else if (typeof brief.seedHue === 'number') hue = brief.seedHue;
    const curated = registry.curatedPalettes?.[lower(brief.palette)];
    if (hue === null && curated && curated.primary.c >= 0.03) hue = curated.primary.h;
    if (curated) chroma = curated.primary.c;
    if (hue === null && BUCKET_CENTRE[lower(brief.palette_family)] !== undefined) {
      hue = BUCKET_CENTRE[lower(brief.palette_family)];
    }
    if (typeof brief.primary_chroma === 'number') chroma = brief.primary_chroma;
    if (isObj(rawChar) && typeof rawChar.primaryChroma === 'number') chroma = rawChar.primaryChroma;
    const inBands = (h, bands) => (bands || []).some(([lo, hi]) => h >= lo && h <= hi);
    let loud = false;
    const reasons = [];
    if (!allowLoud && ch.serious) {
      if (hue !== null && inBands(hue, ch.hueBands.avoid)) {
        loud = true;
        reasons.push(`hue ${hue} is in ${ch.id} avoid bands ${JSON.stringify(ch.hueBands.avoid)}`);
      }
      if (chroma !== null && chroma > ch.chromaCap.primary) {
        loud = true;
        reasons.push(`primary chroma ${chroma} exceeds ${ch.id} cap ${ch.chromaCap.primary}`);
      }
    }
    if (loud) {
      err('palette-character-fit', 'character',
        `palette is loud for character "${ch.id}": ${reasons.join('; ')} — re-roll inside the character bands/caps, or record an explicit user colour override (allow_loud: true)`);
    }
    return { class: ch.id, fit: loud ? 'fail' : 'pass',
      accent_budget_pct: ch.accentAreaBudgetPct, loud,
      ...(allowLoud ? { allow_loud: true } : {}) };
  })();

  // --- proof manifest (v20 addon) ---
  // Palette + typography are AI-decided; registries are seeds. The
  // decision must be recorded: when a character is stated, the brief
  // carries palette_rationale + typography_rationale (why this colour
  // combination / pairing fits the character, long-name behaviour
  // included). Missing rationale warns, so --strict fails closed.
  const paletteRationale = typeof brief.palette_rationale === 'string' && brief.palette_rationale.trim()
    ? brief.palette_rationale.trim() : null;
  const typographyRationale = typeof brief.typography_rationale === 'string' && brief.typography_rationale.trim()
    ? brief.typography_rationale.trim() : null;
  if (paletteCharacter.class) {
    if (!paletteRationale) warn('palette-rationale-missing', 'palette_rationale',
      'character is stated but palette_rationale is missing; record why this palette/combination fits the character (proof manifest, required under --strict)');
    if (!typographyRationale) warn('typography-rationale-missing', 'typography_rationale',
      'character is stated but typography_rationale is missing; record why this display/body pairing fits, incl. long-name behaviour at 390px (proof manifest, required under --strict)');
  }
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

  // --- brief_audit completeness (validator-filled; strict fails closed) ---
  const AUDIT_FIELDS = ['source', 'facts', 'slop_hits', 'theme', 'diversity', 'catalogue', 'verdict', 'fallback_reason'];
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
  console.error('Usage: node scripts/enhance-brief.mjs validate|audit <brief.json> [--facts <facts.json>] [--previous <prev-brief.json>] [--strict] [--repair] [--out <file>]');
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
    registryOverrides: {
      catalogue: opt('catalogue'), businessThemes: opt('business-themes'),
      fontPairings: opt('font-pairings'),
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
