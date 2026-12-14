// enhance-brief.test.mjs — node:test suite for scripts/enhance-brief.mjs.
// Fixtures are inline; each case writes a temp brief and runs the real CLI
// so exit codes and the stdout JSON report are what get asserted.
// Run: node --test scripts/enhance-brief.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), 'enhance-brief.mjs');

function validBrief() {
  return {
    schema_version: '1.0',
    source: 'agent',
    request: {
      raw: 'website for my salon in Indiranagar, haircut 499, rated 4.9 from 212 reviews',
      surface: 'local-business',
      stack: 'react',
    },
    facts_ledger: {
      known: {
        business_name: 'Studio Nine Salon',
        area: 'Indiranagar',
        haircut_price_inr: 499,
        rating: 4.9,
        review_count: 212,
      },
      inferred: { primary_action: 'book a chair' },
      assumed: [
        { id: 'a1', field: 'walk-in wait', value: '15 minutes', source: 'domain default', rendered: false },
      ],
    },
    business_theme: 'salon',
    archetype_seed: 'L3',
    palette_family: 'rose',
    palette_roles: {
      background: '--background',
      surface: '--card',
      foreground: '--foreground',
      border: '--border',
      primary: '--primary',
      accent: '--accent',
    },
    typography_pairing: 'instrument-manrope',
    component_plan: [
      { catalogue_id: 'sections-hero-split-proof', family: 'hero', section: 'hero' },
      { catalogue_id: 'sections-services-grid', family: 'services', section: 'services' },
      { catalogue_id: 'sections-gallery-grid', family: 'gallery', section: 'gallery' },
      { catalogue_id: 'sections-booking-panel', family: 'booking', section: 'booking' },
      { catalogue_id: 'sections-map-hours-panel', family: 'map-hours', section: 'map-hours' },
      { catalogue_id: 'sections-cta-band', family: 'cta', section: 'cta' },
      { catalogue_id: 'sections-atmospheric-footer', family: 'footer', section: 'footer' },
    ],
    section_order: ['hero', 'services', 'gallery', 'booking', 'map-hours', 'cta', 'footer'],
    sections: [
      { id: 'hero', headline: 'Haircuts in Indiranagar, booked by the slot',
        copy: 'A haircut is ₹499. Rated 4.9 from 212 reviews.' },
    ],
    motion_presets: ['tier-1-reveal', 'hover-lift'],
    imagery_direction: 'Editorial close crops of finished work; quiet backgrounds, true skin tones.',
    copy_voice: {
      tone: 'Confident and concrete: name the service, the time, the price.',
      examples: ['Book a chair for Saturday morning.', 'Walk in, or reserve the slot you want.'],
    },
    constraints: ['Tokens only, no raw hex in components', 'Booking CTA reachable without scrolling on mobile'],
    diversity_baton: {
      previous: {
        archetype: 'L1',
        palette_family: 'azure',
        font_pairing: 'space-grotesk-inter',
        component_ids: ['sections-hero-centered-statement', 'sections-services-list'],
      },
      difference: {
        archetype_differs: true,
        palette_family_differs: true,
        font_pairing_differs: true,
        component_overlap_ratio: 0,
      },
    },
    fallback_reason: null,
    brief_audit: {
      source: 'agent',
      facts: { known: 5, inferred: 1, assumed: 1, invented: [] },
      slop_hits: [],
      theme: 'salon',
      diversity: { measured: true, pass: true },
      catalogue: { planned: 7, valid: 7 },
      verdict: 'pass',
      fallback_reason: null,
    },
  };
}

function run(brief, args = []) {
  const dir = mkdtempSync(join(tmpdir(), 'enhance-brief-'));
  try {
    const path = join(dir, 'brief.json');
    writeFileSync(path, JSON.stringify(brief, null, 2));
    const res = spawnSync(process.execPath, [SCRIPT, 'validate', path, ...args],
      { encoding: 'utf8' });
    return { status: res.status, report: JSON.parse(res.stdout), stderr: res.stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const codes = (list) => list.map((e) => e.code);

test('valid brief passes with a filled audit', () => {
  const { status, report } = run(validBrief());
  assert.equal(status, 0, JSON.stringify(report.errors));
  assert.equal(report.verdict, 'pass');
  assert.deepEqual(report.errors, []);
  assert.deepEqual(report.warnings, []);
  assert.equal(report.brief_audit.theme, 'salon');
  assert.equal(report.brief_audit.catalogue.valid, 7);
  assert.equal(report.brief_audit.diversity.pass, true);
  assert.equal(report.brief_audit.fallback_reason, null);
});

test('audit command is an alias for validate', () => {
  const dir = mkdtempSync(join(tmpdir(), 'enhance-brief-'));
  try {
    const path = join(dir, 'brief.json');
    writeFileSync(path, JSON.stringify(validBrief()));
    const res = spawnSync(process.execPath, [SCRIPT, 'audit', path], { encoding: 'utf8' });
    assert.equal(res.status, 0);
    assert.equal(JSON.parse(res.stdout).verdict, 'pass');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('invented number in copy is rejected', () => {
  const brief = validBrief();
  brief.sections[0].copy = 'Join 5000 happy clients this month.';
  const { status, report } = run(brief);
  assert.equal(status, 1);
  assert.equal(report.verdict, 'fail');
  assert.ok(codes(report.errors).includes('invented-fact'));
  assert.equal(report.brief_audit.facts.invented[0].token, '5000');
});

test('assumed fact used without the assumed flag is rejected', () => {
  const brief = validBrief();
  brief.sections[0].copy = 'Walk-ins wait about 15 minutes.';
  const { status, report } = run(brief);
  assert.equal(status, 1);
  assert.ok(codes(report.errors).includes('unflagged-assumed-fact'));

  const flagged = validBrief();
  flagged.sections[0] = { ...flagged.sections[0], assumed: true,
    copy: 'Walk-ins wait about 15 minutes.' };
  const ok = run(flagged);
  assert.equal(ok.status, 0, JSON.stringify(ok.report.errors));
  assert.equal(ok.report.brief_audit.facts.assumed_used.length, 1);
  assert.deepEqual(ok.report.warnings, []);
});

test('banned slop phrase is rejected, case-insensitively', () => {
  const brief = validBrief();
  brief.copy_voice.examples = ['A Seamless experience that will elevate your look.'];
  const { status, report } = run(brief);
  assert.equal(status, 1);
  assert.ok(codes(report.errors).includes('slop'));
  const phrases = report.brief_audit.slop_hits.map((h) => h.phrase);
  assert.ok(phrases.includes('seamless'));
  assert.ok(phrases.includes('elevate your'));
});

test('diversity repeat against the previous build is rejected', () => {
  const brief = validBrief();
  brief.diversity_baton.previous = {
    archetype: 'L3',
    palette_family: 'rose',
    font_pairing: 'instrument-manrope',
    component_ids: brief.component_plan.map((e) => e.catalogue_id),
  };
  brief.diversity_baton.difference = {};
  const { status, report } = run(brief);
  assert.equal(status, 1);
  assert.ok(codes(report.errors).includes('diversity-repeat'));
  assert.equal(report.brief_audit.diversity.component_overlap.ratio, 1);
});

test('invalid fallback_reason enum is rejected', () => {
  const brief = validBrief();
  brief.fallback_reason = 'looked-better';
  const { status, report } = run(brief);
  assert.equal(status, 1);
  assert.ok(codes(report.errors).some((c) => c === 'enum'));
});

test('unknown catalogue id and raw hex palette role are rejected', () => {
  const brief = validBrief();
  brief.component_plan[0] = { catalogue_id: 'sections-hero-invented', family: 'hero', section: 'hero' };
  brief.palette_roles.primary = '#b03060';
  const { status, report } = run(brief);
  assert.equal(status, 1);
  assert.ok(codes(report.errors).includes('unknown-component'));
  assert.ok(codes(report.errors).includes('palette-raw-hex'));
});

test('--strict promotes warnings (missing audit) to failure', () => {
  const brief = validBrief();
  delete brief.brief_audit;
  const relaxed = run(brief);
  assert.equal(relaxed.status, 0, JSON.stringify(relaxed.report.errors));
  assert.ok(codes(relaxed.report.warnings).includes('audit-missing'));

  const strict = run(brief, ['--strict']);
  assert.equal(strict.status, 1);
  assert.equal(strict.report.verdict, 'fail');
  assert.equal(strict.report.strict, true);
});

test('--repair drops unknown ids and sets fallback_reason, never silently', () => {
  const brief = validBrief();
  brief.component_plan.push({ catalogue_id: 'sections-hero-invented', family: 'hero', section: 'hero' });
  brief.component_plan[1].family = 'gallery'; // wrong family, correctable from catalogue
  delete brief.brief_audit;
  const { status, report } = run(brief, ['--repair']);
  assert.equal(status, 0, JSON.stringify(report.errors));
  assert.equal(report.verdict, 'pass');
  assert.equal(report.brief_audit.fallback_reason, 'missing-catalogue-match');
  assert.ok(report.repairs.some((r) => r.action === 'drop-unknown-component'));
  assert.ok(report.repairs.some((r) => r.action === 'correct-family'));
  assert.ok(report.repairs.some((r) => r.action === 'set-fallback-reason'));
  const repaired = report.repaired_brief;
  assert.equal(repaired.fallback_reason, 'missing-catalogue-match');
  assert.ok(repaired.fallback_note);
  assert.ok(!repaired.component_plan.some((e) => e.catalogue_id === 'sections-hero-invented'));
  assert.equal(repaired.component_plan[1].family, 'services');
  assert.equal(repaired.brief_audit.verdict, 'pass');
});

test('--repair does not rewrite slop or invented facts', () => {
  const brief = validBrief();
  brief.copy_voice.examples = ['A seamless booking flow for 9000 clients.'];
  const { status, report } = run(brief, ['--repair']);
  assert.equal(status, 1);
  assert.ok(codes(report.errors).includes('slop'));
  assert.ok(codes(report.errors).includes('invented-fact'));
  assert.equal(report.brief_audit.fallback_reason, null);
});

test('CLI runs when invoked through a symlinked path (main-guard realpath)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'enhance-brief-symlink-'));
  try {
    const link = join(dir, 'enhance-brief-link.mjs');
    symlinkSync(SCRIPT, link);
    const briefPath = join(dir, 'brief.json');
    writeFileSync(briefPath, JSON.stringify(validBrief()));
    const r = spawnSync(process.execPath, [link, 'validate', briefPath], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.ok(r.stdout.trim().length > 0, 'stdout must not be empty via symlink');
    const report = JSON.parse(r.stdout);
    assert.equal(report.verdict, 'pass');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// --- v20 palette character ---
test('loud dashboard brief is rejected for calm-professional character', () => {
  const brief = validBrief();
  brief.request.surface = 'dashboard';
  brief.business_theme = 'devtools-saas';
  brief.character = { class: 'calm-professional', source: 'inferred' };
  brief.palette_family = 'magenta';
  const { status, report } = run(brief);
  assert.equal(status, 1);
  assert.ok(codes(report.errors).includes('palette-character-fit'), JSON.stringify(report.errors));
  assert.equal(report.brief_audit.palette_character.class, 'calm-professional');
  assert.equal(report.brief_audit.palette_character.fit, 'fail');
  assert.equal(report.brief_audit.palette_character.loud, true);
  assert.equal(report.brief_audit.palette_character.accent_budget_pct, 4);
});

test('calm dashboard brief passes with palette_character audit', () => {
  const brief = validBrief();
  brief.request.surface = 'dashboard';
  brief.business_theme = 'devtools-saas';
  brief.character = { class: 'calm-professional', source: 'inferred' };
  brief.palette_family = 'azure';
  brief.palette_rationale = 'Deep ink neutrals with a muted azure primary and brass counter-accent: rich inside the calm caps, accent held to the active nav and one CTA.';
  brief.typography_rationale = 'Archivo display with Inter body reads as an instrument panel; headings wrap long product names at 390px without clipping.';
  brief.diversity_baton.previous.palette_family = 'amber';
  const { status, report } = run(brief, ['--strict']);
  assert.equal(status, 0, JSON.stringify(report.errors) + JSON.stringify(report.warnings));
  assert.deepEqual(report.brief_audit.palette_character,
    { class: 'calm-professional', fit: 'pass', accent_budget_pct: 4, loud: false });
  assert.ok(report.brief_audit.palette_rationale.includes('brass'));
  assert.ok(report.brief_audit.typography_rationale.includes('390px'));
  assert.equal(report.brief_audit.diversity_distance.measured, true);
  assert.ok(report.brief_audit.diversity_distance.score > 0.5);
});

test('explicit allow_loud override lifts the character check', () => {
  const brief = validBrief();
  brief.request.surface = 'dashboard';
  brief.business_theme = 'devtools-saas';
  brief.character = { class: 'calm-professional', allowLoud: true };
  brief.palette_family = 'magenta';
  brief.diversity_baton.previous.palette_family = 'amber';
  const { report } = run(brief);
  assert.ok(!codes(report.errors).includes('palette-character-fit'), JSON.stringify(report.errors));
  assert.equal(report.brief_audit.palette_character.loud, false);
});

test('brief without character audits as unclassified and still passes strict shape', () => {
  const { status, report } = run(validBrief());
  assert.equal(status, 0, JSON.stringify(report.errors));
  assert.deepEqual(report.brief_audit.palette_character,
    { class: null, fit: 'pass', accent_budget_pct: 8, loud: false });
});

test('character without rationale fails strict (proof manifest required)', () => {
  const brief = validBrief();
  brief.request.surface = 'dashboard';
  brief.business_theme = 'devtools-saas';
  brief.character = { class: 'calm-professional', source: 'inferred' };
  brief.palette_family = 'azure';
  brief.diversity_baton.previous.palette_family = 'amber';
  const { status, report } = run(brief, ['--strict']);
  assert.equal(status, 1);
  assert.ok(codes(report.warnings).includes('palette-rationale-missing'));
  assert.ok(codes(report.warnings).includes('typography-rationale-missing'));
  assert.equal(report.brief_audit.palette_rationale, null);
});
