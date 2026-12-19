// palette-scoring.test.mjs — v20.6.1 AI palette decision tests.
// Scorer units (character/brand/anti-repetition/typography), candidate
// generation via the real roll-brief CLI (seeded, isolated memory), and
// watch/story reachability over a seed sample.
// Run: node --test scripts/palette-scoring.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseMatrix, expandPalette } from './apply-brief.mjs';
import { loadPaletteRegistry } from './lib/palette-character.mjs';
import {
  scoreCandidate, checkRationale, PALETTE_SCORE_FLOOR, TIE_EPSILON,
} from './lib/palette-scoring.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROLL = join(HERE, 'roll-brief.mjs');
const reg = loadPaletteRegistry();
const matrix = parseMatrix(readFileSync(join(HERE, '..', 'core', 'references', 'layout-and-diversity-matrix.md'), 'utf8'));
const fonts = JSON.parse(readFileSync(join(HERE, '..', 'core', 'font-pairings.json'), 'utf8')).pairings;
const rolesOf = (t) => ({
  primary: t.primary, primary_foreground: t['primary-foreground'],
  secondary: t.secondary, accent: t['accent-brand'],
  accent_foreground: t['accent-brand-foreground'], background: t.background,
  surface: t.surface, foreground: t.foreground, muted_foreground: t['muted-foreground'],
});
function presetCandidate(name, characterId, pairing = fonts[0]) {
  const pal = reg.curatedPalettes[name];
  const character = reg.byId.get(characterId);
  const themes = expandPalette(matrix.get(name), { character });
  return {
    id: name, kind: 'preset', palette: name, hue: pal.primary.h, polarity: pal.polarity,
    roles: { light: rolesOf(themes.light), dark: rolesOf(themes.dark) },
    typography: {
      pairing_id: pairing.id, display: pairing.display, body: pairing.body,
      voices: pairing.voices, industries: pairing.industries,
    },
  };
}
function roll(args) {
  const dir = mkdtempSync(join(tmpdir(), 'palette-roll-'));
  try {
    const res = spawnSync(process.execPath, [ROLL, ...args, '--memory-dir', dir],
      { encoding: 'utf8' });
    assert.equal(res.status, 0, res.stderr);
    return JSON.parse(res.stdout);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

// ---------- scorer units ----------
test('cobalt scores high for expressive, is not a calm candidate score', () => {
  const expressive = scoreCandidate(presetCandidate('cobalt-gallery', 'expressive-portfolio'),
    { character: 'expressive-portfolio' });
  assert.ok(expressive.score >= PALETTE_SCORE_FLOOR + 12, `cobalt expressive ${expressive.score}`);
  const calm = scoreCandidate(presetCandidate('cobalt-gallery', 'calm-professional'),
    { character: 'calm-professional' });
  assert.ok(calm.score < expressive.score - 8, `cobalt calm ${calm.score} vs expressive ${expressive.score}`);
  assert.equal(calm.fit, 'fail');
});

test('nocturne-amber scores within tie reach for calm/editorial/luxury', () => {
  for (const ch of ['calm-professional', 'editorial', 'luxury']) {
    const r = scoreCandidate(presetCandidate('nocturne-amber', ch), { character: ch });
    assert.ok(r.score >= 86, `nocturne ${ch} ${r.score}`);
    assert.equal(r.fit, 'pass');
  }
});

test('magenta-on-serious and banana-ultraviolet score below the floor', () => {
  const probe = (primary, accent, character) => scoreCandidate({
    id: 'probe', kind: 'bespoke', palette: 'bespoke-1', hue: 1, polarity: 'light',
    roles: {
      light: { primary, primary_foreground: 'oklch(0.99 0 0)', secondary: 'oklch(0.94 0.005 250)', accent, accent_foreground: 'oklch(0.99 0 0)', background: 'oklch(0.96 0.005 250)', surface: 'oklch(0.94 0.005 250)', foreground: 'oklch(0.23 0.02 250)', muted_foreground: 'oklch(0.51 0.02 250)' },
      dark: { primary, primary_foreground: 'oklch(0.99 0 0)', secondary: 'oklch(0.2 0.01 250)', accent, accent_foreground: 'oklch(0.99 0 0)', background: 'oklch(0.15 0.01 250)', surface: 'oklch(0.175 0.01 250)', foreground: 'oklch(0.93 0.01 250)', muted_foreground: 'oklch(0.67 0.014 250)' },
    },
    typography: { pairing_id: fonts[0].id, display: fonts[0].display, body: fonts[0].body, voices: fonts[0].voices, industries: fonts[0].industries },
  }, { character }).score;
  assert.ok(probe('oklch(0.55 0.18 330)', 'oklch(0.6 0.15 10)', 'calm-professional') < PALETTE_SCORE_FLOOR);
  assert.ok(probe('oklch(0.8 0.17 95)', 'oklch(0.55 0.2 300)', 'luxury') < PALETTE_SCORE_FLOOR);
  assert.ok(probe('oklch(0.55 0.04 250)', 'oklch(0.55 0.03 250)', 'calm-professional') < PALETTE_SCORE_FLOOR);
});

test('brand fit rewards hue agreement; weights renormalise without brand', () => {
  const cand = presetCandidate('glacier-teal', 'calm-professional');
  const withBrand = scoreCandidate(cand, { character: 'calm-professional', brand_colours: ['#0b7285'] });
  assert.ok(withBrand.subscores.brand_fit >= 80, `brand_fit ${withBrand.subscores.brand_fit}`);
  assert.ok(Math.abs(Object.values(withBrand.weights).reduce((a, b) => a + b, 0) - 100) < 0.2);
  const noBrand = scoreCandidate(cand, { character: 'calm-professional' });
  assert.equal(noBrand.subscores.brand_fit, undefined);
  assert.ok(Math.abs(Object.values(noBrand.weights).reduce((a, b) => a + b, 0) - 100) < 0.2);
  const offBrand = scoreCandidate(cand, { character: 'calm-professional', brand_colours: ['#e8590c'] });
  assert.ok(offBrand.subscores.brand_fit < withBrand.subscores.brand_fit);
});

test('anti-repetition penalises recent palette and pairing', () => {
  const cand = presetCandidate('midnight-teal', 'calm-professional');
  const fresh = scoreCandidate(cand, { character: 'calm-professional' });
  const repeat = scoreCandidate(cand, {
    character: 'calm-professional',
    recent: [{ palette: 'midnight-teal', hue: 190, pairing_id: cand.typography.pairing_id }],
  });
  assert.ok(repeat.subscores.anti_repetition < 20);
  assert.ok(repeat.score < fresh.score - 3);
});

test('typography fit is character-aware (serif warm, not bold-game)', () => {
  const serif = fonts.find((f) => f.id === 'fraunces-dm-sans');
  const warm = scoreCandidate(presetCandidate('terracotta-linen', 'warm-local', serif),
    { character: 'warm-local' });
  const bold = scoreCandidate(presetCandidate('terracotta-linen', 'bold-game', serif),
    { character: 'bold-game' });
  assert.ok(warm.subscores.typography_fit > bold.subscores.typography_fit + 8,
    `warm ${warm.subscores.typography_fit} bold ${bold.subscores.typography_fit}`);
});

test('rationale checker rejects generic, accepts subject-bound trade-off', () => {
  const chosen = presetCandidate('terracotta-linen', 'warm-local',
    fonts.find((f) => f.id === 'fraunces-dm-sans'));
  const runner = presetCandidate('ivory-brass', 'warm-local');
  const ctx = { character_id: 'warm-local', audience: 'Indiranagar salon clients', mood: 'warm welcoming' };
  const generic = checkRationale(
    'Modern and clean colours that look great and are vibrant and engaging for everyone who visits this beautiful website today.',
    { chosen, runnerUps: [runner], context: ctx, subjectTokens: ['indiranagar', 'salon'] });
  assert.equal(generic.ok, false);
  const good = checkRationale(
    'Terracotta-linen orange primary fits the warm-local character for Indiranagar salon clients: warm neutrals carry the price board, and it beat ivory-brass because brass read jewellery-counter rather than chair-side. Fraunces display with DM Sans body keeps prices direct.',
    { chosen, runnerUps: [runner], context: ctx, subjectTokens: ['indiranagar', 'salon'] });
  assert.equal(good.ok, true, good.reasons.join('; '));
});

// ---------- generation via roll-brief CLI ----------
test('roll generates >=6 scored candidates, preset+bespoke, chosen in tie reach of top', () => {
  const r = roll(['--surface', 'dashboard', '--seed', '7']);
  const d = r.palette_decision;
  assert.ok(d.candidates.length >= 6);
  assert.ok(d.candidates.some((c) => c.kind === 'preset'));
  assert.ok(d.candidates.some((c) => c.kind === 'bespoke'));
  assert.ok(d.candidates.some((c) => c.polarity === 'dark'));
  assert.ok(d.candidates.some((c) => c.polarity === 'light'));
  for (const c of d.candidates) {
    assert.ok(c.roles.light.primary && c.roles.dark.primary, c.id);
    assert.ok(c.roles.light.secondary && c.roles.light.accent && c.roles.light.surface, c.id);
    assert.ok(c.neutral?.temperature, c.id);
    assert.ok(c.typography?.pairing_id, c.id);
    const recomputed = scoreCandidate(c, d.context);
    assert.ok(Math.abs(recomputed.score - c.score) <= 0.75, `${c.id} ${c.score} vs ${recomputed.score}`);
  }
  const chosen = d.candidates.find((c) => c.id === d.chosen);
  const top = Math.max(...d.candidates.map((c) => c.score));
  assert.ok(chosen.score >= top - TIE_EPSILON, `chosen ${chosen.score} top ${top}`);
  assert.equal(d.runner_ups.length, 2);
  assert.equal(r.palette, chosen.palette);
  assert.equal(r.fontPairing.id, chosen.typography.pairing_id);
  assert.equal(d.rationale, null);
  assert.equal(d.rationale_status, 'ai-author-required');
  assert.ok(d.rationale_facts.chosen === d.chosen);
});

test('roll is seeded-deterministic for candidates and choice', () => {
  const a = roll(['--business', 'clinic', '--seed', '11']);
  const b = roll(['--business', 'clinic', '--seed', '11']);
  assert.deepEqual(
    a.palette_decision.candidates.map((c) => [c.id, c.score]),
    b.palette_decision.candidates.map((c) => [c.id, c.score]));
  assert.equal(a.palette_decision.chosen, b.palette_decision.chosen);
});

test('explicit user colour wins over the ranking, recorded', () => {
  const r = roll(['--surface', 'dashboard', '--seed', '5',
    '--explicit-colour', '#7c3aed', '--reason', 'user brand purple, keep it']);
  const d = r.palette_decision;
  assert.equal(d.mode, 'explicit-user-colour');
  const chosen = d.candidates.find((c) => c.id === d.chosen);
  assert.equal(chosen.kind, 'explicit');
  assert.equal(d.explicit_colour, '#7c3aed');
  assert.match(d.override.reason, /user brand purple/);
});

test('brand colours seed a brand-derived candidate and brand_fit weight', () => {
  const r = roll(['--business', 'clinic', '--seed', '4', '--brand-colours', '#0b7285,#e6fcf5']);
  const d = r.palette_decision;
  assert.ok(d.candidates.some((c) => c.kind === 'brand-derived'));
  assert.ok(d.weights.brand_fit > 0);
  assert.ok(d.candidates.every((c) => typeof c.subscores.brand_fit === 'number'));
});

test('user-present emits roll-3 colour_choice referencing candidates', () => {
  const r = roll(['--business', 'salon', '--seed', '2', '--user-present',
    '--audience', 'local families', '--mood', 'warm welcoming']);
  assert.equal(r.colour_choice.mode, 'roll-3-options');
  assert.equal(r.colour_choice.options.length, 3);
  assert.equal(r.colour_choice.chosen, r.palette_decision.chosen);
  for (const o of r.colour_choice.options) {
    assert.ok(r.palette_decision.candidates.some((c) => c.id === o.candidate_id));
  }
});

test('watch/story reachability + serious magenta zero over seed sample', () => {
  let cobaltChosen = 0;
  let nocturneChosen = 0;
  let magentaSerious = 0;
  let fitPass = 0;
  let n = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const watch = roll(['--surface', 'devtools', '--intent', 'marketing', '--seed', String(seed),
      '--mood', 'bold energetic', '--content', 'watch product launch']);
    if (watch.palette === 'cobalt-gallery') cobaltChosen++;
    const story = roll(['--surface', 'editorial', '--seed', String(seed),
      '--mood', 'nocturne evening calm', '--content', 'story magazine']);
    if (story.palette === 'nocturne-amber') nocturneChosen++;
    const dash = roll(['--surface', 'dashboard', '--seed', String(seed)]);
    n++;
    const chosen = dash.palette_decision.candidates
      .find((c) => c.id === dash.palette_decision.chosen);
    if (chosen.fit === 'pass') fitPass++;
    if (dash.hue >= 300 && dash.hue < 360) magentaSerious++;
    assert.ok(!dash.palette_decision.candidates.some((c) => c.id === 'cobalt-gallery'),
      'cobalt must never be a calm-dashboard candidate');
  }
  assert.ok(cobaltChosen >= 1, `cobalt chosen ${cobaltChosen}/12 watch rolls`);
  assert.ok(nocturneChosen >= 1, `nocturne chosen ${nocturneChosen}/12 story rolls`);
  assert.equal(magentaSerious, 0);
  assert.equal(fitPass, n);
});

test('kids dark chosen rate stays low', () => {
  let dark = 0;
  const n = 12;
  for (let seed = 1; seed <= n; seed++) {
    const r = roll(['--character', 'kids-education', '--seed', String(seed)]);
    if (r.polarity === 'dark') dark++;
  }
  assert.ok(dark / n <= 0.25, `kids dark ${dark}/${n}`);
});
