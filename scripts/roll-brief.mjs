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
// v19.1 — taste guard + L8 skeleton axis: workspace/dashboard rolls ban
// ink-citron + olive-travertine and bespoke hues 90-130 (muddy chartreuse
// passed every contrast gate but reads as slop on app surfaces; warm craft
// surfaces keep them). --allow-chartreuse lifts the guard (same pattern as
// --allow-purple); --override with a written reason still wins. L8 rolls
// also draw a dashboardSkeleton (queue-table / timeline-rooms /
// kanban-board / calendar-strip / split-inspector), anti-repeated inside
// the diversity window — archetype alone left every dashboard on the same
// sidebar+cards+chart+table skeleton. --check-brief <design-brief.json>
// is the Stage 1 brief-stage gate: exit 1 if the brief repeats a recent
// tuple or L8 skeleton, before anything is built.
//
// v18 — bespoke primary contrast: the old fixed dark primary
// oklch(0.7 0.13 H) fails 4.5:1 against the white --primary-foreground for
// most hues. Bespoke rolls (and --override --hue) now emit a `primary`
// block whose lightness is SOLVED per hue: start at the matrix values
// (light 0.58/0.15, dark 0.70/0.13) and step lightness down until contrast
// vs oklch(0.99 0 0) is >= 4.5. Use the emitted values verbatim for
// --primary in each mode; do not re-derive by eye.
//
// Usage:
//   node scripts/roll-brief.mjs [--seed <n>] [--variants 3] [--memory-dir <path>]
//   node scripts/roll-brief.mjs --surface workspace|dashboard|landing|commerce|
//                               local-business|portfolio|devtools|editorial
//   node scripts/roll-brief.mjs --preserve          (Homepage-Preservation Mode)
//   node scripts/roll-brief.mjs --override --layout L4 --palette terracotta-linen
//                               --hue-family orange --voice "Warm Craft Serif"
//                               --reason "user asked for the v13 demo look"
// Output: JSON on stdout, shaped to merge into design-brief.json.

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf('--' + name);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : dflt;
};
const has = (name) => args.includes('--' + name);

// ---------- v18 surface classes ----------
// Each class restricts archetypes, voices, curated palettes (by polarity
// and/or an explicit ban list) and the bespoke polarity lean. Geist
// (voice AND geist-void/geist-porcelain palettes) is devtools-only: it is a
// developer/technical-SaaS register, not a default. Rationale per pool:
// core/references/prompt-repair-and-content-packs.md section 5.
const GEIST_PALETTES = ['geist-void', 'geist-porcelain'];
// v19.1 taste guard (workspace/dashboard only; --allow-chartreuse lifts it).
const CHARTREUSE_PALETTES = ['ink-citron', 'olive-travertine'];
const CHARTREUSE_BAND = [90, 130];
const allowChartreuse = has('allow-chartreuse');

const SURFACES = {
  // Authenticated app surfaces: L8 is the ONLY workspace archetype (matrix
  // section 1); Tier-0-compatible voices only (no serif/editorial/
  // expressive, no Geist unless the product is devtools — then use
  // --surface devtools).
  workspace: { archetypes: ['L8'], voices: ['Swiss Precision', 'Industrial Technical', 'Approachable Consumer'], curatedPolarity: null, bespokeDarkChance: 0.5, banPalettes: [...GEIST_PALETTES, ...CHARTREUSE_PALETTES] },
  dashboard: { archetypes: ['L8'], voices: ['Swiss Precision', 'Industrial Technical', 'Approachable Consumer'], curatedPolarity: null, bespokeDarkChance: 0.5, banPalettes: [...GEIST_PALETTES, ...CHARTREUSE_PALETTES] },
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
};
const SURFACE_ALIASES = {
  app: 'workspace', 'saas-workspace': 'workspace', 'authenticated-workspace': 'workspace', admin: 'dashboard', analytics: 'dashboard', console: 'dashboard',
  marketing: 'landing', homepage: 'landing', 'saas-landing': 'landing', 'product-landing': 'landing', launch: 'landing', waitlist: 'landing',
  shop: 'commerce', store: 'commerce', catalog: 'commerce', catalogue: 'commerce', ecommerce: 'commerce', 'e-commerce': 'commerce', marketplace: 'commerce', pdp: 'commerce',
  local: 'local-business', 'small-business': 'local-business', restaurant: 'local-business', cafe: 'local-business', clinic: 'local-business', salon: 'local-business', bakery: 'local-business',
  profile: 'portfolio', personal: 'portfolio', 'personal-site': 'portfolio',
  'dev-tools': 'devtools', 'developer-tools': 'devtools', 'technical-saas': 'devtools', infra: 'devtools', infrastructure: 'devtools', observability: 'devtools', 'ai-infra': 'devtools',
  blog: 'editorial', docs: 'editorial', documentation: 'editorial', magazine: 'editorial', publication: 'editorial', changelog: 'editorial',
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
const POOL = surface ? SURFACES[surface] : null;
const tasteBanned = (surface === 'workspace' || surface === 'dashboard') && !allowChartreuse;

if (has('preserve')) {
  console.log(JSON.stringify({ source: 'preservation', preservationMode: true, note: 'Homepage-Preservation Mode: the roll is bypassed — the frozen homepage dictates the tuple and tokens.' }, null, 2));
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
// v19.1 L8 skeleton axis: anti-repeated inside the same diversity window.
const SKELETONS = ['queue-table', 'timeline-rooms', 'kanban-board', 'calendar-strip', 'split-inspector'];
// Exclusion capped at the 4 most recent skeletons: with 5 skeletons and a
// diversity window that can grow to 7, excluding the whole window could
// leave no legal draw. Anti-repeat therefore covers min(window, 4).
const recentSkeletons = new Set((hist.builds || []).map((b) => b.dashboardSkeleton || b.skeleton).filter(Boolean).slice(-Math.min(WINDOW, SKELETONS.length - 1)));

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
const EFF_ARCHETYPES = POOL ? POOL.archetypes : ARCHETYPES;
const EFF_VOICES = POOL ? POOL.voices : VOICES;
const EFF_CURATED = POOL
  ? CURATED.filter(([name, , polarity]) => (!POOL.banPalettes.includes(name) || (allowChartreuse && CHARTREUSE_PALETTES.includes(name))) && (!POOL.curatedPolarity || polarity === POOL.curatedPolarity))
  : CURATED;
const BESPOKE_DARK_CHANCE = POOL ? POOL.bespokeDarkChance : 0.5;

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
function bespokePrimary(hue) {
  const light = solvePrimary(0.58, 0.15, hue);
  const dark = solvePrimary(0.70, 0.13, hue);
  return {
    light: 'oklch(' + light.L + ' 0.15 ' + hue + ')',
    dark: 'oklch(' + dark.L + ' 0.13 ' + hue + ')',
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

function drawPalette() {
  if (rnd() < 0.5) { // curated half
    const [name, hue, polarity] = pick(EFF_CURATED);
    return { palette: name, hue, hueFamily: bucketOf(hue), polarity, bespoke: false };
  }
  // bespoke half: any hue through the seed-hue derivation
  let hue = Math.floor(rnd() * 360);
  if (!allowPurple && hue >= PURPLE[0] && hue <= PURPLE[1]) hue = (hue + 60) % 360; // shift out of the banned band deterministically
  if (tasteBanned && hue >= CHARTREUSE_BAND[0] && hue <= CHARTREUSE_BAND[1]) hue = (hue + 60) % 360; // v19.1: muddy chartreuse -> green/emerald band
  return { palette: 'bespoke-' + hue, hue, hueFamily: bucketOf(hue), polarity: rnd() < 1 - BESPOKE_DARK_CHANCE ? 'light' : 'dark', bespoke: true };
}
function drawSkeleton(blockedSkeletons) {
  const free = SKELETONS.filter((sk) => !blockedSkeletons.has(sk));
  return pick(free.length ? free : SKELETONS);
}
function drawTuple(blockedSkeletons) {
  const p = drawPalette();
  const layoutArchetype = pick(EFF_ARCHETYPES);
  return { layoutArchetype, ...(layoutArchetype === 'L8' ? { dashboardSkeleton: drawSkeleton(blockedSkeletons || recentSkeletons) } : {}), palette: p.palette, hue: p.hue, hueFamily: p.hueFamily, polarity: p.polarity, bespoke: p.bespoke, typographyVoice: pick(EFF_VOICES) };
}
function rollOne(extraExcluded, extraSkeletons) {
  const blocked = new Set([...excluded, ...(extraExcluded || [])]);
  const blockedSkeletons = new Set([...recentSkeletons, ...(extraSkeletons || [])]);
  for (let i = 0; i < 500; i++) { const t = drawTuple(blockedSkeletons); if (!blocked.has(key(t))) return t; }
  // Deterministic fallback: scan archetype x curated x voice (within the
  // effective surface pool) for any free tuple.
  for (const a of EFF_ARCHETYPES) for (const [name, hue, polarity] of EFF_CURATED) for (const v of EFF_VOICES) {
    const t = { layoutArchetype: a, ...(a === 'L8' ? { dashboardSkeleton: drawSkeleton(blockedSkeletons) } : {}), palette: name, hue, hueFamily: bucketOf(hue), polarity, bespoke: false, typographyVoice: v };
    if (!blocked.has(key(t))) return t;
  }
  throw new Error('roll-brief: no tuple available outside the exclusion window');
}

// ---------- Stage 1 brief-stage check (v19.1) ----------
// node scripts/roll-brief.mjs --check-brief design-brief.json [--memory-dir <path>]
// Exit 1 when the brief repeats a recent tuple or L8 skeleton inside the
// diversity window — sameness caught BEFORE building, not only in verify.
if (has('check-brief')) {
  const path = opt('check-brief');
  let brief;
  try { brief = JSON.parse(readFileSync(path, 'utf8')); } catch { console.error('roll-brief --check-brief: cannot read/parse ' + path); process.exit(2); }
  const problems = [];
  if (brief.layoutArchetype && brief.hueFamily && brief.typographyVoice && excluded.has(key(brief)))
    problems.push('tuple ' + key(brief) + ' repeats a build inside the diversity window (' + WINDOW + ')');
  const sk = brief.dashboardSkeleton || brief.skeleton;
  if (brief.layoutArchetype === 'L8' && !sk)
    problems.push('L8 brief has no dashboardSkeleton — roll one (queue-table / timeline-rooms / kanban-board / calendar-strip / split-inspector), do not default to sidebar+cards+chart+table');
  if (sk && recentSkeletons.has(sk) && brief.source !== 'override' && !brief.preservationMode)
    problems.push('dashboardSkeleton "' + sk + '" repeats a build inside the diversity window (' + WINDOW + ') — re-roll the skeleton axis');
  const briefSurface = surface || brief.surface;
  const briefTasteBanned = (briefSurface === 'workspace' || briefSurface === 'dashboard') && !allowChartreuse;
  if (briefTasteBanned && brief.source !== 'override' && !brief.preservationMode) {
    if (CHARTREUSE_PALETTES.includes(brief.palette)) problems.push('palette "' + brief.palette + '" is taste-banned on ' + briefSurface + ' (v19.1; --allow-chartreuse or written override to keep)');
    const h = brief.hue ?? brief.seedHue;
    if (typeof h === 'number' && h >= CHARTREUSE_BAND[0] && h <= CHARTREUSE_BAND[1]) problems.push('hue ' + h + ' is in the muddy chartreuse band 90-130, taste-banned on ' + briefSurface + ' (v19.1)');
  }
  if (problems.length) { console.error('BRIEF CHECK FAILED (Stage 1 diversity gate):\n  - ' + problems.join('\n  - ')); process.exit(1); }
  console.log('brief check PASS: no tuple/skeleton repeat inside diversity window (' + WINDOW + ')' + (sk ? ', skeleton=' + sk : ''));
  process.exit(0);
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
    layoutArchetype: opt('layout', 'L1'), palette: opt('palette', 'bespoke'),
    hueFamily: opt('hue-family', bucketOf(hue)), typographyVoice: opt('voice', VOICES[0]),
    ...(opt('skeleton') ? { dashboardSkeleton: opt('skeleton') } : {}),
    source: 'override', overrideReason: reason,
  };
  if (hue !== null) { out.hue = hue; out.primary = bespokePrimary(hue); }
  console.log(JSON.stringify(out, null, 2));
  process.exit(0);
}

// ---------- the roll ----------
const variants = Math.max(1, Number(opt('variants', '1')) || 1);
const taken = [];
const takenSkeletons = [];
const out = [];
for (let i = 0; i < variants; i++) {
  const t = rollOne(taken, takenSkeletons);
  taken.push(key(t));
  if (t.dashboardSkeleton) takenSkeletons.push(t.dashboardSkeleton);
  out.push({
    ...(surface ? { surface } : {}),
    layoutArchetype: t.layoutArchetype, ...(t.dashboardSkeleton ? { dashboardSkeleton: t.dashboardSkeleton } : {}), palette: t.palette,
    ...(t.hue !== null && t.hue !== undefined ? { hue: t.hue } : {}),
    ...(t.bespoke ? { seedHue: t.hue, bespoke: true, primary: bespokePrimary(t.hue) } : {}),
    hueFamily: t.hueFamily, polarity: t.polarity, typographyVoice: t.typographyVoice,
    source: 'roll', seed: SEED,
  });
}
console.log(JSON.stringify(variants === 1 ? out[0] : out, null, 2));
