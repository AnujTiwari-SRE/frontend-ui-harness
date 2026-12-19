#!/usr/bin/env node
// roll-brief.mjs — v16: ROLL, DON'T REACH. v18: surface-constrained pools.
// The DesignBrief tuple (layoutArchetype, palette, typographyVoice) is DRAWN
// by this script, never picked from the model's habits — left to itself a
// model reaches for the same L1 / blue / safe-voice tuple every build.
// Pool: the 26 curated matrix palettes PLUS bespoke seed-hue palettes
// (any hue 0-360 through the seed-hue derivation in
// core/references/layout-and-diversity-matrix.md). Weighting: ~50% curated,
// ~50% bespoke per draw. Purple/violet hues (255-295) are excluded from
// bespoke rolls unless --allow-purple (the matrix's purple ban).
// Exclusion: a rolled tuple never matches any of the last N history entries
// (N = diversityWindow from diversity-state.json, default 3).
// Memory resolution: --memory-dir > $UI_HARNESS_MEMORY_DIR >
// ~/.ui-harness/memory (when present) > ./memory (project fallback).
//
// v18 — surface fit: pass --surface <class> (from Stage 0.5 prompt repair,
// core/references/prompt-repair-and-content-packs.md) and the archetype /
// voice / palette-polarity pools narrow to tuples that FIT that surface:
// variety WITHIN fit, never a workspace in a marketing archetype or Geist
// Precision on a bakery. Classes: workspace, dashboard, landing, commerce,
// local-business, portfolio, devtools, editorial (aliases accepted, see
// SURFACES below). Omitting --surface keeps the pre-v18 unrestricted pools
// exactly. --override still bypasses the pools (written reason required);
// --preserve still bypasses everything (Homepage-Preservation Mode).
//
// v18 — bespoke primary contrast: the old fixed dark primary
// oklch(0.7 0.13 H) fails 4.5:1 against the white --primary-foreground for
// most hues. Bespoke rolls (and --override --hue) now emit a `primary`
// block whose lightness is SOLVED per hue: start at the matrix values
// (light 0.58/0.15, dark 0.70/0.13) and step lightness down until contrast
// vs oklch(0.99 0 0) is >= 4.5. Use the emitted values verbatim for
// --primary in each mode; do not re-derive by eye.
//
// Catalogue checkpoint 2 — business themes + font pairings:
// --business <id> (core/business-themes.json; aliases like tea, flower,
// repair work) constrains the roll to that industry's fit: palette hue
// families + light/dark lean, voice hints, archetype hints, and the
// font-pairing pool (core/font-pairings.json, drawn inside the rolled
// voice, preferring pairings registered for the industry). Without
// --surface, the theme's primary surface is inferred and recorded.
// Without --business, behaviour is exactly the v18 roll plus a
// fontPairing drawn from the rolled voice's registry pool. The pairing
// draw uses an independent seeded substream, so a legacy seed still
// produces the identical (archetype, palette, voice) tuple sequence.
// Anti-repetition now also excludes any (palette, fontPairing) combo
// from the diversity window when an alternative exists; history entries
// without the new fields (pre-catalogue) are tolerated unchanged.
// --font-pairing <id> forces a registered pairing (recorded).
//
// Usage:
//   node scripts/roll-brief.mjs [--seed <n>] [--variants 3] [--memory-dir <path>]
//   node scripts/roll-brief.mjs --business salon|tea-cafe|florist|repair-service|
//                               restaurant|clothing-retail|clinic|gym|bakery|
//                               law-firm|real-estate|devtools-saas [--surface <class>]
//   node scripts/roll-brief.mjs --surface workspace|dashboard|landing|commerce|
//                               local-business|portfolio|devtools|editorial
//   node scripts/roll-brief.mjs --preserve          (Homepage-Preservation Mode)
//   node scripts/roll-brief.mjs --override --layout L4 --palette terracotta-linen
//                               --hue-family orange --voice "Warm Craft Serif"
//                               --reason "user asked for the v13 demo look"
// v20.6 — character as CONSTRAINT around the v18 roll (diagnosis: fit was
// 50.3% over 400 rolls; --character was a no-op; the +60 purple shift made
// 28% of bespoke primaries magenta/rose). Classify character first
// (explicit --character > business theme > surface+intent; devtools
// marketing intent is expressive, console is calm-serious), filter/generate
// only inside it, choose uniformly inside the eligible set, ~50/50
// preset/bespoke (bespoke share rises only below the pool floor of 6,
// recorded). Loudness is diagnostic only, never a ranking. Bespoke hues are
// resampled inside preferred-avoid (no shift), chroma sampled in
// [floor, cap], harmony/neutral templates per character. Roll and apply
// share one derivation: emitted primary/accent/background are byte-identical
// to apply-brief output. --allow-loud / explicit colour / preservation
// override with the reason recorded. No surface/business/character =
// legacy v18 pools with character:null (purple band resampled, not shifted).
//
// Output: JSON on stdout, shaped to merge into design-brief.json.
//
// v20.6.1 — AI palette decision: instead of drawing one palette uniformly
// inside the character, the roll GENERATES >=6 candidates (default 8:
// preset-derived systems + bespoke rich systems, both polarities weighted
// by the character lean, each bundled with a typography pairing), scores
// every candidate deterministically (scripts/lib/palette-scoring.mjs:
// character fit, audience/mood, content/locality, brand colours, harmony,
// contrast AA, accent discipline, anti-repetition distance, dark+light
// pair quality, typography fit) and picks the best, recording candidates,
// scores, runner-ups and rationale facts in palette_decision. The brief
// author (AI) then writes palette_decision.rationale — the validator
// rejects generic rationale, tampered scores, low-score choices and
// non-top choices without a justified override. Context inputs:
// --audience, --mood, --content, --locality, --brand-colours "#hex,#hex".
// --explicit-colour "#hex" makes that colour the chosen candidate with a
// recorded override (explicit user colour always wins). --user-present
// (alias --present-3) also emits colour_choice roll-3-options (top 3) for
// presentation when the user is present to pick. Character remains the
// hard constraint around generation (v20.6): candidates are generated
// only inside it, so fit/magenta gates are unchanged; scoring chooses
// WITHIN fit, it never ranks loudness by itself.

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { loadPaletteRegistry, classifyCharacter, eligibleCurated, bespokeShareFor,
  bespokeHueAllowed, sampleBespokeParams, judgePalette, bucketOf as bucketOfHue, POOL_FLOOR } from './lib/palette-character.mjs';
import { deriveBespoke, parseMatrix, expandPalette } from './apply-brief.mjs';
import { parseOklch, hexToOklch } from './lib/color.mjs';
import { scoreCandidate, rankCandidates, neutralTemperature,
  PALETTE_DECISION_VERSION, MIN_CANDIDATES, TIE_EPSILON } from './lib/palette-scoring.mjs';

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf('--' + name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : dflt;
};
const has = (name) => args.includes('--' + name);

// ---------- catalogue registries (core/business-themes.json,
// core/font-pairings.json) ----------
// Resolved relative to this script so the roll works from any cwd.
// A missing registry degrades to the pre-catalogue roll (pairing omitted,
// --business unavailable); a present-but-invalid registry fails loud.
const KIT_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
function loadRegistry(rel) {
  const path = join(KIT_ROOT, rel);
  if (!existsSync(path)) return null;
  try { return JSON.parse(readFileSync(path, 'utf8')); }
  catch (e) { console.error('roll-brief: ' + rel + ' is not valid JSON: ' + e.message); process.exit(2); }
}
const THEMES = loadRegistry('core/business-themes.json')?.themes || [];
const PAIRINGS = loadRegistry('core/font-pairings.json')?.pairings || [];

if (has('help') || args.includes('-h')) {
  console.log([
    'roll-brief.mjs — draw the DesignBrief tuple (roll, don\'t reach).',
    '',
    'Usage:',
    '  node scripts/roll-brief.mjs [--seed <n>] [--variants 3] [--memory-dir <path>] [--allow-purple]',
    '  node scripts/roll-brief.mjs --surface workspace|dashboard|landing|commerce|local-business|portfolio|devtools|editorial|game',
    'Palette: v20.6 character constraint around generation; v20.6.1 generates >=6 scored candidates (preset-derived + bespoke, typography bundled) and picks the best — see palette_decision in the output. --character <id> states it, --intent marketing|console splits devtools, --allow-loud lifts caps/avoid with --reason recorded.',
    'Decision context: --audience "..." --mood "..." --content "..." --locality "..." --brand-colours "#hex,#hex" --candidates 8 (6-12) --user-present (emit roll-3 colour_choice) --explicit-colour "#hex" --reason "..." (user colour wins, recorded).',
    '  node scripts/roll-brief.mjs --business <id> [--surface <class>] [--seed <n>]',
    '  node scripts/roll-brief.mjs --preserve',
    '  node scripts/roll-brief.mjs --override --layout L4 --palette terracotta-linen --hue-family orange --voice "Warm Craft Serif" --reason "..."',
    '',
    'Business themes (--business; aliases accepted, primary surface inferred when --surface is absent):',
    '  ' + (THEMES.map((t) => t.id).join(', ') || '(registry core/business-themes.json not found)'),
    'Font pairings (--font-pairing <id> forces one; otherwise drawn inside the rolled voice):',
    '  ' + (PAIRINGS.map((f) => f.id).join(', ') || '(registry core/font-pairings.json not found)'),
    '',
    'Output: JSON on stdout, shaped to merge into design-brief.json.',
    'Exclusion: last diversityWindow history tuples, plus (palette, fontPairing) combos.',
  ].join('\n'));
  process.exit(0);
}

// ---------- v18 surface classes ----------
// Each class restricts archetypes, voices, curated palettes (by polarity
// and/or an explicit ban list) and the bespoke polarity lean. Geist
// (voice AND geist-void/geist-porcelain palettes) is devtools-only: it is a
// developer/technical-SaaS register, not a default. Rationale per pool:
// core/references/prompt-repair-and-content-packs.md section 5.
const GEIST_PALETTES = ['geist-void', 'geist-porcelain'];
const SURFACES = {
  // Authenticated app surfaces: L8 is the ONLY workspace archetype (matrix
  // section 1); Tier-0-compatible voices only (no serif/editorial/
  // expressive, no Geist unless the product is devtools — then use
  // --surface devtools).
  workspace: { archetypes: ['L8'], voices: ['Swiss Precision', 'Industrial Technical', 'Approachable Consumer'], curatedPolarity: null, bespokeDarkChance: 0.5, banPalettes: GEIST_PALETTES },
  dashboard: { archetypes: ['L8'], voices: ['Swiss Precision', 'Industrial Technical', 'Approachable Consumer'], curatedPolarity: null, bespokeDarkChance: 0.5, banPalettes: GEIST_PALETTES },
  // Marketing landing: the L1/L2/L5 family (masthead+stage, monumental,
  // bento showcase). Every voice except Geist; both polarities.
  landing: { archetypes: ['L1', 'L2', 'L6'], voices: ['Swiss Precision', 'Warm Craft Serif', 'Editorial Magazine', 'Expressive Modern', 'Approachable Consumer'], curatedPolarity: null, bespokeDarkChance: 0.5, banPalettes: GEIST_PALETTES },
  // Commerce + local business: warm, light-leaning, human voices. Curated
  // pool is light-only; bespoke draws lean light (75%). No Geist, no
  // Swiss/Industrial spec-sheet register.
  commerce: { archetypes: ['L1', 'L3', 'L6'], voices: ['Warm Craft Serif', 'Approachable Consumer', 'Editorial Magazine', 'Expressive Modern'], curatedPolarity: null, bespokeDarkChance: 0.25, banPalettes: GEIST_PALETTES },
  'local-business': { archetypes: ['L1', 'L3', 'L4'], voices: ['Warm Craft Serif', 'Approachable Consumer', 'Editorial Magazine'], curatedPolarity: null, bespokeDarkChance: 0.25, banPalettes: GEIST_PALETTES },
  // Portfolio: identity-led archetypes, expressive/editorial voices.
  portfolio: { archetypes: ['L2', 'L3', 'L4', 'L6'], voices: ['Editorial Magazine', 'Expressive Modern', 'Warm Craft Serif', 'Swiss Precision'], curatedPolarity: null, bespokeDarkChance: 0.5, banPalettes: GEIST_PALETTES },
  // Devtools / technical SaaS: the ONLY Geist surface. Landing archetypes
  // plus L8 for the console itself; dark-leaning bespoke (65%).
  devtools: { archetypes: ['L1', 'L6', 'L8'], voices: ['Geist Precision', 'Swiss Precision', 'Industrial Technical'], curatedPolarity: null, bespokeDarkChance: 0.65, banPalettes: [] },
  // Editorial: print-register archetypes and voices, light-leaning.
  editorial: { archetypes: ['L1', 'L4', 'L6'], voices: ['Editorial Magazine', 'Warm Craft Serif', 'Swiss Precision'], curatedPolarity: null, bespokeDarkChance: 0.25, banPalettes: GEIST_PALETTES },
  // Game (v20): identity-led landing archetypes, expressive voices,
  // dark-leaning bespoke. Character bold-game: vivid is the point.
  game: { archetypes: ['L1', 'L2', 'L6'], voices: ['Expressive Modern', 'Approachable Consumer', 'Industrial Technical'], curatedPolarity: null, bespokeDarkChance: 0.65, banPalettes: GEIST_PALETTES },
};
const SURFACE_ALIASES = {
  app: 'workspace', 'saas-workspace': 'workspace', 'authenticated-workspace': 'workspace', admin: 'dashboard', analytics: 'dashboard', console: 'dashboard',
  marketing: 'landing', homepage: 'landing', 'saas-landing': 'landing', 'product-landing': 'landing', launch: 'landing', waitlist: 'landing',
  shop: 'commerce', store: 'commerce', catalog: 'commerce', catalogue: 'commerce', ecommerce: 'commerce', 'e-commerce': 'commerce', marketplace: 'commerce', pdp: 'commerce',
  local: 'local-business', 'small-business': 'local-business', restaurant: 'local-business', cafe: 'local-business', clinic: 'local-business', salon: 'local-business', bakery: 'local-business',
  profile: 'portfolio', personal: 'portfolio', 'personal-site': 'portfolio',
  'dev-tools': 'devtools', 'developer-tools': 'devtools', 'technical-saas': 'devtools', infra: 'devtools', infrastructure: 'devtools', observability: 'devtools', 'ai-infra': 'devtools',
  blog: 'editorial', docs: 'editorial', documentation: 'editorial', magazine: 'editorial', publication: 'editorial', changelog: 'editorial',
  gaming: 'game', esports: 'game', 'game-landing': 'game',
};
const surfaceRaw = opt('surface');
let surface = null;
if (surfaceRaw !== undefined) {
  const norm = String(surfaceRaw).trim().toLowerCase().replace(/[\s_]+/g, '-');
  surface = SURFACES[norm] ? norm : SURFACE_ALIASES[norm];
  if (!surface) {
    console.error('roll-brief: unknown --surface "' + surfaceRaw + '". Classes: ' + Object.keys(SURFACES).join(', ') + ' (aliases like shop, marketing, dev-tools, blog also work).');
    process.exit(2);
  }
}
// ---------- business theme (--business) ----------
const businessRaw = opt('business') !== undefined ? opt('business') : opt('business-theme');
let theme = null;
let surfaceInferred = false;
if (businessRaw !== undefined) {
  if (!THEMES.length) { console.error('roll-brief: --business needs core/business-themes.json, which was not found next to this kit.'); process.exit(2); }
  const norm = String(businessRaw).trim().toLowerCase().replace(/[\s_]+/g, '-');
  theme = THEMES.find((t) => t.id === norm || (t.aliases || []).includes(norm));
  if (!theme) {
    console.error('roll-brief: unknown --business "' + businessRaw + '". Themes: ' + THEMES.map((t) => t.id).join(', ') + ' (aliases like tea, flower, repair also work).');
    process.exit(2);
  }
  // Explicit --surface wins (structural class); otherwise infer the
  // theme's primary surface so a salon never rolls a workspace tuple.
  if (!surface && theme.surfaces?.[0] && SURFACES[theme.surfaces[0]]) { surface = theme.surfaces[0]; surfaceInferred = true; }
}
const pairingRaw = opt('font-pairing');
let forcedPairing = null;
if (pairingRaw !== undefined) {
  forcedPairing = PAIRINGS.find((f) => f.id === String(pairingRaw).trim().toLowerCase());
  if (!forcedPairing) {
    console.error('roll-brief: unknown --font-pairing "' + pairingRaw + '". Pairings: ' + PAIRINGS.map((f) => f.id).join(', ') + '.');
    process.exit(2);
  }
}
let POOL = surface ? SURFACES[surface] : null;

// v20.6 character classification.
const PALETTE_REG = loadPaletteRegistry();
const allowLoud = has('allow-loud');
const intentRaw = opt('intent');
const classified = classifyCharacter({ explicit: opt('character'), businessTheme: theme, surface, intent: intentRaw, registry: PALETTE_REG });
if (classified?.unknown) {
  console.error('roll-brief: unknown --character "' + classified.unknown + '". Characters: ' + [...PALETTE_REG.byId.keys()].join(', '));
  process.exit(2);
}
const CHARACTER = allowLoud ? null : (classified?.character || null);
let surfaceInferredFromCharacter = false;
// POOL refresh after possible inference below
if (!surface && classified?.source === 'explicit' && CHARACTER?.surfaces?.[0] && SURFACES[CHARACTER.surfaces[0]]) {
  surface = CHARACTER.surfaces[0]; surfaceInferredFromCharacter = true;
}
POOL = surface ? SURFACES[surface] : null;
const characterOut = () => classified
  ? { character: { class: classified.class, source: classified.source, ...(allowLoud ? { allow_loud: true, override_reason: opt('reason') || 'allow-loud flag' } : {}) } }
  : { character: null };

// v20.6.1 decision context inputs.
const CANDIDATE_COUNT = Math.min(12, Math.max(MIN_CANDIDATES, Number(opt('candidates', '8')) || 8));
const USER_PRESENT = has('user-present') || has('present-3') || has('colour-choice') || has('color-choice');
const brandColoursRaw = opt('brand-colours') ?? opt('brand-colors') ?? opt('brand-colour') ?? opt('brand-color');
const BRAND_COLOURS = brandColoursRaw
  ? String(brandColoursRaw).split(',').map((s) => s.trim()).filter(Boolean) : [];
for (const hex of BRAND_COLOURS) {
  if (!hexToOklch(hex)) { console.error('roll-brief: --brand-colours entry "' + hex + '" is not a hex colour'); process.exit(2); }
}
const explicitColourRaw = opt('explicit-colour') ?? opt('explicit-color');
let EXPLICIT_COLOUR = null;
if (explicitColourRaw !== undefined) {
  const parsed = hexToOklch(String(explicitColourRaw).trim());
  if (!parsed) { console.error('roll-brief: --explicit-colour "' + explicitColourRaw + '" is not a hex colour'); process.exit(2); }
  EXPLICIT_COLOUR = { hex: String(explicitColourRaw).trim().toLowerCase(), oklch: parsed };
}
const DECISION_INPUT = {
  audience: opt('audience') || null,
  mood: opt('mood') || null,
  content: opt('content') || null,
  locality: opt('locality') || null,
};

if (has('preserve')) {
  console.log(JSON.stringify({ source: 'preservation', preservationMode: true, character: null,
    palette_decision: { version: PALETTE_DECISION_VERSION, mode: 'preservation', candidates: [], chosen: null,
      rationale: null, rationale_status: 'not-required-preservation' },
    note: 'Homepage-Preservation Mode: the roll is bypassed — the frozen homepage dictates the tuple and tokens.' }, null, 2));
  process.exit(0);
}

// ---------- memory resolution ----------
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
const recent = (hist.builds || []).slice(-WINDOW);
const key = (t) => [t.layoutArchetype, t.hueFamily, t.typographyVoice].join('|');
const excluded = new Set(recent.map((b) => key(b)));
// Catalogue: also exclude (palette, fontPairing) combos from the window.
// Pre-catalogue entries have no fontPairing and contribute nothing here;
// new entries may store it as an id string or as the emitted object.
const pairingIdOf = (b) => (typeof b?.fontPairing === 'string' ? b.fontPairing : b?.fontPairing?.id);
const comboKey = (palette, pairingId) => (pairingId ? palette + '|' + pairingId : null);
const excludedCombos = new Set(recent.map((b) => comboKey(b.palette, pairingIdOf(b))).filter(Boolean));
// v20.6: anti-repetition keys on palette id (and bespoke hue at 15deg
// resolution), not hue family alone — a 2-preset pool repeated invisibly.
const paletteKeyOf = (palette, hue) => palette && String(palette).startsWith('bespoke') && hue !== null && hue !== undefined
  ? 'bespoke@' + Math.floor((((hue % 360) + 360) % 360) / 15) * 15 : palette;
const excludedPalettes = new Set(recent.map((b) => paletteKeyOf(b.palette, b.hue ?? b.seedHue)).filter(Boolean));

// ---------- the pools ----------
// name, primary hue (OKLCH degrees; null = neutral/monochrome primary), polarity
const CURATED = [
  ['terracotta-linen', 38, 'light'], ['saffron-parchment', 78, 'light'],
  ['espresso-cream', 55, 'light'], ['olive-travertine', 115, 'light'],
  ['swiss-vermilion', 28, 'light'], ['cobalt-gallery', 262, 'light'],
  ['alabaster-river', 215, 'light'], ['ink-citron', 105, 'light'],
  ['obsidian-champagne', 85, 'dark'], ['midnight-copper', 55, 'dark'],
  ['deep-forest-jade', 165, 'dark'], ['nocturne-amber', 70, 'dark'],
  ['slate-vermilion', 30, 'dark'], ['carbon-cyan', 200, 'dark'],
  ['abyssal-emerald', 160, 'dark'], ['graphite-coral', 25, 'dark'],
  ['pistachio-espresso', 60, 'light'], ['terracotta-cobalt', 38, 'light'],
  ['glacier-teal', 195, 'light'], ['porcelain-sage', 155, 'light'], ['ivory-brass', 72, 'light'],
  ['midnight-teal', 190, 'dark'], ['coral-playroom', 28, 'dark'], ['cobalt-night', 262, 'dark'],
  ['geist-void', null, 'dark'], ['geist-porcelain', null, 'light'],
];
const VOICES = ['Swiss Precision', 'Warm Craft Serif', 'Editorial Magazine', 'Expressive Modern', 'Approachable Consumer', 'Industrial Technical', 'Geist Precision'];
const ARCHETYPES = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
// 12 hue-family buckets of 30 degrees each.
const BUCKETS = ['red', 'orange', 'amber', 'chartreuse', 'green', 'emerald', 'cyan', 'azure', 'blue', 'violet', 'magenta', 'rose'];
const bucketOf = (hue) => hue === null || hue === undefined ? 'neutral' : BUCKETS[Math.floor(((hue % 360) + 360) % 360 / 30)];
const PURPLE = [255, 295]; // banned bespoke range unless --allow-purple
const allowPurple = has('allow-purple');

// Effective pools. v20.6: polarity is a DRAW (character/business lean),
// not a pool ban — nocturne-amber is reachable for editorial/commerce/warm/
// luxury at the dark-lean rate instead of never.
let EFF_ARCHETYPES = POOL ? POOL.archetypes : ARCHETYPES;
let EFF_VOICES = POOL ? POOL.voices : VOICES;
let EFF_CURATED = POOL
  ? CURATED.filter(([name]) => !POOL.banPalettes.includes(name))
  : CURATED;
let DARK_CHANCE = CHARACTER ? CHARACTER.darkChance : (POOL ? POOL.bespokeDarkChance : 0.5);
// Character voice narrowing (luxury never industrial, kids never spec-sheet).
const CHARACTER_VOICES = {
  'luxury': ['Editorial Magazine', 'Warm Craft Serif', 'Swiss Precision'],
  'kids-education': ['Approachable Consumer', 'Expressive Modern'],
  'finance-trust': ['Swiss Precision', 'Approachable Consumer', 'Editorial Magazine'],
  'clean-clinical': ['Approachable Consumer', 'Swiss Precision'],
  'calm-professional': ['Swiss Precision', 'Industrial Technical', 'Approachable Consumer', 'Geist Precision'],
};
if (CHARACTER && CHARACTER_VOICES[CHARACTER.id]) {
  const v = EFF_VOICES.filter((x) => CHARACTER_VOICES[CHARACTER.id].includes(x));
  if (v.length) EFF_VOICES = v;
  else EFF_VOICES = CHARACTER_VOICES[CHARACTER.id].filter((x) => surface === 'devtools' || x !== 'Geist Precision');
}
if (theme) {
  const arch = EFF_ARCHETYPES.filter((a) => (theme.archetypeHints || []).includes(a));
  if (arch.length) EFF_ARCHETYPES = arch;
  const voices = EFF_VOICES.filter((v) => (theme.voiceHints || []).includes(v));
  if (voices.length) EFF_VOICES = voices;
  const pd = theme.paletteDirection || {};
  if (pd.lightLean === 'light') DARK_CHANCE = Math.min(DARK_CHANCE, CHARACTER ? Math.max(0.08, CHARACTER.darkChance) : 0.15);
  if (pd.lightLean === 'dark') DARK_CHANCE = Math.max(DARK_CHANCE, CHARACTER ? CHARACTER.darkChance : 0.75);
  if (CHARACTER?.id === 'kids-education') DARK_CHANCE = Math.min(DARK_CHANCE, 0.10);
}
// Eligible curated pool under character (uniform inside it). Business hue
// families intersect; if that empties a polarity pool, character pool stands.
function curatedPool(polarity) {
  if (!CHARACTER) return EFF_CURATED.filter(([, , pol]) => pol === polarity)
    .map(([name, hue, pol]) => ({ name, hue, polarity: pol }));
  const pd = theme?.paletteDirection;
  const allowGeist = surface === 'devtools';
  let pool = eligibleCurated(CHARACTER, { registry: PALETTE_REG, polarity, allowGeist,
    hueFamilies: pd?.hueFamilies, avoidFamilies: pd?.avoid });
  if (!pool.length) pool = eligibleCurated(CHARACTER, { registry: PALETTE_REG, polarity, allowGeist });
  return pool;
}

// Single derivation (shared with apply-brief): emitted values are exactly
// what apply writes for the same brief fields.
function bespokeDerived(hue, params) {
  const themes = deriveBespoke(hue, { character: CHARACTER, bespokeParams: params });
  const block = (t) => ({ primary: t.primary, accent: t['accent-brand'], background: t.background,
    foreground: t.foreground, primaryForeground: t['primary-foreground'] });
  return { light: block(themes.light), dark: block(themes.dark), themes };
}
function bespokePrimary(hue, params) {
  const d = bespokeDerived(hue, params);
  return { light: d.light.primary, dark: d.dark.primary, chroma: params.chroma,
    foreground: d.light.primaryForeground };
}

// ---------- deterministic RNG (mulberry32) ----------
const seedArg = opt('seed');
const SEED = seedArg !== undefined ? Number(seedArg) >>> 0 : (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
let s = SEED;
const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

// Font pairing draw: inside the rolled voice's registry pool, preferring
// pairings registered for the business theme's industry. Uses an
// independent seeded substream (seed + tuple signature) so the legacy
// RNG sequence — and therefore every pre-catalogue seed's tuple — is
// unchanged; same seed + same tuple still draws the same pairing.
function pairingPool(voice) {
  if (forcedPairing) return [forcedPairing];
  let pool = PAIRINGS.filter((f) => (f.voices || []).includes(voice));
  if (theme) {
    const fit = pool.filter((f) => (f.industries || []).includes(theme.id));
    if (fit.length) pool = fit;
  }
  return pool.length ? pool : PAIRINGS;
}
function drawPairing(tuple) {
  const pool = pairingPool(tuple.typographyVoice);
  if (!pool.length) return null;
  let h = (SEED ^ 0x9e3779b9) >>> 0;
  const sig = [tuple.layoutArchetype, tuple.palette, tuple.typographyVoice, theme?.id || ''].join('|');
  for (let i = 0; i < sig.length; i++) h = Math.imul(h ^ sig.charCodeAt(i), 0x01000193) >>> 0;
  let t = (h + 0x6D2B79F5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return pool[Math.floor(r * pool.length)];
}
const pairingOut = (f) => (f ? { id: f.id, display: f.display, body: f.body, mono: f.mono, licence: f.licence, googleFontsFamilies: f.googleFontsFamilies } : null);
const themeOut = () => (theme ? {
  businessTheme: theme.id,
  themeDirection: {
    density: theme.density, componentFamilies: theme.componentFamilies,
    imageryDirection: theme.imageryDirection, copyRegister: theme.copyRegister,
    paletteDirection: theme.paletteDirection,
  },
} : {});

// ---------- v20.6.1 candidate generation + scored choice ----------
// Candidates are generated ONLY inside the character constraint (v20.6
// law), then scored; the best score wins. Generation is seeded (rnd), so
// a seed + context reproduces the same candidate set and choice, and the
// validator recomputes every score from the recorded roles + context.
let MATRIX = null;
function matrixPalettes() {
  if (MATRIX) return MATRIX;
  const path = join(KIT_ROOT, 'core', 'references', 'layout-and-diversity-matrix.md');
  MATRIX = existsSync(path) ? parseMatrix(readFileSync(path, 'utf8')) : new Map();
  return MATRIX;
}
const rolesOf = (t) => ({
  primary: t.primary, primary_foreground: t['primary-foreground'],
  secondary: t.secondary, accent: t['accent-brand'],
  accent_foreground: t['accent-brand-foreground'], background: t.background,
  surface: t.surface, foreground: t.foreground,
  muted_foreground: t['muted-foreground'],
});
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
// Pairing pool for candidate bundles: pairings whose voice is in the
// effective voice pool, industry-fitting first (seeded shuffle inside
// each tier). A forced pairing bundles with every candidate.
function candidatePairings() {
  if (forcedPairing) return [forcedPairing];
  let pool = PAIRINGS.filter((f) => (f.voices || []).some((v) => EFF_VOICES.includes(v)));
  if (!pool.length) pool = PAIRINGS;
  if (theme) {
    const fit = pool.filter((f) => (f.industries || []).includes(theme.id));
    const rest = pool.filter((f) => !(f.industries || []).includes(theme.id));
    if (fit.length) return [...shuffle(fit), ...shuffle(rest)];
  }
  return shuffle(pool);
}
const pairingBundle = (f) => (f ? {
  pairing_id: f.id, display: f.display, body: f.body, mono: f.mono,
  voices: f.voices || [], industries: f.industries || [],
  voice: (f.voices || []).find((v) => EFF_VOICES.includes(v)) || (f.voices || [])[0] || null,
} : null);

function decisionContext(extraRecent = []) {
  const pd = theme?.paletteDirection || {};
  return {
    character: CHARACTER ? CHARACTER.id : null,
    ...(allowLoud && classified ? { classified_character: classified.class, allow_loud: true } : {}),
    surface: surface || null,
    business_theme: theme?.id || null,
    hue_families: pd.hueFamilies || null,
    avoid_families: pd.avoid || null,
    light_lean: pd.lightLean || null,
    audience: DECISION_INPUT.audience,
    mood: DECISION_INPUT.mood,
    content: DECISION_INPUT.content,
    locality: DECISION_INPUT.locality,
    brand_colours: BRAND_COLOURS,
    recent: [
      ...recent.map((b) => ({ palette: b.palette || null,
        hue: b.hue ?? b.seedHue ?? null,
        pairing_id: pairingIdOf(b) || null })),
      ...extraRecent,
    ],
  };
}

function presetCandidate(entry, pairing) {
  const matrixPal = matrixPalettes().get(entry.name);
  let themes = null;
  if (matrixPal) themes = expandPalette(matrixPal, CHARACTER ? { character: CHARACTER } : {});
  else {
    // Registry-only fallback (matrix missing): derive both polarities
    // around the registered primary/accent hues.
    const hue = entry.hue ?? 250;
    themes = deriveBespoke(hue, { character: CHARACTER,
      bespokeParams: sampleBespokeParams(CHARACTER, rnd, { registry: PALETTE_REG }) });
  }
  const reg = PALETTE_REG?.curatedPalettes?.[entry.name];
  const lead = themes[entry.polarity];
  const accent = parseOklch(lead['accent-brand']);
  const primary = parseOklch(lead.primary);
  return {
    id: entry.name, kind: 'preset', palette: entry.name,
    hue: reg && reg.primary.c >= 0.03 ? Math.round(reg.primary.h) : entry.hue,
    polarity: entry.polarity,
    roles: { light: rolesOf(themes.light), dark: rolesOf(themes.dark) },
    neutral: { template: 'curated', temperature: neutralTemperature(lead.background),
      hue: Math.round(parseOklch(lead.background).h) },
    harmony: { template: 'curated',
      offset: primary && accent ? Math.round(((accent.h - primary.h + 540) % 360) - 180) : null },
    combination: null,
    typography: pairingBundle(pairing),
    _themes: themes,
  };
}

function bespokeCandidate(hue, polarity, pairing, { kind = 'bespoke', neutralPrimary = false, params = null } = {}) {
  const p = params || sampleBespokeParams(CHARACTER, rnd, { registry: PALETTE_REG });
  if (neutralPrimary) p.neutralPrimary = true;
  const themes = deriveBespoke(hue, { character: CHARACTER, bespokeParams: p });
  const lead = themes[polarity];
  return {
    id: (neutralPrimary ? 'bespoke-neutral-' : 'bespoke-') + hue,
    kind, palette: (neutralPrimary ? 'bespoke-neutral-' : 'bespoke-') + hue,
    hue, polarity,
    roles: { light: rolesOf(themes.light), dark: rolesOf(themes.dark) },
    neutral: { template: p.neutral?.template || 'same-hue',
      temperature: neutralTemperature(lead.background),
      hue: Math.round(parseOklch(lead.background).h) },
    harmony: { template: p.harmony?.template || 'analogous', offset: p.harmony?.offset ?? null },
    combination: p.combination || null,
    bespoke_params: p,
    typography: pairingBundle(pairing),
    _themes: themes,
  };
}

function generateCandidates(extraRecent = []) {
  const count = CANDIDATE_COUNT;
  const context = decisionContext(extraRecent);
  const pairings = candidatePairings();
  let pairingIdx = 0;
  const nextPairing = () => (pairings.length ? pairings[pairingIdx++ % pairings.length] : null);
  // Polarity allocation by character/business lean (both polarities are
  // compared; the lean is scored, not a hard pool ban — v20.6 law).
  let pDark = DARK_CHANCE;
  const darkTarget = Math.min(count - 1, Math.max(1, Math.round(count * pDark)));
  const candidates = [];
  const usedIds = new Set();
  const add = (cand) => {
    if (!cand || usedIds.has(cand.id)) return false;
    usedIds.add(cand.id);
    candidates.push(cand);
    return true;
  };
  // --- preset-derived candidates (half the set when the pool allows) ---
  const presetPoolAll = CHARACTER
    ? [...curatedPool('light'), ...curatedPool('dark')]
    : EFF_CURATED.map(([name, hue, polarity]) => ({ name, hue, polarity }));
  const recentPalettes = new Set(context.recent.map((r) => r.palette).filter(Boolean));
  let presetPool = presetPoolAll.filter((e) => !recentPalettes.has(e.name));
  if (presetPool.length < 3) presetPool = presetPoolAll;
  // Preset-derived minority (curated proof) + bespoke majority
  // (continuous-hue variety), stratified by the polarity allocation so
  // minority-polarity presets (nocturne-amber for editorial,
  // cobalt-gallery light for expressive) are genuinely reachable.
  const presetTarget = Math.min(presetPool.length, Math.max(2, Math.floor(count * 0.375)));
  // Minority polarity gets >=2 preset slots when the allocation allows,
  // so dark presets stay reachable for light-leaning characters (and
  // vice versa); pure stratified shuffle (bucket-diversity greedy made
  // unique-bucket presets near-always included).
  let presetDarkTarget = Math.round(presetTarget * (darkTarget / count));
  if (darkTarget >= 2 && presetTarget >= 3) presetDarkTarget = Math.max(presetDarkTarget, 2);
  if (count - darkTarget >= 2 && presetTarget >= 4) {
    presetDarkTarget = Math.min(presetDarkTarget, presetTarget - 2);
  }
  presetDarkTarget = Math.min(presetTarget, Math.max(presetTarget > 1 ? 1 : 0, presetDarkTarget));
  const shuffledPresets = shuffle(presetPool);
  const pickPresets = (polarity, target) => {
    let picked = 0;
    for (const entry of shuffledPresets) {
      if (picked >= target) break;
      if (entry.polarity !== polarity || usedIds.has(entry.name)) continue;
      if (add(presetCandidate(entry, nextPairing()))) picked++;
    }
    return picked;
  };
  pickPresets('dark', presetDarkTarget);
  pickPresets('light', presetTarget - candidates.length);
  if (candidates.length < presetTarget) pickPresets('dark', presetTarget - candidates.length);
  // --- bespoke rich systems (the rest), incl. brand/explicit seeds ---
  const pd = theme?.paletteDirection;
  const families = pd?.hueFamilies || null;
  const bespokeHues = [];
  const bespokePolarity = () => {
    const darkSoFar = candidates.filter((c) => c.polarity === 'dark').length;
    const slotsLeft = count - candidates.length;
    if (darkSoFar < darkTarget && (slotsLeft <= darkTarget - darkSoFar || rnd() < pDark)) return 'dark';
    if (darkSoFar >= darkTarget) return 'light';
    return rnd() < pDark ? 'dark' : 'light';
  };
  const tryBespoke = (hue, opts = {}) => {
    const polarity = opts.polarity || bespokePolarity();
    const cand = bespokeCandidate(hue, polarity, nextPairing(), opts);
    const lead = cand._themes[polarity];
    const judge = CHARACTER ? judgePalette(CHARACTER, {
      primary: parseOklch(lead.primary), accent: parseOklch(lead['accent-brand']),
      background: parseOklch(lead.background), polarity, bespoke: true }) : { fit: 'pass' };
    if (judge.fit !== 'pass' && !opts.allowJudgeFail) return false;
    if (add(cand)) { bespokeHues.push(hue); return true; }
    return false;
  };
  if (EXPLICIT_COLOUR) {
    // Explicit user colour: seeded as a candidate and chosen by override
    // below, whatever the ranking says (recorded reason required there).
    tryBespoke(Math.round(EXPLICIT_COLOUR.oklch.h), { kind: 'explicit', allowJudgeFail: true });
  } else if (BRAND_COLOURS.length) {
    const brandHue = Math.round(hexToOklch(BRAND_COLOURS[0]).h);
    tryBespoke(brandHue, { kind: 'brand-derived', allowJudgeFail: true });
  }
  const neutralDraw = families?.includes('neutral');
  let neutralUsed = false;
  // Each bespoke slot keeps the better of 2 seeded parameter draws at
  // the drawn hue (generation-side quality, like judge-fit rejection
  // sampling; recorded params are the kept draw's, scores recompute).
  let guard = 0;
  while (candidates.length < count && guard++ < 300) {
    const pairing = nextPairing();
    const polarity = bespokePolarity();
    let hue = null;
    for (let attempt = 0; attempt < 200; attempt++) {
      const h = Math.floor(rnd() * 360);
      if (!bespokeHueAllowed(CHARACTER, h, { hueFamilies: families, avoidFamilies: pd?.avoid, allowPurple })) continue;
      if (bespokeHues.some((x) => Math.min(Math.abs(x - h), 360 - Math.abs(x - h)) < 22) && attempt < 120) continue;
      hue = h; break;
    }
    if (hue === null) continue;
    let best = null;
    for (let draw = 0; draw < 2; draw++) {
      const useNeutral = neutralDraw && !neutralUsed && rnd() < 0.25;
      const cand = bespokeCandidate(hue, polarity, pairing, { neutralPrimary: useNeutral });
      const lead = cand._themes[polarity];
      const judge = CHARACTER ? judgePalette(CHARACTER, {
        primary: parseOklch(lead.primary), accent: parseOklch(lead['accent-brand']),
        background: parseOklch(lead.background), polarity, bespoke: true }) : { fit: 'pass' };
      if (judge.fit !== 'pass') continue;
      const { _themes, ...recorded } = cand;
      const scoredDraw = scoreCandidate(recorded, context).score;
      if (!best || scoredDraw > best.scoredDraw) best = { cand, scoredDraw, useNeutral };
    }
    if (best && add(best.cand)) {
      bespokeHues.push(best.cand.hue);
      neutralUsed = neutralUsed || best.useNeutral;
    }
  }
  // Pool-floor fallback: top up from presets if bespoke generation starved
  // (never emit fewer than MIN_CANDIDATES when presets exist).
  for (const entry of shuffledPresets) {
    if (candidates.length >= count) break;
    if (!usedIds.has(entry.name)) add(presetCandidate(entry, nextPairing()));
  }
  if (candidates.length < MIN_CANDIDATES) {
    throw new Error('roll-brief: could not generate ' + MIN_CANDIDATES + ' palette candidates inside character ' + (CHARACTER?.id || 'legacy'));
  }
  // --- score + rank + choose ---
  const scored = candidates.map((cand) => {
    const { _themes, ...recorded } = cand;
    const result = scoreCandidate(recorded, context);
    return { ...recorded, score: result.score, subscores: result.subscores,
      fit: result.fit, loudness: result.loudness, _themes };
  });
  const ranked = rankCandidates(scored);
  let chosen = ranked[0];
  let selectionNote = null;
  let tieBreak = null;
  if (EXPLICIT_COLOUR) {
    chosen = scored.find((c) => c.kind === 'explicit') || chosen;
    selectionNote = 'explicit user colour overrides the ranking';
  } else {
    // Measured equals: seeded pick among candidates within TIE_EPSILON
    // of the top score (recent-build repeats excluded first).
    const fresh = ranked.filter((c) => !recentPalettes.has(c.palette));
    const pool = fresh.length ? fresh : ranked;
    const topScore = pool[0].score;
    const eligible = pool.filter((c) => c.score >= topScore - TIE_EPSILON);
    if (eligible.length > 1) {
      chosen = eligible[Math.floor(rnd() * eligible.length)];
      tieBreak = { epsilon: TIE_EPSILON, eligible: eligible.map((c) => c.id), seed: SEED };
      if (chosen.id !== pool[0].id) {
        selectionNote = 'seeded tie-break among ' + eligible.length
          + ' candidates within ' + TIE_EPSILON + ' points of the top score';
      }
    } else {
      chosen = pool[0];
      if (recentPalettes.has(ranked[0].palette) && chosen.id !== ranked[0].id) {
        selectionNote = 'top candidate ' + ranked[0].id + ' repeats a recent build; best non-repeating candidate chosen (anti-repetition)';
      }
    }
  }
  const runnerUps = ranked.filter((c) => c.id !== chosen.id).slice(0, 2);
  const weights = scored[0] ? scoreCandidate(scored[0], context).weights : {};
  const decision = {
    version: PALETTE_DECISION_VERSION,
    mode: EXPLICIT_COLOUR ? 'explicit-user-colour' : 'scored-candidates',
    seed: SEED,
    context,
    weights,
    candidates: scored.map(({ _themes, ...c }) => c),
    chosen: chosen.id,
    runner_ups: runnerUps.map((c) => c.id),
    margin: runnerUps.length ? Math.round((chosen.score - runnerUps[0].score) * 10) / 10 : null,
    ...(selectionNote ? { selection_note: selectionNote } : {}),
    ...(tieBreak ? { tie_break: tieBreak } : {}),
    ...(EXPLICIT_COLOUR ? { explicit_colour: EXPLICIT_COLOUR.hex,
      override: { kind: 'user-colour', reason: opt('reason') || 'explicit user colour supplied to roll-brief' } } : {}),
    rationale: null,
    rationale_status: 'ai-author-required',
    rationale_facts: {
      chosen: chosen.id, chosen_score: chosen.score,
      runner_up: runnerUps[0]?.id || null, runner_up_score: runnerUps[0]?.score ?? null,
      character: CHARACTER?.id || null, polarity: chosen.polarity,
      hue_family: bucketOfHue(chosen.hue),
      typography_pairing: chosen.typography?.pairing_id || null,
      strongest_subscores: Object.entries(chosen.subscores)
        .sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => k + ' ' + v),
      weakest_subscore: Object.entries(chosen.subscores)
        .sort((a, b) => a[1] - b[1]).slice(0, 1).map(([k, v]) => k + ' ' + v)[0] || null,
      note: 'Author palette_decision.rationale (>=160 chars): name the chosen palette/hue, bind to character/audience/mood/content/locality, state the trade-off vs the runner-up, cover the typography pairing. Generic rationale fails validation.',
    },
    typography: {
      pairing_id: chosen.typography?.pairing_id || null,
      voice: chosen.typography?.voice || null,
      rationale: null,
      rationale_status: 'ai-author-required',
    },
  };
  return { decision, chosen, ranked, context,
    poolSize: presetPoolAll.length };
}

function rollOne(extraRecent = []) {
  const { decision, chosen, poolSize } = generateCandidates(extraRecent);
  const archetype = pick(EFF_ARCHETYPES);
  const lead = chosen._themes[chosen.polarity];
  const pairing = PAIRINGS.find((f) => f.id === chosen.typography?.pairing_id) || null;
  const { share, reason } = CHARACTER ? bespokeShareFor(poolSize) : { share: 0.5, reason: null };
  return {
    layoutArchetype: archetype,
    palette: chosen.palette,
    hue: chosen.hue,
    hueFamily: chosen.kind !== 'preset' && chosen.bespoke_params?.neutralPrimary
      ? 'neutral' : bucketOfHue(chosen.hue),
    polarity: chosen.polarity,
    bespoke: chosen.kind !== 'preset',
    bespokeParams: chosen.bespoke_params || null,
    derived: chosen.kind !== 'preset' ? {
      light: { primary: chosen._themes.light.primary, accent: chosen._themes.light['accent-brand'], background: chosen._themes.light.background },
      dark: { primary: chosen._themes.dark.primary, accent: chosen._themes.dark['accent-brand'], background: chosen._themes.dark.background },
    } : null,
    judge: { fit: chosen.fit, loudness: chosen.loudness },
    paletteResolved: {
      primary: parseOklch(lead.primary), accent: parseOklch(lead['accent-brand']),
      background: parseOklch(lead.background), polarity: chosen.polarity,
    },
    poolSize, bespokeShare: share, poolReason: reason,
    typographyVoice: chosen.typography?.voice || pick(EFF_VOICES),
    fontPairing: pairing,
    decision,
    chosenCandidate: chosen,
  };
}
// ---------- override path (recorded, reason required) ----------
// Override bypasses the surface pools by design — it is the written-reason
// escape hatch. The surface class is still recorded when supplied.
if (has('override')) {
  const reason = opt('reason');
  if (!reason) { console.error('roll-brief: an override needs a written reason — pass --reason "..." (it is recorded in design-brief.json).'); process.exit(2); }
  const hueRaw = opt('hue');
  const hue = hueRaw !== undefined ? Number(hueRaw) : null;
  const out = {
    ...(surface ? { surface } : {}),
    ...(surfaceInferred ? { surfaceInferredFromBusiness: true } : {}),
    ...(surfaceInferredFromCharacter ? { surfaceInferredFromCharacter: true } : {}),
    ...themeOut(),
    layoutArchetype: opt('layout', 'L1'), palette: opt('palette', 'bespoke'),
    hueFamily: opt('hue-family', bucketOf(hue)), typographyVoice: opt('voice', VOICES[0]),
    ...characterOut(),
    palette_decision: { version: PALETTE_DECISION_VERSION, mode: 'override',
      candidates: [], chosen: null, rationale: reason,
      rationale_status: 'override-reason',
      override: { kind: 'user-override', reason } },
    source: 'override', overrideReason: reason,
  };
  const overridePairing = drawPairing(out);
  if (overridePairing) out.fontPairing = pairingOut(overridePairing);
  if (hue !== null) { out.hue = hue; out.seedHue = hue; out.bespoke = true;
    out.bespoke_params = sampleBespokeParams(null, rnd, { registry: PALETTE_REG });
    out.primary = bespokePrimary(hue, out.bespoke_params);
    out.explicit_colour = true; }
  console.log(JSON.stringify(out, null, 2));
  process.exit(0);
}

// ---------- the roll ----------
const variants = Math.max(1, Number(opt('variants', '1')) || 1);
const taken = [];
const variantRecent = [];
const out = [];
for (let i = 0; i < variants; i++) {
  const t = rollOne(variantRecent);
  // Variant tuples must differ; candidate generation already excludes
  // earlier variants' palettes via anti-repetition context.
  if (taken.includes(key(t))) {
    const alt = EFF_ARCHETYPES.find((a) => !taken.includes([a, t.hueFamily, t.typographyVoice].join('|')));
    if (alt) t.layoutArchetype = alt;
  }
  taken.push(key(t));
  variantRecent.push({ palette: t.palette, hue: t.hue, pairing_id: t.fontPairing?.id || null });
  out.push({
    ...(surface ? { surface } : {}),
    ...(surfaceInferred ? { surfaceInferredFromBusiness: true } : {}),
    ...(surfaceInferredFromCharacter ? { surfaceInferredFromCharacter: true } : {}),
    ...themeOut(),
    layoutArchetype: t.layoutArchetype, palette: t.palette,
    ...(t.hue !== null && t.hue !== undefined ? { hue: t.hue } : {}),
    ...(t.bespoke ? { seedHue: t.hue, bespoke: true, bespoke_params: t.bespokeParams,
      primary: { light: t.derived.light.primary, dark: t.derived.dark.primary, chroma: t.bespokeParams.chroma },
      accent: { light: t.derived.light.accent, dark: t.derived.dark.accent },
      background: { light: t.derived.light.background, dark: t.derived.dark.background },
      palette_resolved: { primary: parseOklch(t.derived[t.polarity].primary), accent: parseOklch(t.derived[t.polarity].accent),
        background: parseOklch(t.derived[t.polarity].background), polarity: t.polarity },
      palette_fit: t.judge } : {}),
    ...(!t.bespoke && t.paletteResolved ? { palette_resolved: t.paletteResolved } : {}),
    ...(t.poolReason ? { pool: { eligible_presets: t.poolSize, floor: POOL_FLOOR, bespoke_share: t.bespokeShare, reason: t.poolReason } } : {}),
    hueFamily: t.hueFamily, polarity: t.polarity, typographyVoice: t.typographyVoice,
    ...characterOut(),
    ...(EXPLICIT_COLOUR ? { explicit_colour: true, override_reason: opt('reason') || 'explicit user colour supplied to roll-brief' } : {}),
    palette_decision: t.decision,
    ...(USER_PRESENT ? { colour_choice: {
      mode: 'roll-3-options',
      options: [t.chosenCandidate,
        ...t.decision.runner_ups.map((id) => t.decision.candidates.find((c) => c.id === id))]
        .filter(Boolean).map((c) => ({ candidate_id: c.id, palette: c.palette,
          score: c.score, polarity: c.polarity, hue_family: bucketOfHue(c.hue),
          typography_pairing: c.typography?.pairing_id || null })),
      chosen: t.decision.chosen,
      chosen_by: 'ai-provisional',
      note: 'Present these 3 to the user; if the user picks a runner-up, set chosen + chosen_by:"user" and update palette_decision.chosen + brief palette/pairing to match.',
    } } : {}),
    ...(t.fontPairing ? { fontPairing: pairingOut(t.fontPairing) } : {}),
    source: 'roll', seed: SEED,
  });
}
console.log(JSON.stringify(variants === 1 ? out[0] : out, null, 2));
