// lib/palette-character.mjs — v20.6 character as CONSTRAINT around the v18 roll.
//
// Root cause fixed here: v20.1 removed character entirely, so surface pools
// constrained polarity only and bespoke generation was one fixed formula
// (fixed chroma, fixed H+40 harmony, +60 purple shift manufacturing
// magenta/rose). Character returns as an eligibility filter: classify first,
// filter/generate only inside the character, then choose UNIFORMLY inside the
// eligible set. Loudness is a diagnostic only — it never ranks or selects
// (cobalt-gallery is the loudest preset and was right for the watch page).
//
// Single source used by roll-brief, enhance-brief, apply-brief,
// check-palettes and verify. The API validator mirrors judgePalette against
// the same registry data (it never imports kit scripts by design).

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseOklch, hexToOklch, gamutMapOklch } from './color.mjs';

const KIT_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const HUE_BUCKETS = ['red', 'orange', 'amber', 'chartreuse', 'green', 'emerald', 'cyan', 'azure', 'blue', 'violet', 'magenta', 'rose'];
export const PALETTE_FAMILIES = [...HUE_BUCKETS, 'neutral'];
export const bucketOf = (hue) => hue === null || hue === undefined ? 'neutral'
  : HUE_BUCKETS[Math.floor((((hue % 360) + 360) % 360) / 30)];
export const normHue = (h) => ((h % 360) + 360) % 360;
export const inBands = (h, bands = []) => bands.some(([a, b]) => (b >= 360 ? normHue(h) >= a : normHue(h) >= a && normHue(h) <= b));

let cached = null;
export function loadPaletteRegistry(path) {
  if (!path && cached) return cached;
  const p = path || join(KIT_ROOT, 'core', 'palette-characters.json');
  if (!existsSync(p)) return null;
  const reg = JSON.parse(readFileSync(p, 'utf8'));
  reg.byId = new Map((reg.characters || []).map((c) => [c.id, c]));
  if (!path) cached = reg;
  return reg;
}

// Classification precedence: explicit character > business theme character >
// surface+intent. Devtools split: console/dashboard intent is calm-serious;
// marketing/landing intent may be expressive (the watch context, where
// cobalt-gallery belongs). No surface/business/character -> null (legacy).
export function classifyCharacter({ explicit = null, businessTheme = null, surface = null, intent = null, registry = null } = {}) {
  const reg = registry || loadPaletteRegistry();
  if (!reg) return null;
  const get = (id, source) => {
    const c = reg.byId.get(String(id || '').trim().toLowerCase());
    return c ? { class: c.id, source, character: c } : { class: null, source, unknown: String(id) };
  };
  if (explicit) return get(explicit, 'explicit');
  if (businessTheme?.character) return get(businessTheme.character, 'business-theme');
  if (!surface) return null;
  const it = String(intent || '').toLowerCase();
  if (surface === 'devtools' && /market|landing|homepage|launch|brand/.test(it)) return get('expressive-portfolio', 'surface+intent');
  if (surface === 'landing' && /devtool|developer|infra|technical/.test(it)) return get('expressive-portfolio', 'surface+intent');
  const bySurface = {
    workspace: 'calm-professional', dashboard: 'calm-professional', devtools: 'calm-professional',
    landing: 'playful-consumer', commerce: 'commerce-trust', 'local-business': 'warm-local',
    portfolio: 'expressive-portfolio', editorial: 'editorial', game: 'bold-game',
  };
  return bySurface[surface] ? get(bySurface[surface], 'surface') : null;
}

export const loudnessOf = (primary, accent) =>
  Math.min(100, Math.round((0.7 * (primary?.c || 0) + 0.3 * (accent?.c || 0)) / 0.22 * 100));

// Measured fit. primary/accent/background: {l,c,h} (background optional).
// Returns {fit, loud, dull, reasons[], loudness, accent_budget_pct}.
export function judgePalette(character, { primary, accent, background = null, polarity = null, bespoke = false } = {}) {
  if (!character || !primary) return { fit: 'unmeasured', loud: false, dull: false, reasons: ['no character or no resolved primary'], loudness: null };
  const reasons = [];
  const neutral = primary.c < 0.03;
  if (!neutral && !inBands(primary.h, character.hueBands.preferred)) reasons.push(`primary hue ${Math.round(primary.h)} outside ${character.id} preferred bands`);
  if (!neutral && inBands(primary.h, character.hueBands.avoid)) reasons.push(`primary hue ${Math.round(primary.h)} in ${character.id} avoid band`);
  if (primary.c > character.chromaCap.primary + 1e-9) reasons.push(`primary chroma ${primary.c.toFixed(3)} > cap ${character.chromaCap.primary}`);
  if (accent && accent.c > character.chromaCap.accent + 1e-9) reasons.push(`accent chroma ${accent.c.toFixed(3)} > cap ${character.chromaCap.accent}`);
  if (bespoke && character.serious && accent && accent.c > 0.05 && inBands(accent.h, character.hueBands.avoid)) reasons.push(`accent hue ${Math.round(accent.h)} in ${character.id} avoid band`);
  const richness = Math.max(primary.c, accent?.c || 0);
  const dull = !neutral && richness < character.richness.chromaFloor - 1e-9;
  if (dull) reasons.push(`richness ${richness.toFixed(3)} below floor ${character.richness.chromaFloor} (dull for ${character.id})`);
  if (bespoke && background && polarity) {
    const cap = character.bgChromaCap?.[polarity] ?? (polarity === 'dark' ? 0.016 : 0.012);
    if (background.c > cap + 0.004) reasons.push(`background chroma ${background.c.toFixed(3)} > bespoke cap ${cap}`);
  }
  const loud = reasons.some((r) => /avoid|outside|> cap/.test(r));
  return {
    fit: reasons.length ? 'fail' : 'pass', loud, dull, reasons,
    loudness: loudnessOf(primary, accent),
    accent_budget_pct: character.accentAreaBudgetPct,
    richness_chroma: Math.round(richness * 1000) / 1000,
  };
}

// Eligible curated presets for a character (registry fits, recomputed by
// check-palettes). Geist pair is devtools-only unless allowGeist.
export function eligibleCurated(character, { registry = null, polarity = null, allowGeist = false, hueFamilies = null, avoidFamilies = null } = {}) {
  const reg = registry || loadPaletteRegistry();
  if (!reg || !character) return [];
  return Object.entries(reg.curatedPalettes || {})
    .filter(([name, pal]) => (pal.characterFits || []).includes(character.id))
    .filter(([name]) => allowGeist || !name.startsWith('geist-'))
    .filter(([, pal]) => !polarity || pal.polarity === polarity)
    .filter(([, pal]) => !hueFamilies?.length || pal.primary.c < 0.03 || hueFamilies.includes(bucketOf(pal.primary.h)))
    .filter(([, pal]) => !avoidFamilies?.length || !avoidFamilies.includes(bucketOf(pal.primary.h)))
    .map(([name, pal]) => ({ name, hue: pal.primary.c < 0.03 ? null : pal.primary.h, polarity: pal.polarity, primary: pal.primary, accent: pal.accent }));
}

// Pool floor: >=6 eligible presets per character overall (gate), and when the
// drawn polarity's pool is below 6 the bespoke share rises adaptively so no
// preset can dominate (clinic top-preset <15%); the reason is recorded.
export const POOL_FLOOR = 6;
export function bespokeShareFor(poolSize) {
  if (poolSize >= POOL_FLOOR) return { share: 0.5, reason: null };
  const share = Math.min(0.85, Math.max(0.5, 1 - poolSize / 10));
  return { share: Math.round(share * 100) / 100, reason: `eligible preset pool ${poolSize} below floor ${POOL_FLOOR} for drawn polarity; bespoke share raised to ${Math.round(share * 100)}% so no preset repeats by default` };
}

// Bespoke constraints: hues resampled (rejection) from preferred - avoid,
// intersected with business hue families; purple band 255-295 excluded unless
// the character itself prefers it (expressive/playful/bold/kids) or allowed.
export function bespokeHueAllowed(character, hue, { hueFamilies = null, avoidFamilies = null, allowPurple = false } = {}) {
  const h = normHue(hue);
  if (character) {
    if (!inBands(h, character.hueBands.preferred)) return false;
    if (inBands(h, character.hueBands.avoid)) return false;
  }
  if (!allowPurple && h >= 255 && h <= 295 && character?.serious) return false;
  if (!allowPurple && h >= 255 && h <= 295 && !character) return false;
  const fam = bucketOf(h);
  if (hueFamilies?.length && !hueFamilies.includes(fam) && !hueFamilies.includes('neutral')) return false;
  if (hueFamilies?.length && hueFamilies.includes('neutral') && !hueFamilies.some((f) => f !== 'neutral')) return false; // neutral-only handled as neutral draw
  if (avoidFamilies?.includes(fam)) return false;
  return true;
}

export const HARMONY_OFFSETS = {
  'analogous': [25, 35, 45, -25, -35, -45],
  'split-complementary': [150, 210, -150],
  'complementary': [180],
  'neutral-accent': [0],
};
export const NEUTRAL_TEMPLATES = {
  'same-hue': (h) => h,
  'warm-ivory': () => 75,
  'cool-slate': () => 250,
  'counter-tint': (h) => normHue(h + 180),
};

// Sample bespoke parameters inside the character. rng: () => [0,1).
// Chroma uniform in [floor, cap]; accent <= min(accentCap, 0.8*primary)
// (neutral-accent: near-neutral accent); harmony + neutral template drawn
// from the character's lists; rich combination drawn when compatible.
export function sampleBespokeParams(character, rng, { registry = null } = {}) {
  const reg = registry || loadPaletteRegistry();
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  if (!character) {
    return { chroma: { light: 0.15, dark: 0.13 }, harmony: { template: 'analogous', offset: 40, accentScale: 0.8 },
      neutral: { template: 'same-hue' }, combination: null, character: null };
  }
  const floor = character.richness.chromaFloor;
  const cap = character.chromaCap.primary;
  const sampleC = () => Math.round((floor + rng() * Math.max(0, cap - floor)) * 1000) / 1000;
  const lightC = sampleC();
  const darkC = sampleC();
  const template = pick(character.harmony?.length ? character.harmony : ['analogous']);
  const offset = pick(HARMONY_OFFSETS[template] || [35]);
  const accentScale = template === 'neutral-accent' ? 0.12 : Math.round((0.55 + rng() * 0.25) * 100) / 100; // <=0.8
  const neutralTemplate = pick(character.neutralTemplates?.length ? character.neutralTemplates : ['same-hue']);
  const combos = (reg?.richCombinations || []).filter((c) => (c.characters || []).includes(character.id));
  const combination = combos.length && rng() < 0.35 ? pick(combos) : null;
  return {
    chroma: { light: lightC, dark: darkC },
    harmony: { template, offset, accentScale },
    neutral: { template: neutralTemplate },
    combination: combination ? combination.id : null,
    character: character.id,
  };
}

export function combinationById(id, registry = null) {
  const reg = registry || loadPaletteRegistry();
  return (reg?.richCombinations || []).find((c) => c.id === id) || null;
}

// Resolve a brief's palette to measured colours. Sources, in order:
// palette_resolved {primary,accent,background,polarity}, primary{light,dark}
// strings + accent/background, curated palette id via registry, bespoke
// seedHue via caller-supplied derivation values. Returns null if unresolvable.
export function resolveBriefPalette(brief, { registry = null } = {}) {
  const reg = registry || loadPaletteRegistry();
  const as = (v) => {
    if (!v) return null;
    if (typeof v === 'string') return parseOklch(v) || hexToOklch(v);
    if (typeof v === 'object' && Number.isFinite(v.c) && Number.isFinite(v.h)) return { l: v.l ?? 0.55, c: v.c, h: v.h };
    return null;
  };
  const polarity = brief.polarity || brief.palette_resolved?.polarity || null;
  const r = brief.palette_resolved || brief.resolved_palette || null;
  if (r && as(r.primary)) {
    return { primary: as(r.primary), accent: as(r.accent), background: as(r.background),
      polarity: r.polarity || polarity || 'light', source: 'palette_resolved', bespoke: Boolean(brief.bespoke || brief.seedHue !== undefined) };
  }
  const paletteId = typeof brief.palette === 'string' ? brief.palette : brief.palette?.id;
  if (paletteId && reg?.curatedPalettes?.[paletteId]) {
    const pal = reg.curatedPalettes[paletteId];
    return { primary: pal.primary, accent: pal.accent, background: null,
      polarity: polarity || pal.polarity, source: 'curated-registry', palette: paletteId, bespoke: false };
  }
  const primStr = polarity === 'dark' ? brief.primary?.dark : brief.primary?.light;
  if (as(primStr)) {
    return { primary: as(primStr), accent: as(brief.accent?.[polarity === 'dark' ? 'dark' : 'light'] || brief.accent),
      background: as(brief.background?.[polarity === 'dark' ? 'dark' : 'light'] || brief.background),
      polarity: polarity || 'light', source: 'roll-primary', bespoke: true };
  }
  return null;
}

export function characterFromBrief(brief, { registry = null } = {}) {
  const reg = registry || loadPaletteRegistry();
  const raw = brief?.character ?? brief?.palette_character ?? null;
  const id = (raw && typeof raw === 'object' ? (raw.class ?? raw.id) : raw);
  if (!id) return { class: null, character: null, source: null, unknown: null };
  const c = reg?.byId.get(String(id).trim().toLowerCase());
  return c ? { class: c.id, character: c, source: (raw && typeof raw === 'object' ? raw.source : null) || 'brief', unknown: null }
           : { class: null, character: null, source: null, unknown: String(id) };
}

export const realised = (o) => gamutMapOklch(o);
