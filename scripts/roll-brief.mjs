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

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { loadPaletteRegistry, classifyCharacter, eligibleCurated, bespokeShareFor,
  bespokeHueAllowed, sampleBespokeParams, judgePalette, bucketOf as bucketOfHue, POOL_FLOOR } from './lib/palette-character.mjs';
import { deriveBespoke } from './apply-brief.mjs';
import { parseOklch } from './lib/color.mjs';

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
    'Palette: v20.6 character constraint around the v18 roll (26 curated presets + bespoke seed-hue ~50/50, uniform inside character). --character <id> states it, --intent marketing|console splits devtools, --allow-loud lifts caps/avoid with --reason recorded.',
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

if (has('preserve')) {
  console.log(JSON.stringify({ source: 'preservation', preservationMode: true, character: null, note: 'Homepage-Preservation Mode: the roll is bypassed — the frozen homepage dictates the tuple and tokens.' }, null, 2));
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

function drawPalette() {
  const polarity = rnd() < DARK_CHANCE ? 'dark' : 'light';
  const pool = curatedPool(polarity);
  const { share, reason } = CHARACTER ? bespokeShareFor(pool.length) : { share: 0.5, reason: null };
  if (pool.length && rnd() >= share) { // curated, uniform inside eligible set
    const chosen = pick(pool);
    const reg = PALETTE_REG?.curatedPalettes?.[chosen.name];
    return { palette: chosen.name, hue: chosen.hue, hueFamily: bucketOf(chosen.hue), polarity,
      bespoke: false, poolSize: pool.length, bespokeShare: share, poolReason: reason,
      paletteResolved: reg ? { primary: reg.primary, accent: reg.accent, polarity } : null };
  }
  // Bespoke: hue resampled (rejection) inside character preferred-avoid
  // intersected with business families. No +60 shift, ever.
  const pd = theme?.paletteDirection;
  const families = pd?.hueFamilies || null;
  const neutralDraw = families?.includes('neutral') && rnd() < 0.2;
  for (let attempt = 0; attempt < 200; attempt++) {
    const hue = Math.floor(rnd() * 360);
    if (!bespokeHueAllowed(CHARACTER, hue, { hueFamilies: families, avoidFamilies: pd?.avoid, allowPurple })) continue;
    const params = sampleBespokeParams(CHARACTER, rnd, { registry: PALETTE_REG });
    if (neutralDraw) params.neutralPrimary = true;
    const derived = bespokeDerived(hue, params);
    const block = derived[polarity];
    const judge = CHARACTER ? judgePalette(CHARACTER, {
      primary: parseOklch(block.primary), accent: parseOklch(block.accent),
      background: parseOklch(block.background), polarity, bespoke: true }) : { fit: 'pass' };
    if (judge.fit !== 'pass') continue; // gamut/floor resample inside eligible set
    return { palette: (neutralDraw ? 'bespoke-neutral-' : 'bespoke-') + hue, hue,
      hueFamily: neutralDraw ? 'neutral' : bucketOf(hue), polarity, bespoke: true,
      bespokeParams: params, derived, judge, poolSize: pool.length, bespokeShare: share, poolReason: reason };
  }
  // Fallback: any eligible preset (never an out-of-character bespoke).
  if (pool.length) { const c = pick(pool); return { palette: c.name, hue: c.hue, hueFamily: bucketOf(c.hue), polarity, bespoke: false, poolSize: pool.length, bespokeShare: share, poolReason: reason }; }
  throw new Error('roll-brief: no eligible palette inside character ' + (CHARACTER?.id || 'legacy'));
}
function drawTuple() {
  const p = drawPalette();
  const t = { layoutArchetype: pick(EFF_ARCHETYPES), palette: p.palette, hue: p.hue, hueFamily: p.hueFamily, polarity: p.polarity, bespoke: p.bespoke, typographyVoice: pick(EFF_VOICES),
    bespokeParams: p.bespokeParams, derived: p.derived, judge: p.judge, paletteResolved: p.paletteResolved,
    poolSize: p.poolSize, bespokeShare: p.bespokeShare, poolReason: p.poolReason };
  t.fontPairing = drawPairing(t);
  return t;
}
function rollOne(extraExcluded, extraCombos, extraPalettes) {
  const blocked = new Set([...excluded, ...(extraExcluded || [])]);
  const blockedPalettes = new Set([...excludedPalettes, ...(extraPalettes || [])]);
  const blockedCombos = new Set([...excludedCombos, ...(extraCombos || [])]);
  const comboFree = (t) => {
    if (forcedPairing) return true; // an explicitly forced pairing is the user's call
    const ck = comboKey(t.palette, t.fontPairing?.id);
    return !ck || !blockedCombos.has(ck);
  };
  let legacyFree = null;
  for (let i = 0; i < 500; i++) {
    const t = drawTuple();
    if (blocked.has(key(t))) continue;
    if (blockedPalettes.has(paletteKeyOf(t.palette, t.hue)) && i < 400) continue;
    if (comboFree(t)) return t;
    if (!legacyFree) legacyFree = t;
  }
  // Deterministic fallback: scan archetype x curated x voice (within the
  // effective pool) for any free tuple — combo-respecting first, then
  // legacy-only, so a repeated (palette, pairing) happens only when no
  // alternative exists in the pool.
  for (const respectCombo of [true, false]) {
    for (const a of EFF_ARCHETYPES) for (const { name, hue, polarity } of [...curatedPool('light'), ...curatedPool('dark')]) for (const v of EFF_VOICES) {
      const t = { layoutArchetype: a, palette: name, hue, hueFamily: bucketOf(hue), polarity, bespoke: false, typographyVoice: v };
      t.fontPairing = drawPairing(t);
      if (!blocked.has(key(t)) && (!respectCombo || comboFree(t))) return t;
    }
  }
  if (legacyFree) return legacyFree;
  throw new Error('roll-brief: no tuple available outside the exclusion window');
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
const takenCombos = [];
const takenPalettes = [];
const out = [];
for (let i = 0; i < variants; i++) {
  const t = rollOne(taken, takenCombos, takenPalettes);
  taken.push(key(t));
  takenPalettes.push(paletteKeyOf(t.palette, t.hue));
  const ck = comboKey(t.palette, t.fontPairing?.id);
  if (ck) takenCombos.push(ck);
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
    ...(t.fontPairing ? { fontPairing: pairingOut(t.fontPairing) } : {}),
    source: 'roll', seed: SEED,
  });
}
console.log(JSON.stringify(variants === 1 ? out[0] : out, null, 2));
