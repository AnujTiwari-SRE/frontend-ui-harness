import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.KIT_DIR = process.env.KIT_DIR || join(dirname(fileURLToPath(import.meta.url)), '..', '..'); // kit root (parent of api/)
process.env.TMP_DIR = mkdtempSync(join(tmpdir(), 'harness-api-test-'));
process.env.RATE_LIMIT_PER_MIN = '1000';
const KEY = 'test-key-not-a-secret';
process.env.HARNESS_API_KEY_HASHES = createHash('sha256').update(KEY).digest('hex') + ':test';
const { createApp } = await import('../src/server.mjs');

let server, base;
before(async () => { server = createApp(); await new Promise(r => server.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => server.close());
const call = async (path, { method = 'GET', body, key = KEY, headers = {} } = {}) => {
  const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json', ...(key ? { authorization: `Bearer ${key}` } : {}), ...headers }, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status, headers: res.headers, json: await res.json().catch(() => null) };
};

test('health no auth, version auth', async () => {
  const h = await call('/v1/health', { key: null });
  assert.equal(h.status, 200); assert.equal(h.json.status, 'ok'); assert.ok(h.json.request_id);
  // Minimal unauthenticated health (group C): no version/tooling disclosure.
  assert.equal(h.json.kit_version, undefined); assert.equal(h.json.verify_tooling, undefined);
  const hd = await call('/v1/health');
  assert.equal(hd.status, 200); assert.ok(hd.json.kit_version);
  assert.equal(hd.json.verify_tooling.axe_runnable, false);
  const v = await call('/v1/version');
  assert.equal(v.status, 200); assert.match(v.json.kit_sha, /^[0-9a-f]{64}$/); assert.ok(v.json.blueprints >= 33);
});
test('auth 401 plain error shape', async () => {
  const r = await call('/v1/version', { key: 'wrong' });
  assert.equal(r.status, 401); assert.equal(r.json.error.code, 'unauthorized'); assert.ok(r.json.error.request_id);
});
test('route: dashboard + landing + baseline always', async () => {
  const d = await call('/v1/blueprints/route', { method: 'POST', body: { business_type: 'saas', screen: 'analytics dashboard with data table' } });
  const ids = d.json.active_blueprints.map(b => b.id);
  assert.equal(ids[0], '00'); assert.ok(ids.includes('01')); assert.ok(d.json.routing_reason);
  const l = await call('/v1/blueprints/route', { method: 'POST', body: { business_type: 'bakery', screen: 'landing page with booking calendar' } });
  const lids = l.json.active_blueprints.map(b => b.id);
  assert.ok(lids.includes('03')); assert.ok(lids.includes('29'));
  const badReq = await call('/v1/blueprints/route', { method: 'POST', body: {} });
  assert.equal(badReq.status, 400);
});
test('blueprint fetch + traversal impossible', async () => {
  const ok = await call('/v1/blueprints/00');
  assert.equal(ok.status, 200); assert.ok(ok.json.text.length > 500); assert.ok(ok.headers.get('etag'));
  for (const p of ['/v1/blueprints/..%2f..%2fetc', '/v1/blueprints/99', '/v1/blueprints/00-evil']) {
    const r = await call(p); assert.ok([400, 404].includes(r.status), p + ' -> ' + r.status);
  }
});
test('components catalogue + one source + 404', async () => {
  const list = await call('/v1/components');
  assert.equal(list.status, 200); assert.ok(list.json.count > 50);
  const first = list.json.components[0];
  const one = await call('/v1/components/' + encodeURIComponent(first.id));
  assert.equal(one.status, 200); assert.ok(one.json.source.length > 10);
  assert.equal((await call('/v1/components/nope/nope')).status, 404);
});
test('tokens + themes', async () => {
  const t = await call('/v1/tokens');
  assert.equal(t.status, 200); assert.ok(t.json.tokens); assert.ok(t.json.themes.length >= 2);
});
test('brief roll deterministic seed + anti-repetition', async () => {
  const a = await call('/v1/brief/roll', { method: 'POST', body: { business_type: 'bakery', seed: 42, history: [] } });
  assert.equal(a.status, 200); assert.ok(a.json.tuple.layoutArchetype);
  const hist = [{ layoutArchetype: a.json.tuple.layoutArchetype, hueFamily: a.json.tuple.hueFamily, typographyVoice: a.json.tuple.typographyVoice }];
  for (let seed = 42; seed < 52; seed++) {
    const b = await call('/v1/brief/roll', { method: 'POST', body: { business_type: 'bakery', seed, history: hist } });
    const t = b.json.tuple;
    assert.notDeepEqual([t.layoutArchetype, t.hueFamily, t.typographyVoice], [hist[0].layoutArchetype, hist[0].hueFamily, hist[0].typographyVoice]);
  }
});
test('brand seed deterministic; logo_url SSRF blocked', async () => {
  const a = await call('/v1/brand/extract', { method: 'POST', body: { seed_colour: '#0f766e' } });
  const b = await call('/v1/brand/extract', { method: 'POST', body: { seed_colour: '#0f766e' } });
  assert.equal(a.status, 200); assert.deepEqual(a.json.brand, b.json.brand); assert.ok(a.json.tokens_css.includes('--'));
  for (const u of ['http://example.com/logo.svg', 'https://127.0.0.1/logo.svg', 'https://localhost/logo.svg']) {
    const r = await call('/v1/brand/extract', { method: 'POST', body: { logo_url: u } });
    assert.equal(r.status, 400, u);
  }
});
const CLEAN = `<html lang="en"><body style="background:#ffffff;color:#111111"><main><h1 style="color:#111111">Clinic hours</h1><p>Open Monday to Saturday, walk-ins welcome at the front desk.</p><img src="/team.jpg" alt="Clinic team"><label for="n">Name</label><input id="n" type="text"><button style="height:44px;width:120px">Book visit</button><a href="/pricing">Pricing</a></main></body></html>`;
test('verify clean passes (axe incomplete => verdict incomplete, never pass)', async () => {
  const r = await call('/v1/verify', { method: 'POST', body: { html: CLEAN, checks: ['contrast', 'labels', 'duplication', 'orphans', 'slop', 'geometry'] } });
  assert.equal(r.json.verdict, 'pass', JSON.stringify(r.json.findings)); assert.equal(r.json.score, 100);
  const withAxe = await call('/v1/verify', { method: 'POST', body: { html: CLEAN } });
  assert.deepEqual(withAxe.json.incomplete, ['axe']); assert.equal(withAxe.json.verdict, 'incomplete'); assert.equal(withAxe.json.subscores.axe, null);
});
test('verify white-on-light banner fails contrast (generic failing fixture)', async () => {
  const html = `<html lang="en"><body style="background:#f5f5f5"><section style="background:#fafafa"><h2 style="color:#ffffff">Special offer this week</h2><p style="color:#eeeeee">Walk-ins welcome, no appointment needed</p></section></body></html>`;
  const r = await call('/v1/verify', { method: 'POST', body: { html, checks: ['contrast'] } });
  assert.equal(r.json.verdict, 'fail');
  assert.ok(r.json.findings.some(f => f.rule === 'contrast' && f.severity === 'critical'));
});
test('verify orphan grid, duplication, labels, slop, geometry flagged', async () => {
  const card = '<div><h3>Service</h3><p>Same descriptive text repeated across every single card here.</p></div>';
  const html = `<html><body><div style="display:grid;grid-template-columns:repeat(3,1fr)">${card.repeat(7)}</div>
    <img src="/x.jpg"><input type="text" placeholder="Name"><button></button>
    <p>Lorem ipsum dolor sit amet, see example.com</p><a href="#">Dead</a>
    <div style="width:900px">wide</div></body></html>`;
  const r = await call('/v1/verify', { method: 'POST', body: { html, checks: ['orphans', 'duplication', 'labels', 'slop', 'geometry'] } });
  const rules = new Set(r.json.findings.map(f => f.rule));
  for (const rule of ['orphans', 'duplication', 'labels', 'slop', 'geometry']) assert.ok(rules.has(rule), rule + ' missing: ' + JSON.stringify(r.json.findings));
  const unknown = await call('/v1/verify', { method: 'POST', body: { html: CLEAN, checks: ['nope'] } });
  assert.equal(unknown.status, 400);
});
test('screenshot phase2 501', async () => {
  const r = await call('/v1/screenshot', { method: 'POST', body: { html: CLEAN } });
  assert.equal(r.status, 501); assert.equal(r.json.error.code, 'phase2');
});
test('payload cap 413', async () => {
  const res = await fetch(base + '/v1/verify', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${KEY}` },
    body: JSON.stringify({ html: 'x'.repeat(1100000) }) }).catch(e => e);
  assert.equal(res.status, 413);
});

test('auth contract: Bearer only — X-API-Key alone 401, scheme case-insensitive', async () => {
  const xOnly = await call('/v1/version', { key: null, headers: { 'x-api-key': KEY } });
  assert.equal(xOnly.status, 401);
  const lower = await call('/v1/version', { key: null, headers: { authorization: `bearer ${KEY}` } });
  assert.equal(lower.status, 200);
  const basic = await call('/v1/version', { key: null, headers: { authorization: `Basic ${KEY}` } });
  assert.equal(basic.status, 401);
  const bare = await call('/v1/version', { key: null, headers: { authorization: KEY } });
  assert.equal(bare.status, 401);
});
test('generic route: salon + tea stall get baseline + landing page blueprint', async () => {
  for (const business_type of ['salon', 'tea stall', 'flower shop', 'phone repair']) {
    const r = await call('/v1/blueprints/route', { method: 'POST', body: { business_type, screen: 'landing page with booking' } });
    const ids = r.json.active_blueprints.map(b => b.id);
    assert.equal(r.status, 200, business_type);
    assert.equal(ids[0], '00', business_type);
    assert.ok(ids.includes('03'), business_type + ' -> ' + ids.join(','));
    assert.ok(r.json.kit_version && r.json.request_id);
  }
});
test('generic verify: salon page white-on-light + missing alt fails', async () => {
  const html = `<html lang="en"><body style="background:#fdf6f0"><section style="background:#fff8f2"><h1 style="color:#ffffff">Glow Studio Salon</h1><p style="color:#f3e2d3">Hair, skin and bridal packages</p><img src="/salon.jpg"><button style="height:44px;width:140px">Book appointment</button></section></body></html>`;
  const r = await call('/v1/verify', { method: 'POST', body: { html, business_type: 'salon', checks: ['contrast', 'labels'] } });
  assert.equal(r.json.verdict, 'fail');
  assert.ok(r.json.findings.some(f => f.rule === 'contrast' && f.severity === 'critical'), JSON.stringify(r.json.findings));
  assert.ok(r.json.findings.some(f => f.rule === 'labels'), JSON.stringify(r.json.findings));
});
test('generic verify: clean tea-stall page passes non-axe checks', async () => {
  const html = `<html lang="en"><body style="background:#ffffff;color:#1c1917"><main><h1 style="color:#1c1917">Corner Tea Stall</h1><p>Masala chai, bun maska and snacks from 7am to 10pm every day.</p><img src="/stall.jpg" alt="Tea stall counter"><label for="q">Quantity</label><input id="q" type="number"><button style="height:44px;width:120px">Order chai</button><a href="/menu">See menu</a></main></body></html>`;
  const r = await call('/v1/verify', { method: 'POST', body: { html, business_type: 'tea stall', checks: ['contrast', 'labels', 'duplication', 'orphans', 'slop', 'geometry'] } });
  assert.equal(r.json.verdict, 'pass', JSON.stringify(r.json.findings));
  assert.equal(r.json.score, 100);
});

test('route v20.5: opt-in 34/35/37 inside cap, contracts 33/36 separate, component cap <=3', async () => {
  const cases = [
    [{ business_type: 'studio', screen: 'landing page with GSAP ScrollTrigger pinned scroll story' }, '34'],
    [{ business_type: 'studio', screen: 'landing page with a real 3d scene in WebGL' }, '35'],
    [{ business_type: 'studio', screen: 'landing page with a Spline scene hero' }, '37'],
  ];
  for (const [body, want] of cases) {
    const r = await call('/v1/blueprints/route', { method: 'POST', body });
    assert.equal(r.status, 200);
    const ids = r.json.active_blueprints.map(b => b.id);
    assert.ok(ids.includes(want), want + ' in ' + ids.join(','));
    assert.ok(!ids.includes('33') && !ids.includes('36'), 'contracts not in active: ' + ids.join(','));
    assert.deepEqual(r.json.contracts.map(b => b.id), ['33', '36']);
    const componentSlots = ids.filter(id => id !== '00' && !(id >= '01' && id <= '12'));
    assert.ok(componentSlots.length <= 3, 'cap: ' + ids.join(','));
    assert.match(r.json.routing_reason, /contracts 33, 36 beside the cap/);
  }
  // Plain animation intent stays Blueprint 27, not opt-in 34.
  const plain = await call('/v1/blueprints/route', { method: 'POST', body: { business_type: 'salon', screen: 'landing page with animation and transitions' } });
  const pids = plain.json.active_blueprints.map(b => b.id);
  assert.ok(pids.includes('27') && !pids.includes('34'), pids.join(','));
  // Busy intent still caps component slots at 3.
  const busy = await call('/v1/blueprints/route', { method: 'POST', body: { business_type: 'saas', screen: 'analytics dashboard with data table, chart, calendar, modal dialog and GSAP scrub' } });
  const bids = busy.json.active_blueprints.map(b => b.id);
  assert.ok(bids.filter(id => id !== '00' && !(id >= '01' && id <= '12')).length <= 3, bids.join(','));
  assert.ok(bids.includes('34'), bids.join(','));
});
