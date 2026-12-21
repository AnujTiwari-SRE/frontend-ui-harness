// check-parallax-layers.test.mjs — node:test suite for Blueprint 39 QA:
// scripts/lib/parallax-plan.mjs (structural plan rules) +
// scripts/check-parallax-layers.mjs (alpha-bounds + pixel-contrast).
// Fixtures: scripts/fixtures/parallax/ (small generated PNG planes +
// manifests). Run: node --test scripts/check-parallax-layers.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateParallaxPlan } from './lib/parallax-plan.mjs';
import { checkParallaxManifest, decodePng, alphaBounds, contrastRatio, oklchToRgb } from './check-parallax-layers.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FIXTURES = join(HERE, 'fixtures', 'parallax');
const load = (name) => JSON.parse(readFileSync(join(FIXTURES, name), 'utf8'));
const codes = (list) => list.map((e) => e.code);

function planErrors(plan, opts = {}) {
  const errors = [], warnings = [];
  const audit = validateParallaxPlan(plan, {
    err: (code, field, message) => errors.push({ code, field, message }),
    warn: (code, field, message) => warnings.push({ code, field, message }),
    ...opts,
  });
  return { errors, warnings, audit };
}
const validPlan = () => load('manifest-pass.json');

test('valid zero-spend plan passes structural validation with audit', () => {
  const { errors, audit } = planErrors(validPlan());
  assert.deepEqual(errors, []);
  assert.equal(audit.pass, true);
  assert.equal(audit.asset_route, 'zero-spend-svg-canvas');
  assert.equal(audit.scenes, 1);
  assert.equal(audit.planes, 3);
});

test('asset_route absent defaults to zero-spend-svg-canvas (no spend by default)', () => {
  const plan = validPlan();
  delete plan.asset_route;
  const { errors, audit } = planErrors(plan);
  assert.deepEqual(errors, []);
  assert.equal(audit.asset_route, 'zero-spend-svg-canvas');
});

test('paid route without cost ack FAILS; with a real ack passes; vague ack fails', () => {
  const noAck = load('manifest-paid-no-ack.json');
  assert.ok(codes(planErrors(noAck).errors).includes('parallax-cost-ack'));

  const vague = validPlan();
  vague.asset_route = 'byok-gemini-paid';
  vague.cost_ack = { acknowledged: true, warning: 'ok go ahead and generate the layers please now' };
  assert.ok(codes(planErrors(vague).errors).includes('parallax-cost-ack'));

  const acked = validPlan();
  acked.asset_route = 'byok-gemini-paid';
  acked.cost_ack = {
    acknowledged: true,
    warning: 'Gemini image generation is paid with no free tier; every layer is billed to my own API key.',
  };
  assert.deepEqual(planErrors(acked).errors, []);
});

test('missing plane FAILS (each of z-scene/z-mid/z-near is mandatory)', () => {
  const missing = load('manifest-missing-plane.json');
  const { errors } = planErrors(missing);
  assert.ok(codes(errors).includes('parallax-plane-missing'));
  assert.match(errors.find((e) => e.code === 'parallax-plane-missing').message, /z-near/);
});

test('scene count, depth order/caps, transparency declaration and alt are enforced', () => {
  const many = validPlan();
  many.scenes = Array.from({ length: 7 }, (_, i) => ({ ...validPlan().scenes[0], id: `scene-${i}` }));
  assert.ok(codes(planErrors(many).errors).includes('parallax-scenes'));

  const flat = validPlan();
  flat.scenes[0].planes[2].depth_factor = 0.1; // near travels less than mid
  assert.ok(codes(planErrors(flat).errors).includes('parallax-plane-depth-order'));

  const wild = validPlan();
  wild.scenes[0].planes[2].depth_factor = 0.9;
  assert.ok(codes(planErrors(wild).errors).includes('parallax-plane-depth-cap'));

  const opaque = validPlan();
  opaque.scenes[0].planes[1].transparent = false;
  assert.ok(codes(planErrors(opaque).errors).includes('parallax-plane-transparent'));

  const jpeg = validPlan();
  jpeg.scenes[0].planes[1].format = 'jpeg';
  assert.ok(codes(planErrors(jpeg).errors).includes('parallax-plane-format'));

  const noAlt = validPlan();
  delete noAlt.scenes[0].planes[1].decorative;
  assert.ok(codes(planErrors(noAlt).errors).includes('parallax-plane-alt'));
});

test('text-safe zones: floor, rect, themes and colour naming are enforced', () => {
  const lowFloor = validPlan();
  lowFloor.scenes[0].text_safe_zones[0].text_role = 'body';
  lowFloor.scenes[0].text_safe_zones[0].min_contrast = 3;
  assert.ok(codes(planErrors(lowFloor).errors).includes('parallax-text-contrast-floor'));

  const badRect = validPlan();
  badRect.scenes[0].text_safe_zones[0].rect = { x: 0.8, y: 0.1, w: 0.6, h: 0.3 };
  assert.ok(codes(planErrors(badRect).errors).includes('parallax-text-safe-rect'));

  const oneTheme = validPlan();
  oneTheme.scenes[0].text_safe_zones[0].themes = ['dark'];
  assert.ok(codes(planErrors(oneTheme).errors).includes('parallax-text-themes'));
  // ...but lawful under a recorded single-explicit theme.
  assert.deepEqual(planErrors(oneTheme, { themeMode: 'single-explicit' }).errors, []);

  const noZones = validPlan();
  noZones.scenes[0].text_safe_zones = [];
  assert.ok(codes(planErrors(noZones).errors).includes('parallax-text-safe-zones'));
  const visualOnly = validPlan();
  visualOnly.scenes[0].has_text = false;
  visualOnly.scenes[0].text_safe_zones = [];
  assert.deepEqual(planErrors(visualOnly).errors, []);
});

test('fallback poster, reduced-motion and small-screen behaviour are mandatory', () => {
  const bare = validPlan();
  delete bare.scenes[0].fallback_poster;
  bare.scenes[0].reduced_motion = 'none';
  bare.scenes[0].small_screen = 'full-parallax';
  const c = codes(planErrors(bare).errors);
  assert.ok(c.includes('parallax-fallback-poster'));
  assert.ok(c.includes('parallax-reduced-motion'));
  assert.ok(c.includes('parallax-small-screen'));
});

test('pixel QA: readable fixture passes with measured contrast + alpha bounds', () => {
  const report = checkParallaxManifest(validPlan(), { assetDir: FIXTURES });
  assert.equal(report.verdict, 'pass', JSON.stringify(report.errors));
  const zone = report.scenes[0].zones[0];
  assert.ok(zone.measured.p5_contrast >= 4.5);
  const mid = report.scenes[0].planes.find((p) => p.role === 'z-mid');
  assert.ok(mid.alpha.transparent_fraction > 0.5);
  assert.ok(mid.alpha.content_bbox.h < 0.5);
});

test('pixel QA: unreadable text FAILS on measured contrast, both themes', () => {
  const report = checkParallaxManifest(load('manifest-unreadable.json'), { assetDir: FIXTURES });
  assert.equal(report.verdict, 'fail');
  const unreadable = report.errors.filter((e) => e.code === 'parallax-zone-unreadable');
  assert.equal(unreadable.length, 2); // light + dark
  assert.match(unreadable[0].message, /1\.14:1/);
});

test('pixel QA: opaque rectangle plane FAILS alpha-bounds', () => {
  const report = checkParallaxManifest(load('manifest-opaque-plane.json'), { assetDir: FIXTURES });
  assert.equal(report.verdict, 'fail');
  assert.ok(codes(report.errors).includes('parallax-plane-not-transparent'));
});

test('pixel QA: missing plane and paid-without-ack FAIL through the checker too', () => {
  const missing = checkParallaxManifest(load('manifest-missing-plane.json'), { assetDir: FIXTURES });
  assert.equal(missing.verdict, 'fail');
  assert.ok(codes(missing.errors).includes('parallax-plane-missing'));
  const paid = checkParallaxManifest(load('manifest-paid-no-ack.json'), { assetDir: FIXTURES });
  assert.equal(paid.verdict, 'fail');
  assert.ok(codes(paid.errors).includes('parallax-cost-ack'));
});

test('pixel QA: a resolved token scrim can rescue a pale scene; unresolved colour fails closed', () => {
  const rescued = load('manifest-unreadable.json');
  rescued.scenes[0].text_safe_zones[0].scrim = 'token';
  rescued.scenes[0].text_safe_zones[0].scrim_color = '#14181f';
  rescued.scenes[0].text_safe_zones[0].scrim_opacity = 0.82;
  assert.equal(checkParallaxManifest(rescued, { assetDir: FIXTURES }).verdict, 'pass');

  const tokenOnly = validPlan();
  delete tokenOnly.scenes[0].text_safe_zones[0].text_color;
  tokenOnly.scenes[0].text_safe_zones[0].text_token = '--foreground';
  const unresolved = checkParallaxManifest(tokenOnly, { assetDir: FIXTURES });
  assert.equal(unresolved.verdict, 'fail');
  assert.ok(codes(unresolved.errors).includes('parallax-zone-text-colour-unresolved'));
  const tokens = { light: { '--foreground': 'oklch(0.99 0 0)' }, dark: { '--foreground': 'oklch(0.99 0 0)' } };
  assert.equal(checkParallaxManifest(tokenOnly, { assetDir: FIXTURES, tokens }).verdict, 'pass');
});

test('PNG decode + alpha bounds + contrast primitives are exact on fixtures', () => {
  const mid = decodePng(readFileSync(join(FIXTURES, 'scene-mid.png')));
  assert.equal(mid.width, 64);
  assert.equal(mid.height, 48);
  const bounds = alphaBounds(mid);
  assert.ok(Math.abs(bounds.transparent_fraction - 31 / 48) < 0.01);
  assert.ok(Math.abs(contrastRatio([255, 255, 255], [0, 0, 0]) - 21) < 0.01);
  assert.deepEqual(oklchToRgb(1, 0, 0), [255, 255, 255]);
  assert.deepEqual(oklchToRgb(0, 0, 0), [0, 0, 0]);
});

test('CLI: exit codes 0 pass / 1 fail on the shipped fixtures', () => {
  const run = (name) => spawnSync(process.execPath,
    [join(HERE, 'check-parallax-layers.mjs'), join(FIXTURES, name)], { encoding: 'utf8' });
  assert.equal(run('manifest-pass.json').status, 0);
  assert.equal(run('manifest-unreadable.json').status, 1);
  assert.equal(run('manifest-missing-plane.json').status, 1);
  assert.equal(run('manifest-paid-no-ack.json').status, 1);
  assert.match(run('manifest-pass.json').stdout, /PASS/);
});
