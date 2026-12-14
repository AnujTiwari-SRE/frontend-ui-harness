// Deterministic brief validation, mirrored in-API.
//
// Canonical validator: `scripts/enhance-brief.mjs validate <brief.json>
// [--strict]` in the kit (JSON report, exit 1 on fail). This module mirrors
// its core checks so API clients get the same verdict without shelling out;
// it never imports or spawns the script, so the API works whether or not
// the script is present in the mounted kit. If the two ever disagree, the
// script is canonical and this mirror is the bug.
//
// Checks: schema/enums for known fields, slop lexicon (subset), catalogue
// component ids exist, business theme + font pairing exist, invented-number
// check against brief.facts_ledger, diversity repeat vs
// brief.diversity_baton.previous, fallback_reason enum, and (v20) palette
// character: character/palette_character + palette_rationale/
// typography_rationale accepted; a stated serious character rejects a
// loud avoid-band hue / over-cap primary chroma exactly as the CLI does
// (allow_loud / character.allowLoud lifts it), and a stated character
// without the proof-manifest rationales warns (strict fails). Pure and
// deterministic: same brief + same kit registries => same report.

export const SLOP_PHRASES = [
  'clean minimal', 'sophisticated trustworthy', 'elevate experience',
  'seamless solutions', 'seamless solution', 'cutting-edge solutions',
  'innovative solutions', 'tailored solutions', 'one-stop solution',
  'best-in-class', 'world-class', 'state-of-the-art', 'game-changer',
  'game changer', 'revolutionize', 'supercharge', 'unlock your potential',
  'take your business to the next level', 'to the next level',
  "in today's fast-paced world", 'fast-paced world', 'premium quality',
  'unparalleled', 'delve', 'tapestry', 'empower your',
  'transform your business', 'lorem ipsum', 'example.com', 'acme inc',
  'acme corp', 'john doe', 'jane doe',
];

// Canonical CLI enum (scripts/enhance-brief.mjs) plus the API's original
// underscore spellings, accepted as aliases so both brief shapes validate.
export const FALLBACK_REASONS = [
  'none', 'missing-facts', 'missing-catalogue-match', 'contrast-repair',
  'diversity-repair', 'stack-constraint',
  'api_unavailable', 'catalogue_unavailable', 'no_matching_theme',
  'no_matching_component', 'insufficient_facts', 'user_override',
  'offline', 'timeout', 'other',
];
export const SURFACES = ['landing', 'local-business', 'commerce', 'portfolio', 'devtools', 'editorial', 'dashboard', 'workspace'];
export const DENSITIES = ['airy', 'balanced', 'dense', 'compact'];
export const MODES = ['light', 'dark', 'either'];
export const FACT_STATUSES = ['verified', 'user-provided', 'assumed', 'ledgered'];

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const norm = (s) => String(s).toLowerCase().replace(/[-_/]+/g, ' ').replace(/[^a-z0-9%+₹$., ]+/g, ' ').replace(/\s+/g, ' ').trim();

// Keys whose string/number values are identifiers or machine state, not
// customer-facing copy: excluded from slop + invented-number scans.
const NON_COPY_KEY = /(^|_)(id|ids|url|uri|href|src|path|seed|version|hash|sha|colour|color|hex|token|fallback_reason|theme|pairing|surface|density|mode|status|source|route|family|hue|seedHue|primary_chroma|allow_loud)$/i;
// Canonical brief machine-state subtrees are not customer copy either:
// request (raw user text), roll (seed/hue/palette), palette_roles (token
// names), component_plan / section_order / motion_presets (ids), and
// copy_voice.avoid (a ban list — naming slop there is not using it).
// palette_rationale/typography_rationale are the proof manifest (design
// reasoning, e.g. "390px", "4 percent budget"), not customer copy.
const SKIP_SUBTREE = new Set(['facts_ledger', 'factsLedger', 'diversity_baton', 'diversityBaton', 'brief_audit', 'briefAudit', 'request', 'roll', 'palette_roles', 'component_plan', 'section_order', 'motion_presets', 'avoid', 'character', 'palette_character', 'combination', 'palette_rationale', 'typography_rationale', 'paletteRationale', 'typographyRationale']);

function walkCopy(value, field, out) {
  if (typeof value === 'string') { out.push({ field, text: value }); return; }
  if (typeof value === 'number' && Number.isFinite(value)) { out.push({ field, text: String(value), numeric: value }); return; }
  if (Array.isArray(value)) { value.forEach((v, i) => walkCopy(v, `${field}[${i}]`, out)); return; }
  if (isObj(value)) {
    for (const [k, v] of Object.entries(value)) {
      if (SKIP_SUBTREE.has(k) || NON_COPY_KEY.test(k)) continue;
      walkCopy(v, field ? `${field}.${k}` : k, out);
    }
  }
}

const NUMBER_RE = /(₹|\$|rs\.?|inr)?\s*(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)\s*(%|\+|x|k|m|crore|lakh)?/gi;
const CLAIM_WORD = /(customer|client|user|review|rating|star|year|experience|project|order|booking|member|subscriber|download|sale|revenue|saved|faster|growth|happy|trusted|served|completed|delivered)/i;

// A number is "claim-like" (must be ledgered) when it is >= 10, carries a
// currency/percent/plus/multiplier marker, is a decimal rating, or sits next
// to a claim word. Small structural numbers ("3 steps", "2 columns") pass.
function claimNumbers(text) {
  const found = [];
  for (const m of String(text).matchAll(NUMBER_RE)) {
    const raw = m[2].replace(/,/g, '');
    const value = Number(raw);
    if (!Number.isFinite(value)) continue;
    const marker = m[1] || m[3];
    const window = String(text).slice(Math.max(0, m.index - 40), m.index + m[0].length + 40);
    const claim = Boolean(marker) || value >= 10 || (raw.includes('.') && value <= 5) || CLAIM_WORD.test(window);
    if (claim) found.push({ value, text: m[0].trim() });
  }
  return found;
}

function ledgerNumbers(ledger) {
  const nums = new Set();
  const add = (v) => {
    if (typeof v === 'number' && Number.isFinite(v)) nums.add(v);
    else if (typeof v === 'string') for (const m of v.matchAll(NUMBER_RE)) nums.add(Number(m[2].replace(/,/g, '')));
  };
  const entries = Array.isArray(ledger) ? ledger : isObj(ledger) ? Object.entries(ledger).map(([k, v]) => ({ fact: k, value: v })) : [];
  for (const e of entries) {
    if (typeof e === 'string' || typeof e === 'number') add(e);
    else if (isObj(e)) for (const k of ['fact', 'text', 'claim', 'value', 'label']) add(e[k]);
  }
  // Canonical ledger shape { known: {k: v}, inferred: {k: v},
  // assumed: [{id, field, value}] }: every number anywhere in the ledger
  // (known, inferred or assumed-and-badged) is ledgered, not invented.
  const walkLedger = (v) => {
    if (typeof v === 'number' || typeof v === 'string') add(v);
    else if (Array.isArray(v)) v.forEach(walkLedger);
    else if (isObj(v)) Object.values(v).forEach(walkLedger);
  };
  if (isObj(ledger) && (isObj(ledger.known) || isObj(ledger.inferred) || Array.isArray(ledger.assumed))) walkLedger(ledger);
  return { entries, nums };
}

const firstString = (brief, keys) => {
  for (const k of keys) if (typeof brief[k] === 'string' && brief[k].trim()) return brief[k].trim();
  return null;
};

function catalogueIds(brief) {
  const ids = [];
  const push = (v) => { if (typeof v === 'string' && v.trim()) ids.push(v.trim()); else if (isObj(v) && typeof v.id === 'string') ids.push(v.id.trim()); };
  for (const k of ['catalogue_ids', 'catalogueIds', 'component_ids', 'componentIds', 'components', 'catalogue', 'component_picks', 'picks']) {
    if (Array.isArray(brief[k])) brief[k].forEach(push);
  }
  // Canonical component_plan: [{ catalogue_id, family, section }].
  if (Array.isArray(brief.component_plan)) for (const e of brief.component_plan) if (isObj(e)) { push(e.catalogue_id); push(e.component_id); push(e.id); }
  const sections = Array.isArray(brief.sections) ? brief.sections : [];
  for (const s of sections) if (isObj(s)) { push(s.component_id); push(s.componentId); push(s.catalogue_id); }
  return [...new Set(ids)];
}

const AXES = [
  ['layout_archetype', ['layout_archetype', 'layoutArchetype', 'layout', 'archetype_seed', 'archetype']],
  ['hue_family', ['hue_family', 'hueFamily', 'palette_family', 'palette', 'hue']],
  ['typography_voice', ['typography_voice', 'typographyVoice', 'voice']],
  ['theme', ['theme', 'theme_id', 'business_theme']],
  ['font_pairing', ['font_pairing', 'typography_pairing', 'pairing', 'pairing_id', 'fontPairing']],
];
const axisValues = (obj) => Object.fromEntries(AXES.map(([axis, keys]) => [axis, isObj(obj) ? firstString(obj, keys) : null]));

export function validateBrief(brief, { strict = false, kit } = {}) {
  const errors = [];
  const warnings = [];
  const err = (code, field, message) => errors.push({ code, field, message });
  const warn = (code, field, message) => (strict ? errors : warnings).push({ code, field, message });

  // Schema / enums for known fields (unknown fields are allowed).
  const surface = firstString(brief, ['surface']) || (isObj(brief.request) ? firstString(brief.request, ['surface']) : null);
  if (surface && !SURFACES.includes(surface)) err('invalid_enum', 'surface', `surface must be one of ${SURFACES.join(', ')}`);
  const density = firstString(brief, ['density']);
  if (density && !DENSITIES.includes(density)) err('invalid_enum', 'density', `density must be one of ${DENSITIES.join(', ')}`);
  const mode = firstString(brief, ['mode', 'colour_mode', 'color_mode']);
  if (mode && !MODES.includes(mode)) err('invalid_enum', 'mode', `mode must be one of ${MODES.join(', ')}`);
  const knownFacts = isObj(brief.facts_ledger) && isObj(brief.facts_ledger.known) ? brief.facts_ledger.known : {};
  if (!firstString(brief, ['business_type', 'businessType', 'business_name', 'businessName', 'name', 'goal', 'objective', 'headline', 'business_theme'])
      && !firstString(knownFacts, ['business_type', 'business_name', 'name'])
      && !(isObj(brief.request) && firstString(brief.request, ['raw']))) {
    warn('missing_field', 'business_type', 'brief names no business_type, business_name, goal or headline');
  }

  const fallbackReason = firstString(brief, ['fallback_reason', 'fallbackReason']);
  if (fallbackReason && !FALLBACK_REASONS.includes(fallbackReason)) {
    err('invalid_enum', 'fallback_reason', `fallback_reason must be one of ${FALLBACK_REASONS.join(', ')}`);
  }
  if ((brief.fallback === true || brief.source === 'embedded') && !fallbackReason) {
    warn('missing_field', 'fallback_reason', 'fallback brief should record a fallback_reason');
  }

  // Facts ledger + invented numbers.
  const ledgerRaw = brief.facts_ledger ?? brief.factsLedger;
  if (ledgerRaw !== undefined && !Array.isArray(ledgerRaw) && !isObj(ledgerRaw)) {
    err('invalid_type', 'facts_ledger', 'facts_ledger must be an array of facts (or an object map)');
  }
  const { entries: ledgerEntries, nums: allowed } = ledgerNumbers(ledgerRaw);
  for (const [i, e] of ledgerEntries.entries()) {
    if (isObj(e) && e.status !== undefined && !FACT_STATUSES.includes(e.status)) {
      err('invalid_enum', `facts_ledger[${i}].status`, `fact status must be one of ${FACT_STATUSES.join(', ')}`);
    }
  }
  if (ledgerRaw === undefined) warn('missing_field', 'facts_ledger', 'no facts_ledger: any claim-like number in copy will fail as invented');

  const copy = [];
  walkCopy(brief, '', copy);
  const unledgered = [];
  let numbersInCopy = 0;
  for (const { field, text } of copy) {
    for (const n of claimNumbers(text)) {
      numbersInCopy++;
      if (!allowed.has(n.value)) unledgered.push({ field, value: n.value, text: n.text });
    }
  }
  for (const u of unledgered) {
    err('invented_number', u.field, `number "${u.text}" in copy is not in facts_ledger — ledger it with a source or remove the claim`);
  }

  // Slop lexicon.
  const slopHits = [];
  for (const { field, text } of copy) {
    const hay = ` ${norm(text)} `;
    for (const phrase of SLOP_PHRASES) {
      if (hay.includes(` ${norm(phrase)} `) || hay.includes(` ${norm(phrase)}`)) slopHits.push({ phrase, field });
    }
  }
  for (const h of slopHits) err('slop_phrase', h.field, `banned slop phrase "${h.phrase}" — replace with concrete, domain-specific copy`);

  // Catalogue ids.
  const ids = catalogueIds(brief);
  const missingIds = [];
  if (ids.length && kit && !kit.catalogue.available) {
    err('catalogue_unavailable', 'catalogue_ids', `catalogue unavailable in mounted kit (${kit.catalogue.error}); cannot verify component ids`);
  } else if (kit) {
    for (const id of ids) if (!kit.catalogue.byId.has(id)) missingIds.push(id);
    for (const id of missingIds) err('unknown_component', 'catalogue_ids', `component id "${id}" is not in the catalogue (GET /v1/catalogue)`);
  }

  // Theme + pairing existence.
  const themeId = firstString(brief, ['theme', 'theme_id', 'business_theme', 'businessTheme']);
  let themeAudit = { id: themeId, exists: null };
  if (themeId && kit) {
    const t = kit.businessThemes.byId.get(themeId);
    themeAudit = { id: themeId, exists: Boolean(t), resolved_id: t?.id ?? null };
    if (!kit.businessThemes.available) err('themes_unavailable', 'theme', `business themes unavailable in mounted kit (${kit.businessThemes.error})`);
    else if (!t) err('unknown_theme', 'theme', `theme "${themeId}" is not in core/business-themes.json (GET /v1/themes)`);
  }
  const pairingId = firstString(brief, ['font_pairing', 'typography_pairing', 'pairing', 'pairing_id', 'fontPairing'])
    || (isObj(brief.typography) ? firstString(brief.typography, ['pairing', 'pairing_id', 'font_pairing']) : null);
  let pairingAudit = { id: pairingId, exists: null };
  if (pairingId && kit) {
    const p = kit.fontPairings.byId.get(pairingId);
    pairingAudit = { id: pairingId, exists: Boolean(p) };
    if (!kit.fontPairings.available) err('themes_unavailable', 'font_pairing', `font pairings unavailable in mounted kit (${kit.fontPairings.error})`);
    else if (!p) err('unknown_pairing', 'font_pairing', `font pairing "${pairingId}" is not in core/font-pairings.json (GET /v1/themes)`);
  }
  if (!themeId && !pairingId) warn('missing_field', 'theme', 'brief picks no business theme or font pairing');

  // Palette character (v20 mirror of scripts/enhance-brief.mjs): optional
  // brief.character (id string or {class, allowLoud}); serious classes
  // reject avoid-band hues / over-cap chroma; allow_loud lifts; stated
  // character requires palette_rationale + typography_rationale.
  const rawChar = brief.character ?? brief.palette_character ?? null;
  const charClass = (isObj(rawChar) ? firstString(rawChar, ['class', 'id']) : firstString(brief, ['character', 'palette_character']))
    ?.toLowerCase() || null;
  const allowLoud = brief.allow_loud === true || (isObj(rawChar) && rawChar.allowLoud === true);
  const paletteRationale = firstString(brief, ['palette_rationale', 'paletteRationale']);
  const typographyRationale = firstString(brief, ['typography_rationale', 'typographyRationale']);
  let paletteCharacter = { class: null, fit: 'pass', accent_budget_pct: 8, loud: false };
  if (charClass) {
    const ch = kit?.paletteCharacters?.byId?.get(charClass) ?? null;
    if (kit && !kit.paletteCharacters.available) {
      err('themes_unavailable', 'character', `palette characters unavailable in mounted kit (${kit.paletteCharacters.error})`);
      paletteCharacter = { class: charClass, fit: 'fail', accent_budget_pct: 8, loud: false };
    } else if (kit && !ch) {
      err('unknown_palette_character', 'character',
        `"${charClass}" is not in core/palette-characters.json (${[...kit.paletteCharacters.byId.keys()].join(', ')})`);
      paletteCharacter = { class: charClass, fit: 'fail', accent_budget_pct: 8, loud: false };
    } else if (ch) {
      const BUCKET_CENTRE = { red: 15, orange: 45, amber: 75, chartreuse: 105, green: 135,
        emerald: 165, cyan: 195, azure: 225, blue: 255, violet: 285, magenta: 315, rose: 345 };
      let hue = null, chroma = null;
      if (typeof brief.hue === 'number') hue = brief.hue;
      else if (typeof brief.seedHue === 'number') hue = brief.seedHue;
      const curated = kit.paletteCharacters.curatedPalettes?.[String(brief.palette ?? '').toLowerCase()];
      if (hue === null && curated?.primary?.c >= 0.03) hue = curated.primary.h;
      if (curated?.primary) chroma = curated.primary.c;
      if (hue === null && BUCKET_CENTRE[String(brief.palette_family ?? '').toLowerCase()] !== undefined) {
        hue = BUCKET_CENTRE[String(brief.palette_family).toLowerCase()];
      }
      if (typeof brief.primary_chroma === 'number') chroma = brief.primary_chroma;
      if (isObj(rawChar) && typeof rawChar.primaryChroma === 'number') chroma = rawChar.primaryChroma;
      const inBands = (h, bands) => (bands || []).some(([lo, hi]) => h >= lo && h <= hi);
      let loud = false;
      const reasons = [];
      if (!allowLoud && ch.serious) {
        if (hue !== null && inBands(hue, ch.hueBands?.avoid)) {
          loud = true;
          reasons.push(`hue ${hue} is in ${ch.id} avoid bands ${JSON.stringify(ch.hueBands.avoid)}`);
        }
        if (chroma !== null && ch.chromaCap && chroma > ch.chromaCap.primary) {
          loud = true;
          reasons.push(`primary chroma ${chroma} exceeds ${ch.id} cap ${ch.chromaCap.primary}`);
        }
      }
      if (loud) {
        err('palette_character_fit', 'character',
          `palette is loud for character "${ch.id}": ${reasons.join('; ')} — re-roll inside the character bands/caps, or record an explicit user colour override (allow_loud: true)`);
      }
      paletteCharacter = { class: ch.id, fit: loud ? 'fail' : 'pass',
        accent_budget_pct: ch.accentAreaBudgetPct ?? 8, loud, ...(allowLoud ? { allow_loud: true } : {}) };
    } else {
      // No kit registries to check against: accept the stated character.
      paletteCharacter = { class: charClass, fit: 'pass', accent_budget_pct: 8, loud: false, ...(allowLoud ? { allow_loud: true } : {}) };
    }
    if (!paletteRationale) warn('palette_rationale_missing', 'palette_rationale',
      'character is stated but palette_rationale is missing; record why this palette/combination fits the character (proof manifest, required under strict)');
    if (!typographyRationale) warn('typography_rationale_missing', 'typography_rationale',
      'character is stated but typography_rationale is missing; record why this display/body pairing fits, incl. long-name behaviour at 390px (proof manifest, required under strict)');
  }

  // Diversity vs previous baton.
  const baton = brief.diversity_baton ?? brief.diversityBaton;
  const previousRaw = isObj(baton) ? baton.previous : undefined;
  const previousList = Array.isArray(previousRaw) ? previousRaw : isObj(previousRaw) ? [previousRaw] : [];
  const current = axisValues(brief);
  const repeatedAxes = [];
  let diversityChecked = false;
  for (const prev of previousList) {
    const prevAxes = axisValues(isObj(prev) && isObj(prev.tuple) ? { ...prev, ...prev.tuple } : prev);
    const compared = AXES.map(([a]) => a).filter(a => current[a] && prevAxes[a]);
    if (compared.length >= 2) diversityChecked = true;
    const same = compared.filter(a => norm(current[a]) === norm(prevAxes[a]));
    if (compared.length >= 2 && same.length === compared.length) {
      for (const a of same) if (!repeatedAxes.includes(a)) repeatedAxes.push(a);
    }
  }
  if (repeatedAxes.length) {
    err('diversity_repeat', 'diversity_baton.previous', `brief repeats the previous build on every compared axis (${repeatedAxes.join(', ')}) — re-roll at least one axis`);
  } else if (previousList.length && !diversityChecked) {
    warn('diversity_unchecked', 'diversity_baton.previous', 'previous baton present but fewer than 2 comparable axes on the brief');
  }

  return {
    verdict: errors.length ? 'fail' : 'pass',
    strict,
    brief_audit: {
      facts: { ledger_entries: ledgerEntries.length, numbers_in_copy: numbersInCopy, unledgered_numbers: unledgered },
      slop_hits: slopHits,
      theme: { ...themeAudit, font_pairing: pairingAudit },
      palette_character: paletteCharacter,
      palette_rationale: paletteRationale,
      typography_rationale: typographyRationale,
      diversity: { previous_present: previousList.length > 0, checked: diversityChecked, repeated_axes: repeatedAxes, current },
      catalogue: { available: kit ? kit.catalogue.available : null, checked_ids: ids, missing_ids: missingIds },
    },
    errors,
    warnings,
    validator: 'api-mirror',
    canonical_validator: 'scripts/enhance-brief.mjs validate <brief.json> [--strict] (kit script is canonical; this endpoint mirrors its core checks)',
  };
}
