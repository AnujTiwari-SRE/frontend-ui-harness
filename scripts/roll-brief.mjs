#!/usr/bin/env node
// roll-brief.mjs — v16: ROLL, DON'T REACH. v18: surface-constrained pools.
// The DesignBrief tuple (layoutArchetype, palette, typographyVoice) is DRAWN
// by this script, never picked from the model's habits — left to itself a
// model reaches for the same L1 / blue / safe-voice tuple every build.
// Pool: the 20 curated matrix palettes PLUS bespoke seed-hue palettes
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
// v20 — palette character: colour character is classified BEFORE the
// roll (core/palette-characters.json). --character <id> states it;
// otherwise it is inferred from --business (theme mapping first: clinic
// -> clean-clinical, devtools-saas -> calm-professional, ...) or from
// --surface (dashboard/workspace/devtools -> calm-professional,
// portfolio -> expressive-portfolio, game -> bold-game, editorial/blog
// -> editorial, commerce -> commerce-trust, local-business ->
// warm-local; landing alone stays unclassified). The curated pool is
// filtered to character-fit palettes and bespoke hues are drawn only
// from the character's preferred bands minus avoid bands, with bespoke
// primary chroma capped per character (serious surfaces: <= ~0.14, no
// magenta/pink loud hues). --allow-loud lifts the caps/bands for this
// roll; an explicit user colour (--override/--palette) always wins.
// No character/surface/business = legacy behaviour exactly, plus
// character:null in the output. Surface/business rolls now draw from
// character-filtered pools, so a given seed's tuple may differ from
// pre-v20 surface rolls (legacy unrestricted seeds are unchanged).
// Detail: core/references/palette-character-and-accent-budget.md.
//
// Output: JSON on stdout, shaped to merge into design-brief.json.

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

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
const CHARACTERS = loadRegistry('core/palette-characters.json')?.characters || [];
const CURATED_FITS = loadRegistry('core/palette-characters.json')?.curatedPalettes || {};
const COMBINATIONS = loadRegistry('core/palette-characters.json')?.richCombinations || [];
const PAIRINGS = loadRegistry('core/font-pairings.json')?.pairings || [];

if (has('help') || args.includes('-h')) {
  console.log([
    'roll-brief.mjs — draw the DesignBrief tuple (roll, don\'t reach).',
    '',
    'Usage:',
    '  node scripts/roll-brief.mjs [--seed <n>] [--variants 3] [--memory-dir <path>] [--allow-purple]',
    '  node scripts/roll-brief.mjs --surface workspace|dashboard|landing|commerce|local-business|portfolio|devtools|editorial|game',
    '  node scripts/roll-brief.mjs --character <id> [--allow-loud] [--surface <class>] [--business <id>]',
    'Palette characters (--character; inferred from --business/--surface when omitted; --allow-loud lifts caps):',
    '  ' + (CHARACTERS.map((c) => c.id).join(', ') || '(registry core/palette-characters.json not found)'),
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
  landing: { archetypes: ['L1', 'L2', 'L5'], voices: ['Swiss Precision', 'Warm Craft Serif', 'Editorial Magazine', 'Expressive Modern', 'Approachable Consumer', 'Industrial Technical'], curatedPolarity: null, bespokeDarkChance: 0.5, banPalettes: GEIST_PALETTES },
  // Commerce + local business: warm, light-leaning, human voices. Curated
  // pool is light-only; bespoke draws lean light (75%). No Geist, no
  // Swiss/Industrial spec-sheet register.
  commerce: { archetypes: ['L1', 'L3', 'L5'], voices: ['Warm Craft Serif', 'Approachable Consumer', 'Editorial Magazine', 'Expressive Modern'], curatedPolarity: 'light', bespokeDarkChance: 0.25, banPalettes: GEIST_PALETTES },
  'local-business': { archetypes: ['L1', 'L3', 'L4'], voices: ['Warm Craft Serif', 'Approachable Consumer', 'Editorial Magazine'], curatedPolarity: 'light', bespokeDarkChance: 0.25, banPalettes: GEIST_PALETTES },
  // Portfolio: identity-led archetypes, expressive/editorial voices.
  portfolio: { archetypes: ['L2', 'L3', 'L4', 'L6'], voices: ['Editorial Magazine', 'Expressive Modern', 'Warm Craft Serif', 'Swiss Precision'], curatedPolarity: null, bespokeDarkChance: 0.5, banPalettes: GEIST_PALETTES },
  // Devtools / technical SaaS: the ONLY Geist surface. Landing archetypes
  // plus L8 for the console itself; dark-leaning bespoke (65%).
  devtools: { archetypes: ['L1', 'L5', 'L6', 'L8'], voices: ['Geist Precision', 'Swiss Precision', 'Industrial Technical'], curatedPolarity: null, bespokeDarkChance: 0.65, banPalettes: [] },
  // Editorial: print-register archetypes and voices, light-leaning.
  editorial: { archetypes: ['L1', 'L4', 'L6'], voices: ['Editorial Magazine', 'Warm Craft Serif', 'Swiss Precision'], curatedPolarity: 'light', bespokeDarkChance: 0.25, banPalettes: GEIST_PALETTES },
  // Game (v20): identity-led landing archetypes, expressive voices,
  // dark-leaning bespoke. Character bold-game: vivid is the point.
  game: { archetypes: ['L1', 'L2', 'L5', 'L6'], voices: ['Expressive Modern', 'Approachable Consumer', 'Industrial Technical'], curatedPolarity: null, bespokeDarkChance: 0.65, banPalettes: GEIST_PALETTES },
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
const POOL = surface ? SURFACES[surface] : null;

// ---------- v20 palette character classification ----------
// Explicit --character wins; else the business theme's character (the
// registry's businessThemes mapping, so clinic is clinical even though
// its surface is local-business); else the surface class. Landing
// alone is deliberately unclassified (it says nothing about character)
// and an unrestricted roll stays legacy with character:null.
const SURFACE_CHARACTER = {
  workspace: 'calm-professional', dashboard: 'calm-professional', devtools: 'calm-professional',
  portfolio: 'expressive-portfolio', game: 'bold-game', editorial: 'editorial',
  commerce: 'commerce-trust', 'local-business': 'warm-local',
};
const characterRaw = opt('character');
const allowLoud = has('allow-loud');
let character = null;
let characterSource = null;
if (characterRaw !== undefined) {
  const norm = String(characterRaw).trim().toLowerCase().replace(/[\s_]+/g, '-');
  character = CHARACTERS.find((c) => c.id === norm) || null;
  if (!character) {
    console.error('roll-brief: unknown --character "' + characterRaw + '". Characters: ' + CHARACTERS.map((c) => c.id).join(', ') + '.');
    process.exit(2);
  }
  characterSource = 'explicit';
} else if (theme) {
  character = CHARACTERS.find((c) => (c.businessThemes || []).includes(theme.id)) || null;
  if (character) characterSource = 'inferred';
}
if (!character && surface) {
  // --surface clinic is an alias for local-business structurally, but
  // its character is clinical, not warm-local.
  const rawNorm = surfaceRaw ? String(surfaceRaw).trim().toLowerCase().replace(/[\s_]+/g, '-') : '';
  const id = rawNorm === 'clinic' ? 'clean-clinical' : SURFACE_CHARACTER[surface];
  character = CHARACTERS.find((c) => c.id === id) || null;
  if (character) characterSource = 'inferred';
}
let characterFallback = null;
const characterOut = () => (character ? {
  character: {
    class: character.id, source: characterSource,
    accentAreaBudgetPct: character.accentAreaBudgetPct,
    chromaCap: character.chromaCap,
    richnessFloor: character.richness?.chromaFloor ?? null,
    ...(allowLoud ? { allowLoud: true } : {}),
    ...(characterFallback ? { fallback: characterFallback } : {}),
  },
} : { character: null });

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
  ['geist-void', null, 'dark'], ['geist-porcelain', null, 'light'],
];
const VOICES = ['Swiss Precision', 'Warm Craft Serif', 'Editorial Magazine', 'Expressive Modern', 'Approachable Consumer', 'Industrial Technical', 'Geist Precision'];
const ARCHETYPES = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8'];
// 12 hue-family buckets of 30 degrees each.
const BUCKETS = ['red', 'orange', 'amber', 'chartreuse', 'green', 'emerald', 'cyan', 'azure', 'blue', 'violet', 'magenta', 'rose'];
const bucketOf = (hue) => hue === null || hue === undefined ? 'neutral' : BUCKETS[Math.floor(((hue % 360) + 360) % 360 / 30)];
const PURPLE = [255, 295]; // banned bespoke range unless --allow-purple
const allowPurple = has('allow-purple');

// Effective pools: surface-restricted when --surface is given, else legacy.
let EFF_ARCHETYPES = POOL ? POOL.archetypes : ARCHETYPES;
let EFF_VOICES = POOL ? POOL.voices : VOICES;
let EFF_CURATED = POOL
  ? CURATED.filter(([name, , polarity]) => !POOL.banPalettes.includes(name) && (!POOL.curatedPolarity || polarity === POOL.curatedPolarity))
  : CURATED;
let BESPOKE_DARK_CHANCE = POOL ? POOL.bespokeDarkChance : 0.5;

// Business theme narrows each pool to the industry fit. Every narrowing
// is intersection-with-fallback: if it would empty a pool (e.g. an
// explicit --surface that fights the theme), the wider pool stands, so
// the roll can never deadlock. Explicit surface structure wins over
// theme hints; the theme still constrains hue direction and pairing.
if (theme) {
  const arch = EFF_ARCHETYPES.filter((a) => (theme.archetypeHints || []).includes(a));
  if (arch.length) EFF_ARCHETYPES = arch;
  const voices = EFF_VOICES.filter((v) => (theme.voiceHints || []).includes(v));
  if (voices.length) EFF_VOICES = voices;
  const pd = theme.paletteDirection || {};
  const hueOk = (hue) => {
    const fam = bucketOf(hue);
    return (!pd.hueFamilies?.length || pd.hueFamilies.includes(fam)) && !(pd.avoid || []).includes(fam);
  };
  let curated = EFF_CURATED.filter(([, hue, polarity]) =>
    hueOk(hue) && (pd.lightLean !== 'light' && pd.lightLean !== 'dark' ? true : polarity === pd.lightLean));
  if (!curated.length) curated = EFF_CURATED.filter(([, hue]) => hueOk(hue)); // relax polarity before hue
  if (curated.length) EFF_CURATED = curated;
  if (pd.lightLean === 'light') BESPOKE_DARK_CHANCE = Math.min(BESPOKE_DARK_CHANCE, 0.15);
  if (pd.lightLean === 'dark') BESPOKE_DARK_CHANCE = Math.max(BESPOKE_DARK_CHANCE, 0.75);
}

// Character filter (v20): curated pool narrows to palettes whose
// computed characterFits (core/palette-characters.json) include this
// character. Intersection-with-fallback like every other narrowing: an
// empty result widens back to the pre-character pool and records why,
// so the roll never deadlocks. --allow-loud skips the filter entirely.
if (character && !allowLoud) {
  const fit = EFF_CURATED.filter(([name]) => (CURATED_FITS[name]?.characterFits || []).includes(character.id));
  if (fit.length) EFF_CURATED = fit;
  else characterFallback = 'no curated palette in the surface/business pool fits ' + character.id + '; widened to the pre-character pool (bespoke draws still obey the character bands/caps)';
}

// ---------- bespoke primary contrast solver (v18) ----------
// Inline OKLCH -> relative luminance (no imports: lib/color.mjs is owned
// elsewhere and may not exist yet). OKLCH -> OKLab -> linear sRGB (Ottosson
// matrices); out-of-gamut channels are clamped, matching how browsers
// render the colour, so the computed contrast is the rendered contrast.
function oklchLuminance(L, C, H) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h), b = C * Math.sin(h);
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.2914855480 * b, 3);
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  return 0.2126 * clamp(r) + 0.7152 * clamp(g) + 0.0722 * clamp(bl);
}
const FG_LUM = oklchLuminance(0.99, 0, 0); // --primary-foreground: oklch(0.99 0 0)
const contrastVsForeground = (L, C, H) => {
  const lum = oklchLuminance(L, C, H);
  return (Math.max(FG_LUM, lum) + 0.05) / (Math.min(FG_LUM, lum) + 0.05);
};
// Solve lightness: start at the matrix value, step down by 0.005 until the
// primary carries white text at >= 4.5:1 (solved to 4.55 for margin). Floor 0.30 is unreachable in
// practice (every hue passes well above it) but bounds the loop.
function solvePrimary(startL, C, H) {
  let L = startL;
  // 4.55 target = 4.5 law + rounding/gamut margin
  while (L > 0.30 && contrastVsForeground(L, C, H) < 4.55) { L = Math.round((L - 0.005) * 1000) / 1000; }
  return { L, contrast: Math.round(contrastVsForeground(L, C, H) * 100) / 100 };
}
// Bespoke chroma (v20): legacy 0.15 light / 0.13 dark when no character
// is classified. With a character, light chroma is drawn toward the
// cap (90% of cap, floored at 0.13 for muted classes so the primary
// still reads as colour) and never exceeds it; dark is light - 0.02.
// Vivid characters therefore roll genuinely vivid bespoke primaries,
// serious characters stay at or under ~0.14. --allow-loud lifts the
// cap to a vivid 0.18. The lightness solver still guarantees >= 4.55:1.
function bespokeChroma() {
  if (!character) return { light: 0.15, dark: 0.13 };
  if (allowLoud) return { light: 0.18, dark: 0.16 };
  const light = Math.round(Math.min(character.chromaCap.primary, Math.max(0.13, character.chromaCap.primary * 0.9)) * 1000) / 1000;
  return { light, dark: Math.round((light - 0.02) * 1000) / 1000 };
}
function bespokePrimary(hue) {
  const chroma = bespokeChroma();
  const light = solvePrimary(0.58, chroma.light, hue);
  const dark = solvePrimary(0.70, chroma.dark, hue);
  return {
    light: 'oklch(' + light.L + ' ' + chroma.light + ' ' + hue + ')',
    dark: 'oklch(' + dark.L + ' ' + chroma.dark + ' ' + hue + ')',
    chroma,
    foreground: 'oklch(0.99 0 0)',
    lightContrast: light.contrast,
    darkContrast: dark.contrast,
  };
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
  if (rnd() < 0.5) { // curated half
    const [name, hue, polarity] = pick(EFF_CURATED);
    return { palette: name, hue, hueFamily: bucketOf(hue), polarity, bespoke: false };
  }
  // bespoke half: any hue through the seed-hue derivation; with a
  // business theme, any hue inside the theme's hue families (the purple
  // ban below still wins over a theme that allowed violet).
  let hue;
  const pd = theme?.paletteDirection;
  // Character bands (v20): bespoke hues come only from preferred minus
  // avoid (unless --allow-loud), intersected with the business theme's
  // hue families when both apply. Empty intersection widens to the
  // character bands alone and records the fallback; the purple ban
  // below still applies on top (it is a separate, older law).
  const inBands = (h, bands) => (bands || []).some(([lo, hi]) => h >= lo && h <= hi);
  let allowed = null;
  if (character && !allowLoud) {
    allowed = [];
    for (let h = 0; h < 360; h++) {
      if (inBands(h, character.hueBands.preferred) && !inBands(h, character.hueBands.avoid)) allowed.push(h);
    }
  }
  if (pd?.hueFamilies?.length) {
    const themeAllowed = [];
    for (let h = 0; h < 360; h++) {
      const fam = bucketOf(h);
      if (pd.hueFamilies.includes(fam) && !(pd.avoid || []).includes(fam)) themeAllowed.push(h);
    }
    if (allowed) {
      const both = allowed.filter((h) => themeAllowed.includes(h));
      if (both.length) allowed = both;
      else if (!characterFallback) characterFallback = 'business theme hue families do not intersect ' + character.id + ' preferred bands; bespoke hues follow the character bands';
    } else allowed = themeAllowed;
  }
  hue = allowed && allowed.length ? allowed[Math.floor(rnd() * allowed.length)] : Math.floor(rnd() * 360);
  if (!allowPurple && hue >= PURPLE[0] && hue <= PURPLE[1]) hue = (hue + 60) % 360; // shift out of the banned band deterministically
  // The +60 purple shift must not land in a character avoid band
  // (255-295 -> 315-355 is magenta: loud for serious characters).
  // Remap deterministically into the allowed set instead.
  if (allowed && allowed.length && !allowed.includes(hue)) hue = allowed[hue % allowed.length];
  // Rich combination (v20 addon): bespoke generation is first-class and
  // richness is required within character — the draw also picks a rich
  // combination seed (ink-brass, deep-green-brass, plum-cream, ...)
  // compatible with the character. Registry = seeds, not a ceiling:
  // the agent may author its own combination in the brief rationale.
  let combination = null;
  if (character) {
    const pool = COMBINATIONS.filter((c) => (c.characters || []).includes(character.id));
    if (pool.length) combination = pool[Math.floor(rnd() * pool.length)];
  }
  return { palette: 'bespoke-' + hue, hue, hueFamily: bucketOf(hue), polarity: rnd() < 1 - BESPOKE_DARK_CHANCE ? 'light' : 'dark', bespoke: true, combination };
}
function drawTuple() {
  const p = drawPalette();
  const t = { layoutArchetype: pick(EFF_ARCHETYPES), palette: p.palette, hue: p.hue, hueFamily: p.hueFamily, polarity: p.polarity, bespoke: p.bespoke, combination: p.combination || null, typographyVoice: pick(EFF_VOICES) };
  t.fontPairing = drawPairing(t);
  return t;
}
function rollOne(extraExcluded, extraCombos) {
  const blocked = new Set([...excluded, ...(extraExcluded || [])]);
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
    if (comboFree(t)) return t;
    if (!legacyFree) legacyFree = t;
  }
  // Deterministic fallback: scan archetype x curated x voice (within the
  // effective pool) for any free tuple — combo-respecting first, then
  // legacy-only, so a repeated (palette, pairing) happens only when no
  // alternative exists in the pool.
  for (const respectCombo of [true, false]) {
    for (const a of EFF_ARCHETYPES) for (const [name, hue, polarity] of EFF_CURATED) for (const v of EFF_VOICES) {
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
    ...themeOut(),
    layoutArchetype: opt('layout', 'L1'), palette: opt('palette', 'bespoke'),
    hueFamily: opt('hue-family', bucketOf(hue)), typographyVoice: opt('voice', VOICES[0]),
    ...characterOut(),
    source: 'override', overrideReason: reason,
  };
  const overridePairing = drawPairing(out);
  if (overridePairing) out.fontPairing = pairingOut(overridePairing);
  if (hue !== null) { out.hue = hue; out.primary = bespokePrimary(hue); }
  console.log(JSON.stringify(out, null, 2));
  process.exit(0);
}

// ---------- the roll ----------
const variants = Math.max(1, Number(opt('variants', '1')) || 1);
const taken = [];
const takenCombos = [];
const out = [];
for (let i = 0; i < variants; i++) {
  const t = rollOne(taken, takenCombos);
  taken.push(key(t));
  const ck = comboKey(t.palette, t.fontPairing?.id);
  if (ck) takenCombos.push(ck);
  out.push({
    ...(surface ? { surface } : {}),
    ...(surfaceInferred ? { surfaceInferredFromBusiness: true } : {}),
    ...themeOut(),
    layoutArchetype: t.layoutArchetype, palette: t.palette,
    ...(t.hue !== null && t.hue !== undefined ? { hue: t.hue } : {}),
    ...(t.bespoke ? { seedHue: t.hue, bespoke: true, primary: bespokePrimary(t.hue) } : {}),
    ...(t.combination ? { combination: { id: t.combination.id, label: t.combination.label } } : {}),
    hueFamily: t.hueFamily, polarity: t.polarity, typographyVoice: t.typographyVoice,
    ...characterOut(),
    ...(t.fontPairing ? { fontPairing: pairingOut(t.fontPairing) } : {}),
    source: 'roll', seed: SEED,
  });
}
console.log(JSON.stringify(variants === 1 ? out[0] : out, null, 2));
