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
const ROLL = join(dirname(fileURLToPath(import.meta.url)), 'roll-brief.mjs');

// v20.6.1: fixtures carry a real scored palette_decision from the seeded
// roll (cached per argument set), with AI-authored rationale filled in —
// exactly the brief-author workflow the validator measures.
const decisionCache = new Map();
function rolledDecision(args, rationale, typographyRationale) {
  const key = args.join(' ');
  if (!decisionCache.has(key)) {
    const dir = mkdtempSync(join(tmpdir(), 'roll-memory-'));
    try {
      const res = spawnSync(process.execPath,
        [ROLL, ...args, '--memory-dir', dir], { encoding: 'utf8' });
      assert.equal(res.status, 0, res.stderr);
      decisionCache.set(key, JSON.parse(res.stdout));
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }
  const roll = JSON.parse(JSON.stringify(decisionCache.get(key)));
  const decision = roll.palette_decision;
  decision.rationale = rationale;
  decision.rationale_status = 'authored';
  decision.typography.rationale = typographyRationale;
  decision.typography.rationale_status = 'authored';
  return { roll, decision };
}
function salonRoll() {
  const { roll, decision } = rolledDecision(
    ['--business', 'salon', '--surface', 'local-business', '--seed', '1',
     '--audience', 'Indiranagar salon clients booking haircuts',
     '--mood', 'warm welcoming', '--content', 'hair salon booking',
     '--locality', 'Indiranagar'],
    'placeholder', 'placeholder');
  const chosen = decision.candidates.find((c) => c.id === decision.chosen);
  decision.rationale =
    `${chosen.id} ${roll.hueFamily} system fits the warm-local character for Indiranagar salon clients booking haircuts: warm neutrals carry the price board without shouting, and it beat ${decision.runner_ups[0]} because that accent read jewellery-counter rather than chair-side. ${chosen.typography.display} display with ${chosen.typography.body} body keeps prices direct at large sizes.`;
  decision.typography.rationale =
    `${chosen.typography.display} display with ${chosen.typography.body} body (${chosen.typography.pairing_id}) pairs a warm headline voice with a plain booking-form body; long salon names wrap at 390px without clipping.`;
  return { roll, decision };
}

function validBrief() {
  const salon = salonRoll();
  return {
    schema_version: '1.0',
    source: 'agent',
    project: 'studio-nine-salon',
    stack: 'react-tailwind',
    stack_reason: 'Component-rich booking surface; React front end with catalogue imports.',
    concept: {
      id: 'workshop-bench',
      metaphor: 'The page is a workbench: services and prices laid out in reach order, booking in the middle.',
      scene: 'Bench layout: monumental-type hero, ledger-rows services, frameless-reel gallery and booking panel in reach order.',
    },
    request: {
      raw: 'website for my salon in Indiranagar, haircut 499, rated 4.9 from 212 reviews',
      surface: 'local-business',
      stack: 'react-tailwind',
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
    theme: { mode: 'toggle', default_theme: 'system',
      rationale: 'Salon clients book from phones in daylight and at night; system-first with a visible header toggle.' },
    responsive: { breakpoints_checked: [320, 390, 768, 1024, 1440, 2560],
      nav_pattern: 'hamburger-sheet', touch_targets: 44,
      motion_small_screen: 'reduced', data_rule: 'scroll-or-stack',
      rationale: 'Single-column stack under 768, sheet nav, price table scrolls in its wrapper, hero motion reduced on touch.' },
    archetype_seed: 'L3',
    palette_family: salon.roll.hueFamily,
    palette: salon.roll.palette,
    polarity: salon.roll.polarity,
    palette_resolved: salon.roll.palette_resolved,
    ...(salon.roll.bespoke ? { bespoke: true, seedHue: salon.roll.seedHue,
      bespoke_params: salon.roll.bespoke_params, primary: salon.roll.primary,
      accent: salon.roll.accent, background: salon.roll.background } : {}),
    character: { class: 'warm-local', source: 'business-theme' },
    colour_choice: { mode: 'roll', recorded: true },
    palette_roles: {
      background: '--background',
      surface: '--card',
      foreground: '--foreground',
      border: '--border',
      primary: '--primary',
      accent: '--accent',
    },
    typography_pairing: salon.roll.fontPairing.id,
    palette_decision: salon.decision,
    palette_rationale: salon.decision.rationale,
    typography_rationale: salon.decision.typography.rationale,
    // Source-mix compliant: 3 of 5 coverable ids are vengeance/skiper/
    // twentyfirst (services + map-hours have no new-library coverage and
    // are auto-excepted in the audit), plus a shadcn booking primitive.
    component_plan: [
      { catalogue_id: 'vengeance-aurora-hero', family: 'hero', section: 'hero' },
      { catalogue_id: 'sections-services-grid', family: 'services', section: 'services' },
      { catalogue_id: 'skiper-coverflow-carousel', family: 'gallery', section: 'gallery' },
      { catalogue_id: 'shadcn-date-picker', family: 'booking', section: 'booking' },
      { catalogue_id: 'sections-map-hours-panel', family: 'map-hours', section: 'map-hours' },
      { catalogue_id: 'twentyfirst-cta-banner-panel', family: 'cta', section: 'cta' },
      { catalogue_id: 'sections-atmospheric-footer', family: 'footer', section: 'footer' },
    ],
    section_order: ['hero', 'services', 'gallery', 'booking', 'map-hours', 'cta', 'footer'],
    composition: {
      mode: 'frameless-editorial',
      product_object: 'the chair-side price board',
      section_map: [
        { section: 'hero', family: 'monumental-type', framing: 'none', align: 'left', width: 'wide', type_tier: 'display-xl', padding_tier: 'xl' },
        { section: 'services', family: 'ledger-rows', framing: 'hairline', align: 'left', width: 'narrow', type_tier: 'h2-marketing', padding_tier: 'lg' },
        { section: 'gallery', family: 'frameless-reel', framing: 'none', align: 'left', width: 'full', type_tier: 'h2-marketing-sm', padding_tier: 'md' },
        { section: 'booking', family: 'panel', framing: 'boxed', align: 'left', width: 'narrow', type_tier: 'h2-marketing', padding_tier: 'lg', functional_box_reason: 'booking form controls' },
        { section: 'map-hours', family: 'ledger-rows', framing: 'hairline', align: 'left', width: 'wide', type_tier: 'h2-marketing-sm', padding_tier: 'md' },
        { section: 'cta', family: 'prose-column', framing: 'none', align: 'left', width: 'narrow', type_tier: 'display-lg', padding_tier: 'xl' },
        { section: 'footer', family: 'hairline-index', framing: 'hairline', align: 'left', width: 'wide', type_tier: 'body', padding_tier: 'sm' },
      ],
    },
    sections: [
      { id: 'hero', headline: 'Haircuts in Indiranagar, booked by the slot',
        copy: 'A haircut is ₹499. Rated 4.9 from 212 reviews.' },
    ],
    art_direction: {
      rationale: 'Studio Nine salon in Indiranagar sells trust and craft: bench-order layout, price-first typography and chair-side photography carry the booking decision.',
      anti_default: { cluster: 'cream-serif-terracotta', declaration: 'Warmth comes from photography and price clarity on token surfaces, not a cream serif template.' },
      orchestrated_moment: { section: 'hero', description: 'Hero headline settles once with the price chip; everything after stays still.', reduced_motion_fallback: 'Static headline and price chip, no movement.' },
      type_layout_intent: { display_role: 'Display voice is direct and price-led at large scale.', layout_rhythm: 'Tight bench rhythm: short sections, prices always in reach.' },
    },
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
      stack: 'react-tailwind',
      concept: { id: 'workshop-bench' },
      source_mix: { total: 7 },
      concept_repeat: { status: 'pass' },
      art_direction: { present: true, pass: true },
      motion_choreography: { present: false, trigger: false, pass: true },
      scene_3d: { present: false, trigger: false, pass: true },
      contracts: { present: false, trigger: false, pass: true },
      composition: { mode: 'frameless-editorial', pass: true },
      colour_choice: { mode: 'roll', recorded: true },
      palette_decision: { present: true, pass: true },
      theme_toggle: { present: true, mode: 'toggle', pass: true },
      responsive: { present: true, pass: true },
      parallax_plan: { present: false, trigger: false, pass: true },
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
    palette_family: 'orange',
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

// --- v20.6 palette character constraint: measured fit gates ---
test('loud magenta dashboard brief IS rejected by character (v20.6)', () => {
  const brief = validBrief();
  brief.request.surface = 'dashboard';
  brief.business_theme = 'devtools-saas';
  brief.character = { class: 'calm-professional', source: 'inferred' };
  brief.palette_family = 'magenta';
  brief.palette = 'bespoke-330';
  brief.palette_resolved = { primary: { l: 0.55, c: 0.18, h: 330 }, accent: { l: 0.6, c: 0.15, h: 10 }, polarity: 'dark' };
  const { report } = run(brief);
  assert.ok(codes(report.errors).includes('palette-character-fit'), JSON.stringify(report.errors));
  assert.equal(report.brief_audit.palette_character.fit, 'fail');
  assert.equal(report.brief_audit.palette_character.loud, true);
  assert.equal(report.brief_audit.palette_character.selection, 'character-constraint');
});

test('banana-ultraviolet probe FAILS strict (v20.6 measured validator)', () => {
  const brief = validBrief();
  brief.palette_family = 'banana-ultraviolet';
  brief.character = { class: 'luxury-kids-finance', source: 'explicit' };
  const { status, report } = run(brief, ['--strict']);
  assert.equal(status, 1);
  assert.ok(codes(report.errors).includes('palette-family-enum'));
  assert.ok(codes(report.errors).includes('palette-character-unknown'));
});

test('dashboard brief passes strict with measured palette_character audit', () => {
  const brief = validBrief();
  brief.request.surface = 'dashboard';
  brief.business_theme = 'devtools-saas';
  brief.character = { class: 'calm-professional', source: 'inferred' };
  brief.composition = { mode: 'workspace-panel', section_map: brief.section_order.map((section) => ({ section, family: 'panel', framing: 'boxed' })) };
  const dash = rolledDecision(
    ['--surface', 'dashboard', '--seed', '1',
     '--audience', 'ops engineers watching pipelines',
     '--mood', 'calm serious', '--content', 'ci dashboard'],
    'placeholder', 'placeholder');
  const dashChosen = dash.decision.candidates.find((c) => c.id === dash.decision.chosen);
  dash.decision.rationale =
    `${dashChosen.id} ${dash.roll.hueFamily} system on deep ink neutrals fits calm-professional character for ops engineers watching pipelines: the primary marks the one failing stage without magenta alarm colour, and it beat ${dash.decision.runner_ups[0]} because that accent competed with info status. ${dashChosen.typography.display} display with ${dashChosen.typography.body} body keeps dense tables tabular.`;
  dash.decision.typography.rationale =
    `${dashChosen.typography.display} display with ${dashChosen.typography.body} body (${dashChosen.typography.pairing_id}) gives instrument-panel headings and tabular figures; long pipeline names wrap at 390px without clipping.`;
  brief.palette = dash.roll.palette;
  brief.palette_family = dash.roll.hueFamily;
  brief.polarity = dash.roll.polarity;
  brief.palette_resolved = dash.roll.palette_resolved;
  if (dash.roll.bespoke) {
    brief.bespoke = true; brief.seedHue = dash.roll.seedHue;
    brief.bespoke_params = dash.roll.bespoke_params;
    brief.primary = dash.roll.primary; brief.accent = dash.roll.accent;
    brief.background = dash.roll.background;
  }
  brief.palette_decision = dash.decision;
  brief.typography_pairing = dash.roll.fontPairing.id;
  brief.palette_rationale = dash.decision.rationale;
  brief.typography_rationale = dash.decision.typography.rationale;
  brief.diversity_baton.previous.palette_family = 'azure';
  const { status, report } = run(brief, ['--strict']);
  assert.equal(status, 0, JSON.stringify(report.errors) + JSON.stringify(report.warnings));
  assert.equal(report.brief_audit.palette_character.class, 'calm-professional');
  assert.equal(report.brief_audit.palette_character.fit, 'pass');
  assert.equal(report.brief_audit.palette_character.accent_budget_pct, 4);
  assert.equal(report.brief_audit.palette_character.selection, 'character-constraint');
});

test('brief without character fails strict (character must be classified)', () => {
  const brief = validBrief();
  delete brief.character;
  const { status, report } = run(brief, ['--strict']);
  assert.equal(status, 1);
  assert.ok(codes(report.warnings).includes('palette-character-missing'));
});

// --- v20.6.1 palette decision: scored candidates + authored rationale ---
test('missing palette_decision fails strict (v20.6.1)', () => {
  const brief = validBrief();
  delete brief.palette_decision;
  const { status, report } = run(brief, ['--strict']);
  assert.equal(status, 1);
  assert.ok(codes(report.warnings).includes('palette-decision-missing'));
});

test('generic palette rationale FAILS strict (v20.6.1)', () => {
  const brief = validBrief();
  brief.palette_decision.rationale =
    'Modern and clean colours that look great and are vibrant and engaging for everyone who visits this beautiful website today and tomorrow.';
  brief.palette_rationale = brief.palette_decision.rationale;
  const { status, report } = run(brief, ['--strict']);
  assert.equal(status, 1);
  assert.ok(codes(report.errors).includes('palette-decision-rationale'),
    JSON.stringify(report.errors));
});

test('tampered candidate score FAILS (scores recompute, v20.6.1)', () => {
  const brief = validBrief();
  const chosen = brief.palette_decision.candidates
    .find((c) => c.id === brief.palette_decision.chosen);
  chosen.score += 5;
  const { status, report } = run(brief, ['--strict']);
  assert.equal(status, 1);
  assert.ok(codes(report.errors).includes('palette-decision-score'));
});

test('low-score chosen palette FAILS strict (v20.6.1)', async () => {
  const { scoreCandidate } = await import('./lib/palette-scoring.mjs');
  const brief = validBrief();
  const d = brief.palette_decision;
  const chosen = d.candidates.find((c) => c.id === d.chosen);
  // Dull the chosen system honestly: recompute its recorded score so the
  // only failure is the floor, not tampering.
  for (const pol of ['light', 'dark']) {
    chosen.roles[pol].primary = 'oklch(0.55 0.04 38)';
    chosen.roles[pol].accent = 'oklch(0.5 0.03 55)';
  }
  const rescored = scoreCandidate(chosen, d.context);
  chosen.score = rescored.score;
  chosen.subscores = rescored.subscores;
  assert.ok(chosen.score < 68, `dulled chosen scores ${chosen.score}`);
  const { status, report } = run(brief, ['--strict']);
  assert.equal(status, 1);
  assert.ok(codes(report.errors).includes('palette-decision-low-score'),
    JSON.stringify(report.errors));
});

test('non-top choice without justification FAILS; justified override passes (v20.6.1)', () => {
  const brief = validBrief();
  const d = brief.palette_decision;
  const ranked = [...d.candidates].sort((a, b) => b.score - a.score);
  const worst = ranked[ranked.length - 1];
  assert.ok(ranked[0].score - worst.score > 1.5, 'fixture needs a clear non-top candidate');
  const applyChoice = (b) => {
    b.palette_decision.chosen = worst.id;
    b.palette_decision.runner_ups = ranked.filter((c) => c.id !== worst.id)
      .slice(0, 2).map((c) => c.id);
    delete b.palette_decision.tie_break;
    b.palette = worst.palette;
    b.palette_family = worst.hue === null ? 'neutral'
      : ['red','orange','amber','chartreuse','green','emerald','cyan','azure','blue','violet','magenta','rose'][Math.floor(((worst.hue % 360) + 360) % 360 / 30)];
    b.typography_pairing = worst.typography.pairing_id;
    const rationale = `${worst.id} ${b.palette_family} system fits warm-local character for Indiranagar salon clients booking haircuts, and it was picked over ${ranked[0].id} for the chair-side price board. ${worst.typography.display} display with ${worst.typography.body} body keeps prices direct at large sizes.`;
    b.palette_decision.rationale = rationale;
    b.palette_rationale = rationale;
    const typeRationale = `${worst.typography.display} display with ${worst.typography.body} body (${worst.typography.pairing_id}) was chosen with this palette for the salon price board and booking form.`;
    b.palette_decision.typography = { pairing_id: worst.typography.pairing_id,
      voice: worst.typography.voice, rationale: typeRationale, rationale_status: 'authored' };
    b.typography_rationale = typeRationale;
    b.diversity_baton.previous.palette_family = 'azure';
    b.diversity_baton.previous.font_pairing = 'space-grotesk-inter';
    if (b.palette_family === 'azure') b.diversity_baton.previous.palette_family = 'rose';
    if (b.typography_pairing === 'space-grotesk-inter') b.diversity_baton.previous.font_pairing = 'archivo-inter';
    return b;
  };
  const unjustified = run(applyChoice(validBrief()), ['--strict']);
  assert.equal(unjustified.status, 1);
  assert.ok(codes(unjustified.report.errors).includes('palette-decision-not-top'),
    JSON.stringify(unjustified.report.errors));

  const justifiedBrief = applyChoice(validBrief());
  justifiedBrief.palette_decision.override = { kind: 'ai-justified',
    reason: 'Owner supplied chair upholstery swatches matching this system; recorded at the salon visit.' };
  const justified = run(justifiedBrief, ['--strict']);
  assert.ok(!codes(justified.report.errors).some((c) => c.startsWith('palette-decision')),
    JSON.stringify(justified.report.errors));
});

test('user roll-3 pick of a runner-up is a justified choice (v20.6.1)', () => {
  const brief = validBrief();
  const d = brief.palette_decision;
  const ranked = [...d.candidates].sort((a, b) => b.score - a.score);
  const pick = ranked[2];
  brief.colour_choice = {
    mode: 'roll-3-options',
    options: ranked.slice(0, 3).map((c) => ({ candidate_id: c.id, palette: c.palette, score: c.score })),
    chosen: pick.id, chosen_by: 'user',
  };
  d.chosen = pick.id;
  d.runner_ups = ranked.filter((c) => c.id !== pick.id).slice(0, 2).map((c) => c.id);
  delete d.tie_break;
  brief.palette = pick.palette;
  brief.palette_family = pick.hue === null ? 'neutral'
    : ['red','orange','amber','chartreuse','green','emerald','cyan','azure','blue','violet','magenta','rose'][Math.floor(((pick.hue % 360) + 360) % 360 / 30)];
  brief.typography_pairing = pick.typography.pairing_id;
  const rationale = `${pick.id} ${brief.palette_family} system fits warm-local character for Indiranagar salon clients booking haircuts; the owner picked it over ${ranked[0].id} from the three options shown. ${pick.typography.display} display with ${pick.typography.body} body keeps prices direct.`;
  d.rationale = rationale;
  brief.palette_rationale = rationale;
  const typeRationale = `${pick.typography.display} display with ${pick.typography.body} body (${pick.typography.pairing_id}) travels with the owner-picked palette for the price board.`;
  d.typography = { pairing_id: pick.typography.pairing_id, voice: pick.typography.voice,
    rationale: typeRationale, rationale_status: 'authored' };
  brief.typography_rationale = typeRationale;
  if (brief.palette_family === 'azure') brief.diversity_baton.previous.palette_family = 'rose';
  if (brief.typography_pairing === 'space-grotesk-inter') brief.diversity_baton.previous.font_pairing = 'archivo-inter';
  const { report } = run(brief, ['--strict']);
  assert.ok(!codes(report.errors).some((c) => c.startsWith('palette-decision') || c.startsWith('colour-choice')),
    JSON.stringify(report.errors));
});

test('theme-null with character classified passes strict (v20.6)', () => {
  const brief = validBrief();
  brief.business_theme = null;
  brief.brief_audit.theme = null;
  const { status, report } = run(brief, ['--strict']);
  assert.equal(status, 0, JSON.stringify(report.errors) + JSON.stringify(report.warnings));
});

test('generic seeded brief FAILS strict (v20.6 art-direction hardening)', () => {
  const brief = validBrief();
  brief.art_direction.rationale = 'A polished digital experience that will showcase features and benefits with a thoughtful layout for users everywhere.';
  brief.art_direction.type_layout_intent.layout_rhythm = 'Consistent card grids with equal padding throughout every section of the page.';
  const { status } = run(brief, ['--strict']);
  assert.equal(status, 1);
});

test('boxed composition over budget FAILS (v20.6)', () => {
  const brief = validBrief();
  brief.composition.section_map = brief.section_order.map((section) => ({
    section, family: 'card-grid', framing: 'boxed', align: 'center', width: 'wide', type_tier: 'h2', padding_tier: 'lg' }));
  const { status, report } = run(brief, ['--strict']);
  assert.equal(status, 1);
  assert.ok(codes(report.errors).some((c) => c.startsWith('composition-')));
});

test('component-less frameless sections pass strict (v20.6)', () => {
  const brief = validBrief();
  brief.section_order = [...brief.section_order.slice(0, 6), 'manifesto', 'footer'];
  brief.composition.section_map = [
    ...brief.composition.section_map.slice(0, 6),
    { section: 'manifesto', family: 'monumental-type', framing: 'none', align: 'left', width: 'full', type_tier: 'display-xl', padding_tier: 'xl', component_less: true },
    brief.composition.section_map[6],
  ];
  const { status, report } = run(brief, ['--strict']);
  assert.equal(status, 0, JSON.stringify(report.errors) + JSON.stringify(report.warnings));
});

// --- v20.2 stack picker, concept, source-mix quota ---

function vanillaPlan() {
  return [
    { catalogue_id: 'vanilla-hero-spotlight-html', family: 'hero', section: 'hero' },
    { catalogue_id: 'vanilla-services-html', family: 'services', section: 'services' },
    { catalogue_id: 'vanilla-gallery-masonry-html', family: 'gallery', section: 'gallery' },
    { catalogue_id: 'vanilla-pricing-toggle-html', family: 'pricing', section: 'pricing' },
    { catalogue_id: 'vanilla-cta-banner-html', family: 'cta', section: 'cta' },
  ];
}
function adapterPlan(suffix) {
  return [
    { catalogue_id: `adapters-announcement-bar-${suffix}`, family: 'announcement', section: 'hero' },
    { catalogue_id: `adapters-faq-accordion-section-${suffix}`, family: 'faq', section: 'services' },
    { catalogue_id: `adapters-stats-band-${suffix}`, family: 'stats', section: 'gallery' },
    { catalogue_id: `adapters-legal-grid-footer-${suffix}`, family: 'footer', section: 'footer' },
  ];
}
function withPlan(brief, plan) {
  const sections = [...new Set(plan.map((e) => e.section))];
  const fams = ['monumental-type','ledger-rows','frameless-reel','prose-column','hairline-index','split-bleed','product-object','data-table'];
  brief.composition = { mode: 'frameless-editorial', product_object: 'the chair-side price board',
    section_map: sections.map((section, i) => ({ section, family: fams[i % fams.length],
      framing: i % 3 === 2 ? 'tint-band' : (i % 2 ? 'hairline' : 'none'),
      align: 'left', width: ['wide','narrow','full'][i % 3], type_tier: 'h2-marketing',
      padding_tier: ['xl','lg','md','sm'][i % 4] })) };
  brief.component_plan = plan;
  brief.section_order = [...new Set(plan.map((e) => e.section))];
  return brief;
}
function runWithHistory(brief, builds, args = []) {
  const dir = mkdtempSync(join(tmpdir(), 'enhance-brief-history-'));
  try {
    writeFileSync(join(dir, 'generation-history.json'), JSON.stringify({ version: 1, cap: 25, builds }));
    writeFileSync(join(dir, 'diversity-state.json'), JSON.stringify({ diversityWindow: 3 }));
    return run(brief, ['--memory-dir', dir, ...args]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('source-mix quota passes on the valid brief and is audited with auto-exceptions', () => {
  const { status, report } = run(validBrief(), ['--strict']);
  assert.equal(status, 0, JSON.stringify(report.errors) + JSON.stringify(report.warnings));
  const mix = report.brief_audit.source_mix;
  assert.equal(mix.total, 7);
  assert.equal(mix.coverable, 6); // v20.4: map-hours gained Watermelon coverage; services still none
  assert.equal(mix.new_library, 3);
  assert.equal(mix.share, 0.5);
  assert.equal(mix.shadcn, 1);
  assert.ok(mix.exceptions.some((e) => e.auto && e.family === 'services' && e.reason));
  assert.equal(report.brief_audit.stack, 'react-tailwind');
  assert.equal(report.brief_audit.concept.id, 'workshop-bench');
  assert.equal(report.brief_audit.concept.registered_seed, true);
  assert.equal(report.brief_audit.concept_repeat.status, 'pass');
});

test('quota: plan of only sections/aceternity fails quota (shadcn only for interactive families, v20.6)', () => {
  const brief = withPlan(validBrief(), [
    { catalogue_id: 'sections-hero-split-proof', family: 'hero', section: 'hero' },
    { catalogue_id: 'aceternity-bento-grid', family: 'bento', section: 'services' },
    { catalogue_id: 'sections-gallery-grid', family: 'gallery', section: 'gallery' },
    { catalogue_id: 'sections-cta-band', family: 'cta', section: 'cta' },
  ]);
  const { status, report } = run(brief);
  assert.equal(status, 1);
  assert.ok(codes(report.errors).includes('source-mix-quota'), JSON.stringify(report.errors));
  assert.ok(!codes(report.errors).includes('source-mix-shadcn'), 'cta is not interactive; no shadcn injection');
  assert.equal(report.brief_audit.source_mix.share, 0);
  assert.equal(report.brief_audit.source_mix.shadcn, 0);
});

test('quota exception with a reason passes and is audited; without a reason it fails', () => {
  const plan = [
    { catalogue_id: 'sections-hero-split-proof', family: 'hero', section: 'hero' },
    { catalogue_id: 'aceternity-bento-grid', family: 'bento', section: 'services' },
    { catalogue_id: 'sections-gallery-grid', family: 'gallery', section: 'gallery' },
    { catalogue_id: 'sections-cta-band', family: 'cta', section: 'cta' },
  ];
  const excepted = withPlan(validBrief(), plan);
  excepted.source_mix_exceptions = [
    { rule: 'source-mix-quota', reason: 'Client supplied approved section designs for this rebuild.' },
  ];
  const ok = run(excepted);
  assert.equal(ok.status, 0, JSON.stringify(ok.report.errors));
  const manual = ok.report.brief_audit.source_mix.exceptions.filter((e) => !e.auto);
  assert.equal(manual.length, 1);
  assert.ok(manual.every((e) => e.reason));

  const silent = withPlan(validBrief(), plan);
  silent.source_mix_exceptions = [{ rule: 'source-mix-quota' }];
  const bad = run(silent);
  assert.equal(bad.status, 1);
  assert.ok(codes(bad.report.errors).includes('source-mix-exception'));
});

test('concept: strict mode requires it, plain string normalises to a slug id', () => {
  const missing = validBrief();
  delete missing.concept;
  const relaxed = run(missing);
  assert.equal(relaxed.status, 0, JSON.stringify(relaxed.report.errors));
  assert.ok(codes(relaxed.report.warnings).includes('concept-missing'));
  assert.equal(run(missing, ['--strict']).status, 1);

  const plain = validBrief();
  plain.concept = 'Workshop Bench';
  const ok = run(plain, ['--strict']);
  assert.equal(ok.status, 1, 'plain-string concept fails strict in v20.6');
  assert.ok(codes(ok.report.warnings).includes('concept-plain-string'));
  assert.equal(ok.report.brief_audit.concept.id, 'workshop-bench');
});

test('concept repeat: same project in the window fails, different project warns', () => {
  const same = runWithHistory(validBrief(),
    [{ project: 'studio-nine-salon', concept: 'workshop-bench' }]);
  assert.equal(same.status, 1);
  assert.ok(codes(same.report.errors).includes('concept-repeat'));
  assert.equal(same.report.brief_audit.concept_repeat.status, 'fail');

  const other = runWithHistory(validBrief(),
    [{ project: 'other-project', conceptId: 'workshop-bench' }]);
  assert.equal(other.status, 0, JSON.stringify(other.report.errors));
  assert.ok(codes(other.report.warnings).includes('concept-repeat'));
  assert.equal(other.report.brief_audit.concept_repeat.status, 'warn');
});

test('concept name-priming is warned in the audit', () => {
  const brief = validBrief();
  brief.concept = {
    id: 'studio-nine-ledger',
    metaphor: 'A studio-nine ledger of chairs, prices and bookings kept by hand.',
    scene: 'Ledger-rows entries for each service with running totals and chair times.',
  };
  const { status, report } = runWithHistory(brief, []);
  assert.equal(status, 0, JSON.stringify(report.errors));
  assert.ok(codes(report.warnings).includes('concept-name-priming'));
  assert.equal(report.brief_audit.concept_name_priming.primed, true);
  assert.ok(report.brief_audit.concept_name_priming.tokens.includes('studio'));
});

test('stack picker: every canonical value validates with its route plan', () => {
  const cases = [
    ['not-specified', null],
    ['html-css-js', vanillaPlan()],
    ['react-tailwind', null],
    ['nextjs', null],
    ['vue', adapterPlan('vue')],
    ['astro', adapterPlan('astro')],
    ['svelte', adapterPlan('svelte')],
  ];
  for (const [stack, plan] of cases) {
    const brief = validBrief();
    brief.stack = stack;
    brief.request.stack = stack;
    brief.stack_reason = 'Picker choice recorded for the ' + stack + ' route.';
    if (plan) withPlan(brief, plan);
    if (stack === 'not-specified') {
      brief.constraints = [...brief.constraints,
        'Backend: Express + Postgres recorded here; harness targets the React front end, no backend built.'];
    }
    const { status, report } = runWithHistory(brief, [], ['--strict']);
    assert.equal(status, 0, stack + ': ' + JSON.stringify(report.errors) + JSON.stringify(report.warnings));
    assert.equal(report.brief_audit.stack, stack);
    assert.equal(report.brief_audit.resolved_stack,
      stack === 'not-specified' ? 'react-tailwind' : stack);
    if (stack === 'not-specified') {
      assert.ok(report.brief_audit.backend_constraints.some((c) => /Express/.test(c)));
      assert.ok(/not built/.test(report.brief_audit.stack_note));
    }
    if (stack === 'vue') {
      // No new-library / shadcn coverage for this stack: quota computed
      // over coverable ids (none) with auto-recorded exceptions.
      assert.equal(report.brief_audit.source_mix.coverable, 0, stack);
      assert.ok(report.brief_audit.source_mix.exceptions.some((e) => e.auto && e.reason), stack);
    }
  }
});

test('stack aliases normalise in the audit (react/next/html)', () => {
  const react = validBrief();
  react.stack = 'react'; react.request.stack = 'react';
  const r1 = runWithHistory(react, [], ['--strict']);
  assert.equal(r1.status, 0, JSON.stringify(r1.report.errors) + JSON.stringify(r1.report.warnings));
  assert.equal(r1.report.brief_audit.stack, 'react-tailwind');
  assert.equal(r1.report.brief_audit.stack_alias_from, 'react');

  const next = validBrief();
  next.stack = 'next'; next.request.stack = 'next';
  next.stack_reason = 'Existing Next app router project.';
  const r2 = runWithHistory(next, [], ['--strict']);
  assert.equal(r2.status, 0, JSON.stringify(r2.report.errors) + JSON.stringify(r2.report.warnings));
  assert.equal(r2.report.brief_audit.stack, 'nextjs');
  assert.equal(r2.report.brief_audit.stack_alias_from, 'next');

  const html = withPlan(validBrief(), vanillaPlan());
  html.stack = 'html'; html.request.stack = 'html';
  html.stack_reason = 'Static hosting only, no build step.';
  const r3 = runWithHistory(html, [], ['--strict']);
  assert.equal(r3.status, 0, JSON.stringify(r3.report.errors) + JSON.stringify(r3.report.warnings));
  assert.equal(r3.report.brief_audit.stack, 'html-css-js');
  assert.equal(r3.report.brief_audit.stack_alias_from, 'html');
});

test('missing stack warns (strict fails) and resolves to react-tailwind; html without stack_reason fails strict', () => {
  const missing = validBrief();
  delete missing.stack;
  delete missing.request.stack;
  const relaxed = runWithHistory(missing, []);
  assert.equal(relaxed.status, 0, JSON.stringify(relaxed.report.errors));
  assert.ok(codes(relaxed.report.warnings).includes('stack-missing'));
  assert.equal(relaxed.report.brief_audit.stack, 'not-specified');
  assert.equal(relaxed.report.brief_audit.resolved_stack, 'react-tailwind');
  assert.equal(runWithHistory(missing, [], ['--strict']).status, 1);

  const html = withPlan(validBrief(), vanillaPlan());
  html.stack = 'html-css-js'; html.request.stack = 'html-css-js';
  delete html.stack_reason;
  const noReason = runWithHistory(html, []);
  assert.ok(codes(noReason.report.warnings).includes('stack-reason-missing'));
  assert.equal(runWithHistory(html, [], ['--strict']).status, 1);
});

test('unreadable catalogue warns in the audit and fails strict, never silently passes', () => {
  const relaxed = run(validBrief(), ['--catalogue', '/nonexistent/catalogue.json']);
  assert.equal(relaxed.status, 0, JSON.stringify(relaxed.report.errors));
  assert.ok(codes(relaxed.report.warnings).includes('catalogue-unreadable'));
  assert.equal(relaxed.report.brief_audit.source_mix.share, null);
  assert.equal(relaxed.report.brief_audit.catalogue.readable, false);
  assert.equal(run(validBrief(), ['--catalogue', '/nonexistent/catalogue.json', '--strict']).status, 1);
});

test('art_direction: missing warns/strict-fails; generic rationale and unplaced moment fail (v20.3)', () => {
  const missing = validBrief(); delete missing.art_direction;
  const relaxed = runWithHistory(missing, []);
  assert.ok(codes(relaxed.report.warnings).includes('art-direction-missing'));
  assert.equal(runWithHistory(missing, [], ['--strict']).status, 1);
  const generic = validBrief();
  generic.art_direction.rationale = 'A modern and clean look that is visually appealing for everyone who visits the salon website today.';
  assert.ok(codes(runWithHistory(generic, []).report.errors).includes('art-direction-generic'));
  const unplaced = validBrief();
  unplaced.art_direction.orchestrated_moment.section = 'nowhere';
  assert.ok(codes(runWithHistory(unplaced, []).report.errors).includes('art-direction-moment'));
  const noFallback = validBrief();
  noFallback.art_direction.orchestrated_moment.reduced_motion_fallback = '';
  assert.equal(runWithHistory(noFallback, []).status, 1);
});

test('v20.5 fields: no trigger + no field stays silent and strict-passes (backward compatible)', () => {
  const { status, report } = runWithHistory(validBrief(), [], ['--strict']);
  assert.equal(status, 0, JSON.stringify(report.errors) + JSON.stringify(report.warnings));
  assert.equal(report.brief_audit.motion_choreography.trigger, false);
  assert.equal(report.brief_audit.scene_3d.trigger, false);
  assert.equal(report.brief_audit.contracts.trigger, false);
});

test('v20.5 motion_choreography: 34 intent missing warns/strict-fails; valid passes; invalid errors', () => {
  const missing = validBrief();
  missing.active_blueprints = ['00', '03', '34'];
  const relaxed = runWithHistory(missing, []);
  assert.equal(relaxed.status, 0, JSON.stringify(relaxed.report.errors));
  assert.ok(codes(relaxed.report.warnings).includes('motion-choreography-missing'));
  assert.equal(runWithHistory(missing, [], ['--strict']).status, 1);

  const byIntent = validBrief();
  byIntent.request.raw = 'landing page with GSAP ScrollTrigger pinned scroll story';
  assert.ok(codes(runWithHistory(byIntent, []).report.warnings).includes('motion-choreography-missing'));

  const ok = validBrief();
  ok.active_blueprints = ['00', '03', '34'];
  ok.motion_choreography = { engine: 'gsap', ownership: 'GSAP owns hero pin/scrub; Motion owns UI micro-interactions', pin_budget: 1, reduced_motion: 'Settled final states, no pin or scrub, content in DOM order.' };
  const okRun = runWithHistory(ok, [], ['--strict']);
  assert.equal(okRun.status, 0, JSON.stringify(okRun.report.errors) + JSON.stringify(okRun.report.warnings));
  assert.equal(okRun.report.brief_audit.motion_choreography.pass, true);

  const bad = validBrief();
  bad.motion_choreography = { engine: 'jquery', ownership: 'both', pin_budget: 99, reduced_motion: 'none' };
  const badCodes = codes(runWithHistory(bad, []).report.errors);
  for (const c of ['motion-choreography-engine', 'motion-choreography-ownership', 'motion-choreography-pin-budget', 'motion-choreography-reduced-motion'])
    assert.ok(badCodes.includes(c), c);
});

test('v20.5 scene_3d: 35/37 intent missing warns/strict-fails; route enum + fallback/poster/budget enforced', () => {
  const missing = validBrief();
  missing.active_blueprints = ['00', '03', '35'];
  assert.ok(codes(runWithHistory(missing, []).report.warnings).includes('scene-3d-missing'));
  assert.equal(runWithHistory(missing, [], ['--strict']).status, 1);

  const spline = validBrief();
  spline.request.raw = 'hero with a Spline scene';
  assert.ok(codes(runWithHistory(spline, []).report.warnings).includes('scene-3d-missing'));

  const ok = validBrief();
  ok.active_blueprints = ['00', '03', '37'];
  ok.scene_3d = { route: 'distilled', fallback: 'Static poster with headline and CTA, no canvas', poster: 'hero-poster.webp', budget_kb: 180 };
  const okRun = runWithHistory(ok, [], ['--strict']);
  assert.equal(okRun.status, 0, JSON.stringify(okRun.report.errors) + JSON.stringify(okRun.report.warnings));
  assert.equal(okRun.report.brief_audit.scene_3d.route, 'distilled');

  const none = validBrief();
  none.scene_3d = { route: 'none', fallback: null, poster: null, budget_kb: 0 };
  assert.equal(runWithHistory(none, [], ['--strict']).status, 0);

  const bad = validBrief();
  bad.scene_3d = { route: 'unity', fallback: '', poster: '', budget_kb: -1 };
  assert.ok(codes(runWithHistory(bad, []).report.errors).includes('scene-3d-route'));
  const bad2 = validBrief();
  bad2.scene_3d = { route: 'r3f', fallback: '', poster: '', budget_kb: 99999 };
  const c2 = codes(runWithHistory(bad2, []).report.errors);
  for (const c of ['scene-3d-fallback', 'scene-3d-poster', 'scene-3d-budget']) assert.ok(c2.includes(c), c);
});

test('v20.5 contracts: 33/36 intent missing warns/strict-fails; editor_hygiene true + digest-or-pending enforced', () => {
  const missing = validBrief();
  missing.active_blueprints = ['00', '03', '24'];
  missing.blueprint_ids = ['33', '36'];
  assert.ok(codes(runWithHistory(missing, []).report.warnings).includes('contracts-missing'));
  assert.equal(runWithHistory(missing, [], ['--strict']).status, 1);

  const ok = validBrief();
  ok.contracts = { editor_hygiene: true, ai_rules_digest: 'pending' };
  assert.equal(runWithHistory(ok, [], ['--strict']).status, 0);
  const hashed = validBrief();
  hashed.contracts = { editor_hygiene: true, ai_rules_digest: 'sha256:' + 'a'.repeat(64) };
  assert.equal(runWithHistory(hashed, [], ['--strict']).status, 0);

  const bad = validBrief();
  bad.contracts = { editor_hygiene: false, ai_rules_digest: 'later' };
  const bc = codes(runWithHistory(bad, []).report.errors);
  assert.ok(bc.includes('contracts-editor-hygiene') && bc.includes('contracts-ai-rules-digest'));
});

test('v20.6.1 theme: absent warns/strict-fails; single-explicit needs concrete rationale', () => {
  const absent = validBrief(); delete absent.theme;
  const r1 = run(absent); assert.equal(r1.status, 0);
  assert.ok(codes(r1.report.warnings).includes('theme-missing'));
  assert.equal(r1.report.brief_audit.theme_toggle.mode, 'toggle');
  assert.equal(run(absent, ['--strict']).status, 1);
  const silent = validBrief(); silent.theme = { mode: 'single-explicit' };
  assert.ok(codes(run(silent).report.errors).includes('theme-rationale'));
  const generic = validBrief();
  generic.theme = { mode: 'single-explicit', rationale: 'modern and clean polished digital experience for everyone' };
  assert.ok(codes(run(generic).report.errors).includes('theme-rationale-generic'));
  const ok = validBrief();
  ok.theme = { mode: 'single-explicit', default_theme: 'dark',
    rationale: 'User explicitly instructed a single dark art piece for the salon launch poster page.' };
  assert.equal(run(ok).status, 0, JSON.stringify(run(ok).report.errors));
  const bad = validBrief(); bad.theme = { mode: 'auto', default_theme: 'sepia' };
  const codesBad = codes(run(bad).report.errors);
  assert.ok(codesBad.includes('theme-mode') && codesBad.includes('theme-default'));
});

test('v20.6.1 responsive: absent strict-fails; malformed block errors with named fields', () => {
  const absent = validBrief(); delete absent.responsive;
  assert.ok(codes(run(absent).report.warnings).includes('responsive-missing'));
  assert.equal(run(absent, ['--strict']).status, 1);
  const bad = validBrief();
  bad.responsive = { breakpoints_checked: [390, 1440], nav_pattern: 'magic',
    touch_targets: 32, motion_small_screen: 'full', data_rule: 'shrink', rationale: 'ok' };
  const c = codes(run(bad).report.errors);
  for (const code of ['responsive-breakpoints', 'responsive-nav-pattern',
    'responsive-touch-targets', 'responsive-motion', 'responsive-data-rule',
    'responsive-rationale']) assert.ok(c.includes(code), code);
  const px = validBrief();
  px.responsive.breakpoints_checked = ['320px', '390px', '768px', '1024px', '1440px', '2560px'];
  assert.equal(run(px).status, 0);
});


function validParallaxPlan() {
  return {
    asset_route: 'zero-spend-svg-canvas',
    readability: { method: 'pixel-contrast' },
    scenes: [{
      id: 'hero-depth', section: 'hero',
      planes: [
        { role: 'z-scene', asset: 'layers/backdrop.svg', format: 'svg', transparent: true, depth_factor: 0.08, decorative: true },
        { role: 'z-mid', asset: 'layers/ridge.svg', format: 'svg', transparent: true, depth_factor: 0.22, decorative: true },
        { role: 'z-near', asset: 'layers/foreground.svg', format: 'svg', transparent: true, depth_factor: 0.45, alt: 'Foreground salon plants framing the headline' },
      ],
      text_safe_zones: [{
        id: 'headline-zone', text_role: 'headline',
        rect: { x: 0.08, y: 0.1, w: 0.6, h: 0.3 },
        min_contrast: 4.5, scrim: 'token', text_token: '--foreground',
        themes: ['light', 'dark'],
      }],
      fallback_poster: 'layers/hero-poster.png',
      reduced_motion: 'Planes compose statically at settled offsets; headline and CTA stay in DOM order.',
      small_screen: 'static',
    }],
  };
}

test('Blueprint 39 parallax_plan: no trigger + no field stays silent and strict-passes', () => {
  const { status, report } = runWithHistory(validBrief(), [], ['--strict']);
  assert.equal(status, 0, JSON.stringify(report.errors) + JSON.stringify(report.warnings));
  assert.equal(report.brief_audit.parallax_plan.trigger, false);
  assert.equal(report.brief_audit.parallax_plan.pass, true);
});

test('Blueprint 39 parallax_plan: 39 intent missing warns/strict-fails; valid plan passes', () => {
  const missing = validBrief();
  missing.active_blueprints = ['00', '03', '39'];
  const relaxed = runWithHistory(missing, []);
  assert.equal(relaxed.status, 0, JSON.stringify(relaxed.report.errors));
  assert.ok(codes(relaxed.report.warnings).includes('parallax-plan-missing'));
  assert.equal(runWithHistory(missing, [], ['--strict']).status, 1);

  const byIntent = validBrief();
  byIntent.request.raw = 'landing page with a layered parallax hero and transparent layers';
  assert.ok(codes(runWithHistory(byIntent, []).report.warnings).includes('parallax-plan-missing'));

  const plainParallax = validBrief();
  plainParallax.request.raw = 'landing page with a subtle parallax band';
  assert.ok(!codes(runWithHistory(plainParallax, []).report.warnings).includes('parallax-plan-missing'));

  const ok = validBrief();
  ok.active_blueprints = ['00', '03', '39'];
  ok.parallax_plan = validParallaxPlan();
  const okRun = runWithHistory(ok, [], ['--strict']);
  assert.equal(okRun.status, 0, JSON.stringify(okRun.report.errors) + JSON.stringify(okRun.report.warnings));
  assert.equal(okRun.report.brief_audit.parallax_plan.pass, true);
  assert.equal(okRun.report.brief_audit.parallax_plan.asset_route, 'zero-spend-svg-canvas');
  assert.equal(okRun.report.brief_audit.parallax_plan.planes, 3);
});

test('Blueprint 39 parallax_plan: missing plane, low contrast floor and paid route without ack error', () => {
  const missingPlane = validBrief();
  missingPlane.parallax_plan = validParallaxPlan();
  missingPlane.parallax_plan.scenes[0].planes = missingPlane.parallax_plan.scenes[0].planes.slice(0, 2);
  assert.ok(codes(runWithHistory(missingPlane, []).report.errors).includes('parallax-plane-missing'));

  const unreadable = validBrief();
  unreadable.parallax_plan = validParallaxPlan();
  unreadable.parallax_plan.scenes[0].text_safe_zones[0].text_role = 'body';
  unreadable.parallax_plan.scenes[0].text_safe_zones[0].min_contrast = 2;
  assert.ok(codes(runWithHistory(unreadable, []).report.errors).includes('parallax-text-contrast-floor'));

  const paid = validBrief();
  paid.parallax_plan = validParallaxPlan();
  paid.parallax_plan.asset_route = 'byok-gemini-paid';
  assert.ok(codes(runWithHistory(paid, []).report.errors).includes('parallax-cost-ack'));

  const paidAcked = validBrief();
  paidAcked.parallax_plan = validParallaxPlan();
  paidAcked.parallax_plan.asset_route = 'byok-gemini-paid';
  paidAcked.parallax_plan.cost_ack = {
    acknowledged: true,
    warning: 'Gemini image generation is paid with no free tier; every layer is billed to my own API key.',
  };
  assert.equal(runWithHistory(paidAcked, []).status, 0,
    JSON.stringify(runWithHistory(paidAcked, []).report.errors));
});

test('expo stack: brief validates with device matrix + native-port fallback', () => {
  const brief = validBrief();
  brief.stack = 'expo';
  brief.request.stack = 'expo';
  brief.stack_reason = 'Native iOS/Android booking app; Expo Router + NativeWind, catalogue patterns ported clean-room to components/native.';
  brief.responsive = { breakpoints_checked: [320, 390, 768],
    nav_pattern: 'native-stack', touch_targets: 44,
    motion_small_screen: 'reduced', data_rule: 'stack',
    rationale: 'Native single column, safe-area insets, 44pt targets, device matrix small phone to tablet.' };
  brief.fallback_reason = 'stack-constraint';
  brief.fallback_note = 'Catalogue is web code (web != native); planned ids are clean-room native ports in components/native with catalogue-id headers.';
  const { status, report } = run(brief);
  assert.equal(status, 0, JSON.stringify(report.errors));
  assert.equal(report.brief_audit.stack, 'expo');
  assert.equal(report.brief_audit.resolved_stack, 'expo');
  assert.ok(!codes(report.warnings).includes('stack-framework'),
    JSON.stringify(report.warnings));

  const unrecorded = validBrief();
  unrecorded.stack = 'react-native';
  unrecorded.request.stack = 'react-native';
  unrecorded.stack_reason = 'Native app.';
  unrecorded.responsive = brief.responsive;
  const second = run(unrecorded);
  assert.ok(codes(second.report.warnings).includes('stack-framework'),
    JSON.stringify(second.report.warnings));
});
