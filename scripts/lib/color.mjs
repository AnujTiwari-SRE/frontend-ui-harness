// lib/color.mjs — Frontend UI Harness v18 colour core. Hand-rolled, zero deps.
// OKLCH <-> OKLab <-> linear sRGB (Ottosson matrices), gamut mapping by
// chroma reduction at constant L/H, WCAG 2.2 luminance/contrast, lightness
// solver, Radix-role 12-step scale generator. Shared by extract-brand,
// reroll, compare-variants, coherence (and the a11y contrast gate).
// Self-test: node scripts/lib/color.mjs --self-test
//
// Oklch objects: { l, c, h, alpha? }  l 0..1, c 0..~0.4, h degrees 0..360.

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const normHue = (h) => ((h % 360) + 360) % 360;
const r4 = (v) => Math.round(v * 10000) / 10000;

// ---------- parse / format ----------
export function parseOklch(str) {
  if (typeof str !== 'string') return null;
  const m = str.trim().match(/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+(-?[\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+)(%?)\s*)?\)$/i);
  if (!m) return null;
  let l = parseFloat(m[1]); if (m[2] === '%') l /= 100;
  const c = parseFloat(m[3]);
  const h = normHue(parseFloat(m[4]));
  let alpha = 1;
  if (m[5] !== undefined) { alpha = parseFloat(m[5]); if (m[6] === '%') alpha /= 100; }
  if (![l, c, h, alpha].every(Number.isFinite)) return null;
  return { l: clamp(l, 0, 1), c: Math.max(0, c), h, alpha: clamp(alpha, 0, 1) };
}

export function formatOklch({ l, c, h, alpha }) {
  const base = `oklch(${r4(clamp(l, 0, 1))} ${r4(Math.max(0, c))} ${Math.round(normHue(h) * 10) / 10}`;
  return alpha !== undefined && alpha < 1 ? `${base} / ${r4(alpha)})` : `${base})`;
}

// ---------- OKLCH <-> OKLab <-> linear sRGB ----------
export function oklchToOklab({ l, c, h }) {
  const rad = (h * Math.PI) / 180;
  return { l, a: c * Math.cos(rad), b: c * Math.sin(rad) };
}
export function oklabToOklch({ l, a, b }) {
  return { l, c: Math.hypot(a, b), h: normHue((Math.atan2(b, a) * 180) / Math.PI) };
}

export function oklabToLinearSrgb({ l, a, b }) {
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.2914855480 * b;
  const L = l_ ** 3, M = m_ ** 3, S = s_ ** 3;
  return {
    r: +4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    g: -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    b: -0.0041960863 * L - 0.7034186147 * M + 1.7076147010 * S,
  };
}
export function linearSrgbToOklab({ r, g, b }) {
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
  const l_ = Math.cbrt(l), m_ = Math.cbrt(m), s_ = Math.cbrt(s);
  return {
    l: 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
    a: 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
    b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_,
  };
}

export function oklchToLinearSrgb(oklch) {
  return oklabToLinearSrgb(oklchToOklab(oklch));
}

const inGamut = ({ r, g, b }) => [r, g, b].every((v) => v >= -1e-6 && v <= 1 + 1e-6);

// Reduce chroma at constant L/H until inside sRGB (never clamp channels —
// that shifts hue). Binary search, ~24 iterations.
export function gamutMapOklch({ l, c, h, alpha }) {
  l = clamp(l, 0, 1); c = Math.max(0, c); h = normHue(h);
  if (inGamut(oklchToLinearSrgb({ l, c, h }))) return { l, c, h, ...(alpha !== undefined ? { alpha } : {}) };
  let lo = 0, hi = c;
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklchToLinearSrgb({ l, c: mid, h }))) lo = mid; else hi = mid;
  }
  return { l, c: lo, h, ...(alpha !== undefined ? { alpha } : {}) };
}

// ---------- hex ----------
const srgbToLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const linearToSrgb = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

export function hexToOklch(hex) {
  const m = String(hex).trim().match(/^#?([0-9a-f]{3,8})$/i);
  if (!m) return null;
  let s = m[1];
  if (s.length === 3 || s.length === 4) s = [...s].map((ch) => ch + ch).join('');
  if (s.length !== 6 && s.length !== 8) return null;
  const n = parseInt(s.slice(0, 6), 16);
  const lin = { r: srgbToLinear(((n >> 16) & 255) / 255), g: srgbToLinear(((n >> 8) & 255) / 255), b: srgbToLinear((n & 255) / 255) };
  const out = oklabToOklch(linearSrgbToOklab(lin));
  if (s.length === 8) out.alpha = parseInt(s.slice(6, 8), 16) / 255;
  return out;
}

export function oklchToHex(oklch) {
  const lin = oklchToLinearSrgb(gamutMapOklch(oklch));
  const ch = (v) => Math.round(clamp(linearToSrgb(clamp(v, 0, 1)), 0, 1) * 255).toString(16).padStart(2, '0');
  return `#${ch(lin.r)}${ch(lin.g)}${ch(lin.b)}`;
}

// rgb() string / {r,g,b} 0..255 -> oklch (helper for computed-style census)
export function rgbToOklch(r, g, b) {
  return oklabToOklch(linearSrgbToOklab({ r: srgbToLinear(r / 255), g: srgbToLinear(g / 255), b: srgbToLinear(b / 255) }));
}

// ---------- WCAG contrast ----------
const asOklch = (x) => (typeof x === 'string' ? (parseOklch(x) || hexToOklch(x)) : x);

export function relativeLuminance(oklchObjOrStr) {
  const o = asOklch(oklchObjOrStr);
  if (!o) throw new Error(`relativeLuminance: unparseable colour ${JSON.stringify(oklchObjOrStr)}`);
  const { r, g, b } = oklchToLinearSrgb(gamutMapOklch(o));
  return 0.2126 * clamp(r, 0, 1) + 0.7152 * clamp(g, 0, 1) + 0.0722 * clamp(b, 0, 1);
}

export function contrastRatio(a, b) {
  const la = relativeLuminance(a), lb = relativeLuminance(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

// Adjust L (preserve c/h, gamut-map) until contrast vs bg >= target, moving
// away from bg luminance. Returns the closest such colour to the input;
// if even L=0/1 cannot reach the target, returns that extreme.
export function solveLightness(oklch, bgOklch, targetRatio) {
  const fg = asOklch(oklch), bg = asOklch(bgOklch);
  if (contrastRatio(fg, bg) >= targetRatio) return gamutMapOklch(fg);
  const darken = relativeLuminance(bg) > relativeLuminance(fg)
    || (relativeLuminance(bg) >= 0.18 && relativeLuminance(fg) >= relativeLuminance(bg));
  // Direction: if bg is light, fg must go darker; if bg dark, fg lighter.
  // (Equal-luminance case: pick by bg lightness.)
  const goDark = relativeLuminance(bg) > 0.18 ? true : darken && relativeLuminance(bg) > relativeLuminance(fg);
  let lo = goDark ? 0 : fg.l;      // lo = candidate end that may pass
  let hi = goDark ? fg.l : 1;      // hi = start end (fails)
  const at = (l) => gamutMapOklch({ l, c: fg.c, h: fg.h });
  const extreme = at(goDark ? 0 : 1);
  if (contrastRatio(extreme, bg) < targetRatio) return extreme;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (contrastRatio(at(mid), bg) >= targetRatio) { if (goDark) lo = mid; else hi = mid; }
    else { if (goDark) hi = mid; else lo = mid; }
  }
  // Nudge 0.002 past the boundary so 4-decimal formatting can't round
  // the result back under the target.
  return at(clamp((goDark ? lo : hi) + (goDark ? -0.002 : 0.002), 0, 1));
}

// ---------- ΔE (Euclidean in OKLab) ----------
export function deltaEOK(a, b) {
  const A = oklchToOklab(asOklch(a)), B = oklchToOklab(asOklch(b));
  return Math.hypot(A.l - B.l, A.a - B.a, A.b - B.b);
}

// ---------- 12-step scale (Radix roles) ----------
// 1-2 bg, 3-5 component bg (rest/hover/pressed), 6-8 borders,
// 9-10 solid + hover (purest), 11-12 low/high-contrast text.
// Dark is its own curve, not an inversion: bg lifted off pure black,
// solid step lifted so it reads on dark, text steps near-white.
const CURVES = {
  light: {
    L: [0.993, 0.978, 0.951, 0.922, 0.889, 0.849, 0.795, 0.722, 0.640, 0.600, 0.520, 0.320],
    share: [0.06, 0.12, 0.22, 0.32, 0.42, 0.52, 0.64, 0.80, 1, 1, 0.90, 0.55],
  },
  dark: {
    L: [0.145, 0.175, 0.215, 0.245, 0.275, 0.325, 0.385, 0.460, 0.620, 0.675, 0.790, 0.935],
    share: [0.08, 0.12, 0.20, 0.28, 0.36, 0.46, 0.58, 0.74, 1, 1, 0.82, 0.32],
  },
};

export function generateScale(seedOklch, mode = 'light') {
  const seed = asOklch(seedOklch);
  if (!seed) throw new Error('generateScale: unparseable seed');
  const curve = CURVES[mode] || CURVES.light;
  // Nudge the solid steps toward the seed's own lightness (clamped to a
  // usable band) so a deep navy and a bright coral don't land identically.
  const solidL = mode === 'dark' ? clamp(seed.l, 0.55, 0.78) : clamp(seed.l, 0.45, 0.72);
  return curve.L.map((l, i) => {
    let L = l;
    if (i === 8) L = (l + solidL) / 2;
    if (i === 9) L = clamp((l + solidL) / 2 + (mode === 'dark' ? 0.05 : -0.04), 0.05, 0.95);
    return gamutMapOklch({ l: L, c: seed.c * curve.share[i], h: seed.h });
  });
}

// ---------- self-test ----------
if (process.argv[1] && /(^|\/)color\.mjs$/.test(process.argv[1]) && process.argv.includes('--self-test')) {
  let pass = 0, fail = 0;
  const ok = (name, cond, detail = '') => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`); cond ? pass++ : fail++; };
  const near = (a, b, eps) => Math.abs(a - b) <= eps;

  ok('white/black contrast = 21', near(contrastRatio('oklch(1 0 0)', 'oklch(0 0 0)'), 21, 0.01), contrastRatio('oklch(1 0 0)', 'oklch(0 0 0)').toFixed(3));
  ok('#767676 on white ≈ 4.54', near(contrastRatio('#767676', '#ffffff'), 4.54, 0.02), contrastRatio('#767676', '#ffffff').toFixed(3));
  const red = hexToOklch('#ff0000');
  ok('sRGB red oklch ≈ 0.628 0.258 29.2', near(red.l, 0.628, 0.002) && near(red.c, 0.258, 0.002) && near(red.h, 29.2, 0.3), formatOklch(red));
  ok('red round-trip hex', oklchToHex(red) === '#ff0000', oklchToHex(red));
  ok('teal #0BA58F round-trip', oklchToHex(hexToOklch('#0ba58f')) === '#0ba58f', oklchToHex(hexToOklch('#0ba58f')));
  const oog = { l: 0.7, c: 0.35, h: 150 };
  const mapped = gamutMapOklch(oog);
  ok('gamut map keeps L/H, cuts C, lands in gamut', mapped.l === 0.7 && mapped.h === 150 && mapped.c < 0.35 && inGamut(oklchToLinearSrgb(mapped)), formatOklch(mapped));
  const parsed = parseOklch('oklch(0.7 0.13 250 / 50%)');
  ok('parseOklch with alpha', parsed && parsed.l === 0.7 && parsed.alpha === 0.5, JSON.stringify(parsed));
  ok('parseOklch rejects junk', parseOklch('red') === null && parseOklch('oklch(x)') === null);
  ok('formatOklch round-trip', formatOklch(parseOklch('oklch(0.54 0.19 258)')) === 'oklch(0.54 0.19 258)');
  const solved = solveLightness(hexToOklch('#f26b2e'), { l: 1, c: 0, h: 0 }, 4.5);
  ok('solveLightness orange-on-white ≥4.5, hue kept', contrastRatio(solved, '#ffffff') >= 4.5 && near(solved.h, hexToOklch('#f26b2e').h, 0.01), `${formatOklch(solved)} ratio=${contrastRatio(solved, '#ffffff').toFixed(2)}`);
  const solvedDark = solveLightness({ l: 0.35, c: 0.1, h: 200 }, { l: 0.15, c: 0.01, h: 250 }, 4.5);
  ok('solveLightness lifts on dark bg', solvedDark.l > 0.35 && contrastRatio(solvedDark, { l: 0.15, c: 0.01, h: 250 }) >= 4.5, formatOklch(solvedDark));
  ok('deltaEOK identical = 0, black/white = 1', deltaEOK('#123456', '#123456') === 0 && near(deltaEOK('#000', '#fff'), 1, 0.001));
  for (const mode of ['light', 'dark']) {
    const scale = generateScale(hexToOklch('#0ba58f'), mode);
    ok(`generateScale ${mode}: 12 steps`, scale.length === 12);
    ok(`generateScale ${mode}: step11 on step2 ≥4.5`, contrastRatio(scale[10], scale[1]) >= 4.5, contrastRatio(scale[10], scale[1]).toFixed(2));
    ok(`generateScale ${mode}: step12 on step2 ≥7`, contrastRatio(scale[11], scale[1]) >= 7, contrastRatio(scale[11], scale[1]).toFixed(2));
    ok(`generateScale ${mode}: all in gamut`, scale.every((s) => inGamut(oklchToLinearSrgb(s))));
  }
  const neutral = generateScale({ l: 0.5, c: 0.012, h: 250 }, 'light');
  ok('neutral scale stays near-grey', neutral.every((s) => s.c <= 0.0121));
  console.log(`\ncolor.mjs self-test: ${pass} pass, ${fail} fail`);
  process.exit(fail ? 1 : 0);
}
