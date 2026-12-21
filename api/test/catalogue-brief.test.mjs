import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.KIT_DIR = process.env.KIT_DIR || join(dirname(fileURLToPath(import.meta.url)), '..', '..'); // kit root (parent of api/)
process.env.TMP_DIR = mkdtempSync(join(tmpdir(), 'harness-api-cat-'));
process.env.RATE_LIMIT_PER_MIN = '1000';
const KEY = 'test-key-not-a-secret';
process.env.HARNESS_API_KEY_HASHES = createHash('sha256').update(KEY).digest('hex') + ':test';
const { createApp } = await import('../src/server.mjs');

let server, base;
before(async () => { server = createApp(); await new Promise(r => server.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => server.close());
const call = async (path, { method = 'GET', body, key = KEY } = {}) => {
  const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', ...(key ? { authorization: `Bearer ${key}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status, headers: res.headers, json: await res.json().catch(() => null) };
};

test('catalogue summary: totals, families, sources, routes', async () => {
  const r = await call('/v1/catalogue');
  assert.equal(r.status, 200);
  assert.ok(r.json.kit_version && r.json.request_id);
  assert.ok(r.json.total >= 400, 'total ' + r.json.total);
  const famSum = Object.values(r.json.families).reduce((a, b) => a + b, 0);
  assert.equal(famSum, r.json.total);
  assert.ok(Object.keys(r.json.families).length >= 20);
  assert.ok(Object.keys(r.json.sources).length >= 5);
  assert.ok(Object.keys(r.json.routes).length >= 3);
  assert.ok(r.headers.get('etag'));
});

test('catalogue filters + pagination caps', async () => {
  const summary = (await call('/v1/catalogue')).json;
  const family = Object.keys(summary.families)[0];
  const r = await call(`/v1/catalogue?family=${encodeURIComponent(family)}&limit=5&offset=0`);
  assert.equal(r.status, 200);
  assert.equal(r.json.matched, summary.families[family]);
  assert.ok(r.json.components.length <= 5);
  for (const c of r.json.components) {
    assert.equal(c.family, family);
    for (const k of ['id', 'family', 'source', 'licence', 'route', 'path', 'frameworks']) assert.ok(k in c, k);
  }
  const capped = await call('/v1/catalogue?list=1&limit=100000');
  assert.equal(capped.json.pagination.limit, 200);
  assert.ok(capped.json.components.length <= 200);
  const source = Object.keys(summary.sources)[0];
  const bySource = await call(`/v1/catalogue?source=${encodeURIComponent(source)}&limit=3`);
  assert.equal(bySource.json.matched, summary.sources[source]);
  assert.ok(bySource.json.components.every(c => c.source === source));
  const route = Object.keys(summary.routes)[0];
  const byRoute = await call(`/v1/catalogue?route=${encodeURIComponent(route)}&limit=3`);
  assert.equal(byRoute.json.matched, summary.routes[route]);
  assert.equal((await call('/v1/catalogue?limit=-1')).status, 400);
  assert.equal((await call('/v1/catalogue?offset=abc')).status, 400);
});

test('catalogue get by id + 404 structured', async () => {
  const list = await call('/v1/catalogue?list=1&limit=1');
  const id = list.json.components[0].id;
  const one = await call('/v1/catalogue/' + encodeURIComponent(id));
  assert.equal(one.status, 200);
  assert.equal(one.json.component.id, id);
  assert.ok(one.json.component.attribution !== undefined);
  const missing = await call('/v1/catalogue/no-such-component-xyz');
  assert.equal(missing.status, 404);
  assert.equal(missing.json.error.code, 'not_found');
  assert.ok(missing.json.kit_version && missing.json.error.request_id);
});

test('themes summary + full registries', async () => {
  const r = await call('/v1/themes');
  assert.equal(r.status, 200);
  assert.ok(r.json.kit_version);
  assert.ok(r.json.business_themes.length >= 10);
  assert.ok(r.json.font_pairings.length >= 15);
  assert.ok(r.json.business_themes.every(t => t.id && t.label));
  assert.ok(r.json.font_pairings.every(p => p.id && p.display && p.body));
  const full = await call('/v1/themes?full=1');
  assert.equal(full.status, 200);
  assert.ok(full.json.registries.business_themes.themes.length >= 10);
  assert.ok(full.json.registries.font_pairings.pairings.length >= 15);
});

test('version carries catalogue counts + api 0.2.0', async () => {
  const v = await call('/v1/version');
  assert.equal(v.status, 200);
  assert.equal(v.json.api_version, '0.2.0');
  assert.ok(v.json.catalogue_total >= 400);
  assert.ok(v.json.catalogue_families >= 20);
});

const goodBrief = async () => {
  const list = await call('/v1/catalogue?list=1&limit=1');
  return {
    business_type: 'salon', business_name: 'Glow Studio', surface: 'local-business',
    headline: 'Haircuts and colour in Indiranagar, booked in two taps',
    copy: 'Twelve chairs, walk-ins welcome. Stylists with 12 years behind the chair.',
    business_theme: 'salon', font_pairing: 'fraunces-jakarta',
    theme: { mode: 'toggle', default_theme: 'system',
      rationale: 'Salon clients book from phones in daylight and at night; system-first with a visible header toggle.' },
    responsive: { breakpoints_checked: [320, 390, 768, 1024, 1440, 2560],
      nav_pattern: 'hamburger-sheet', touch_targets: 44,
      motion_small_screen: 'reduced', data_rule: 'scroll-or-stack',
      rationale: 'Single-column stack under 768, sheet nav, price table scrolls in its wrapper, hero motion reduced on touch.' },
    palette_decision: { version: 1, mode: 'scored-candidates', chosen: 'terracotta-linen',
      runner_ups: ['ivory-brass', 'bespoke-55'], margin: 1.2,
      candidates: [
        { id: 'terracotta-linen', score: 88.4 }, { id: 'ivory-brass', score: 87.2 },
        { id: 'bespoke-55', score: 86.9 }, { id: 'sand-clay', score: 85.1 },
        { id: 'warm-stone', score: 84.0 }, { id: 'amber-cream', score: 83.3 },
        { id: 'clay-rose', score: 82.0 }, { id: 'oat-copper', score: 81.4 }],
      rationale: 'terracotta-linen warm system fits the warm-local character for Indiranagar salon clients booking haircuts: warm neutrals carry the price board without shouting, and it beat ivory-brass because that accent read jewellery-counter rather than chair-side. Fraunces display with Jakarta body keeps prices direct at large sizes.' },
    catalogue_ids: [list.json.components[0].id],
    facts_ledger: [{ fact: 'Lead stylist has 12 years of experience', source: 'owner', status: 'user-provided' }],
    diversity_baton: { previous: { layout_archetype: 'L3', hue_family: 'rose', typography_voice: 'Warm Craft Serif' } },
    layout_archetype: 'L1', hue_family: 'amber', typography_voice: 'Editorial Magazine',
    fallback_reason: 'none',
    stack: 'react-tailwind',
    concept: { id: 'workshop-bench', metaphor: 'A working bench of chairs and tools', scene: 'Services laid out like tools on a bench' },
    section_order: ['hero'],
    character: { class: 'warm-local' }, palette: 'terracotta-linen', palette_family: 'orange',
    colour_choice: { mode: 'roll', recorded: true },
    composition: { mode: 'frameless-editorial', product_object: 'the chair',
      section_map: [{ section: 'hero', family: 'monumental-type', framing: 'none', align: 'left', width: 'wide', type_tier: 'display-xl', padding_tier: 'xl' }] },
    art_direction: {
      rationale: 'A neighbourhood salon sells trust and craft: bench-order layout and price-first typography carry the booking decision.',
      anti_default: { cluster: 'cream-serif-terracotta', declaration: 'Warmth from photography and price clarity on token surfaces.' },
      orchestrated_moment: { section: 'hero', description: 'Headline settles once with the price chip.', reduced_motion_fallback: 'Static headline and price chip.' },
      type_layout_intent: { display_role: 'Direct, price-led display voice.', layout_rhythm: 'Tight bench rhythm.' },
    },
  };
};

test('brief validate pass (200, audit shape)', async () => {
  const r = await call('/v1/brief/validate', { method: 'POST', body: { brief: await goodBrief(), strict: true } });
  assert.equal(r.status, 200, JSON.stringify(r.json.errors));
  assert.equal(r.json.verdict, 'pass');
  assert.ok(r.json.kit_version && r.json.request_id);
  assert.deepEqual(r.json.errors, []);
  assert.equal(r.json.brief_audit.facts.ledger_entries, 1);
  assert.deepEqual(r.json.brief_audit.slop_hits, []);
  assert.equal(r.json.brief_audit.theme.exists, true);
  assert.equal(r.json.brief_audit.catalogue.missing_ids.length, 0);
  assert.match(r.json.canonical_validator, /enhance-brief/);
});

test('brief validate invented number fails 422', async () => {
  const brief = await goodBrief();
  brief.copy = 'Join 500+ happy customers who trust us every week.';
  const r = await call('/v1/brief/validate', { method: 'POST', body: { brief } });
  assert.equal(r.status, 422);
  assert.equal(r.json.verdict, 'fail');
  assert.ok(r.json.errors.some(e => e.code === 'invented_number'), JSON.stringify(r.json.errors));
  assert.ok(r.json.brief_audit.facts.unledgered_numbers.some(n => n.value === 500));
});

test('brief validate banned slop phrase fails 422', async () => {
  const brief = await goodBrief();
  brief.headline = 'A clean minimal look with seamless solutions for everyone';
  const r = await call('/v1/brief/validate', { method: 'POST', body: { brief } });
  assert.equal(r.status, 422);
  assert.ok(r.json.errors.some(e => e.code === 'slop_phrase'));
  assert.ok(r.json.brief_audit.slop_hits.some(h => h.phrase === 'clean minimal'));
  assert.ok(r.json.brief_audit.slop_hits.some(h => h.phrase === 'seamless solutions'));
});

test('brief validate unknown ids/theme/pairing, bad enums, diversity repeat', async () => {
  const brief = await goodBrief();
  brief.catalogue_ids = ['no-such-component-xyz'];
  brief.theme = 'no-such-theme';
  brief.font_pairing = 'no-such-pairing';
  brief.fallback_reason = 'because';
  brief.diversity_baton.previous = { layout_archetype: 'L1', hue_family: 'amber', typography_voice: 'Editorial Magazine' };
  const r = await call('/v1/brief/validate', { method: 'POST', body: { brief } });
  assert.equal(r.status, 422);
  const codes = new Set(r.json.errors.map(e => e.code));
  for (const c of ['unknown_component', 'unknown_theme', 'unknown_pairing', 'invalid_enum', 'diversity_repeat']) {
    assert.ok(codes.has(c), c + ' missing: ' + JSON.stringify(r.json.errors));
  }
});

test('brief validate malformed body 400', async () => {
  for (const body of [{}, { brief: 'nope' }, { brief: [], strict: true }, { brief: {}, strict: 'yes' }]) {
    const r = await call('/v1/brief/validate', { method: 'POST', body });
    assert.equal(r.status, 400, JSON.stringify(body));
    assert.equal(r.json.error.code, 'validation');
  }
});

test('new endpoints require Bearer auth (401 without)', async () => {
  for (const [path, opts] of [
    ['/v1/catalogue', {}], ['/v1/catalogue/whatever', {}], ['/v1/themes', {}],
    ['/v1/brief/validate', { method: 'POST', body: { brief: {} } }],
  ]) {
    const r = await call(path, { ...opts, key: null });
    assert.equal(r.status, 401, path);
    assert.equal(r.json.error.code, 'unauthorized');
    assert.ok(r.json.kit_version);
  }
});

test('themes carries palette-character summary (11 classes, caps/budgets) + full registry', async () => {
  const r = await call('/v1/themes');
  assert.equal(r.status, 200);
  assert.equal(r.json.palette_characters_available, true);
  assert.equal(r.json.counts.palette_characters, 11);
  assert.equal(r.json.palette_characters.length, 11);
  const calm = r.json.palette_characters.find(c => c.id === 'calm-professional');
  assert.ok(calm, 'calm-professional present');
  assert.equal(calm.serious, true);
  assert.equal(calm.accent_area_budget_pct, 4);
  assert.ok(calm.chroma_cap.primary > 0 && calm.richness_floor > 0);
  assert.ok(Array.isArray(calm.hue_bands.avoid));
  const full = await call('/v1/themes?full=1');
  assert.equal(full.json.registries.palette_characters.characters.length, 11);
  const v = await call('/v1/version');
  assert.equal(v.json.palette_characters, 11);
});

test('brief validate palette: measured character fit gates (v20.6)', async () => {
  const base = await goodBrief();
  const loud = { ...base, character: { class: 'calm-professional' }, palette: 'bespoke-330',
    palette_family: 'magenta',
    palette_resolved: { primary: { l: 0.55, c: 0.2, h: 330 }, accent: { l: 0.6, c: 0.15, h: 10 }, polarity: 'dark' },
    palette_rationale: 'Magenta lead for the ops console.', typography_rationale: 'Archivo display, Inter body; long names wrap.' };
  const rLoud = await call('/v1/brief/validate', { method: 'POST', body: { brief: loud, strict: true } });
  assert.equal(rLoud.status, 422, JSON.stringify(rLoud.json.errors));
  assert.equal(rLoud.json.brief_audit.palette_character.fit, 'fail');
  assert.equal(rLoud.json.brief_audit.palette_character.selection, 'character-constraint');

  const banana = { ...base, palette_family: 'banana-ultraviolet', character: 'luxury-kids-finance' };
  const rBanana = await call('/v1/brief/validate', { method: 'POST', body: { brief: banana, strict: true } });
  assert.equal(rBanana.status, 422, 'banana-ultraviolet probe must fail');

  const calm = { ...base, character: { class: 'calm-professional' }, palette: 'midnight-copper',
    palette_family: 'orange', polarity: 'dark',
    palette_rationale: 'Deep ink neutrals, copper primary, quiet counter-accent.',
    typography_rationale: 'Archivo display, Inter body; long pipeline names wrap at 390px.' };
  delete calm.palette_resolved;
  const rCalm = await call('/v1/brief/validate', { method: 'POST', body: { brief: calm, strict: true } });
  assert.equal(rCalm.status, 200, JSON.stringify(rCalm.json.errors) + JSON.stringify(rCalm.json.warnings));
  assert.equal(rCalm.json.brief_audit.palette_character.class, 'calm-professional');
  assert.equal(rCalm.json.brief_audit.palette_character.accent_budget_pct, 4);
  assert.equal(rCalm.json.brief_audit.palette_character.fit, 'pass');
});

test('brief validate v20.5 fields mirror CLI: trigger-missing strict-fails, valid passes, invalid 422', async () => {
  const missing = await goodBrief();
  missing.active_blueprints = ['00', '03', '34', '35'];
  missing.blueprint_ids = ['33', '36'];
  const r1 = await call('/v1/brief/validate', { method: 'POST', body: { brief: missing, strict: true } });
  assert.equal(r1.status, 422, JSON.stringify(r1.json.errors));
  const c1 = new Set(r1.json.errors.map(e => e.code));
  for (const c of ['motion-choreography-missing', 'scene-3d-missing', 'contracts-missing'])
    assert.ok(c1.has(c), c + ': ' + JSON.stringify(r1.json.errors));

  const ok = await goodBrief();
  ok.active_blueprints = ['00', '03', '34', '37'];
  ok.motion_choreography = { engine: 'gsap+motion', ownership: 'GSAP owns scroll pin; Motion owns micro-interactions', pin_budget: 1, reduced_motion: 'Settled final states, no pin or scrub.' };
  ok.scene_3d = { route: 'spline', fallback: 'Static poster with headline and CTA', poster: 'hero-poster.webp', budget_kb: 240 };
  ok.contracts = { editor_hygiene: true, ai_rules_digest: 'pending' };
  const r2 = await call('/v1/brief/validate', { method: 'POST', body: { brief: ok, strict: true } });
  assert.equal(r2.status, 200, JSON.stringify(r2.json.errors));
  assert.equal(r2.json.brief_audit.motion_choreography.pass, true);
  assert.equal(r2.json.brief_audit.scene_3d.route, 'spline');
  assert.equal(r2.json.brief_audit.contracts.pass, true);

  const bad = await goodBrief();
  bad.scene_3d = { route: 'unity', fallback: '', poster: '', budget_kb: 0 };
  bad.contracts = { editor_hygiene: false, ai_rules_digest: 'later' };
  const r3 = await call('/v1/brief/validate', { method: 'POST', body: { brief: bad } });
  assert.equal(r3.status, 422);
  const c3 = new Set(r3.json.errors.map(e => e.code));
  for (const c of ['scene-3d-route', 'contracts-editor-hygiene', 'contracts-ai-rules-digest'])
    assert.ok(c3.has(c), c);
});

test('v20.6.1 brief mirror: palette_decision/theme/responsive negatives fail with CLI codes', async () => {
  const low = await goodBrief();
  low.palette_decision.candidates[0].score = 61;
  low.palette_decision.candidates = low.palette_decision.candidates.map((c, i) => i ? { ...c, score: 60 - i } : c);
  let r = await call('/v1/brief/validate', { method: 'POST', body: { brief: low, strict: true } });
  assert.ok(r.json.errors.some((e) => e.code === 'palette-decision-low-score'), JSON.stringify(r.json.errors));
  const generic = await goodBrief();
  generic.palette_decision.rationale = 'modern and clean polished digital experience '.repeat(5);
  r = await call('/v1/brief/validate', { method: 'POST', body: { brief: generic, strict: true } });
  assert.ok(r.json.errors.some((e) => e.code === 'palette-decision-rationale'));
  const silent = await goodBrief(); silent.theme = { mode: 'single-explicit' };
  r = await call('/v1/brief/validate', { method: 'POST', body: { brief: silent, strict: true } });
  assert.ok(r.json.errors.some((e) => e.code === 'theme-rationale'));
  const absent = await goodBrief(); delete absent.responsive; delete absent.theme;
  r = await call('/v1/brief/validate', { method: 'POST', body: { brief: absent, strict: true } });
  assert.ok(r.json.errors.some((e) => e.code === 'responsive-missing'));
  assert.ok(r.json.errors.some((e) => e.code === 'theme-missing'));
  const badResp = await goodBrief(); badResp.responsive.touch_targets = 32;
  badResp.responsive.breakpoints_checked = [390];
  r = await call('/v1/brief/validate', { method: 'POST', body: { brief: badResp, strict: true } });
  assert.ok(r.json.errors.some((e) => e.code === 'responsive-touch-targets'));
  assert.ok(r.json.errors.some((e) => e.code === 'responsive-breakpoints'));
  const ok = await call('/v1/brief/validate', { method: 'POST', body: { brief: await goodBrief(), strict: true } });
  assert.equal(ok.json.brief_audit.palette_decision.pass, true);
  assert.equal(ok.json.brief_audit.theme_toggle.mode, 'toggle');
  assert.equal(ok.json.brief_audit.responsive.pass, true);
});

test('Blueprint 39 parallax_plan mirror: trigger-missing strict-fails, valid passes, paid/missing-plane 422', async () => {
  const plan = () => ({
    asset_route: 'zero-spend-svg-canvas',
    readability: { method: 'pixel-contrast' },
    scenes: [{
      id: 'hero-depth', section: 'hero',
      planes: [
        { role: 'z-scene', asset: 'layers/backdrop.svg', format: 'svg', transparent: true, depth_factor: 0.08, decorative: true },
        { role: 'z-mid', asset: 'layers/ridge.svg', format: 'svg', transparent: true, depth_factor: 0.22, decorative: true },
        { role: 'z-near', asset: 'layers/foreground.svg', format: 'svg', transparent: true, depth_factor: 0.45, decorative: true },
      ],
      text_safe_zones: [{
        id: 'headline-zone', text_role: 'headline',
        rect: { x: 0.08, y: 0.1, w: 0.6, h: 0.3 },
        min_contrast: 4.5, scrim: 'token', text_token: '--foreground',
        themes: ['light', 'dark'],
      }],
      fallback_poster: 'layers/hero-poster.png',
      reduced_motion: 'Planes compose statically at settled offsets; headline stays in DOM order.',
      small_screen: 'static',
    }],
  });

  const missing = await goodBrief();
  missing.active_blueprints = ['00', '03', '39'];
  let r = await call('/v1/brief/validate', { method: 'POST', body: { brief: missing, strict: true } });
  assert.equal(r.status, 422, JSON.stringify(r.json.errors));
  assert.ok(r.json.errors.some((e) => e.code === 'parallax-plan-missing'));

  const ok = await goodBrief();
  ok.active_blueprints = ['00', '03', '39'];
  ok.parallax_plan = plan();
  r = await call('/v1/brief/validate', { method: 'POST', body: { brief: ok, strict: true } });
  assert.equal(r.status, 200, JSON.stringify(r.json.errors) + JSON.stringify(r.json.warnings));
  assert.equal(r.json.brief_audit.parallax_plan.pass, true);
  assert.equal(r.json.brief_audit.parallax_plan.asset_route, 'zero-spend-svg-canvas');
  assert.equal(r.json.brief_audit.parallax_plan.planes, 3);

  const paid = await goodBrief();
  paid.parallax_plan = plan();
  paid.parallax_plan.asset_route = 'byok-gemini-paid';
  r = await call('/v1/brief/validate', { method: 'POST', body: { brief: paid } });
  assert.equal(r.status, 422);
  assert.ok(r.json.errors.some((e) => e.code === 'parallax-cost-ack'));

  const missingPlane = await goodBrief();
  missingPlane.parallax_plan = plan();
  missingPlane.parallax_plan.scenes[0].planes = missingPlane.parallax_plan.scenes[0].planes.slice(0, 2);
  r = await call('/v1/brief/validate', { method: 'POST', body: { brief: missingPlane } });
  assert.equal(r.status, 422);
  assert.ok(r.json.errors.some((e) => e.code === 'parallax-plane-missing'));
});
