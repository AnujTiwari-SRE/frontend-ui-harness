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
// + predicted box budget mirror the CLI. Blueprint 39 parallax_plan
// (transparent depth-layer scenes; zero-spend default route, paid
// byok-gemini-paid only with a recorded cost ack) mirrors
// scripts/lib/parallax-plan.mjs. Pure and deterministic.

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
const SKIP_SUBTREE = new Set(['facts_ledger', 'factsLedger', 'diversity_baton', 'diversityBaton', 'brief_audit', 'briefAudit', 'request', 'roll', 'palette_roles', 'component_plan', 'section_order', 'motion_presets', 'avoid', 'character', 'palette_character', 'combination', 'concept', 'stack_reason', 'source_mix_exceptions', 'constraints', 'palette_rationale', 'typography_rationale', 'paletteRationale', 'typographyRationale', 'motion_choreography', 'scene_3d', 'contracts', 'composition', 'colour_choice', 'color_choice', 'palette_resolved', 'bespoke_params', 'active_blueprints', 'blueprints', 'blueprint_ids', 'intent_blueprints', 'intent', 'motion_intent', 'scene_intent', 'palette_decision', 'theme', 'responsive', 'parallax_plan']);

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

export const BRIEF_LIMITS = {
  maxDepth: 32, maxNodes: 10000, maxString: 50000, maxTotalStringBytes: 1000000,
  maxArray: 500, maxObjectKeys: 200, maxErrors: 100, maxWarnings: 100,
  maxPlanEntries: 100, maxCatalogueIds: 200, maxLedgerEntries: 500,
  maxPrevious: 50, maxCandidates: 100, maxSectionMap: 100,
};
// Top-level allowlist (group C): unknown fields are rejected, not silently
// carried — an unrecognised field can smuggle secrets or instructions past
// every check below. Nested objects keep their own shape checks; secret-
// named fields are denied at any depth (see scanBrief).
export const BRIEF_FIELDS = new Set([
  'schema_version', 'request', 'business_type', 'businessType', 'business_name', 'businessName',
  'name', 'goal', 'objective', 'headline', 'subheadline', 'copy', 'body', 'cta', 'surface',
  'density', 'mode', 'colour_mode', 'color_mode', 'polarity', 'stack', 'stack_reason', 'stackReason',
  'business_theme', 'businessTheme', 'theme', 'theme_id', 'font_pairing', 'typography_pairing',
  'pairing', 'pairing_id', 'fontPairing', 'typography', 'palette', 'palette_family', 'paletteFamily',
  'palette_rationale', 'paletteRationale', 'typography_rationale', 'typographyRationale',
  'palette_roles', 'palette_resolved', 'resolved_palette', 'palette_decision', 'colour_choice',
  'color_choice', 'colour_override_reason', 'color_override_reason', 'override_reason',
  'explicit_colour', 'explicit_color', 'allow_loud', 'preservationMode', 'character',
  'palette_character', 'combination', 'bespoke_params', 'bespoke', 'primary', 'accent', 'background',
  'seedHue', 'archetype_seed', 'layout_archetype', 'layoutArchetype', 'layout', 'archetype',
  'hue_family', 'hueFamily', 'hue', 'typography_voice', 'typographyVoice', 'voice',
  'facts_ledger', 'factsLedger', 'diversity_baton', 'diversityBaton', 'brief_audit', 'briefAudit',
  'fallback', 'fallback_reason', 'fallbackReason', 'fallback_note', 'source', 'project',
  'catalogue_ids', 'catalogueIds', 'component_ids', 'componentIds', 'components', 'catalogue',
  'component_picks', 'picks', 'component_plan', 'componentPlan', 'sections', 'section_order',
  'composition', 'concept', 'art_direction', 'imagery_direction', 'copy_voice', 'constraints',
  'motion_presets', 'motion_choreography', 'scene_3d', 'contracts', 'parallax_plan',
  'active_blueprints', 'blueprints', 'blueprint_ids', 'intent_blueprints', 'intent',
  'motion_intent', 'scene_intent', 'source_mix_exceptions', 'responsive', 'user_instruction_boxed',
]);
const SECRET_FIELD = /(password|passwd|secret|api[_-]?key|access[_-]?token|refresh[_-]?token|auth[_-]?token|id[_-]?token|private[_-]?key|credential|client[_-]?secret|session[_-]?cookie|authorization|^(token|cookie|cookies|database_url|db_url|dsn|connection_string)$)/i;
const SECRET_VALUE = /-----BEGIN [A-Z ]*PRIVATE KEY-----|\bBearer\s+[A-Za-z0-9._~+/=-]{16,}|\b(?:sk|ghp|gho|github_pat|xox[baprs]|glpat)[-_][A-Za-z0-9_-]{16,}\b|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{20,}\b|\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b|\b[a-z][a-z0-9+.-]*:\/\/[^\s/@:]+:[^\s/@]+@/i;

// Iterative structural pre-scan: complexity caps + secret-field deny +
// unknown top-level fields. Values are never echoed in findings.
function scanBrief(brief, err) {
  let nodes = 0, stringBytes = 0, fatal = false;
  const stack = [{ v: brief, field: '', depth: 0 }];
  while (stack.length) {
    const { v, field, depth } = stack.pop();
    if (++nodes > BRIEF_LIMITS.maxNodes) { err('brief_too_complex', field || 'brief', `brief exceeds ${BRIEF_LIMITS.maxNodes} node cap`); fatal = true; break; }
    if (depth > BRIEF_LIMITS.maxDepth) { err('brief_too_complex', field || 'brief', `brief exceeds ${BRIEF_LIMITS.maxDepth} nesting-depth cap`); fatal = true; break; }
    if (typeof v === 'string') {
      stringBytes += v.length;
      if (v.length > BRIEF_LIMITS.maxString) err('brief_too_complex', field, `string exceeds ${BRIEF_LIMITS.maxString} char cap`);
      else if (SECRET_VALUE.test(v)) err('secret_value', field, 'value looks like a credential/private key — briefs must never carry secrets; remove it (value not echoed)');
      if (stringBytes > BRIEF_LIMITS.maxTotalStringBytes) { err('brief_too_complex', 'brief', 'brief string content exceeds cap'); fatal = true; break; }
      continue;
    }
    if (Array.isArray(v)) {
      if (v.length > BRIEF_LIMITS.maxArray) err('brief_too_complex', field, `array exceeds ${BRIEF_LIMITS.maxArray} entry cap`);
      for (let i = Math.min(v.length, BRIEF_LIMITS.maxArray) - 1; i >= 0; i--) stack.push({ v: v[i], field: `${field}[${i}]`, depth: depth + 1 });
      continue;
    }
    if (isObj(v)) {
      const keys = Object.keys(v);
      if (keys.length > BRIEF_LIMITS.maxObjectKeys) err('brief_too_complex', field || 'brief', `object exceeds ${BRIEF_LIMITS.maxObjectKeys} key cap`);
      for (const k of keys.slice(0, BRIEF_LIMITS.maxObjectKeys)) {
        const childField = field ? `${field}.${k}` : k;
        if (SECRET_FIELD.test(k)) {
          err('secret_field', field ? `${field}.[redacted-field]` : '[redacted-field]',
            'secret-named field is denied in briefs — remove it; credentials never belong in a design brief (name/value not echoed)');
          continue; // quarantine: do not descend into / scan the value
        }
        if (depth === 0 && !BRIEF_FIELDS.has(k)) {
          const label = /^[A-Za-z0-9_.-]{1,64}$/.test(k) ? k : '[invalid-field]';
          err('unknown_field', label, `unknown top-level brief field "${label}" is rejected — use the documented brief schema`);
          continue; // quarantine unknown subtree from further checks
        }
        stack.push({ v: v[k], field: childField, depth: depth + 1 });
      }
    }
  }
  return fatal;
}

function catalogueIds(brief) {
  const ids = [];
  const push = (v) => { if (typeof v === 'string' && v.trim() && v.trim().length <= 256) ids.push(v.trim()); else if (isObj(v) && typeof v.id === 'string') ids.push(v.id.trim()); };
  for (const k of ['catalogue_ids', 'catalogueIds', 'component_ids', 'componentIds', 'components', 'catalogue', 'component_picks', 'picks']) {
    if (Array.isArray(brief[k])) brief[k].slice(0, BRIEF_LIMITS.maxPlanEntries).forEach(push);
  }
  // Canonical component_plan: [{ catalogue_id, family, section }] — string
  // entries are catalogue ids too and are validated the same way (group C:
  // previously a string plan bypassed catalogue existence checks).
  const plan = Array.isArray(brief.component_plan) ? brief.component_plan : Array.isArray(brief.componentPlan) ? brief.componentPlan : [];
  for (const e of plan.slice(0, BRIEF_LIMITS.maxPlanEntries)) {
    if (typeof e === 'string') push(e);
    else if (isObj(e)) { push(e.catalogue_id); push(e.component_id); push(e.id); }
  }
  const sections = Array.isArray(brief.sections) ? brief.sections.slice(0, BRIEF_LIMITS.maxPlanEntries) : [];
  for (const s of sections) if (isObj(s)) { push(s.component_id); push(s.componentId); push(s.catalogue_id); }
  return [...new Set(ids)].slice(0, BRIEF_LIMITS.maxCatalogueIds);
}

const AXES = [
  ['layout_archetype', ['layout_archetype', 'layoutArchetype', 'layout', 'archetype_seed', 'archetype']],
  ['hue_family', ['hue_family', 'hueFamily', 'palette_family', 'palette', 'hue']],
  ['typography_voice', ['typography_voice', 'typographyVoice', 'voice']],
  ['theme', ['theme', 'theme_id', 'business_theme']],
  ['font_pairing', ['font_pairing', 'typography_pairing', 'pairing', 'pairing_id', 'fontPairing']],
];
const axisValues = (obj) => Object.fromEntries(AXES.map(([axis, keys]) => [axis, isObj(obj) ? firstString(obj, keys) : null]));


// --- Blueprint 39 parallax_plan mirror -----------------------------------
// Mirrors scripts/lib/parallax-plan.mjs (canonical) rule-for-rule: asset
// route enum with zero-spend default, byok-gemini-paid cost-ack law,
// 1-6 scenes, z-scene/z-mid/z-near transparent planes with ordered depth,
// text-safe zones with contrast floors + both themes, fallback poster,
// reduced-motion + small-screen behaviour. Pixel QA stays in the kit
// checker (scripts/check-parallax-layers.mjs); the API validates the plan.
const PARALLAX_ASSET_ROUTES = ['zero-spend-svg-canvas', 'byok-gemini-paid'];
const PARALLAX_DEFAULT_ROUTE = 'zero-spend-svg-canvas';
const PARALLAX_PLANE_ROLES = ['z-scene', 'z-mid', 'z-near'];
const PARALLAX_PLANE_FORMATS = ['png', 'webp', 'svg', 'canvas'];
const PARALLAX_TEXT_ROLES = ['headline', 'body', 'cta'];
const PARALLAX_SMALL_SCREEN = ['static', 'reduced-depth', 'poster'];
const PARALLAX_MAX_SCENES = 6;
const PARALLAX_TRIGGER_RE = /\b(parallax (?:scene|story|layers?|hero|planning)|layered parallax|depth layers?|transparent layers?|nano[- ]banana|parallax_plan)\b/i;
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

function validateParallaxPlanMirror(plan, err, warn, sectionOrder = [], themeMode = 'toggle') {
  const audit = { present: Boolean(plan), asset_route: null, scenes: 0, planes: 0, pass: false };
  let errorCount = 0;
  const fail = (code, field, message) => { errorCount += 1; err(code, field, message); };

  if (!isObj(plan)) {
    fail('parallax-plan', 'parallax_plan',
      'parallax_plan must be an object {asset_route, cost_ack?, scenes[], readability} (Blueprint 39)');
    return audit;
  }

  // --- asset route + cost law -------------------------------------------
  const route = plan.asset_route === undefined ? PARALLAX_DEFAULT_ROUTE : lower(plan.asset_route);
  audit.asset_route = route || null;
  if (!PARALLAX_ASSET_ROUTES.includes(route)) {
    fail('parallax-asset-route', 'parallax_plan.asset_route',
      `asset_route must be one of ${PARALLAX_ASSET_ROUTES.join('|')} (got ${JSON.stringify(plan.asset_route ?? null)}); ` +
      'zero-spend-svg-canvas is the default and spends nothing');
  } else if (route === 'byok-gemini-paid') {
    const ack = isObj(plan.cost_ack) ? plan.cost_ack : null;
    const warning = ack && typeof ack.warning === 'string' ? ack.warning.trim() : '';
    if (!ack || ack.acknowledged !== true || warning.length < 30 ||
        !/paid/i.test(warning) || !/(no free|not free|charges?|costs?|billed|billing)/i.test(warning)) {
      fail('parallax-cost-ack', 'parallax_plan.cost_ack',
        'asset_route "byok-gemini-paid" requires cost_ack {acknowledged: true, warning: ">=30 chars naming that the ' +
        'Gemini image route is paid with no free tier and generation is billed to the user\'s own key"} — ' +
        'paid generation is never entered silently; the zero-spend-svg-canvas route needs no ack');
    }
  } else if (plan.cost_ack !== undefined) {
    warn('parallax-cost-ack-unneeded', 'parallax_plan.cost_ack',
      'cost_ack is present on the zero-spend route; it is only meaningful for byok-gemini-paid — remove it or switch the route deliberately');
  }

  // --- readability contract ---------------------------------------------
  const readability = isObj(plan.readability) ? plan.readability : null;
  if (!readability || lower(readability.method) !== 'pixel-contrast') {
    fail('parallax-readability', 'parallax_plan.readability',
      'readability {method: "pixel-contrast"} is required: text over moving layers is proven by ' +
      'scripts/check-parallax-layers.mjs sampling the composited planes inside each text-safe zone, not by eyeballing');
  }

  // --- scenes -------------------------------------------------------------
  const scenes = Array.isArray(plan.scenes) ? plan.scenes : null;
  if (!scenes || scenes.length < 1 || scenes.length > PARALLAX_MAX_SCENES) {
    fail('parallax-scenes', 'parallax_plan.scenes',
      `scenes must list 1-${PARALLAX_MAX_SCENES} scenes (got ${scenes ? scenes.length : 'none'}); ` +
      'a layered story is 5-6 scenes, a single hero scene is 1 — more than 6 is a film, not a page');
    return audit;
  }
  audit.scenes = scenes.length;
  const ordered = sectionOrder.map((s) => lower(isObj(s) ? (s.id ?? s.name) : s)).filter(Boolean);
  const sceneIds = new Set();

  scenes.forEach((scene, i) => {
    const at = `parallax_plan.scenes[${i}]`;
    if (!isObj(scene)) { fail('parallax-scene', at, 'each scene must be an object {id, section, planes[], text_safe_zones[], fallback_poster, reduced_motion, small_screen}'); return; }
    const id = lower(scene.id);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) fail('parallax-scene-id', `${at}.id`, 'scene id must be kebab-case');
    else if (sceneIds.has(id)) fail('parallax-scene-id', `${at}.id`, `duplicate scene id "${id}"`);
    else sceneIds.add(id);
    if (ordered.length && !ordered.includes(lower(scene.section))) {
      fail('parallax-scene-section', `${at}.section`,
        `scene.section ${JSON.stringify(scene.section ?? null)} must be one of section_order (${ordered.join(', ')}) — a scene with no home section never renders`);
    }

    // planes: z-scene / z-mid / z-near, all transparent, depth ordered.
    const planes = Array.isArray(scene.planes) ? scene.planes : [];
    if (planes.length > 16) fail('parallax-planes', `${at}.planes`, 'planes list exceeds 16-entry cap');
    audit.planes += planes.length;
    const byRole = { 'z-scene': [], 'z-mid': [], 'z-near': [] };
    planes.forEach((plane, j) => {
      const pat = `${at}.planes[${j}]`;
      if (!isObj(plane)) { fail('parallax-plane', pat, 'each plane must be an object {role, asset, format, transparent: true, depth_factor, alt|decorative}'); return; }
      const role = lower(plane.role);
      if (!PARALLAX_PLANE_ROLES.includes(role)) {
        fail('parallax-plane-role', `${pat}.role`, `plane role must be one of ${PARALLAX_PLANE_ROLES.join('|')} (got ${JSON.stringify(plane.role ?? null)})`);
      } else byRole[role].push(plane);
      if (typeof plane.asset !== 'string' || !plane.asset.trim()) {
        fail('parallax-plane-asset', `${pat}.asset`, 'plane.asset must name the layer asset (path or canvas module) — an unnamed plane cannot be QA-checked');
      }
      if (!PARALLAX_PLANE_FORMATS.includes(lower(plane.format))) {
        fail('parallax-plane-format', `${pat}.format`, `plane format must be one of ${PARALLAX_PLANE_FORMATS.join('|')} (got ${JSON.stringify(plane.format ?? null)}); jpeg has no alpha and can never be a transparent plane`);
      }
      if (plane.transparent !== true) {
        fail('parallax-plane-transparent', `${pat}.transparent`,
          'every plane must declare transparent: true — depth comes from alpha cutouts composited over the scene, an opaque rectangle is a slideshow');
      }
      if (!isNum(plane.depth_factor) || plane.depth_factor < 0 || plane.depth_factor > 1) {
        fail('parallax-plane-depth', `${pat}.depth_factor`, 'depth_factor must be a number 0-1 (scroll-travel multiplier; near planes travel most)');
      }
      const decorative = plane.decorative === true;
      if (!decorative && (typeof plane.alt !== 'string' || plane.alt.trim().length < 8)) {
        fail('parallax-plane-alt', `${pat}.alt`,
          'plane needs alt text >=8 chars, or decorative: true when it carries no information (the poster/fallback carries the meaning)');
      }
    });
    for (const role of PARALLAX_PLANE_ROLES) {
      if (!byRole[role].length) {
        fail('parallax-plane-missing', `${at}.planes`,
          `scene "${id || i}" is missing its ${role} plane — Blueprint 39 scenes are exactly the 3-plane stack z-scene + z-mid + z-near (extra planes may repeat a role, none may be absent)`);
      }
    }
    const depths = (role) => byRole[role].map((p) => p.depth_factor).filter(isNum);
    const [sceneD, midD, nearD] = [depths('z-scene'), depths('z-mid'), depths('z-near')];
    if (sceneD.length && midD.length && Math.max(...sceneD) >= Math.min(...midD)) {
      fail('parallax-plane-depth-order', `${at}.planes`,
        'depth_factor must increase toward the viewer: every z-scene plane travels less than every z-mid plane, which travels less than every z-near plane');
    }
    if (midD.length && nearD.length && Math.max(...midD) >= Math.min(...nearD)) {
      fail('parallax-plane-depth-order', `${at}.planes`,
        'depth_factor must increase toward the viewer: every z-mid plane travels less than every z-near plane');
    }
    if (sceneD.some((d) => d > 0.25)) {
      fail('parallax-plane-depth-cap', `${at}.planes`, 'z-scene depth_factor must be <=0.25 — the backdrop anchors the scene, it does not chase the scroll');
    }
    if (nearD.some((d) => d > 0.7)) {
      fail('parallax-plane-depth-cap', `${at}.planes`, 'z-near depth_factor must be <=0.7 — beyond that the foreground outruns reading and induces motion sickness');
    }

    // text-safe zones.
    const zones = Array.isArray(scene.text_safe_zones) ? scene.text_safe_zones : null;
    if (scene.has_text !== false && (!zones || zones.length < 1)) {
      fail('parallax-text-safe-zones', `${at}.text_safe_zones`,
        'a scene carrying text must declare >=1 text-safe zone {id, text_role, rect, min_contrast, scrim, text_token|text_color, themes} ' +
        '(or has_text: false for a purely visual scene) — undeclared text over moving layers is unreadable by construction');
    }
    if (zones && zones.length > 16) fail('parallax-text-safe-zones', `${at}.text_safe_zones`, 'text_safe_zones exceeds 16-entry cap');
    (zones || []).slice(0, 16).forEach((zone, j) => {
      const zat = `${at}.text_safe_zones[${j}]`;
      if (!isObj(zone)) { fail('parallax-text-safe-zone', zat, 'each text-safe zone must be an object {id, text_role, rect, min_contrast, scrim, text_token|text_color, themes}'); return; }
      const textRole = lower(zone.text_role);
      if (!PARALLAX_TEXT_ROLES.includes(textRole)) {
        fail('parallax-text-role', `${zat}.text_role`, `text_role must be one of ${PARALLAX_TEXT_ROLES.join('|')} (got ${JSON.stringify(zone.text_role ?? null)})`);
      }
      const rect = isObj(zone.rect) ? zone.rect : {};
      const rectOk = ['x', 'y', 'w', 'h'].every((k) => isNum(rect[k])) &&
        rect.x >= 0 && rect.y >= 0 && rect.w > 0 && rect.h > 0 &&
        rect.x + rect.w <= 1 && rect.y + rect.h <= 1;
      if (!rectOk) {
        fail('parallax-text-safe-rect', `${zat}.rect`,
          'rect {x, y, w, h} must be normalised 0-1 scene coordinates with x+w<=1 and y+h<=1 — the QA checker samples exactly this region');
      }
      const floor = textRole === 'headline' ? 3 : 4.5;
      if (!isNum(zone.min_contrast) || zone.min_contrast < floor) {
        fail('parallax-text-contrast-floor', `${zat}.min_contrast`,
          `min_contrast must be >=${floor} for ${textRole || 'this'} text (WCAG AA: 4.5 body/cta, 3 large headline) — a lower floor plans unreadable text`);
      }
      if (!['none', 'token'].includes(lower(zone.scrim))) {
        fail('parallax-text-scrim', `${zat}.scrim`,
          'scrim must be "token" (a token-coloured scrim behind the text, the reliable route) or "none" (the pixel check must then pass on raw layers)');
      }
      const hasToken = typeof zone.text_token === 'string' && /^--[a-z0-9-]+$/.test(zone.text_token.trim());
      const hasColor = typeof zone.text_color === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(zone.text_color.trim());
      if (!hasToken && !hasColor) {
        fail('parallax-text-colour', zat,
          'zone must name its text colour as text_token ("--foreground", brief form) or text_color ("#rrggbb", QA-manifest form) — contrast cannot be checked against an unnamed colour');
      }
      const themes = Array.isArray(zone.themes) ? zone.themes.map(lower) : [];
      const themesOk = themeMode === 'single-explicit'
        ? themes.length >= 1 && themes.every((t) => ['light', 'dark'].includes(t))
        : themes.includes('light') && themes.includes('dark');
      if (!themesOk) {
        fail('parallax-text-themes', `${zat}.themes`,
          themeMode === 'single-explicit'
            ? 'themes must name the single shipped theme ("light" or "dark")'
            : 'themes must be ["light", "dark"] — layers that read in one theme wash out in the other; the theme button (14d) makes both live surfaces');
      }
    });

    if (typeof scene.fallback_poster !== 'string' || !scene.fallback_poster.trim()) {
      fail('parallax-fallback-poster', `${at}.fallback_poster`,
        'fallback_poster must name the static poster shown for reduced-motion, small screens, asset failure and no-JS — never a blank stage');
    }
    if (typeof scene.reduced_motion !== 'string' || scene.reduced_motion.trim().length < 15) {
      fail('parallax-reduced-motion', `${at}.reduced_motion`,
        'reduced_motion must state (>=15 chars) the settled state under prefers-reduced-motion (planes composed statically / poster, text in DOM order, no scroll travel)');
    }
    if (!PARALLAX_SMALL_SCREEN.includes(lower(scene.small_screen))) {
      fail('parallax-small-screen', `${at}.small_screen`,
        `small_screen must be one of ${PARALLAX_SMALL_SCREEN.join('|')} (got ${JSON.stringify(scene.small_screen ?? null)}) — parallax is reduced or off on small/touch screens (responsive law 14e)`);
    }
  });

  audit.pass = errorCount === 0;
  return audit;
}

export function validateBrief(brief, { strict = false, kit } = {}) {
  const errors = [];
  const warnings = [];
  let errorsSuppressed = 0, warningsSuppressed = 0;
  const pushCapped = (list, cap, item) => {
    if (list.length >= cap) return false;
    list.push({ code: item.code, field: String(item.field ?? '').slice(0, 200), message: String(item.message).slice(0, 600) });
    return true;
  };
  const err = (code, field, message) => { if (!pushCapped(errors, BRIEF_LIMITS.maxErrors, { code, field, message })) errorsSuppressed++; };
  const warn = (code, field, message) => {
    if (strict) err(code, field, message);
    else if (!pushCapped(warnings, BRIEF_LIMITS.maxWarnings, { code, field, message })) warningsSuppressed++;
  };
  // Required fields fail in BOTH modes (group C): the default is
  // strict-equivalent for required fields — an empty brief must not pass
  // non-strict. strict:true additionally promotes the remaining warnings.
  const req = (code, field, message) => err(code, field, message);
  if (!isObj(brief)) {
    return { verdict: 'fail', strict, brief_audit: {}, errors: [{ code: 'invalid_type', field: 'brief', message: 'brief must be an object' }], warnings: [], validator: 'api-mirror' };
  }
  const scanFatal = scanBrief(brief, err);
  if (scanFatal) {
    return { verdict: 'fail', strict, brief_audit: { validation_limits: { errors_suppressed: errorsSuppressed, warnings_suppressed: warningsSuppressed } },
      errors, warnings, validator: 'api-mirror',
      canonical_validator: 'scripts/enhance-brief.mjs validate <brief.json> [--strict] (kit script is canonical; this endpoint mirrors its core checks)' };
  }
  // Plan-length caps (specific arrays, beyond the generic scan caps).
  const capArray = (v, max, field) => { if (Array.isArray(v) && v.length > max) err('brief_too_complex', field, `${field} exceeds ${max} entry cap (got ${v.length})`); };
  capArray(brief.component_plan, BRIEF_LIMITS.maxPlanEntries, 'component_plan');
  capArray(brief.catalogue_ids, BRIEF_LIMITS.maxPlanEntries, 'catalogue_ids');
  capArray(brief.sections, BRIEF_LIMITS.maxPlanEntries, 'sections');
  capArray(brief.section_order, BRIEF_LIMITS.maxPlanEntries, 'section_order');
  capArray(brief.facts_ledger, BRIEF_LIMITS.maxLedgerEntries, 'facts_ledger');
  capArray(brief.source_mix_exceptions, 50, 'source_mix_exceptions');
  capArray(isObj(brief.composition) ? brief.composition.section_map : null, BRIEF_LIMITS.maxSectionMap, 'composition.section_map');
  capArray(isObj(brief.palette_decision) ? brief.palette_decision.candidates : null, BRIEF_LIMITS.maxCandidates, 'palette_decision.candidates');
  // component_plan entry shapes: string id or object with an id; anything
  // else is invalid (and string ids are catalogue-checked via catalogueIds).
  const planEntries = Array.isArray(brief.component_plan) ? brief.component_plan : [];
  planEntries.slice(0, BRIEF_LIMITS.maxPlanEntries).forEach((e, i) => {
    const ok = (typeof e === 'string' && e.trim()) ||
      (isObj(e) && [e.catalogue_id, e.component_id, e.id].some((v) => typeof v === 'string' && v.trim()));
    if (!ok) err('invalid_type', `component_plan[${i}]`, 'component_plan entry must be a catalogue id string or {catalogue_id, family, section}');
  });

  // Schema / enums for known fields (unknown fields are allowed).
  const surface = firstString(brief, ['surface']) || (isObj(brief.request) ? firstString(brief.request, ['surface']) : null);
  if (!surface) req('missing_field', 'surface', `brief.surface is required (one of ${SURFACES.join(', ')})`);
  else if (!SURFACES.includes(surface)) err('invalid_enum', 'surface', `surface must be one of ${SURFACES.join(', ')}`);
  const density = firstString(brief, ['density']);
  if (density && !DENSITIES.includes(density)) err('invalid_enum', 'density', `density must be one of ${DENSITIES.join(', ')}`);
  const mode = firstString(brief, ['mode', 'colour_mode', 'color_mode']);
  if (mode && !MODES.includes(mode)) err('invalid_enum', 'mode', `mode must be one of ${MODES.join(', ')}`);
  const knownFacts = isObj(brief.facts_ledger) && isObj(brief.facts_ledger.known) ? brief.facts_ledger.known : {};
  if (!firstString(brief, ['business_type', 'businessType', 'business_name', 'businessName', 'name', 'goal', 'objective', 'headline', 'business_theme'])
      && !firstString(knownFacts, ['business_type', 'business_name', 'name'])
      && !(isObj(brief.request) && firstString(brief.request, ['raw']))) {
    req('missing_field', 'business_type', 'brief names no business_type, business_name, goal or headline');
  }

  const fallbackReason = firstString(brief, ['fallback_reason', 'fallbackReason']);
  if (fallbackReason && !FALLBACK_REASONS.includes(fallbackReason)) {
    err('invalid_enum', 'fallback_reason', `fallback_reason must be one of ${FALLBACK_REASONS.join(', ')}`);
  }
  if ((brief.fallback === true || brief.source === 'embedded') && !fallbackReason) {
    req('missing_field', 'fallback_reason', 'fallback brief must record a fallback_reason');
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
  if (ledgerRaw === undefined) req('missing_field', 'facts_ledger', 'no facts_ledger: claim-like numbers cannot be verified');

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
  for (const u of unledgered.slice(0, BRIEF_LIMITS.maxErrors)) {
    err('invented_number', u.field, `number "${u.text}" in copy is not in facts_ledger — ledger it with a source or remove the claim`);
  }

  // Slop lexicon.
  const slopHits = [];
  const normPhrases = SLOP_PHRASES.map((phrase) => [phrase, norm(phrase)]);
  for (const { field, text } of copy) {
    if (slopHits.length >= BRIEF_LIMITS.maxErrors) break;
    const hay = ` ${norm(text)} `;
    for (const [phrase, np] of normPhrases) {
      if (hay.includes(` ${np} `) || hay.includes(` ${np}`)) slopHits.push({ phrase, field });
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
  if (!themeId && !pairingId) req('missing_field', 'theme', 'brief picks no business theme or font pairing');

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
    if (surface && !charClass) req('palette-character-missing', 'character', 'no palette character classified for a surfaced brief');
  } else if (!resolved) {
    paletteCharacter = { class: charClass, fit: 'unmeasured', accent_budget_pct: character.accentAreaBudgetPct, loud: null, loudness: null, selection: 'character-constraint', reasons: ['palette not resolvable'] };
    req('palette-unresolved', 'palette', 'character classified but palette cannot be resolved — fit unmeasured');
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
    if (marketingSurface) req('composition-missing', 'composition', 'brief.composition {mode, product_object, section_map} required for marketing surfaces');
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
  if (Array.isArray(previousRaw) && previousRaw.length > BRIEF_LIMITS.maxPrevious) err('brief_too_complex', 'diversity_baton.previous', `previous exceeds ${BRIEF_LIMITS.maxPrevious} entry cap`);
  const previousList = (Array.isArray(previousRaw) ? previousRaw.slice(0, BRIEF_LIMITS.maxPrevious) : isObj(previousRaw) ? [previousRaw] : []);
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
  const STACKS = ['not-specified','html-css-js','react-tailwind','nextjs','vue','astro','svelte','expo'];
  const ALIASES = { react:'react-tailwind', next:'nextjs', html:'html-css-js', 'react-native':'expo', 'react-native-expo':'expo' };
  const rawStack = firstString(brief,['stack']) || (isObj(brief.request)?firstString(brief.request,['stack']):null);
  const stack = rawStack ? (ALIASES[rawStack.toLowerCase()] || rawStack.toLowerCase()) : 'not-specified';
  if (rawStack && !STACKS.includes(stack)) err('invalid_enum','stack',`stack must be one of ${STACKS.join(', ')}`);
  const resolvedStack = stack === 'not-specified' ? 'react-tailwind' : stack;
  if (!rawStack) req('stack_missing','stack','brief.stack missing; resolved to react-tailwind (not-specified default)');
  if (resolvedStack !== 'react-tailwind' && !firstString(brief,['stack_reason','stackReason']))
    req('stack_reason_missing','stack_reason','non-default stack requires stack_reason');
  const rawConcept = brief.concept;
  const concept = isObj(rawConcept)
    ? { id: firstString(rawConcept,['id'])?.toLowerCase().replace(/[^a-z0-9]+/g,'-') || null,
        metaphor: firstString(rawConcept,['metaphor']), scene: firstString(rawConcept,['scene']) }
    : (typeof rawConcept === 'string' && rawConcept.trim()
        ? { id: rawConcept.trim().toLowerCase().replace(/[^a-z0-9]+/g,'-'), metaphor: rawConcept.trim(), scene: null } : null);
  if (!concept || !concept.id) req('concept_missing','concept','brief.concept {id,metaphor,scene} required');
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
    sourceMix.exceptions = exc.slice(0, 50);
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
  if (!art) req('art_direction_missing','art_direction','brief.art_direction {rationale, anti_default, orchestrated_moment, type_layout_intent} required');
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
  const trig39 = declaredBp.has('39') || PARALLAX_TRIGGER_RE.test(intentText);
  const trigContracts = declaredBp.has('33') || declaredBp.has('36') ||
    /\b(editor hygiene|editor contract|onlook|ai_rules|ai rules digest)\b/i.test(intentText);

  const mc = isObj(brief.motion_choreography) ? brief.motion_choreography : null;
  const motionAudit = { present: Boolean(mc), trigger: trig34, engine: null, pass: false };
  if (brief.motion_choreography !== undefined && !mc)
    err('motion-choreography', 'motion_choreography', 'motion_choreography must be an object {engine, ownership, pin_budget, reduced_motion}');
  else if (!mc) {
    if (trig34) req('motion-choreography-missing', 'motion_choreography',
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
    if (trig35 || trig37) req('scene-3d-missing', 'scene_3d',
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
    if (trigContracts) req('contracts-missing', 'contracts',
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
    chosen: pd?.chosen || null, chosen_score: null, runner_ups: Array.isArray(pd?.runner_ups) ? pd.runner_ups.slice(0, 20) : [],
    margin: typeof pd?.margin === 'number' ? pd.margin : null, floor: 68, pass: false };
  if (brief.palette_decision !== undefined && !pd) {
    err('palette-decision', 'palette_decision', 'palette_decision must be an object {candidates[>=6], scores, chosen, runner_ups, rationale}');
  } else if (!pd) {
    if (charClass) req('palette-decision-missing', 'palette_decision',
      'brief.palette_decision {candidates[>=6], scores, chosen, runner_ups, rationale} is missing — roll with roll-brief.mjs so the palette choice is scored and recorded (strict fails)');
    paletteDecisionAudit.pass = !charClass;
  } else if (['override', 'preservation'].includes(lower(pd.mode))) {
    const reason = pd.override?.reason || pd.rationale || '';
    if (typeof reason !== 'string' || reason.trim().length < 20)
      err('palette-decision-override', 'palette_decision.override.reason',
        'override/preservation palette_decision requires a recorded reason >=20 chars');
    paletteDecisionAudit.pass = !errors.some((e) => String(e.field || '').startsWith('palette_decision'));
  } else {
    const cands = Array.isArray(pd.candidates) ? pd.candidates.slice(0, BRIEF_LIMITS.maxCandidates) : [];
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
    req('theme-missing', 'theme',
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
    req('responsive-missing', 'responsive',
      'brief.responsive {breakpoints_checked:[320,390,768,1024,1440,2560], nav_pattern, touch_targets:44, motion_small_screen, data_rule, rationale} is missing — responsiveness is a committed axis (v20.6.1; strict fails)');
  } else {
    const REQUIRED_BP = resolvedStack === 'expo' ? [320, 390, 768] : [320, 390, 768, 1024, 1440, 2560];
    const bp = (Array.isArray(respBlock.breakpoints_checked) ? respBlock.breakpoints_checked : [])
      .map((v) => typeof v === 'string' ? Number(v.replace(/px$/i, '')) : v)
      .filter((v) => typeof v === 'number' && Number.isFinite(v));
    responsiveAudit.breakpoints_checked = bp;
    const missingBp = REQUIRED_BP.filter((w) => !bp.includes(w));
    if (missingBp.length) err('responsive-breakpoints', 'responsive.breakpoints_checked',
      `breakpoints_checked must include all of ${REQUIRED_BP.join('/')} (missing: ${missingBp.join(', ')})`);
    const nav = lower(respBlock.nav_pattern);
    responsiveAudit.nav_pattern = nav || null;
    const NAV_PATTERNS = ['bottom-nav', 'hamburger-sheet', 'hamburger-drawer', 'details-disclosure', 'wrap-links', 'sidebar-collapse', 'none-single-page', 'native-stack', 'bottom-tabs'];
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

  // --- Blueprint 39: parallax_plan (mirror of scripts/lib/parallax-plan.mjs) ---
  const pp = isObj(brief.parallax_plan) ? brief.parallax_plan : null;
  let parallaxAudit = { present: Boolean(pp), trigger: trig39, asset_route: null, scenes: 0, planes: 0, pass: false };
  if (brief.parallax_plan !== undefined && !pp) {
    err('parallax-plan', 'parallax_plan', 'parallax_plan must be an object {asset_route, cost_ack?, scenes[], readability} (Blueprint 39)');
  } else if (!pp) {
    if (trig39) req('parallax-plan-missing', 'parallax_plan',
      'Blueprint 39 intent present but brief.parallax_plan {asset_route, scenes[] with z-scene/z-mid/z-near planes, text_safe_zones, readability} is missing — commit the scene/layer plan before generating assets (strict mode fails on this)');
    parallaxAudit.pass = !trig39;
  } else {
    parallaxAudit = { trigger: trig39, ...validateParallaxPlanMirror(pp, err, warn,
      Array.isArray(brief.section_order) ? brief.section_order : [],
      themeToggleAudit.mode === 'single-explicit' ? 'single-explicit' : 'toggle') };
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
      facts: { ledger_entries: ledgerEntries.length, numbers_in_copy: numbersInCopy, unledgered_numbers: unledgered.slice(0, 50) },
      slop_hits: slopHits.slice(0, 50),
      validation_limits: { errors_suppressed: errorsSuppressed, warnings_suppressed: warningsSuppressed },
      theme: { ...themeAudit, font_pairing: pairingAudit },
      palette_character: paletteCharacter,
      palette_rationale: paletteRationale,
      typography_rationale: typographyRationale,
      diversity: { previous_present: previousList.length > 0, checked: diversityChecked, repeated_axes: repeatedAxes, current },
      stack, resolved_stack: resolvedStack, concept, concept_repeat: conceptRepeat, source_mix: sourceMix, art_direction: artDirection, composition: compositionAudit,
      motion_choreography: motionAudit, scene_3d: sceneAudit, contracts: contractsAudit,
      palette_decision: paletteDecisionAudit, theme_toggle: themeToggleAudit, responsive: responsiveAudit, parallax_plan: parallaxAudit,
      catalogue: { available: kit ? kit.catalogue.available : null, checked_ids: ids.slice(0, BRIEF_LIMITS.maxCatalogueIds), missing_ids: missingIds.slice(0, 50) },
    },
    errors,
    warnings,
    validator: 'api-mirror',
    canonical_validator: 'scripts/enhance-brief.mjs validate <brief.json> [--strict] (kit script is canonical; this endpoint mirrors its core checks)',
  };
}
