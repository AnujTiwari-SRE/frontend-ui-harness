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
// v20.5 additive fields (motion_choreography / scene_3d / contracts,
// trigger-gated missing-warn, invalid always errors) mirror the CLI.
// v20.6: character is a constraint around the v18 roll and fit is MEASURED
// from resolved colours against core/palette-characters.json (11 classes
// incl. luxury/kids-education/finance-trust); unknown character/palette/
// palette_family errors (banana-ultraviolet probe fails). Composition axis
// + predicted box budget mirror the CLI. Pure and deterministic.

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
const lower = (v) => String(v ?? '').trim().toLowerCase();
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
const SKIP_SUBTREE = new Set(['facts_ledger', 'factsLedger', 'diversity_baton', 'diversityBaton', 'brief_audit', 'briefAudit', 'request', 'roll', 'palette_roles', 'component_plan', 'section_order', 'motion_presets', 'avoid', 'character', 'palette_character', 'combination', 'concept', 'stack_reason', 'source_mix_exceptions', 'constraints', 'palette_rationale', 'typography_rationale', 'paletteRationale', 'typographyRationale', 'motion_choreography', 'scene_3d', 'contracts', 'composition', 'colour_choice', 'color_choice', 'palette_resolved', 'bespoke_params', 'active_blueprints', 'blueprints', 'blueprint_ids', 'intent_blueprints', 'intent', 'motion_intent', 'scene_intent', 'palette_decision', 'theme', 'responsive']);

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
  // Legacy API shape: theme as a string is the business theme and wins;
  // canonical shape: business_theme + theme{mode,...} toggle object.
  const themeId = (typeof brief.theme === 'string' ? firstString(brief, ['theme']) : null)
    || firstString(brief, ['theme_id', 'business_theme', 'businessTheme']);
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

  // Palette (v20.6 measured mirror of scripts/enhance-brief.mjs).
  const rawChar = brief.character ?? brief.palette_character ?? null;
  const charClass = (isObj(rawChar) ? firstString(rawChar, ['class', 'id']) : firstString(brief, ['character', 'palette_character']))
    ?.toLowerCase() || null;
  const paletteRationale = firstString(brief, ['palette_rationale', 'paletteRationale']);
  const typographyRationale = firstString(brief, ['typography_rationale', 'typographyRationale']);
  const FAMILIES12 = ['red','orange','amber','chartreuse','green','emerald','cyan','azure','blue','violet','magenta','rose','neutral'];
  const paletteFamily = firstString(brief, ['palette_family', 'paletteFamily'])?.toLowerCase() || null;
  if (paletteFamily && !FAMILIES12.includes(paletteFamily)) {
    err('palette-family-enum', 'palette_family', `palette_family "${paletteFamily}" is not one of ${FAMILIES12.join('|')}`);
  }
  const reg = kit?.paletteCharacters;
  const character = charClass && reg?.byId ? reg.byId.get(charClass) : null;
  if (charClass && reg?.available && !character) {
    err('palette-character-unknown', 'character', `character "${charClass}" is not in core/palette-characters.json`);
  }
  const paletteId = firstString(brief, ['palette']);
  if (paletteId && reg?.curatedPalettes && !reg.curatedPalettes[paletteId] && !/^bespoke-(neutral-)?\d+$/.test(paletteId)) {
    err('palette-unknown', 'palette', `palette "${paletteId}" is not a curated preset or bespoke-<hue>`);
  }
  const asOklch = (v) => {
    if (isObj(v) && Number.isFinite(v.c) && Number.isFinite(v.h)) return v;
    if (typeof v === 'string') { const m = v.match(/oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/); if (m) return { l: +m[1], c: +m[2], h: +m[3] }; }
    return null;
  };
  let resolved = null;
  if (isObj(brief.palette_resolved) && asOklch(brief.palette_resolved.primary)) {
    resolved = { primary: asOklch(brief.palette_resolved.primary), accent: asOklch(brief.palette_resolved.accent),
      polarity: brief.palette_resolved.polarity || brief.polarity || 'light' };
  } else if (paletteId && reg?.curatedPalettes?.[paletteId]) {
    const pal = reg.curatedPalettes[paletteId];
    resolved = { primary: pal.primary, accent: pal.accent, polarity: brief.polarity || pal.polarity };
  } else if (isObj(brief.primary) && asOklch(brief.primary[brief.polarity === 'dark' ? 'dark' : 'light'])) {
    resolved = { primary: asOklch(brief.primary[brief.polarity === 'dark' ? 'dark' : 'light']), accent: null, polarity: brief.polarity || 'light' };
  }
  const inBands = (h, bands = []) => bands.some(([a, b]) => h >= a && h <= b);
  let paletteCharacter;
  if (!character) {
    paletteCharacter = { class: charClass, fit: 'unmeasured', accent_budget_pct: null, loud: null, loudness: null, selection: 'legacy-no-character', reasons: [] };
    if (surface && !charClass) warn('palette-character-missing', 'character', 'no palette character classified for a surfaced brief (strict fails)');
  } else if (!resolved) {
    paletteCharacter = { class: charClass, fit: 'unmeasured', accent_budget_pct: character.accentAreaBudgetPct, loud: null, loudness: null, selection: 'character-constraint', reasons: ['palette not resolvable'] };
    warn('palette-unresolved', 'palette', 'character classified but palette cannot be resolved — fit unmeasured (strict fails)');
  } else {
    const reasons = []; const pri = resolved.primary, acc = resolved.accent;
    const neutral = pri.c < 0.03;
    if (!neutral && !inBands(pri.h, character.hueBands.preferred)) reasons.push(`primary hue ${Math.round(pri.h)} outside ${charClass} preferred bands`);
    if (!neutral && inBands(pri.h, character.hueBands.avoid)) reasons.push(`primary hue ${Math.round(pri.h)} in ${charClass} avoid band`);
    if (pri.c > character.chromaCap.primary + 1e-9) reasons.push(`primary chroma ${pri.c} > cap ${character.chromaCap.primary}`);
    if (acc && acc.c > character.chromaCap.accent + 1e-9) reasons.push(`accent chroma ${acc.c} > cap ${character.chromaCap.accent}`);
    const richness = Math.max(pri.c, acc?.c || 0);
    const dull = !neutral && richness < character.richness.chromaFloor - 1e-9;
    if (dull) reasons.push(`richness ${richness} below floor ${character.richness.chromaFloor}`);
    const loud = reasons.some((r) => /avoid|outside|> cap/.test(r));
    const bypass = Boolean(brief.explicit_colour || brief.explicit_color || brief.preservationMode || rawChar?.allow_loud || brief.allow_loud);
    const overrideReason = brief.colour_override_reason || rawChar?.override_reason || brief.override_reason || null;
    paletteCharacter = { class: charClass, fit: reasons.length ? 'fail' : 'pass',
      accent_budget_pct: character.accentAreaBudgetPct, loud, dull,
      loudness: Math.min(100, Math.round((0.7 * pri.c + 0.3 * (acc?.c || 0)) / 0.22 * 100)),
      selection: 'character-constraint', reasons,
      ...(bypass ? { bypass: true, override_reason: overrideReason } : {}) };
    if (reasons.length && !(bypass && overrideReason)) {
      if (character.serious && loud) err('palette-character-fit', 'palette', `palette does not fit serious character ${charClass}: ${reasons.join('; ')}`);
      else warn('palette-character-fit', 'palette', `palette does not fit character ${charClass}: ${reasons.join('; ')} (strict fails)`);
    }
  }
  // Composition axis mirror (core rules; CLI is canonical).
  const comp = isObj(brief.composition) ? brief.composition : null;
  const marketingSurface = ['landing','commerce','local-business','portfolio','editorial','devtools'].includes(surface || '');
  let compositionAudit = { present: Boolean(comp), mode: comp?.mode || null, pass: false };
  if (!comp) {
    if (marketingSurface) warn('composition-missing', 'composition', 'brief.composition {mode, product_object, section_map} required for marketing surfaces (strict fails)');
    compositionAudit.pass = !marketingSurface;
  } else {
    const map = Array.isArray(comp.section_map) ? comp.section_map : [];
    const ordered = (Array.isArray(brief.section_order) ? brief.section_order : []).map((x) => String(isObj(x) ? (x.id ?? x.name) : x).toLowerCase());
    const mapped = map.map((e) => String(e?.section || '').toLowerCase());
    if (ordered.length && JSON.stringify(mapped) !== JSON.stringify(ordered)) {
      err('composition-section-map', 'composition.section_map', 'section_map must cover section_order exactly, in order');
    }
    const frameless = map.filter((e) => ['none','hairline'].includes(String(e?.framing || '').toLowerCase())).length;
    const boxed = map.filter((e) => String(e?.framing || '').toLowerCase() === 'boxed').length;
    const cardBento = map.filter((e) => ['card-grid','bento'].includes(String(e?.family || '').toLowerCase()) && !e?.functional_box_reason).length;
    compositionAudit = { present: true, mode: comp.mode || null, sections: map.length,
      frameless_share: map.length ? Math.round(frameless / map.length * 1000) / 1000 : null,
      boxed_share: map.length ? Math.round(boxed / map.length * 1000) / 1000 : null,
      card_grid_bento: cardBento, pass: true };
    if (marketingSurface && comp.mode !== 'inventory-demo' && comp.mode !== 'workspace-panel') {
      if (compositionAudit.frameless_share < 0.5) err('composition-frameless-share', 'composition.section_map', 'frameless/hairline sections below 50% marketing floor');
      if (compositionAudit.boxed_share > 1 / 3 + 1e-9) err('composition-boxed-share', 'composition.section_map', 'boxed sections above 1/3 marketing ceiling');
      if (cardBento > 1) err('composition-card-grid-bento', 'composition.section_map', 'card-grid + bento above ceiling 1 on marketing');
      if (comp.mode === 'bento-boxed' && !comp.functional_box_reason) err('composition-boxed-mode', 'composition.mode', 'bento-boxed needs functional_box_reason or explicit user instruction');
    }
    compositionAudit.pass = !errors.some((e) => String(e.field || '').startsWith('composition'));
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

  // Stack picker + concept + source-mix (v20.2 mirror).
  const STACKS = ['not-specified','html-css-js','react-tailwind','nextjs','vue','astro','svelte'];
  const ALIASES = { react:'react-tailwind', next:'nextjs', html:'html-css-js' };
  const rawStack = firstString(brief,['stack']) || (isObj(brief.request)?firstString(brief.request,['stack']):null);
  const stack = rawStack ? (ALIASES[rawStack.toLowerCase()] || rawStack.toLowerCase()) : 'not-specified';
  if (rawStack && !STACKS.includes(stack)) err('invalid_enum','stack',`stack must be one of ${STACKS.join(', ')}`);
  const resolvedStack = stack === 'not-specified' ? 'react-tailwind' : stack;
  if (!rawStack) warn('stack_missing','stack','brief.stack missing; resolved to react-tailwind (not-specified default)');
  if (resolvedStack !== 'react-tailwind' && !firstString(brief,['stack_reason','stackReason']))
    warn('stack_reason_missing','stack_reason','non-default stack requires stack_reason');
  const rawConcept = brief.concept;
  const concept = isObj(rawConcept)
    ? { id: firstString(rawConcept,['id'])?.toLowerCase().replace(/[^a-z0-9]+/g,'-') || null,
        metaphor: firstString(rawConcept,['metaphor']), scene: firstString(rawConcept,['scene']) }
    : (typeof rawConcept === 'string' && rawConcept.trim()
        ? { id: rawConcept.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-'), metaphor: rawConcept.trim(), scene: null } : null);
  if (!concept || !concept.id) warn('concept_missing','concept','brief.concept {id,metaphor,scene} required (strict)');
  const NEW_LIBS = new Set(['vengeance','skiper','twentyfirst','watermelon','motion','scrolltide','threeui','smoothui']); // canvasui+unlumen excluded: restricted/contradictory licence, distilled only
  const planIds = [...new Set(ids)];
  let sourceMix = { total: planIds.length, new_library: 0, share: null, shadcn: 0, exceptions: [] };
  if (kit && kit.catalogue.available && planIds.length) {
    const entries = planIds.map(id => kit.catalogue.byId.get(id)).filter(Boolean);
    const isNew = e => NEW_LIBS.has(e.source) || NEW_LIBS.has(e.lineage) || NEW_LIBS.has(e.derived_from);
    sourceMix.new_library = entries.filter(isNew).length;
    sourceMix.shadcn = entries.filter(e => e.source === 'shadcn').length;
    sourceMix.share = entries.length ? Math.round(sourceMix.new_library/entries.length*1000)/1000 : null;
    const exc = Array.isArray(brief.source_mix_exceptions) ? brief.source_mix_exceptions : [];
    sourceMix.exceptions = exc;
    const hasExc = rule => exc.some(e => isObj(e) && e.rule === rule && typeof e.reason === 'string' && e.reason.trim());
    if (exc.some(e => !isObj(e) || !e.reason)) err('source_mix_exception_reason','source_mix_exceptions','every source_mix exception needs a reason');
    if (planIds.length >= 3 && sourceMix.share !== null && sourceMix.share < 0.4 && !hasExc('source-mix-quota'))
      err('source-mix-quota','component_plan',`source-mix quota: ${sourceMix.new_library}/${entries.length} planned components from new-library sources (<40%)`);
    const INTERACTIVE = new Set(['nav','faq','pricing','booking','menu','comparison']);
    if (entries.some(e => INTERACTIVE.has(e.family)) && sourceMix.shadcn === 0 && !hasExc('shadcn-interactive') && !hasExc('shadcn-primitive'))
      err('shadcn-primitive','component_plan','interactive families planned but no shadcn primitive in plan');
    const ws = entries.filter(e => e.source === 'watermelon' || e.source === 'smoothui').length;
    sourceMix.watermelon_smoothui = ws;
    if (marketingSurface && entries.length >= 5 && ws / entries.length > 0.4)
      err('source-cap','component_plan',`watermelon+smoothui ${ws}/${entries.length} above 40% marketing ceiling`);
    const famCounts = {};
    for (const e of entries) famCounts[e.family] = (famCounts[e.family] || 0) + 1;
    for (const [fam, n] of Object.entries(famCounts)) {
      const cap = fam === 'hero' || fam === 'cta' ? 1 : 2;
      if (marketingSurface && n > cap) err('family-cap','component_plan',`family "${fam}" planned ${n} times (cap ${cap})`);
    }
  }
  // art_direction mirror (v20.3): missing warns; generic/unplaced fails.
  const art = isObj(brief.art_direction) ? brief.art_direction : null;
  let artDirection = { present: Boolean(art), pass: false };
  if (!art) warn('art_direction_missing','art_direction','brief.art_direction {rationale, anti_default, orchestrated_moment, type_layout_intent} required (strict)');
  else {
    const rationale = typeof art.rationale === 'string' ? art.rationale.trim() : '';
    if (rationale.length < 60 || /\b(modern and clean|clean and modern|visually appealing|eye-catching|stunning design|polished digital experience|features and benefits|thoughtful layout|card grids throughout|nice website)\b/i.test(rationale) || new Set(rationale.toLowerCase().replace(/\s+/g,'')).size <= 4)
      err('art-direction-generic','art_direction.rationale','rationale must be >=60 chars, subject-specific, no stock phrases');
    const om = isObj(art.orchestrated_moment) ? art.orchestrated_moment : {};
    const ordered = (Array.isArray(brief.section_order) ? brief.section_order : []).map(x => String(isObj(x) ? (x.id ?? x.name) : x).toLowerCase());
    if (!om.section || !ordered.includes(String(om.section).toLowerCase()))
      err('art-direction-moment','art_direction.orchestrated_moment.section','orchestrated_moment.section must be in section_order');
    if (typeof om.reduced_motion_fallback !== 'string' || om.reduced_motion_fallback.trim().length < 15)
      err('art-direction','art_direction.orchestrated_moment.reduced_motion_fallback','reduced_motion_fallback required');
    artDirection.pass = !errors.some(e => String(e.field||'').startsWith('art_direction'));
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
                     brief.intent_blueprints, (isObj(brief.request) ? brief.request.active_blueprints : null)]) {
    for (const v of (Array.isArray(src) ? src : src == null ? [] : [src])) {
      const m = String(isObj(v) ? (v.id ?? '') : v).match(/^(\d{2})\b/);
      if (m) declaredBp.add(m[1]);
    }
  }
  const intentText = [isObj(brief.request) ? brief.request.raw : null, brief.intent, isObj(brief.request) ? brief.request.intent : null, brief.motion_intent, brief.scene_intent]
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


  // --- v20.6.1 palette_decision + theme toggle + responsive (mirror) ---
  const GENERIC_RATIONALE = /\b(modern and clean|clean and modern|looks professional|professional look|visually appealing|eye-catching|stunning design|beautiful website|user-friendly design|sleek and modern|polished digital experience|features and benefits|thoughtful layout|engaging (and|&) contemporary|contemporary design|nice website)\b/i;
  const lowEntropy = (t) => { const v = String(t || '').trim(); if (v.length < 15) return false;
    const uniq = new Set(v.toLowerCase().replace(/\s+/g, '')).size;
    return uniq <= 4 || /(.)\1{9,}/.test(v) || new Set(v.toLowerCase().split(/\s+/)).size <= 3; };

  const pd = isObj(brief.palette_decision) ? brief.palette_decision : null;
  let paletteDecisionAudit = { present: Boolean(pd), mode: pd?.mode || null,
    candidates: Array.isArray(pd?.candidates) ? pd.candidates.length : 0,
    chosen: pd?.chosen || null, chosen_score: null, runner_ups: pd?.runner_ups || [],
    margin: typeof pd?.margin === 'number' ? pd.margin : null, floor: 68, pass: false };
  if (brief.palette_decision !== undefined && !pd) {
    err('palette-decision', 'palette_decision', 'palette_decision must be an object {candidates[>=6], scores, chosen, runner_ups, rationale}');
  } else if (!pd) {
    if (charClass) warn('palette-decision-missing', 'palette_decision',
      'brief.palette_decision {candidates[>=6], scores, chosen, runner_ups, rationale} is missing — roll with roll-brief.mjs so the palette choice is scored and recorded (strict fails)');
    paletteDecisionAudit.pass = !charClass;
  } else if (['override', 'preservation'].includes(lower(pd.mode))) {
    const reason = pd.override?.reason || pd.rationale || '';
    if (typeof reason !== 'string' || reason.trim().length < 20)
      err('palette-decision-override', 'palette_decision.override.reason',
        'override/preservation palette_decision requires a recorded reason >=20 chars');
    paletteDecisionAudit.pass = !errors.some((e) => String(e.field || '').startsWith('palette_decision'));
  } else {
    const cands = Array.isArray(pd.candidates) ? pd.candidates : [];
    if (cands.length < 6) err('palette-decision-candidates', 'palette_decision.candidates',
      `palette_decision needs >=6 scored candidates (got ${cands.length}) — generate candidates and score them, never a single uncompared palette`);
    const chosenCand = cands.find((c) => c && c.id === pd.chosen) || null;
    if (!chosenCand) err('palette-decision-chosen', 'palette_decision.chosen',
      'palette_decision.chosen must name one of the recorded candidates');
    const runners = Array.isArray(pd.runner_ups) ? pd.runner_ups.filter((r) => r && r !== pd.chosen) : [];
    if (runners.length < 2) err('palette-decision-runners', 'palette_decision.runner_ups',
      'palette_decision.runner_ups must record >=2 runner-ups distinct from chosen');
    for (const c of cands) {
      if (!c || typeof c.score !== 'number' || c.score < 0 || c.score > 100)
        err('palette-decision-score', 'palette_decision.candidates', `candidate ${c?.id || '?'} score must be a number 0-100`);
    }
    if (chosenCand && typeof chosenCand.score === 'number') {
      paletteDecisionAudit.chosen_score = chosenCand.score;
      const explicit = lower(pd.mode) === 'explicit-user-colour';
      if (chosenCand.score < 68 && !explicit) err('palette-decision-low-score', 'palette_decision.chosen',
        `chosen palette score ${chosenCand.score} is below the 68 floor — pick a better candidate or record an explicit user colour`);
      const top = Math.max(...cands.map((c) => (typeof c?.score === 'number' ? c.score : -1)));
      const justified = explicit || (pd.tie_break && top - chosenCand.score <= 2.0)
        || (isObj(pd.override) && typeof pd.override.reason === 'string' && pd.override.reason.trim().length >= 20)
        || pd.colour_choice?.chosen_by === 'user' || brief.colour_choice?.chosen_by === 'user';
      if (top - chosenCand.score > 2.0 && !justified) err('palette-decision-not-top', 'palette_decision.chosen',
        `chosen score ${chosenCand.score} is >2.0 below the top candidate ${top} without tie-break/override/user-pick justification`);
    }
    const rationale = typeof pd.rationale === 'string' ? pd.rationale.trim()
      : (paletteRationale || '');
    if (rationale.length < 160) err('palette-decision-rationale', 'palette_decision.rationale',
      'palette rationale must be >=160 chars naming the chosen palette, subject binding, trade-off vs a runner-up and typography');
    else if (GENERIC_RATIONALE.test(rationale) || lowEntropy(rationale))
      err('palette-decision-rationale', 'palette_decision.rationale',
        'palette rationale is generic filler; bind it to the subject, runner-up trade-off and typography');
    paletteDecisionAudit.pass = !errors.some((e) => String(e.field || '').startsWith('palette_decision'));
  }

  const themeBlock = isObj(brief.theme) ? brief.theme : null;
  let themeToggleAudit = { present: Boolean(themeBlock), mode: 'toggle', default_theme: 'system', pass: false };
  if (brief.theme !== undefined && typeof brief.theme !== 'string' && !themeBlock) {
    err('theme-mode', 'theme', 'brief.theme must be an object {mode: toggle|single-explicit, default_theme: light|dark|system, rationale} (business theme stays in business_theme)');
  } else if (!themeBlock) {
    warn('theme-missing', 'theme',
      'brief.theme {mode:"toggle", default_theme:"system", rationale} is missing — the theme button is default law (v20.6.1); absent means a visible toggle with system default is required (strict fails)');
    themeToggleAudit.pass = true;
  } else {
    const mode = lower(themeBlock.mode || 'toggle');
    themeToggleAudit.mode = mode || null;
    if (!['toggle', 'single-explicit'].includes(mode))
      err('theme-mode', 'theme.mode', `theme.mode must be toggle|single-explicit (got ${JSON.stringify(themeBlock.mode ?? null)})`);
    const dt = lower(themeBlock.default_theme || 'system');
    themeToggleAudit.default_theme = dt || null;
    if (!['light', 'dark', 'system'].includes(dt))
      err('theme-default', 'theme.default_theme', `theme.default_theme must be light|dark|system (got ${JSON.stringify(themeBlock.default_theme ?? null)})`);
    const tr = typeof themeBlock.rationale === 'string' ? themeBlock.rationale.trim() : '';
    if (mode === 'single-explicit') {
      if (tr.length < 24) err('theme-rationale', 'theme.rationale',
        'theme.mode "single-explicit" requires rationale >=24 chars recording the explicit user instruction or single-theme art-piece reason');
      else if (GENERIC_RATIONALE.test(tr) || lowEntropy(tr)) err('theme-rationale-generic', 'theme.rationale',
        'single-explicit rationale is generic filler; name the explicit instruction / art constraint');
    } else if (tr && (GENERIC_RATIONALE.test(tr) || lowEntropy(tr))) {
      err('theme-rationale-generic', 'theme.rationale', 'theme rationale is generic filler');
    }
    themeToggleAudit.pass = !errors.some((e) => String(e.field || '').startsWith('theme'));
  }

  const respBlock = isObj(brief.responsive) ? brief.responsive : null;
  let responsiveAudit = { present: Boolean(respBlock), breakpoints_checked: null, nav_pattern: null, touch_targets: null, pass: false };
  if (brief.responsive !== undefined && !respBlock) {
    err('responsive', 'responsive', 'brief.responsive must be an object {breakpoints_checked, nav_pattern, touch_targets, motion_small_screen, data_rule, rationale}');
  } else if (!respBlock) {
    warn('responsive-missing', 'responsive',
      'brief.responsive {breakpoints_checked:[320,390,768,1024,1440,2560], nav_pattern, touch_targets:44, motion_small_screen, data_rule, rationale} is missing — responsiveness is a committed axis (v20.6.1; strict fails)');
  } else {
    const REQUIRED_BP = [320, 390, 768, 1024, 1440, 2560];
    const bp = (Array.isArray(respBlock.breakpoints_checked) ? respBlock.breakpoints_checked : [])
      .map((v) => typeof v === 'string' ? Number(v.replace(/px$/i, '')) : v)
      .filter((v) => typeof v === 'number' && Number.isFinite(v));
    responsiveAudit.breakpoints_checked = bp;
    const missingBp = REQUIRED_BP.filter((w) => !bp.includes(w));
    if (missingBp.length) err('responsive-breakpoints', 'responsive.breakpoints_checked',
      `breakpoints_checked must include all of ${REQUIRED_BP.join('/')} (missing: ${missingBp.join(', ')})`);
    const nav = lower(respBlock.nav_pattern);
    responsiveAudit.nav_pattern = nav || null;
    const NAV_PATTERNS = ['bottom-nav', 'hamburger-sheet', 'hamburger-drawer', 'details-disclosure', 'wrap-links', 'sidebar-collapse', 'none-single-page'];
    if (!NAV_PATTERNS.includes(nav)) err('responsive-nav-pattern', 'responsive.nav_pattern',
      `nav_pattern must be one of ${NAV_PATTERNS.join('|')} (got ${JSON.stringify(respBlock.nav_pattern ?? null)})`);
    const tt = typeof respBlock.touch_targets === 'string' ? Number(respBlock.touch_targets.replace(/px$/i, '')) : respBlock.touch_targets;
    responsiveAudit.touch_targets = typeof tt === 'number' && Number.isFinite(tt) ? tt : null;
    if (typeof tt !== 'number' || !Number.isFinite(tt) || tt < 44) err('responsive-touch-targets', 'responsive.touch_targets',
      'touch_targets must be a number >=44 (the law; committing less fails)');
    if (!['off', 'reduced', 'static-poster', 'none-no-motion'].includes(lower(respBlock.motion_small_screen)))
      err('responsive-motion', 'responsive.motion_small_screen', 'motion_small_screen must be off|reduced|static-poster|none-no-motion');
    if (!['scroll', 'stack', 'scroll-or-stack', 'hide-secondary-columns', 'none-no-data'].includes(lower(respBlock.data_rule)))
      err('responsive-data-rule', 'responsive.data_rule', 'data_rule must be scroll|stack|scroll-or-stack|hide-secondary-columns|none-no-data');
    const rr = typeof respBlock.rationale === 'string' ? respBlock.rationale.trim() : '';
    if (nav === 'none-single-page' && rr.length < 24) err('responsive-rationale', 'responsive.rationale',
      'nav_pattern "none-single-page" requires rationale >=24 chars');
    else if (rr.length < 12) err('responsive-rationale', 'responsive.rationale', 'rationale must be >=12 chars naming how this surface reflows');
    else if (GENERIC_RATIONALE.test(rr) || lowEntropy(rr)) err('responsive-rationale-generic', 'responsive.rationale', 'responsive rationale is generic filler');
    responsiveAudit.pass = !errors.some((e) => String(e.field || '').startsWith('responsive'));
  }

  let conceptRepeat = { status: 'none' };
  if (concept?.id) {
    for (const prev of previousList) {
      const pc = isObj(prev?.concept) ? prev.concept.id : (typeof prev?.concept === 'string' ? prev.concept : prev?.conceptId);
      if (pc && String(pc).toLowerCase() === concept.id) {
        const sameProject = prev.project && brief.project && prev.project === brief.project;
        conceptRepeat = { status: sameProject ? 'fail' : 'warn', concept: concept.id };
        if (sameProject) err('concept-repeat','concept','concept repeats previous build for same project — fresh concept roll required');
        else warn('concept-repeat','concept','concept repeats a recent build');
      }
    }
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
      stack, resolved_stack: resolvedStack, concept, concept_repeat: conceptRepeat, source_mix: sourceMix, art_direction: artDirection, composition: compositionAudit,
      motion_choreography: motionAudit, scene_3d: sceneAudit, contracts: contractsAudit,
      palette_decision: paletteDecisionAudit, theme_toggle: themeToggleAudit, responsive: responsiveAudit,
      catalogue: { available: kit ? kit.catalogue.available : null, checked_ids: ids, missing_ids: missingIds },
    },
    errors,
    warnings,
    validator: 'api-mirror',
    canonical_validator: 'scripts/enhance-brief.mjs validate <brief.json> [--strict] (kit script is canonical; this endpoint mirrors its core checks)',
  };
}
