#!/usr/bin/env node
// reference-brief.mjs — Frontend UI Harness v19: reference-brief.json
// scaffold + validator (reference mode; spec:
// core/references/reference-mode-and-design-extraction.md).
//
// Usage:
//   node scripts/reference-brief.mjs --init [path]    scaffold (default ./reference-brief.json; refuses to overwrite)
//   node scripts/reference-brief.mjs --check <path>   validate
//   node scripts/reference-brief.mjs <path>           validate (same as --check)
// Exit codes: 0 valid / scaffold written · 1 invalid (every problem printed,
// one per line, field-named) · 2 usage or I/O error (missing file, bad JSON,
// scaffold target exists).
// Node stdlib only. Deterministic. No network.

import { readFileSync, writeFileSync, existsSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const ARCHETYPES = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
export const SOURCE_KINDS = ['image', 'url', 'code'];
export const SURFACES = ['workspace', 'dashboard', 'landing', 'commerce', 'local-business', 'portfolio', 'devtools', 'editorial'];
export const DENSITIES = ['comfortable', 'compact', 'editorial-airy', 'dense-app'];
export const MOTION_FEELS = ['still', 'subtle', 'expressive', 'kinetic'];
export const CONFIDENCE = ['high', 'medium', 'low'];

export function scaffold() {
  return {
    schema: 'harness.reference-brief/1',
    source: { kind: 'image', description: 'TODO: what the user supplied (screenshot / URL / repo), in one line — never the copied content itself' },
    userBusiness: { name: 'TODO or assumed[] id', offer: 'TODO: what the user sells/provides', audience: 'TODO', primaryAction: 'TODO: the one action' },
    surface: 'local-business',
    archetype: { primary: 'L1', rationale: 'TODO: why this L1-L8 archetype matches the reference structure', confidence: 'medium' },
    sectionOrder: ['hero', 'TODO: section roles in order (roles, not copied headings)'],
    palette: {
      direction: 'TODO: hue family / mood in words, e.g. warm terracotta on cream neutrals',
      seedOklch: null,
      contrastSolved: false,
      solvedVia: 'TODO: extract-brand.mjs | extract-design-md.mjs | roll-brief.mjs — set contrastSolved true only after solving',
      confidence: 'medium',
    },
    typography: { voice: 'TODO: harness voice name or direction (serif display + humanist sans)', confidence: 'medium' },
    densityRhythm: { density: 'comfortable', rhythm: 'TODO: section spacing feel, e.g. airy bands, hairline-separated ledger' },
    shapes: { cards: 'TODO: radius/separation feel', footer: 'TODO: footer shape (columns, colophon, big wordmark…)' },
    motion: { feel: 'subtle', tier: 1 },
    borrowedStructure: ['TODO: structure-level things borrowed, e.g. split hero, sticky identity rail, section cadence'],
    originalRecord: ['TODO: everything that is the user\'s own — copy, imagery, logo, prices, proof (facts ledger)'],
    antiCopy: {
      copiedText: false, copiedImages: false, copiedLogoOrBrandMarks: false, copiedTradeDress: false,
      notes: 'TODO: how likeness was avoided (different composition details, own palette derivation, own content)',
    },
    unknowns: ['TODO: anything the reference could not show (mobile layout, dark mode, states…) — UNKNOWN, never guessed'],
  };
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const nonEmptyStr = (v) => typeof v === 'string' && v.trim().length > 0 && !/^TODO\b/.test(v.trim());
const nonEmptyArr = (v) => Array.isArray(v) && v.length > 0 && v.every((x) => typeof x !== 'string' || nonEmptyStr(x));

export function validate(b) {
  const problems = [];
  const bad = (field, msg) => problems.push(`${field}: ${msg}`);
  if (!isObj(b)) return ['(root): must be a JSON object'];
  if (b.schema !== 'harness.reference-brief/1') bad('schema', 'must be "harness.reference-brief/1"');

  if (!isObj(b.source)) bad('source', 'required object {kind, description}');
  else {
    if (!SOURCE_KINDS.includes(b.source.kind)) bad('source.kind', `must be one of ${SOURCE_KINDS.join('|')}`);
    if (!nonEmptyStr(b.source.description)) bad('source.description', 'required, non-TODO one-line description of what was supplied');
  }
  if (!isObj(b.userBusiness)) bad('userBusiness', 'required object — content comes from the user\'s business, never the reference');
  else for (const f of ['offer', 'audience', 'primaryAction']) if (!nonEmptyStr(b.userBusiness[f])) bad(`userBusiness.${f}`, 'required (Stage 0.5 brief axis; use an assumed[] id if unsupplied)');

  if (!SURFACES.includes(b.surface)) bad('surface', `must be one of ${SURFACES.join('|')}`);

  if (!isObj(b.archetype)) bad('archetype', 'required object {primary, rationale, confidence}');
  else {
    if (!ARCHETYPES.includes(b.archetype.primary)) bad('archetype.primary', `must be one of ${ARCHETYPES.join('|')} (layout-and-diversity-matrix.md)`);
    if (!nonEmptyStr(b.archetype.rationale)) bad('archetype.rationale', 'required — why this archetype, in structure terms');
    if (b.archetype.confidence !== undefined && !CONFIDENCE.includes(b.archetype.confidence)) bad('archetype.confidence', `must be one of ${CONFIDENCE.join('|')}`);
  }
  if (!nonEmptyArr(b.sectionOrder)) bad('sectionOrder', 'required non-empty array of section roles (roles, not copied headings)');

  if (!isObj(b.palette)) bad('palette', 'required object {direction, contrastSolved, solvedVia}');
  else {
    if (!nonEmptyStr(b.palette.direction)) bad('palette.direction', 'required — hue family/mood in words');
    if (b.palette.contrastSolved !== true) bad('palette.contrastSolved', 'must be true before build — palette is re-derived and contrast-solved through tokens (extract-brand / extract-design-md / roll), never lifted raw');
    if (!nonEmptyStr(b.palette.solvedVia)) bad('palette.solvedVia', 'required — name the solving path');
    if (b.palette.seedOklch != null && !(typeof b.palette.seedOklch === 'string' && /^oklch\(/.test(b.palette.seedOklch))) bad('palette.seedOklch', 'must be null or an oklch(…) string');
  }
  if (!isObj(b.typography) || !nonEmptyStr(b.typography.voice)) bad('typography.voice', 'required — harness voice or direction, not a copied brand font claim');
  if (!isObj(b.densityRhythm)) bad('densityRhythm', 'required object {density, rhythm}');
  else {
    if (!DENSITIES.includes(b.densityRhythm.density)) bad('densityRhythm.density', `must be one of ${DENSITIES.join('|')}`);
    if (!nonEmptyStr(b.densityRhythm.rhythm)) bad('densityRhythm.rhythm', 'required — spacing/rhythm feel');
  }
  if (!isObj(b.shapes)) bad('shapes', 'required object {cards, footer}');
  else for (const f of ['cards', 'footer']) if (!nonEmptyStr(b.shapes[f])) bad(`shapes.${f}`, 'required — shape feel, re-expressed in harness card/footer anatomy');
  if (!isObj(b.motion)) bad('motion', 'required object {feel, tier}');
  else {
    if (!MOTION_FEELS.includes(b.motion.feel)) bad('motion.feel', `must be one of ${MOTION_FEELS.join('|')}`);
    if (![0, 1, 2].includes(b.motion.tier)) bad('motion.tier', 'must be Motion Tier 0, 1 or 2 (ui-motion)');
  }

  // The borrowed-vs-original record is the anti-copy evidence. Both halves
  // are mandatory and must be real entries, not placeholders.
  if (!nonEmptyArr(b.borrowedStructure)) bad('borrowedStructure', 'required non-empty array — structure-level borrowings, named');
  if (!nonEmptyArr(b.originalRecord)) bad('originalRecord', 'required non-empty array — what is the user\'s own (copy/imagery/logo/proof)');
  if (!isObj(b.antiCopy)) bad('antiCopy', 'required object with copiedText/copiedImages/copiedLogoOrBrandMarks/copiedTradeDress all false');
  else {
    for (const f of ['copiedText', 'copiedImages', 'copiedLogoOrBrandMarks', 'copiedTradeDress'])
      if (b.antiCopy[f] !== false) bad(`antiCopy.${f}`, 'must be false — reference mode never copies this; if it is true, stop and rebuild that part original');
    if (!nonEmptyStr(b.antiCopy.notes)) bad('antiCopy.notes', 'required — how likeness was avoided');
  }
  if (!Array.isArray(b.unknowns)) bad('unknowns', 'required array (may be empty only if the reference showed everything — say so in antiCopy.notes)');
  return problems;
}

// ---------- CLI ----------
const args = process.argv.slice(2);
// realpath both sides: the kit is often reached through a symlink.
const isMain = (() => { try { return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); } catch { return false; } })();
if (isMain) {
  if (args.includes('--help') || args.includes('-h') || args.length === 0) {
    console.error('Usage: node scripts/reference-brief.mjs --init [path] | --check <path> | <path>');
    process.exit(2);
  }
  if (args[0] === '--init') {
    const path = args[1] || 'reference-brief.json';
    if (existsSync(path)) { console.error(`reference-brief: refusing to overwrite existing ${path}`); process.exit(2); }
    writeFileSync(path, JSON.stringify(scaffold(), null, 2) + '\n');
    console.log(`reference-brief: scaffold written to ${path} — fill every TODO, set palette.contrastSolved only after solving, then: node scripts/reference-brief.mjs --check ${path}`);
    process.exit(0);
  }
  const path = args[0] === '--check' ? args[1] : args[0];
  if (!path) { console.error('reference-brief: --check needs a path'); process.exit(2); }
  let brief;
  try { brief = JSON.parse(readFileSync(path, 'utf8')); }
  catch (err) { console.error(`reference-brief: cannot read/parse ${path}: ${err.message}`); process.exit(2); }
  const problems = validate(brief);
  if (problems.length) {
    console.error(`reference-brief: INVALID ${path} (${problems.length} problem${problems.length === 1 ? '' : 's'}):`);
    problems.forEach((p) => console.error(`  - ${p}`));
    process.exit(1);
  }
  console.log(`reference-brief: VALID ${path} — ${brief.archetype.primary} · ${brief.surface} · palette contrast-solved via ${brief.palette.solvedVia} · borrowed ${brief.borrowedStructure.length} / original ${brief.originalRecord.length} recorded`);
}
