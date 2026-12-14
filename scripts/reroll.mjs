#!/usr/bin/env node
// reroll.mjs — Frontend UI Harness v18: re-roll ONE axis of a built page.
// THE LAW: never LLM-regenerate the page for one axis. Token axes
// (palette/type/radius/density) are script-side tokens.css swaps only;
// layout is a section-variant swap behind the shared props contract.
// Everything else stays byte-stable — proven by build.lock.json SHA-256
// hashes asserted before/after. Contrast pairs are re-checked via
// lib/color.mjs BEFORE writing; a breaking axis fails loudly, unwritten.
//
// Usage:
//   node scripts/reroll.mjs --project <dir> --axis palette|type|radius|density|layout
//                           [--section <id>] [--seed <n>] [--init]
// Project layout: src/tokens.css (canonical, the imported copy) and/or a
// root tokens.css reference copy — when both exist both are written
// byte-identical, never root-only. design-brief.json,
// sections.json (manifest, for layout), build.lock.json (maintained here).
// Palette/type draws come from scripts/roll-brief.mjs (called, not edited).
// v19.1: palette reroll re-derives ALL derived colour tokens (primary
// subtle/border, accent-brand, glow, gradient-surface, status tint pairs,
// scrollbar thumbs, shadows) as color-mix formulas from the new primary/
// background — literal values from the old palette (the stale-citron bug)
// cannot survive. Polarity is preserved from design-brief.json unless the
// brief has none; the brief's surface is passed to roll-brief so the
// v19.1 taste guard applies to rerolls too. Regression:
// scripts/reroll-regression.test.mjs.

import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseOklch, formatOklch, contrastRatio, solveLightness, generateScale, gamutMapOklch } from './lib/color.mjs';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d; };
const PROJECT = opt('project', '.');
const AXIS = opt('axis');
const SECTION = opt('section');
const INIT = args.includes('--init');
if (!INIT && !['palette', 'type', 'radius', 'density', 'layout'].includes(AXIS)) {
  console.error('Usage: reroll.mjs --project <dir> --axis palette|type|radius|density|layout [--section <id>] [--seed <n>] [--init]');
  process.exit(2);
}
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const readJson = (p, d) => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return d; } };

// ---------- locate project files ----------
// Imported locations first (src/, app/); the root tokens.css a scaffold
// also ships is a reference copy. Writing only the root copy would leave
// the rendered palette unchanged, so every tokens.css copy present is
// written byte-identical. globals.css is only a fallback when the project
// has no tokens.css at all (never synced over a real tokens.css).
const tokensPaths = (() => {
  const tokens = ['src/tokens.css', 'app/tokens.css', 'src/app/tokens.css', 'tokens.css']
    .map((p) => join(PROJECT, p)).filter((p) => existsSync(p));
  if (tokens.length) return tokens;
  return ['src/globals.css', 'globals.css'].map((p) => join(PROJECT, p)).filter((p) => existsSync(p)).slice(0, 1);
})();
const tokensPath = tokensPaths[0];
const briefPath = join(PROJECT, 'design-brief.json');
const manifestPath = ['sections.json', 'src/sections.json'].map((p) => join(PROJECT, p)).find((p) => existsSync(p)) || join(PROJECT, 'sections.json');
const lockPath = join(PROJECT, 'build.lock.json');

function hashTree() {
  const files = {};
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (['node_modules', '.git', '.next', 'dist', 'build'].includes(name)) continue;
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (p !== lockPath) files[relative(PROJECT, p)] = sha(readFileSync(p));
    }
  };
  walk(PROJECT);
  return files;
}

// ---------- tokens.css parsing / axis slices ----------
function parseTokens(css) {
  // returns { light: Map, dark: Map } of --var -> raw value (last wins)
  const grab = (re) => {
    const map = new Map();
    for (const block of css.matchAll(re)) for (const d of block[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) map.set(d[1], d[2].trim());
    return map;
  };
  return { light: grab(/:root\s*\{([^{}]*)\}/g), dark: grab(/(?:\.dark|\[data-theme="dark"\])[^{]*\{([^{}]*)\}/g) };
}
const DERIVED_COLOUR_VARS = ['--primary-subtle', '--primary-border', '--accent-brand', '--glow', '--gradient-surface',
  '--success-subtle', '--success-border', '--warning-subtle', '--warning-border',
  '--destructive-subtle', '--destructive-border', '--info-subtle', '--info-border',
  '--scrollbar-thumb', '--scrollbar-thumb-hover', '--scrollbar-thumb-active',
  '--shadow-xs', '--shadow-sm', '--shadow-md', '--shadow-lg', '--shadow-xl'];
const COLOUR_VARS = ['--brand', '--brand-accent', '--background', '--surface', '--card', '--card-foreground', '--elevated', '--popover', '--popover-foreground', '--foreground', '--muted', '--muted-foreground', '--primary', '--primary-foreground', '--secondary', '--secondary-foreground', '--accent', '--accent-foreground', '--success', '--success-foreground', '--warning', '--warning-foreground', '--destructive', '--destructive-foreground', '--info', '--info-foreground', '--border', '--border-strong', '--input', '--ring', '--chart-1', '--chart-2', '--chart-3', '--chart-4', '--chart-5', ...DERIVED_COLOUR_VARS];
const AXIS_VARS = {
  palette: COLOUR_VARS,
  type: ['--font-sans', '--font-display', '--font-serif', '--font-mono'],
  radius: ['--radius', '--radius-sm', '--radius-md', '--radius-lg', '--radius-xl', '--radius-control', '--radius-card'],
  density: ['--space-section', '--density', '--space-1', '--space-2', '--space-3', '--space-4', '--space-5', '--space-6', '--space-8', '--space-10', '--space-12', '--space-16'],
};
function axisSlice(css, axis) {
  const { light, dark } = parseTokens(css);
  const pick = (map) => Object.fromEntries((AXIS_VARS[axis] || []).filter((v) => map.has(v)).map((v) => [v, map.get(v)]));
  return sha(JSON.stringify({ light: pick(light), dark: pick(dark) }));
}
function sectionSlices() {
  if (!existsSync(manifestPath)) return {};
  const manifest = readJson(manifestPath, { sections: [] });
  const out = {};
  for (const s of manifest.sections || []) out[s.id] = sha(JSON.stringify({ variant: s.variant, props: s.props || {} }));
  return out;
}
function computeLock(brief, history) {
  const css = tokensPath && existsSync(tokensPath) ? readFileSync(tokensPath, 'utf8') : '';
  return {
    version: 1,
    note: 'build.lock.json — per-axis/per-section SHA-256. reroll.mjs asserts locked slices are unchanged. Do not hand-edit; re-baseline with reroll.mjs --init after intentional manual changes.',
    axes: {
      palette: { hash: axisSlice(css, 'palette'), value: brief?.palette ?? null, hue: brief?.hue ?? brief?.seedHue ?? null },
      type: { hash: axisSlice(css, 'type'), value: brief?.typographyVoice ?? null },
      radius: { hash: axisSlice(css, 'radius'), value: parseTokens(css).light.get('--radius') ?? null },
      density: { hash: axisSlice(css, 'density'), value: parseTokens(css).light.get('--density') ?? null },
      layout: { hash: sha(JSON.stringify(sectionSlices())), value: brief?.layoutArchetype ?? null },
    },
    sections: sectionSlices(),
    files: hashTree(),
    history: history || [],
  };
}

// ---------- contrast gate over token pairs ----------
function contrastCheck(css) {
  const { light, dark } = parseTokens(css);
  const pairs = [
    ['--foreground', '--background', 4.5], ['--muted-foreground', '--background', 4.5],
    ['--primary-foreground', '--primary', 4.5], ['--primary', '--background', 4.5],
    ['--accent-foreground', '--accent', 4.5], ['--destructive-foreground', '--destructive', 4.5],
    ['--card-foreground', '--card', 4.5], ['--ring', '--background', 3.0],
  ];
  const results = [];
  for (const [mode, map] of [['light', light], ['dark', dark]]) {
    if (!map.size) continue;
    for (const [fg, bg, floor] of pairs) {
      const a = parseOklch(map.get(fg) || ''), b = parseOklch(map.get(bg) || '');
      if (!a || !b) { results.push({ mode, pair: `${fg}/${bg}`, ratio: null, floor, pass: null, note: 'unparseable/missing — skipped' }); continue; }
      const ratio = contrastRatio(a, b);
      results.push({ mode, pair: `${fg}/${bg}`, ratio: Math.round(ratio * 100) / 100, floor, pass: ratio >= floor });
    }
  }
  return results;
}

// ---------- candidate generation per axis ----------
const VOICE_FONTS = {
  'Swiss Precision': ['"Inter"', '"Helvetica Neue"'],
  'Warm Craft Serif': ['"Source Serif 4"', '"Fraunces"'],
  'Editorial Magazine': ['"Newsreader"', '"Playfair Display"'],
  'Expressive Modern': ['"Sora"', '"Space Grotesk"'],
  'Approachable Consumer': ['"Nunito Sans"', '"DM Sans"'],
  'Industrial Technical': ['"IBM Plex Sans"', '"Archivo"'],
  'Geist Precision': ['"Geist"', '"Inter"'],
};
function rollBrief(seed, surface) {
  const here = dirname(fileURLToPath(import.meta.url));
  const argv = [join(here, 'roll-brief.mjs'), '--seed', String(seed)];
  if (surface) argv.push('--surface', surface); // v19.1: taste guard + surface pools apply to rerolls
  const out = execFileSync(process.execPath, argv, { encoding: 'utf8' });
  return JSON.parse(out);
}
function replaceVars(css, updates /* {light:{},dark:{}} */) {
  // Replace var values inside :root / .dark blocks; append missing vars to the block.
  const apply = (cssIn, blockRe, vars) => {
    let done = false;
    const globalRe = new RegExp(blockRe.source, 'g');
    const out = cssIn.replace(globalRe, (whole, body) => {
      const first = !done; done = true;
      let b = body;
      for (const [k, v] of Object.entries(vars)) {
        const re = new RegExp(`(${k.replace(/[-]/g, '\\-')}\\s*:\\s*)[^;]+;`);
        if (re.test(b)) b = b.replace(re, `$1${v};`);
        else if (first) b += `  ${k}: ${v};\n`; // append missing once, update everywhere it exists
      }
      return whole.replace(body, b);
    });
    if (!done && Object.keys(vars).length) return out + `\n:root {\n${Object.entries(vars).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}\n`;
    return out;
  };
  let out = apply(css, /:root\s*\{([^{}]*)\}/, updates.light || {});
  if (updates.dark && Object.keys(updates.dark).length) {
    if (/(?:\.dark|\[data-theme="dark"\])/.test(out)) out = apply(out, /(?:\.dark|\[data-theme="dark"\])[^{]*\{([^{}]*)\}/, updates.dark);
    else out += `\n.dark, [data-theme="dark"] {\n${Object.entries(updates.dark).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}\n`;
  }
  return out;
}

// Solve primary lightness against BOTH its foreground and the background
// (sequential solves can oscillate when fg is ink and bg is light).
function solveBoth(colour, fg, bg, target = 4.5) {
  let best = null;
  for (let l = 0.02; l <= 0.98; l += 0.002) {
    const cand = gamutMapOklch({ l, c: colour.c, h: colour.h });
    if (contrastRatio(cand, fg) >= target && contrastRatio(cand, bg) >= target) {
      const d = Math.abs(l - colour.l);
      if (!best || d < best.d) best = { cand, d };
    }
  }
  return best ? best.cand : null; // infeasible band for this fg
}

function paletteVars(hue) {
  const mode = (m) => {
    const seed = { l: m === 'dark' ? 0.66 : 0.58, c: 0.16, h: hue };
    const P = generateScale(seed, m);
    let accentHue = (hue + 160) % 360; if (accentHue >= 255 && accentHue <= 295) accentHue = (accentHue + 60) % 360;
    const A = generateScale({ l: seed.l, c: 0.12, h: accentHue }, m);
    const N = generateScale({ l: 0.5, c: 0.012, h: hue }, m);
    const white = { l: 0.99, c: 0, h: 0 }, ink = { l: 0.17, c: 0.012, h: hue };
    let pFg = white, prim = null;
    for (const fg of [white, ink].sort((a, b) => contrastRatio(b, P[8]) - contrastRatio(a, P[8]))) {
      prim = solveBoth(P[8], fg, N[0]);
      if (prim) { pFg = fg; break; }
    }
    if (!prim) { pFg = white; prim = solveLightness(P[8], white, 4.5); }
    const status = (h, c) => {
      const s = generateScale({ l: m === 'dark' ? 0.68 : 0.58, c, h }, m)[8];
      const fg = contrastRatio(white, s) >= contrastRatio(ink, s) ? white : ink;
      return [solveLightness(s, fg, 4.5), fg];
    };
    const [success, successFg] = status(155, 0.14), [warning, warningFg] = status(75, 0.15);
    const [destructive, destructiveFg] = status(27, 0.19), [info, infoFg] = status(245, 0.13);
    const vars = {
      '--brand': seed, '--brand-accent': { l: seed.l, c: 0.12, h: accentHue },
      '--background': N[0], '--surface': N[1], '--card': m === 'dark' ? N[2] : { l: 1, c: 0, h: 0 },
      '--card-foreground': N[11], '--elevated': m === 'dark' ? N[3] : N[1],
      '--popover': m === 'dark' ? N[2] : { l: 1, c: 0, h: 0 }, '--popover-foreground': N[11],
      '--foreground': N[11], '--muted': N[2], '--muted-foreground': solveLightness(N[10], N[0], 4.5),
      '--primary': prim, '--primary-foreground': pFg,
      '--secondary': N[2], '--secondary-foreground': N[11],
      '--accent': A[2], '--accent-foreground': solveLightness(A[10], A[2], 4.5),
      '--success': success, '--success-foreground': successFg,
      '--warning': warning, '--warning-foreground': warningFg,
      '--destructive': destructive, '--destructive-foreground': destructiveFg,
      '--info': info, '--info-foreground': infoFg,
      '--border': N[5], '--border-strong': N[7], '--input': N[6], '--ring': prim,
    };
    // v19.1 derived tokens: color-mix formulas (self-updating, no stale
    // literals) matching core/tokens.css percentages per mode.
    const dark = m === 'dark';
    const mix = (v, pct, base) => `color-mix(in oklch, var(${v}) ${pct}%, ${base})`;
    vars['--primary-subtle'] = mix('--primary', dark ? 14 : 10, 'var(--background)');
    vars['--primary-border'] = mix('--primary', dark ? 40 : 35, 'var(--background)');
    vars['--accent-brand'] = { l: seed.l, c: 0.12, h: accentHue };
    vars['--glow'] = mix('--primary', 28, 'transparent');
    vars['--gradient-surface'] = dark ? 'linear-gradient(180deg, var(--elevated), var(--card))' : 'linear-gradient(180deg, var(--card), var(--surface))';
    for (const st of ['success', 'warning', 'destructive', 'info']) {
      vars[`--${st}-subtle`] = mix(`--${st}`, dark ? 12 : 10, 'var(--background)');
      vars[`--${st}-border`] = mix(`--${st}`, dark ? 40 : 35, 'var(--background)');
    }
    vars['--scrollbar-thumb'] = mix('--foreground', dark ? 28 : 22, 'transparent');
    vars['--scrollbar-thumb-hover'] = mix('--foreground', dark ? 45 : 38, 'transparent');
    vars['--scrollbar-thumb-active'] = mix('--primary', dark ? 60 : 55, 'transparent');
    const sh = (pct) => mix('--foreground', pct, 'transparent');
    vars['--shadow-xs'] = `0 1px 2px ${sh(6)}`;
    vars['--shadow-sm'] = `0 1px 2px ${sh(6)},0 2px 6px -2px ${sh(8)}`;
    vars['--shadow-md'] = `0 2px 4px ${sh(6)},0 8px 16px -4px ${sh(10)}`;
    vars['--shadow-lg'] = `0 4px 8px ${sh(6)},0 16px 32px -8px ${sh(14)}`;
    vars['--shadow-xl'] = `0 8px 16px ${sh(8)},0 24px 48px -12px ${sh(18)}`;
    [hue, accentHue, hue + 90, hue + 180, accentHue + 120].forEach((h, i) => {
      h = ((h % 360) + 360) % 360; if (h >= 255 && h <= 295) h = (h + 55) % 360;
      vars[`--chart-${i + 1}`] = gamutMapOklch({ l: m === 'dark' ? 0.72 : 0.58, c: 0.15, h });
    });
    return Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, typeof v === 'string' ? v : formatOklch(v)]));
  };
  return { light: mode('light'), dark: mode('dark') };
}

// ---------- main ----------
const brief = readJson(briefPath, {});
let lock = readJson(lockPath, null);
if (INIT || !lock) {
  lock = computeLock(brief, lock?.history || []);
  writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n');
  console.log(`${INIT ? 'Re-baselined' : 'No build.lock.json found — created baseline'} ${lockPath}`);
  if (INIT) { console.log(JSON.stringify(lock.axes, null, 2)); process.exit(0); }
}
const seed = opt('seed') !== undefined ? Number(opt('seed')) >>> 0 : (1000 + lock.history.length * 7919) >>> 0;
const beforeFiles = hashTree();
const beforeCss = tokensPath ? readFileSync(tokensPath, 'utf8') : '';
let newCss = beforeCss, manifest = null, summary = '', briefPatch = {};
const changedFilesExpected = new Set();

if (AXIS === 'layout') {
  if (!existsSync(manifestPath)) { console.error(`layout re-roll needs a sections manifest at ${manifestPath} (see core/references/brand-extraction-and-coherence.md).`); process.exit(2); }
  manifest = readJson(manifestPath, null);
  const targets = SECTION ? (manifest.sections || []).filter((s) => s.id === SECTION) : (manifest.sections || []);
  if (!targets.length) { console.error(`No section "${SECTION}" in manifest. Sections: ${(manifest.sections || []).map((s) => s.id).join(', ')}`); process.exit(2); }
  let rngState = seed;
  const rnd = () => { rngState = (rngState + 0x6D2B79F5) >>> 0; let t = rngState; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const swaps = [];
  for (const s of targets) {
    const variants = (s.variants || []).map((v) => (typeof v === 'string' ? { id: v } : v));
    const alternatives = variants.filter((v) => v.id !== s.variant);
    if (!alternatives.length) { console.error(`Section "${s.id}" has no alternative variants in the manifest — add variants[] entries (shared props contract) first.`); process.exit(2); }
    const next = alternatives[Math.floor(rnd() * alternatives.length)];
    // props contract validation: required slots must be present + within bounds
    for (const slot of next.requires || s.requires || []) {
      if (!(slot in (s.props || {}))) { console.error(`Variant ${next.id} for "${s.id}" requires props.${slot}, missing — swap refused.`); process.exit(1); }
    }
    swaps.push(`${s.id}: ${s.variant} -> ${next.id}`);
    s.variant = next.id;
    if (next.file && s.file) {
      const src = join(PROJECT, next.file);
      if (!existsSync(src)) { console.error(`Variant file missing: ${next.file}`); process.exit(1); }
      writeFileSync(join(PROJECT, s.file), readFileSync(src));
      changedFilesExpected.add(s.file);
    }
  }
  changedFilesExpected.add(relative(PROJECT, manifestPath));
  summary = `layout swap ${swaps.join('; ')} (seed ${seed})`;
  briefPatch = { layoutArchetype: brief.layoutArchetype ?? null };
} else {
  if (!tokensPath) { console.error(`No tokens.css found under ${PROJECT} (looked in src/, app/, ./).`); process.exit(2); }
  for (const p of tokensPaths) changedFilesExpected.add(relative(PROJECT, p));
  if (AXIS === 'palette') {
    const rolled = rollBrief(seed, brief.surface);
    const hue = rolled.hue ?? rolled.seedHue ?? 215;
    newCss = replaceVars(beforeCss, paletteVars(hue));
    // v19.1: polarity preserved unless the brief has none (a palette reroll
    // must not flip light/dark unasked — the Loopdesk polarity-flip bug).
    const polarity = brief.polarity || rolled.polarity;
    briefPatch = { palette: rolled.palette, hue, hueFamily: rolled.hueFamily, polarity };
    summary = `palette -> ${rolled.palette} (hue ${hue}, ${rolled.hueFamily}, polarity ${polarity}${brief.polarity && brief.polarity !== rolled.polarity ? ' preserved' : ''}, seed ${seed}) via roll-brief.mjs`;
  } else if (AXIS === 'type') {
    const rolled = rollBrief(seed, brief.surface);
    const voice = rolled.typographyVoice;
    const [display, sans] = VOICE_FONTS[voice] || VOICE_FONTS['Swiss Precision'];
    const stack = (f) => `${f}, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
    newCss = replaceVars(beforeCss, { light: { '--font-display': stack(display), '--font-sans': stack(sans === display ? display : sans) } });
    briefPatch = { typographyVoice: voice };
    summary = `type -> ${voice} (display ${display}, seed ${seed}) via roll-brief.mjs`;
  } else if (AXIS === 'radius') {
    const options = ['0rem', '0.25rem', '0.5rem', '0.75rem', '1rem', '1.5rem'];
    const current = parseTokens(beforeCss).light.get('--radius');
    const choices = options.filter((o) => o !== current);
    const next = choices[seed % choices.length];
    newCss = replaceVars(beforeCss, { light: { '--radius': next } });
    briefPatch = { radius: next };
    summary = `radius ${current ?? '?'} -> ${next} (seed ${seed})`;
  } else if (AXIS === 'density') {
    const options = [
      { name: 'compact', section: 'clamp(1.75rem, 4vw, 3rem)', mult: 0.8 },
      { name: 'comfortable', section: 'clamp(2.5rem, 5vw, 4.5rem)', mult: 1 },
      { name: 'spacious', section: 'clamp(3.5rem, 7vw, 6rem)', mult: 1.3 },
    ];
    const current = parseTokens(beforeCss).light.get('--density')?.replace(/["']/g, '');
    const choices = options.filter((o) => o.name !== current);
    const next = choices[seed % choices.length];
    const base = { '--space-1': 0.25, '--space-2': 0.5, '--space-3': 0.75, '--space-4': 1, '--space-5': 1.25, '--space-6': 1.5, '--space-8': 2, '--space-10': 2.5, '--space-12': 3, '--space-16': 4 };
    const vars = { '--density': next.name, '--space-section': next.section };
    for (const [k, v] of Object.entries(base)) vars[k] = `${Math.round(v * next.mult * 1000) / 1000}rem`;
    newCss = replaceVars(beforeCss, { light: vars });
    briefPatch = { density: next.name };
    summary = `density ${current ?? '?'} -> ${next.name} (seed ${seed})`;
  }
  // contrast gate BEFORE writing — a breaking axis never lands
  const results = contrastCheck(newCss);
  const failed = results.filter((r) => r.pass === false);
  console.log('Contrast re-check (candidate tokens):');
  for (const r of results) console.log(`  ${r.pass === null ? 'SKIP' : r.pass ? 'PASS' : 'FAIL'}  ${r.mode} ${r.pair} ${r.ratio ?? ''} (floor ${r.floor})${r.note ? ' ' + r.note : ''}`);
  if (failed.length) { console.error(`REROLL REFUSED: ${AXIS} re-roll breaks contrast (${failed.map((f) => `${f.mode} ${f.pair} ${f.ratio} < ${f.floor}`).join('; ')}). Nothing written.`); process.exit(1); }
}

// ---------- write + assert locked slices unchanged ----------
if (AXIS !== 'layout') for (const p of tokensPaths) writeFileSync(p, newCss);
if (manifest) writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
if (Object.keys(briefPatch).length && existsSync(briefPath)) {
  writeFileSync(briefPath, JSON.stringify({ ...brief, ...briefPatch }, null, 2) + '\n');
  changedFilesExpected.add(relative(PROJECT, briefPath));
}
const afterFiles = hashTree();
const drifted = [];
for (const [file, hash] of Object.entries(beforeFiles)) {
  if (changedFilesExpected.has(file)) continue;
  if (afterFiles[file] !== hash) drifted.push(file);
}
const afterCss = tokensPath ? readFileSync(tokensPath, 'utf8') : '';
const lockedAxes = Object.keys(AXIS_VARS).filter((a) => a !== AXIS);
const axisProof = lockedAxes.map((a) => ({ axis: a, before: axisSlice(beforeCss, a), after: axisSlice(afterCss, a) }));
const sectionProof = Object.entries(lock.sections || {}).map(([id, hash]) => ({ section: id, before: hash, after: sectionSlices()[id] }));
console.log(`\nRe-rolled ${summary}`);
console.log('Locked-axis proof (SHA-256 of axis token slice):');
for (const p of axisProof) console.log(`  ${p.before === p.after ? 'UNCHANGED' : 'DRIFTED  '} ${p.axis} ${p.before.slice(0, 16)}…`);
if (AXIS !== 'layout') {
  console.log('Section proof:');
  for (const p of sectionProof) console.log(`  ${p.before === p.after ? 'UNCHANGED' : 'DRIFTED  '} ${p.section} ${String(p.before).slice(0, 16)}…`);
}
console.log(`Files changed: ${[...changedFilesExpected].join(', ') || '(none)'}; all other ${Object.keys(beforeFiles).length - changedFilesExpected.size} files byte-identical: ${drifted.length === 0}`);
if (drifted.length || axisProof.some((p) => p.before !== p.after) || (AXIS !== 'layout' && sectionProof.some((p) => p.before !== p.after))) {
  console.error(`LOCK VIOLATION: drift in ${drifted.join(', ')} — investigate before shipping.`);
  process.exit(1);
}
const newBrief = { ...brief, ...briefPatch };
lock = computeLock(newBrief, [...lock.history, { axis: AXIS, section: SECTION || null, seed, summary }]);
writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n');
console.log(`build.lock.json updated (history: ${lock.history.length} re-roll${lock.history.length === 1 ? '' : 's'}).`);
