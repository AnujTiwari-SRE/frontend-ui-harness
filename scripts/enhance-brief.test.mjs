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
    archetype_seed: 'L3',
    palette_family: 'orange',
    palette: 'terracotta-linen',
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
    typography_pairing: 'instrument-manrope',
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
  brief.palette_family = 'orange';
  brief.palette = 'midnight-copper';
  brief.polarity = 'dark';
  brief.composition = { mode: 'workspace-panel', section_map: brief.section_order.map((section) => ({ section, family: 'panel', framing: 'boxed' })) };
  brief.palette_rationale = 'Deep ink neutrals with a muted copper primary and quiet counter-accent.';
  brief.typography_rationale = 'Archivo display with Inter body; headings wrap long product names at 390px without clipping.';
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
