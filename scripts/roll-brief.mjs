#!/usr/bin/env node
// roll-brief.mjs — v16: ROLL, DON'T REACH.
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
// Usage:
//   node scripts/roll-brief.mjs [--seed <n>] [--variants 3] [--memory-dir <path>]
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

// ---------- deterministic RNG (mulberry32) ----------
const seedArg = opt('seed');
const SEED = seedArg !== undefined ? Number(seedArg) >>> 0 : (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
let s = SEED;
const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

function drawPalette() {
  if (rnd() < 0.5) { // curated half
    const [name, hue, polarity] = pick(CURATED);
    return { palette: name, hue, hueFamily: bucketOf(hue), polarity, bespoke: false };
  }
  // bespoke half: any hue through the seed-hue derivation
  let hue = Math.floor(rnd() * 360);
  if (!allowPurple && hue >= PURPLE[0] && hue <= PURPLE[1]) hue = (hue + 60) % 360; // shift out of the banned band deterministically
  return { palette: 'bespoke-' + hue, hue, hueFamily: bucketOf(hue), polarity: rnd() < 0.5 ? 'light' : 'dark', bespoke: true };
}
function drawTuple() {
  const p = drawPalette();
  return { layoutArchetype: pick(ARCHETYPES), palette: p.palette, hue: p.hue, hueFamily: p.hueFamily, polarity: p.polarity, bespoke: p.bespoke, typographyVoice: pick(VOICES) };
}
function rollOne(extraExcluded) {
  const blocked = new Set([...excluded, ...(extraExcluded || [])]);
  for (let i = 0; i < 500; i++) { const t = drawTuple(); if (!blocked.has(key(t))) return t; }
  // Deterministic fallback: scan archetype x curated x voice for any free tuple.
  for (const a of ARCHETYPES) for (const [name, hue, polarity] of CURATED) for (const v of VOICES) {
    const t = { layoutArchetype: a, palette: name, hue, hueFamily: bucketOf(hue), polarity, bespoke: false, typographyVoice: v };
    if (!blocked.has(key(t))) return t;
  }
  throw new Error('roll-brief: no tuple available outside the exclusion window');
}

// ---------- override path (recorded, reason required) ----------
if (has('override')) {
  const reason = opt('reason');
  if (!reason) { console.error('roll-brief: an override needs a written reason — pass --reason "..." (it is recorded in design-brief.json).'); process.exit(2); }
  const hueRaw = opt('hue');
  const hue = hueRaw !== undefined ? Number(hueRaw) : null;
  const out = {
    layoutArchetype: opt('layout', 'L1'), palette: opt('palette', 'bespoke'),
    hueFamily: opt('hue-family', bucketOf(hue)), typographyVoice: opt('voice', VOICES[0]),
    source: 'override', overrideReason: reason,
  };
  if (hue !== null) out.hue = hue;
  console.log(JSON.stringify(out, null, 2));
  process.exit(0);
}

// ---------- the roll ----------
const variants = Math.max(1, Number(opt('variants', '1')) || 1);
const taken = [];
const out = [];
for (let i = 0; i < variants; i++) {
  const t = rollOne(taken);
  taken.push(key(t));
  out.push({
    layoutArchetype: t.layoutArchetype, palette: t.palette,
    ...(t.hue !== null && t.hue !== undefined ? { hue: t.hue } : {}),
    ...(t.bespoke ? { seedHue: t.hue, bespoke: true } : {}),
    hueFamily: t.hueFamily, polarity: t.polarity, typographyVoice: t.typographyVoice,
    source: 'roll', seed: SEED,
  });
}
console.log(JSON.stringify(variants === 1 ? out[0] : out, null, 2));
