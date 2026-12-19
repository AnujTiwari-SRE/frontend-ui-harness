// lib/palette-scoring.mjs — v20.6.1 AI palette decision scoring.
//
// Deterministic, seeded-by-construction scoring for palette candidates.
// The AI (brief author) picks among >=6 generated candidates and authors
// the rationale; this module is the measured half: given a candidate's
// resolved role colours (both polarities), its typography pairing and the
// decision context (character, surface, business theme, audience, mood,
// content/locality, brand colours, recent builds), it recomputes the same
// subscores in roll-brief (generation), enhance-brief (validator) and
// check-palettes (gates). No derivation lives here (apply-brief owns that,
// and imports palette-character — a cycle); candidates arrive resolved.
//
// Design law carried from v20.6: character is a constraint first (judge
// failures are penalised hard and generation never emits them), loudness
// is never a ranking by itself (chroma is scored against the character's
// floor/cap sweet band, so cobalt-gallery can win for expressive and
// nocturne-amber for calm/editorial/luxury), rich-not-dull (below-floor
// richness loses), not loud-everywhere (accent discipline is scored
// against the character accent-area budget). Explicit user colours and
// preservation bypass the ranking with a recorded reason (validator side).

import { parseOklch, hexToOklch, contrastRatio, deltaEOK } from './color.mjs';
import {
  loadPaletteRegistry, judgePalette, bucketOf, normHue, inBands, loudnessOf,
} from './palette-character.mjs';

export const PALETTE_DECISION_VERSION = 1;
// Chosen-candidate floor: below this the validator rejects the decision
// (calibrated on the preset x character matrix + 432-roll sample; see
// docs/palette-scoring.md). Top-of-8 chosen scores land ~78-92.
export const PALETTE_SCORE_FLOOR = 68;
export const MIN_CANDIDATES = 6;
// Candidates within this many points of the top score are measured
// equals (subscore precision does not justify false certainty); the
// roll picks among them by seed and records the tie-break, the
// validator accepts any recorded tie-break choice. Variety among
// equals, never a worse palette by more than the epsilon.
export const TIE_EPSILON = 2.0;

// Weights sum to 100 with brand colours present; without brand colours
// brand_fit is renormalised out (effective weights recorded in the brief).
export const SCORE_WEIGHTS = {
  character_fit: 22,
  audience_mood: 12,
  content_locality: 7,
  brand_fit: 9,
  harmony: 12,
  contrast_aa: 11,
  accent_discipline: 7,
  anti_repetition: 5,
  pair_quality: 7,
  typography_fit: 8,
};

const clamp = (v, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
const r1 = (v) => Math.round(v * 10) / 10;
export const hueDist = (a, b) => {
  const d = Math.abs(normHue(a) - normHue(b)) % 360;
  return d > 180 ? 360 - d : d;
};
const asOklch = (v) => {
  if (!v) return null;
  if (typeof v === 'string') return parseOklch(v) || hexToOklch(v);
  if (typeof v === 'object' && Number.isFinite(v.c) && Number.isFinite(v.h)) {
    return { l: v.l ?? 0.55, c: v.c, h: normHue(v.h) };
  }
  return null;
};
export const warmthOfHue = (h) => {
  const x = normHue(h);
  if (x <= 95 || x >= 330) return 'warm';
  if (x >= 140 && x <= 290) return 'cool';
  return 'transitional';
};
export function neutralTemperature(bg) {
  const b = asOklch(bg);
  if (!b || b.c < 0.004) return 'neutral';
  return warmthOfHue(b.h);
}

// ---------- context preference tables (deterministic keyword rules) ----------
// Audience/mood words map to temperature / chroma / polarity preferences.
// Unknown words are neutral (no penalty, recorded as unmatched by caller).
const MOOD_RULES = [
  { re: /\b(kid|kids|child|children|family|families|playful|fun|joyful)\b/, temp: 'warm', chroma: 'high', polarity: 'light' },
  { re: /\b(elderly|senior|seniors|older|accessible|accessibility)\b/, temp: 'warm', chroma: 'mid', polarity: 'light' },
  { re: /\b(executive|finance|financial|banking|serious|trust|trusted|professional|corporate)\b/, temp: 'cool', chroma: 'low-mid', polarity: null },
  { re: /\b(calm|serene|peaceful)\b/, temp: 'any', chroma: 'low-mid', polarity: null },
  { re: /\b(developer|developers|engineer|engineering|technical|devtool|devtools|infra|console|ops)\b/, temp: 'cool', chroma: 'mid', polarity: 'dark' },
  { re: /\b(luxury|luxurious|premium|elegant|refined|heritage)\b/, temp: 'warm', chroma: 'low-mid', polarity: null },
  { re: /\b(warm|welcoming|cozy|cosy|friendly|homely|inviting)\b/, temp: 'warm', chroma: 'mid', polarity: 'light' },
  { re: /\b(bold|energetic|vivid|exciting|electric|loud|daring)\b/, temp: 'any', chroma: 'high', polarity: null },
  { re: /\b(clinical|clean|medical|health|care|hygienic)\b/, temp: 'cool', chroma: 'low-mid', polarity: 'light' },
  { re: /\b(romantic|soft|gentle|dreamy|tender)\b/, temp: 'warm', chroma: 'mid', polarity: 'light' },
  { re: /\b(minimal|quiet|restrained|understated|muted)\b/, temp: 'any', chroma: 'low', polarity: null },
  { re: /\b(night|nocturne|evening|after-dark|midnight)\b/, temp: 'any', chroma: 'mid', polarity: 'dark' },
  { re: /\b(bright|sunny|fresh|airy|daylight)\b/, temp: 'any', chroma: 'mid', polarity: 'light' },
];
const CHROMA_TARGETS = { low: [0.05, 0.1], 'low-mid': [0.08, 0.13], mid: [0.1, 0.16], high: [0.14, 0.24] };

const CONTENT_RULES = [
  { re: /\b(coastal|ocean|sea|beach|marine|harbour|harbor|island|surf)\b/, bands: [[170, 260]], accentBands: [[55, 95]] },
  { re: /\b(desert|sand|dune|arid|canyon)\b/, bands: [[25, 85]], accentBands: [[160, 220]] },
  { re: /\b(forest|woodland|garden|botanical|leaf|jungle|meadow)\b/, bands: [[110, 175]], accentBands: [[30, 80]] },
  { re: /\b(mountain|alpine|peak|glacier|snow)\b/, bands: [[190, 265]], accentBands: [[35, 80]] },
  { re: /\b(urban|city|metro|industrial|concrete|street)\b/, bands: [[195, 270]], accentBands: [[20, 60]] },
  { re: /\b(tropical|lagoon|palm)\b/, bands: [[130, 195]], accentBands: [[10, 50]] },
  { re: /\b(nordic|scandinavian|arctic)\b/, bands: [[200, 265]], accentBands: [[60, 95]], light: true, lowChroma: true },
  { re: /\b(mediterranean|aegean|riviera)\b/, bands: [[210, 268]], accentBands: [[22, 52]] },
  { re: /\b(coffee|cafe|bakery|food|restaurant|kitchen|spice|tea)\b/, bands: [[22, 82]], accentBands: [[110, 165]] },
  { re: /\b(spa|wellness|yoga|meditation|retreat)\b/, bands: [[125, 205]], accentBands: [[55, 90]] },
  { re: /\b(tech|software|data|ai|cloud|platform|api)\b/, bands: [[185, 272]], accentBands: [[140, 175]] },
  { re: /\b(sport|fitness|gym|athletic|esports|gaming|game)\b/, bands: [[0, 360]], accentBands: [], dark: true, highChroma: true },
  { re: /\b(music|nightlife|club|concert|festival)\b/, bands: [[0, 360]], accentBands: [], dark: true, highChroma: true },
  { re: /\b(fashion|beauty|salon|bridal|jewellery|jewelry)\b/, bands: [[0, 360]], accentBands: [], neutralLead: true },
];

// Character -> typography voice preference (first = best fit).
export const CHARACTER_VOICES = {
  'calm-professional': ['Swiss Precision', 'Industrial Technical', 'Approachable Consumer', 'Geist Precision'],
  'clean-clinical': ['Approachable Consumer', 'Swiss Precision'],
  'warm-local': ['Warm Craft Serif', 'Editorial Magazine', 'Approachable Consumer'],
  'expressive-portfolio': ['Expressive Modern', 'Editorial Magazine', 'Swiss Precision'],
  'bold-game': ['Expressive Modern', 'Industrial Technical'],
  'editorial': ['Editorial Magazine', 'Warm Craft Serif', 'Swiss Precision'],
  'commerce-trust': ['Approachable Consumer', 'Swiss Precision', 'Editorial Magazine', 'Expressive Modern'],
  'playful-consumer': ['Approachable Consumer', 'Expressive Modern'],
  'luxury': ['Editorial Magazine', 'Warm Craft Serif', 'Swiss Precision'],
  'kids-education': ['Approachable Consumer', 'Expressive Modern'],
  'finance-trust': ['Swiss Precision', 'Approachable Consumer', 'Editorial Magazine'],
};
const SERIF_DISPLAY = /fraunces|playfair|serif|newsreader|lora|instrument serif/i;
const GROTESK_DISPLAY = /grotesk|archivo|sora|bricolage|geist|space/i;

// ---------- candidate normalisation ----------
// Accepts the recorded brief shape (roles as oklch strings per polarity)
// and the internal generation shape (oklch objects). Returns null when
// the candidate cannot be measured (missing primary/background).
export function normaliseCandidate(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const roles = {};
  for (const pol of ['light', 'dark']) {
    const src = raw.roles?.[pol] || {};
    roles[pol] = {
      primary: asOklch(src.primary),
      primary_foreground: asOklch(src.primary_foreground ?? src.primaryForeground),
      secondary: asOklch(src.secondary),
      accent: asOklch(src.accent),
      accent_foreground: asOklch(src.accent_foreground ?? src.accentForeground),
      background: asOklch(src.background),
      surface: asOklch(src.surface),
      foreground: asOklch(src.foreground),
      muted_foreground: asOklch(src.muted_foreground ?? src.mutedForeground),
    };
  }
  const polarity = raw.polarity === 'dark' ? 'dark' : 'light';
  const lead = roles[polarity];
  if (!lead.primary || !lead.background) return null;
  return {
    id: raw.id || raw.palette || null,
    kind: raw.kind || (String(raw.palette || '').startsWith('bespoke') ? 'bespoke' : 'preset'),
    palette: raw.palette || raw.id || null,
    hue: Number.isFinite(raw.hue) ? raw.hue : (lead.primary.c >= 0.03 ? Math.round(lead.primary.h) : null),
    polarity,
    roles,
    neutral: raw.neutral || null,
    harmony: raw.harmony || null,
    combination: raw.combination || null,
    typography: raw.typography || null,
  };
}

export function resolveContext(raw = {}, { registry = null } = {}) {
  const reg = registry || loadPaletteRegistry();
  const charId = typeof raw.character === 'string' ? raw.character
    : (raw.character?.class ?? raw.character?.id ?? null);
  const character = charId ? (reg?.byId.get(String(charId).toLowerCase()) || null) : null;
  const brand = (raw.brand_colours || raw.brand_colors || raw.brandColours || [])
    .map(asOklch).filter(Boolean);
  return {
    character,
    character_id: character?.id || charId || null,
    surface: raw.surface || null,
    business_theme: raw.business_theme || raw.businessTheme || null,
    hue_families: raw.hue_families || raw.hueFamilies || null,
    avoid_families: raw.avoid_families || raw.avoidFamilies || null,
    light_lean: raw.light_lean || raw.lightLean || null,
    audience: raw.audience || null,
    mood: raw.mood || null,
    content: raw.content || null,
    locality: raw.locality || null,
    brand_colours: brand,
    recent: Array.isArray(raw.recent) ? raw.recent : (Array.isArray(raw.recent_palettes) ? raw.recent_palettes : []),
  };
}

export function effectiveWeights(context) {
  const w = { ...SCORE_WEIGHTS };
  if (!context.brand_colours?.length) {
    const rest = 100 - w.brand_fit;
    delete w.brand_fit;
    for (const k of Object.keys(w)) w[k] = Math.round((w[k] / rest) * 1000) / 10;
    // fix rounding drift on the largest weight
    const sum = Object.values(w).reduce((a, b) => a + b, 0);
    w.character_fit = Math.round((w.character_fit + (100 - sum)) * 10) / 10;
  }
  return w;
}

// ---------- subscores ----------
function bandMargin(hue, bands) {
  // degrees from hue to the nearest point outside the preferred union
  let best = 0;
  for (const [a, b] of bands) {
    if (hue >= a && hue <= b) best = Math.max(best, Math.min(hue - a, b - hue, 45));
  }
  return best;
}

function characterFit(cand, ctx) {
  const lead = cand.roles[cand.polarity];
  const p = lead.primary;
  const ch = ctx.character;
  if (!ch) {
    const rich = Math.max(p.c, lead.accent?.c || 0);
    let s = rich < 0.05 ? 58 : rich <= 0.19 ? 84 : 84 - (rich - 0.19) * 220;
    if (p.c >= 0.03 && p.h >= 255 && p.h <= 295) s -= 14; // legacy purple caution
    return clamp(s);
  }
  const judged = judgePalette(ch, {
    primary: p, accent: lead.accent, background: lead.background,
    polarity: cand.polarity, bespoke: cand.kind !== 'preset',
  });
  let penalty = 0;
  for (const reason of judged.reasons) {
    if (/avoid band|outside/.test(reason)) penalty += 38;
    else if (/> cap/.test(reason)) penalty += 30;
    else if (/below floor|dull/.test(reason)) penalty += 26;
    else penalty += 12;
  }
  // Chroma sweet band inside [floor, cap]: rich, not maxed-out loud.
  const floor = ch.richness.chromaFloor;
  const cap = ch.chromaCap.primary;
  let chromaScore;
  if (p.c < 0.03) {
    const acc = lead.accent?.c || 0;
    if (acc >= floor) chromaScore = 80; // neutral lead, calibrated accent
    else {
      // Monochrome system: deliberate for instrument characters, dull
      // for expressive ones (richness floor applies to the system).
      const monoFit = {
        'calm-professional': 76, 'clean-clinical': 74, 'finance-trust': 74,
        'editorial': 72, 'commerce-trust': 64, 'luxury': 62, 'warm-local': 58,
        'playful-consumer': 46, 'kids-education': 44,
        'expressive-portfolio': 42, 'bold-game': 40,
      };
      chromaScore = monoFit[ch.id] ?? 58;
    }
  } else {
    const r = cap > floor ? (p.c - floor) / (cap - floor) : 0.5;
    chromaScore = r < 0 ? 70 + r * 120 : r <= 0.35 ? 86 + r * 34
      : r <= 0.8 ? 98 : r <= 1 ? 98 - (r - 0.8) * 55 : Math.max(30, 87 - (r - 1) * 260);
  }
  // Hue centrality inside preferred bands.
  let hueScore = 92;
  if (p.c >= 0.03) {
    const margin = bandMargin(p.h, ch.hueBands.preferred);
    hueScore = inBands(p.h, ch.hueBands.preferred) ? 82 + Math.min(16, margin * 0.7) : 34;
    if (inBands(p.h, ch.hueBands.avoid)) hueScore = 18;
  }
  // Polarity lean: character darkChance, adjusted by business lightLean.
  let pDark = ch.darkChance ?? 0.5;
  if (ctx.light_lean === 'light') pDark = Math.min(pDark, 0.18);
  if (ctx.light_lean === 'dark') pDark = Math.max(pDark, 0.72);
  const fit = cand.polarity === 'dark' ? pDark : 1 - pDark;
  const polarityScore = 100 * (0.55 + 0.45 * fit); // lean, not a ban: minority polarity can still win
  let s = 0.42 * chromaScore + 0.28 * hueScore + 0.3 * polarityScore - penalty;
  // Business hue families (theme direction inside the character).
  const fam = bucketOf(p.c < 0.03 ? null : p.h);
  if (ctx.hue_families?.length && p.c >= 0.03 && !ctx.hue_families.includes(fam)
      && !ctx.hue_families.includes('neutral')) s -= 11;
  if (ctx.avoid_families?.includes(fam)) s -= 18;
  return clamp(s);
}

function audienceMood(cand, ctx) {
  const text = [ctx.audience, ctx.mood].filter(Boolean).join(' ').toLowerCase();
  if (!text) return { score: 78, matched: [] };
  const rules = MOOD_RULES.filter((r) => r.re.test(text));
  if (!rules.length) return { score: 78, matched: [] };
  const lead = cand.roles[cand.polarity];
  const p = lead.primary;
  const temp = neutralTemperature(lead.background);
  const primaryTemp = p.c >= 0.03 ? warmthOfHue(p.h) : temp;
  const parts = [];
  for (const rule of rules) {
    if (rule.temp && rule.temp !== 'any') {
      parts.push(primaryTemp === rule.temp || temp === rule.temp ? 94
        : primaryTemp === 'transitional' || temp === 'neutral' ? 76 : 54);
    }
    if (rule.chroma) {
      const [lo, hi] = CHROMA_TARGETS[rule.chroma];
      const rich = Math.max(p.c, lead.accent?.c || 0);
      parts.push(rich >= lo && rich <= hi ? 94
        : rich < lo ? Math.max(45, 94 - (lo - rich) * 420)
        : Math.max(45, 94 - (rich - hi) * 380));
    }
    if (rule.polarity) parts.push(cand.polarity === rule.polarity ? 94 : 52);
  }
  return { score: clamp(parts.reduce((a, b) => a + b, 0) / parts.length), matched: rules.length };
}

function contentLocality(cand, ctx) {
  const text = [ctx.content, ctx.locality].filter(Boolean).join(' ').toLowerCase();
  if (!text) return { score: 76, matched: 0 };
  const rules = CONTENT_RULES.filter((r) => r.re.test(text));
  if (!rules.length) return { score: 76, matched: 0 };
  const lead = cand.roles[cand.polarity];
  const p = lead.primary;
  const parts = [];
  for (const rule of rules) {
    if (rule.neutralLead) {
      parts.push(p.c < 0.06 ? 92 : p.c <= 0.13 ? 80 : 64);
      continue;
    }
    let s;
    if (p.c < 0.03) s = 74;
    else if (inBands(p.h, rule.bands)) s = 95;
    else if (lead.accent && lead.accent.c >= 0.05 && inBands(lead.accent.h, rule.bands)) s = 82;
    else {
      const near = Math.min(...rule.bands.flatMap(([a, b]) => [hueDist(p.h, a), hueDist(p.h, b)]));
      s = Math.max(48, 88 - near * 0.55);
    }
    if (rule.accentBands?.length && lead.accent && lead.accent.c >= 0.05
        && inBands(lead.accent.h, rule.accentBands)) s = Math.min(98, s + 5);
    if (rule.light) s += cand.polarity === 'light' ? 4 : -12;
    if (rule.dark) s += cand.polarity === 'dark' ? 4 : -10;
    if (rule.lowChroma) s += p.c <= 0.11 ? 3 : -8;
    if (rule.highChroma) s += Math.max(p.c, lead.accent?.c || 0) >= 0.13 ? 3 : -8;
    parts.push(clamp(s));
  }
  return { score: clamp(parts.reduce((a, b) => a + b, 0) / parts.length), matched: rules.length };
}

function brandFit(cand, ctx) {
  if (!ctx.brand_colours.length) return null;
  const lead = cand.roles[cand.polarity];
  const p = lead.primary;
  const scores = ctx.brand_colours.map((brand) => {
    if (brand.c < 0.03) return p.c < 0.06 ? 92 : 74; // neutral brand
    const d = hueDist(p.h, brand.h);
    let s = d <= 15 ? 100 : d <= 45 ? 90 - (d - 15) * 0.35
      : d >= 150 ? 84 : Math.max(42, 80 - Math.abs(d - 45) * 0.5);
    if (lead.accent && lead.accent.c >= 0.05 && hueDist(lead.accent.h, brand.h) <= 20) {
      s = Math.max(s, 88);
    }
    s -= Math.min(14, Math.abs(p.c - brand.c) * 55);
    return clamp(s);
  });
  // Lead brand colour dominates; supporting colours count less.
  return clamp(scores[0] * 0.7 + (scores.slice(1).length
    ? (scores.slice(1).reduce((a, b) => a + b, 0) / scores.slice(1).length) * 0.3
    : scores[0] * 0.3));
}

function harmonyScore(cand, ctx) {
  const lead = cand.roles[cand.polarity];
  const p = lead.primary;
  const a = lead.accent;
  const serious = ctx.character?.serious;
  let offsetScore;
  if (!a || a.c < 0.03 || p.c < 0.03) {
    offsetScore = serious ? 89 : 78; // quiet neutral accent: deliberate or dull
  } else {
    const d = hueDist(p.h, a.h);
    offsetScore = d < 12 ? 83 : d <= 50 ? 95 : d <= 75 ? 80 : d < 112 ? 69
      : d <= 132 ? 87 : d <= 165 ? 93 : 90;
    if (d >= 165 && p.c > 0.14 && a.c > 0.14) offsetScore -= 9; // complementary vibration
    if (d >= 75 && d < 112 && serious) offsetScore -= 5;
  }
  const temp = neutralTemperature(lead.background);
  const primaryTemp = p.c >= 0.03 ? warmthOfHue(p.h) : 'neutral';
  let neutralScore;
  if (temp === 'neutral' || primaryTemp === 'neutral') neutralScore = 87;
  else if (temp === primaryTemp) neutralScore = 96;
  else if (cand.neutral?.template === 'counter-tint' || cand.combination) neutralScore = 89;
  else neutralScore = 79;
  // Surface ladder sanity: background -> surface -> foreground spacing.
  let ladder = 88;
  if (lead.surface) {
    const step = Math.abs(lead.surface.l - lead.background.l);
    ladder = step >= 0.012 && step <= 0.09 ? 94 : step < 0.012 ? 74 : 82;
  }
  return clamp(0.55 * offsetScore + 0.3 * neutralScore + 0.15 * ladder);
}

function contrastScore(cand) {
  const pairScores = [];
  let aaFail = false;
  for (const pol of ['light', 'dark']) {
    const r = cand.roles[pol];
    const pairs = [
      [r.foreground, r.background, 7],
      [r.muted_foreground, r.background, 4.5],
      [r.primary_foreground, r.primary, 4.5],
      [r.accent_foreground, r.accent, 4.5],
      [r.primary, r.background, 3],
    ];
    for (const [fg, bg, target] of pairs) {
      if (!fg || !bg) continue;
      const ratio = contrastRatio(fg, bg);
      if (target >= 4.5 && ratio < 4.5) aaFail = true;
      pairScores.push(ratio >= target
        ? 84 + 16 * Math.min(1, (ratio - target) / target)
        : Math.max(8, 84 * (ratio / target) ** 2));
    }
  }
  if (!pairScores.length) return 30;
  const min = Math.min(...pairScores);
  const mean = pairScores.reduce((a, b) => a + b, 0) / pairScores.length;
  return clamp(Math.min(aaFail ? 42 : 100, 0.5 * min + 0.5 * mean));
}

function accentDiscipline(cand, ctx) {
  const lead = cand.roles[cand.polarity];
  const p = lead.primary;
  const a = lead.accent;
  const ch = ctx.character;
  const cap = ch?.chromaCap.accent ?? 0.16;
  const budget = ch?.accentAreaBudgetPct ?? 8;
  if (!a) return 55;
  const ratio = a.c / cap;
  let s = ratio <= 0.3 ? (ch?.serious ? 84 : 68)
    : ratio <= 0.85 ? 95 : ratio <= 1 ? 88 : Math.max(25, 88 - (ratio - 1) * 240);
  if (p.c >= 0.03 && a.c > p.c) s -= ch?.serious ? 16 : 7; // accent out-shouting primary
  const loud = loudnessOf(p, a);
  if (budget <= 5 && loud > 62) s -= (loud - 62) * 0.55;
  if (budget >= 12 && loud < 38 && p.c >= 0.03) s -= 10; // timid for a bold character
  return clamp(s);
}

function antiRepetition(cand, ctx) {
  const recent = ctx.recent || [];
  if (!recent.length) return 84;
  let s = 96;
  for (const prev of recent) {
    const prevPalette = typeof prev === 'string' ? prev : prev?.palette;
    if (prevPalette && cand.palette && prevPalette === cand.palette) s = Math.min(s, 6);
    const prevHue = typeof prev === 'object'
      ? (Number.isFinite(prev.hue) ? prev.hue : asOklch(prev.primary)?.h) : null;
    const lead = cand.roles[cand.polarity];
    if (Number.isFinite(prevHue) && lead.primary.c >= 0.03) {
      const d = hueDist(lead.primary.h, prevHue);
      s = Math.min(s, d < 12 ? 34 : d < 25 ? 58 : d < 45 ? 80 : 96);
    }
    const prevPairing = typeof prev === 'object' ? (prev.pairing_id || prev.font_pairing || prev.fontPairing) : null;
    const prevPairingId = typeof prevPairing === 'object' ? prevPairing?.id : prevPairing;
    if (prevPairingId && cand.typography?.pairing_id === prevPairingId) s -= 14;
  }
  return clamp(s);
}

function pairQuality(cand) {
  const L = cand.roles.light;
  const D = cand.roles.dark;
  if (!L.primary || !D.primary || !L.background || !D.background) return 45;
  let s = 100;
  if (L.background.l < 0.92) s -= (0.92 - L.background.l) * 160;
  if (D.background.l > 0.17) s -= (D.background.l - 0.17) * 220;
  if (L.primary.c >= 0.03 && D.primary.c >= 0.03) {
    const dh = hueDist(L.primary.h, D.primary.h);
    if (dh > 12) s -= Math.min(26, (dh - 12) * 0.8);
    const retention = Math.min(L.primary.c, D.primary.c) / Math.max(L.primary.c, D.primary.c);
    if (retention < 0.55) s -= (0.55 - retention) * 55;
  }
  for (const r of [L, D]) {
    if (r.foreground && contrastRatio(r.foreground, r.background) < 7) s -= 14;
    if (!r.accent || r.accent.c < 0.02) s -= 5;
  }
  // Identity distance between polarities should read as one system.
  const dist = deltaEOK(L.primary, D.primary);
  if (dist > 0.42) s -= 8;
  return clamp(s);
}

function typographyFit(cand, ctx) {
  const t = cand.typography;
  if (!t?.pairing_id) return 62;
  let s = 72;
  const voices = t.voices || (t.voice ? [t.voice] : []);
  const pref = ctx.character ? CHARACTER_VOICES[ctx.character.id] : null;
  if (pref) {
    const rank = Math.min(...voices.map((v) => {
      const i = pref.indexOf(v);
      return i === -1 ? 99 : i;
    }));
    s += rank === 0 ? 16 : rank === 1 ? 12 : rank === 2 ? 8 : rank === 3 ? 4 : -10;
  }
  if (ctx.business_theme && (t.industries || []).includes(ctx.business_theme)) s += 8;
  const display = t.display || '';
  const lead = cand.roles[cand.polarity];
  const temp = lead.primary.c >= 0.03 ? warmthOfHue(lead.primary.h) : neutralTemperature(lead.background);
  if (SERIF_DISPLAY.test(display) && temp === 'warm') s += 5;
  if (GROTESK_DISPLAY.test(display) && temp === 'cool') s += 5;
  if (SERIF_DISPLAY.test(display) && ctx.character?.id === 'bold-game') s -= 9;
  if (SERIF_DISPLAY.test(display) && ctx.character?.id === 'kids-education') s -= 7;
  if (/geist/i.test(display) && ctx.surface !== 'devtools' && ctx.business_theme !== 'devtools-saas') s -= 14;
  return clamp(s);
}

// ---------- main scoring ----------
export function scoreCandidate(rawCand, rawContext, opts = {}) {
  const cand = normaliseCandidate(rawCand);
  if (!cand) return null;
  const ctx = rawContext?.character !== undefined && rawContext?.brand_colours !== undefined
    && !Array.isArray(rawContext.brand_colours?.[0]) && rawContext.recent !== undefined
    && (rawContext.character === null || typeof rawContext.character === 'object')
    ? rawContext : resolveContext(rawContext, opts);
  const am = audienceMood(cand, ctx);
  const cl = contentLocality(cand, ctx);
  const subscores = {
    character_fit: r1(characterFit(cand, ctx)),
    audience_mood: r1(am.score),
    content_locality: r1(cl.score),
    harmony: r1(harmonyScore(cand, ctx)),
    contrast_aa: r1(contrastScore(cand)),
    accent_discipline: r1(accentDiscipline(cand, ctx)),
    anti_repetition: r1(antiRepetition(cand, ctx)),
    pair_quality: r1(pairQuality(cand)),
    typography_fit: r1(typographyFit(cand, ctx)),
  };
  const brand = brandFit(cand, ctx);
  if (brand !== null) subscores.brand_fit = r1(brand);
  const weights = effectiveWeights(ctx);
  let total = 0;
  for (const [k, w] of Object.entries(weights)) total += (subscores[k] ?? 0) * w / 100;
  const lead = cand.roles[cand.polarity];
  const judged = ctx.character
    ? judgePalette(ctx.character, { primary: lead.primary, accent: lead.accent,
        background: lead.background, polarity: cand.polarity, bespoke: cand.kind !== 'preset' })
    : { fit: 'unmeasured', loudness: loudnessOf(lead.primary, lead.accent) };
  return {
    score: r1(total),
    subscores,
    weights,
    fit: judged.fit,
    loudness: judged.loudness,
    context_matched: { audience_mood: am.matched, content_locality: cl.matched },
  };
}

// Rank candidates (already scored or raw) — stable, deterministic tie-break
// by candidate id so recomputation always agrees.
export function rankCandidates(scored) {
  return [...scored].sort((a, b) => (b.score - a.score)
    || String(a.id).localeCompare(String(b.id)));
}

// ---------- rationale quality ----------
// The AI authors the rationale; the validator rejects generic filler.
// A passing rationale names the chosen palette/hue, binds to this subject
// (character / audience / mood / content / locality / subject tokens),
// states a trade-off against a runner-up, and covers the typography
// pairing chosen with the palette.
const GENERIC_RATIONALE = /\b(modern and clean|clean and modern|looks (great|good|nice|professional)|nice colou?rs?|beautiful colou?rs?|vibrant and engaging|eye-catching|stunning|visually appealing|sleek and modern|perfect for (any|every)|works well|great choice|best choice|appealing design|professional look|fresh and modern|bold and beautiful)\b/i;

export function checkRationale(text, { chosen = null, runnerUps = [], context = {}, subjectTokens = [] } = {}) {
  const reasons = [];
  const t = typeof text === 'string' ? text.trim() : '';
  if (t.length < 160) reasons.push(`rationale must be >=160 chars naming subject, palette and trade-off (got ${t.length})`);
  if (GENERIC_RATIONALE.test(t)) reasons.push('rationale uses a generic stock phrase; name the concrete subject, colour roles and trade-off instead');
  const words = t.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length >= 12 && new Set(words).size <= 5) reasons.push('rationale is low-entropy filler');
  if (/(.)\1{9,}/.test(t)) reasons.push('rationale is low-entropy filler (repeated characters)');
  const low = t.toLowerCase();
  const chosenNames = [chosen?.palette, chosen?.id,
    chosen?.hue !== null && chosen?.hue !== undefined ? bucketOf(chosen.hue) : null,
    chosen?.roles ? bucketOf(normaliseCandidate(chosen)?.roles[chosen.polarity || 'light']?.primary?.h) : null,
  ].filter(Boolean).map((x) => String(x).toLowerCase());
  if (chosenNames.length && !chosenNames.some((n) => low.includes(n.replace(/-/g, ' ')) || low.includes(n))) {
    reasons.push('rationale does not name the chosen palette or its hue family');
  }
  const bindTokens = [
    context.character_id, context.character?.id, context.surface, context.business_theme,
    ...String(context.audience || '').toLowerCase().split(/[^a-z0-9]+/),
    ...String(context.mood || '').toLowerCase().split(/[^a-z0-9]+/),
    ...String(context.content || '').toLowerCase().split(/[^a-z0-9]+/),
    ...String(context.locality || '').toLowerCase().split(/[^a-z0-9]+/),
    ...subjectTokens,
  ].filter((x) => typeof x === 'string' && x.length >= 4);
  const hits = [...new Set(bindTokens.map((x) => x.toLowerCase()))]
    .filter((tok) => low.includes(tok) || low.includes(tok.replace(/-/g, ' ')));
  if (hits.length < 2) {
    reasons.push(`rationale binds to this subject with ${hits.length} token(s) (floor 2: character/audience/mood/content/locality/subject)`);
  }
  const runnerNames = runnerUps.flatMap((r) => [r?.palette, r?.id].filter(Boolean))
    .map((x) => String(x).toLowerCase());
  const hasTradeoff = /\b(over|instead of|rather than|runner-up|runner up|rejected|passed on|beat|beats|won against|chose .{0,40} because)\b/i.test(t)
    && (runnerNames.some((n) => low.includes(n) || low.includes(n.replace(/-/g, ' ')))
      || /\b(runner-up|runner up|alternative|other candidate)\b/i.test(t));
  if (!hasTradeoff) reasons.push('rationale states no trade-off against a named runner-up candidate');
  const pairingNames = [chosen?.typography?.pairing_id, chosen?.typography?.display,
    chosen?.typography?.body].filter(Boolean).map((x) => String(x).toLowerCase());
  if (pairingNames.length && !pairingNames.some((n) => low.includes(n) || low.includes(n.replace(/-/g, ' ')))) {
    reasons.push('rationale does not cover the typography pairing chosen with the palette');
  }
  return { ok: reasons.length === 0, reasons, subject_token_hits: hits.length };
}
