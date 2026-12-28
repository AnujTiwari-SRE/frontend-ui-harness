// Group C security regression tests: config fail-closed, SSRF classifier,
// verify/brief caps, headers/methods/auth edge cases, pre-auth IP limiting,
// child semaphore queue cap, tmp/symlink rules, redaction.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, statSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { createServer as netServer, request as httpRequest } from 'node:http';

const apiDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const kitRoot = join(apiDir, '..');
process.env.KIT_DIR = process.env.KIT_DIR || kitRoot;
process.env.TMP_DIR = mkdtempSync(join(tmpdir(), 'harness-api-sec-'));
process.env.RATE_LIMIT_PER_MIN = '1000';
const KEY = 'security-test-key';
const KEY_HASH = createHash('sha256').update(KEY).digest('hex');
process.env.HARNESS_API_KEY_HASHES = KEY_HASH + ':sec';

const { envInt, parseKeyHashes, isPublicIp, redactText, Semaphore, BusyError, ensurePrivateTmpDir, isMainModule } =
  await import('../src/security.mjs');
const { verifyHtml, VERIFY_LIMITS } = await import('../src/verify.mjs');
const { validateBrief } = await import('../src/brief-validate.mjs');
const { loadKit } = await import('../src/kit.mjs');
const { createApp, cfg } = await import('../src/server.mjs');

let server, base;
before(async () => { server = createApp(); await new Promise(r => server.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => server.close());
const call = async (path, { method = 'GET', body, key = KEY, headers = {}, rawBody } = {}) => {
  const res = await fetch(base + path, {
    method,
    headers: { ...(body !== undefined || rawBody !== undefined ? { 'content-type': 'application/json' } : {}),
      ...(key ? { authorization: `Bearer ${key}` } : {}), ...headers },
    body: rawBody !== undefined ? rawBody : body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, headers: res.headers, json: await res.json().catch(() => null) };
};

// --- unit: config ------------------------------------------------------------
test('envInt fail-closed on malformed/out-of-range', () => {
  for (const v of ['abc', '1.5', '-1', '0x10', ' 10', '10 ', '', '1e3', '99999999999999999999']) {
    assert.throws(() => envInt({ X: v }, 'X', 5, 1, 100), /invalid X/, v);
  }
  assert.throws(() => envInt({ X: '0' }, 'X', 5, 1, 100), /invalid X/);
  assert.throws(() => envInt({ X: '101' }, 'X', 5, 1, 100), /invalid X/);
  assert.equal(envInt({}, 'X', 5, 1, 100), 5);
  assert.equal(envInt({ X: '42' }, 'X', 5, 1, 100), 42);
});

test('key config strict regex, duplicate name/hash rejected', () => {
  const h = (c) => c.repeat(64);
  assert.equal(parseKeyHashes('').length, 0);
  assert.equal(parseKeyHashes(`${h('a')}:one,${h('b')}:two-2`).length, 2);
  for (const badCfg of [
    'notahash:name', `${h('a')}`, `${h('a')}:`, `${h('a')}:bad name`, `${h('a')}:bad:name`,
    `${h('g')}:name`, `${h('a').slice(0, 63)}:name`, `${h('a')}:one,${h('b')}:one`,
    `${h('a')}:one,${h('a')}:two`, `${h('a')}:one,garbage`,
  ]) assert.throws(() => parseKeyHashes(badCfg), /HARNESS_API_KEY_HASHES/, badCfg);
});

// --- unit: SSRF classifier ---------------------------------------------------
test('isPublicIp: private/reserved/translation wrappers are not public', () => {
  const nonPublic = [
    '10.0.0.1', '172.16.0.1', '172.31.255.255', '192.168.1.1', '127.0.0.1', '127.1.2.3',
    '169.254.169.254', '100.64.0.1', '100.127.255.255', '0.0.0.0', '0.1.2.3',
    '192.0.0.170', '192.0.2.1', '198.18.0.1', '198.51.100.1', '203.0.113.1',
    '224.0.0.1', '240.0.0.1', '255.255.255.255', '0177.0.0.1', '999.1.1.1', 'example.com', '',
    '::1', '::', 'fe80::1', 'fd00::1', 'fc00::1', 'ff02::1', '[::1]',
    '::ffff:127.0.0.1', '::ffff:7f00:1', '::ffff:10.0.0.5', '::ffff:a9fe:a9fe',
    '64:ff9b::a9fe:a9fe', '64:ff9b::7f00:1', '64:ff9b:1::1',
    '2002:7f00:1::1', '2002:a9fe:a9fe::1', '2001::1', '2001:db8::1', '2001:2::1',
    '2001:20::1', '3fff::1', '100::1', '5f00::1', 'fe80::1%eth0',
  ];
  for (const ip of nonPublic) assert.equal(isPublicIp(ip), false, ip);
  const pub = ['8.8.8.8', '1.1.1.1', '100.63.255.255', '100.128.0.1', '172.32.0.1',
    '2606:4700:4700::1111', '::ffff:808:808', '::ffff:8.8.8.8',
    '64:ff9b::808:808', '2002:808:808::1'];
  for (const ip of pub) assert.equal(isPublicIp(ip), true, ip);
});

// --- unit: redaction / semaphore / tmp / main --------------------------------
test('redactText strips credentials and hashes', () => {
  const out = redactText(`Authorization: Bearer abc123secret hash ${'a'.repeat(64)} -----BEGIN PRIVATE KEY-----xyz-----END PRIVATE KEY----- https://user:pass@example.com/`);
  assert.ok(!out.includes('abc123secret'));
  assert.ok(!out.includes('a'.repeat(64)));
  assert.ok(!out.includes('xyz'));
  assert.ok(!out.includes('user:pass'));
});

test('semaphore queue cap and timeout reject busy', async () => {
  const sem = new Semaphore({ concurrency: 1, queueMax: 1, queueTimeoutMs: 30, name: 'test' });
  await sem.acquire();
  const queued = sem.acquire();
  await assert.rejects(sem.acquire(), (e) => e instanceof BusyError && e.status === 429);
  await assert.rejects(queued, (e) => e instanceof BusyError);
  sem.release();
  await sem.acquire(); // slot reusable after release
  sem.release();
});

test('ensurePrivateTmpDir: 0700, symlink refused', () => {
  const dir = mkdtempSync(join(tmpdir(), 'harness-tmp-'));
  ensurePrivateTmpDir(dir);
  assert.equal(statSync(dir).mode & 0o777, 0o700);
  const link = join(tmpdir(), `harness-tmp-link-${process.pid}`);
  try { symlinkSync(dir, link); } catch { /* exists */ }
  assert.throws(() => ensurePrivateTmpDir(link), /symlink/);
  rmSync(link, { force: true });
});

test('isMainModule resolves symlinked invocation', () => {
  const real = join(apiDir, 'src', 'server.mjs');
  const link = join(mkdtempSync(join(tmpdir(), 'harness-main-')), 'server-link.mjs');
  symlinkSync(real, link);
  assert.equal(isMainModule(pathToFileURL(real).href, link), true);
  assert.equal(isMainModule(pathToFileURL(real).href, join(apiDir, 'src', 'kit.mjs')), false);
});

// --- unit: kit walk symlink containment --------------------------------------
test('loadKit skips symlinks escaping the kit', () => {
  const root = mkdtempSync(join(tmpdir(), 'harness-kit-'));
  mkdirSync(join(root, 'core', 'blueprints'), { recursive: true });
  mkdirSync(join(root, 'core', 'components-library'), { recursive: true });
  mkdirSync(join(root, 'scripts'), { recursive: true });
  writeFileSync(join(root, 'core', 'blueprints', '00-base.md'), '# Base\n');
  writeFileSync(join(root, 'core', 'components-library', 'ok.js'), 'export const ok = 1;\n');
  symlinkSync('/etc/passwd', join(root, 'core', 'components-library', 'evil.js'));
  symlinkSync('/etc/passwd', join(root, 'core', 'blueprints', '01-evil.md'));
  const fake = loadKit(root);
  assert.ok(fake.components.has('ok'));
  assert.ok(!fake.components.has('evil'));
  assert.equal(fake.componentSource('evil'), null);
  assert.ok(!fake.blueprints.has('01'));
  assert.ok(fake.skippedSymlinks >= 2);
});

// --- unit: verify caps -------------------------------------------------------
test('verify caps: depth, nodes, findings, checks dedupe', () => {
  assert.throws(() => verifyHtml({ html: '<div>'.repeat(300) + 'x' }), (e) => e.status === 413);
  assert.throws(() => verifyHtml({ html: '<span>x</span>'.repeat(VERIFY_LIMITS.maxNodes) }), (e) => e.status === 413);
  assert.throws(() => verifyHtml({ html: 'x'.repeat(VERIFY_LIMITS.maxHtmlBytes + 1) }), (e) => e.status === 413);
  assert.throws(() => verifyHtml({ html: '<p>x</p>', css: 'x'.repeat(VERIFY_LIMITS.maxCssBytes + 1) }), (e) => e.status === 413);
  const many = verifyHtml({ html: `<html lang="en"><body>${Array.from({ length: 600 }, (_, i) => `<img id="i${i}" src="/x.jpg">`).join('')}</body></html>`, checks: ['labels'] });
  assert.ok(many.findings.length <= VERIFY_LIMITS.maxFindings);
  assert.ok(many.incomplete.includes('findings-truncated'));
  assert.equal(many.verdict, 'incomplete');
  const dedup = verifyHtml({ html: '<html><body><img src="/x.jpg"></body></html>', checks: ['labels', 'labels', 'labels'] });
  assert.deepEqual(dedup.checks, ['labels']);
  assert.equal(dedup.findings.filter(f => f.message.includes('alt')).length, 1);
  assert.throws(() => verifyHtml({ html: '<p>x</p>', checks: ['nope-secret-value'] }),
    (e) => e.status === 400 && !e.message.includes('nope-secret-value'));
  // Sabotage: unterminated tags/comments and brace-free CSS must complete
  // (linear scanners; the old regexes were quadratic here).
  assert.ok(verifyHtml({ html: '<div'.repeat(200000) }).verdict);
  assert.ok(verifyHtml({ html: '<!-- x '.repeat(100000) }).verdict);
  assert.ok(verifyHtml({ html: '<p>hi</p>', css: 'x'.repeat(262144), checks: ['contrast'] }).verdict);
  // Deep-but-legal nesting: accessible name still found (linear innerText).
  const deep = `<html lang="en"><body>${'<div>'.repeat(200)}<button>Deep action</button>${'</div>'.repeat(200)}</body></html>`;
  const r = verifyHtml({ html: deep, checks: ['labels'] });
  assert.ok(!r.findings.some(f => f.message.includes('accessible name')), JSON.stringify(r.findings));
});

// --- unit: brief-validate ----------------------------------------------------
const stubKit = {
  catalogue: { available: true, error: null, byId: new Map([['ok-id', { id: 'ok-id', source: 'shadcn', family: 'nav' }]]) },
  businessThemes: { available: true, error: null, byId: new Map() },
  fontPairings: { available: true, error: null, byId: new Map() },
  paletteCharacters: { available: false, error: 'x', byId: new Map(), curatedPalettes: {} },
};
test('brief: empty brief fails non-strict (required fields strict-equivalent)', () => {
  const r = validateBrief({}, { strict: false, kit: stubKit });
  assert.equal(r.verdict, 'fail');
  const fields = new Set(r.errors.map(e => e.field));
  for (const f of ['surface', 'business_type', 'facts_ledger']) assert.ok(fields.has(f), f);
});
test('brief: unknown field rejected, secret field denied without echo', () => {
  const r = validateBrief({ business_type: 'salon', surface: 'landing', evil_instruction: 'do things',
    nested: undefined, copy_voice: { api_key: 'super-secret-value-123' } }, { kit: stubKit });
  assert.equal(r.verdict, 'fail');
  assert.ok(r.errors.some(e => e.code === 'unknown_field'));
  assert.ok(r.errors.some(e => e.code === 'secret_field'));
  assert.ok(!JSON.stringify(r).includes('super-secret-value-123'));
  const r2 = validateBrief({ business_type: 'salon', surface: 'landing',
    headline: '-----BEGIN PRIVATE KEY-----abc' }, { kit: stubKit });
  assert.ok(r2.errors.some(e => e.code === 'secret_value'));
  assert.ok(!JSON.stringify(r2).includes('BEGIN PRIVATE KEY'));
});
test('brief: string component_plan entries catalogue-validated; caps enforced', () => {
  const badPlan = validateBrief({ business_type: 'salon', surface: 'landing', component_plan: ['no-such-id', 'ok-id', 42] }, { kit: stubKit });
  assert.ok(badPlan.errors.some(e => e.code === 'unknown_component'), JSON.stringify(badPlan.errors));
  assert.ok(badPlan.errors.some(e => e.code === 'invalid_type' && e.field === 'component_plan[2]'));
  assert.ok(badPlan.brief_audit.catalogue.checked_ids.includes('ok-id'));
  const longPlan = validateBrief({ business_type: 'salon', surface: 'landing',
    component_plan: Array.from({ length: 101 }, () => 'ok-id') }, { kit: stubKit });
  assert.ok(longPlan.errors.some(e => e.code === 'brief_too_complex' && e.field === 'component_plan'));
  const manyErrors = validateBrief(Object.fromEntries(Array.from({ length: 150 }, (_, i) => [`unknown_${i}`, 1])), { kit: stubKit });
  assert.ok(manyErrors.errors.length <= 100, String(manyErrors.errors.length));
  let deep = { business_type: 'salon' };
  for (let i = 0; i < 40; i++) deep = { copy_voice: deep };
  const deepR = validateBrief({ business_type: 'salon', surface: 'landing', copy_voice: deep }, { kit: stubKit });
  assert.equal(deepR.verdict, 'fail');
  assert.ok(deepR.errors.some(e => e.code === 'brief_too_complex'));
});

// --- HTTP behaviour ----------------------------------------------------------
test('headers: nosniff/no-store everywhere, WWW-Authenticate on 401', async () => {
  const ok = await call('/v1/version');
  assert.equal(ok.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(ok.headers.get('cache-control'), 'no-store');
  const no = await call('/v1/version', { key: 'wrong' });
  assert.equal(no.status, 401);
  assert.match(no.headers.get('www-authenticate') || '', /^Bearer/);
  assert.equal(no.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(no.headers.get('cache-control'), 'no-store');
});
test('405 with Allow, safe decode 400, content-type 415', async () => {
  const m = await call('/v1/version', { method: 'POST', body: {} });
  assert.equal(m.status, 405);
  assert.match(m.headers.get('allow') || '', /GET/);
  const badEnc = await call('/v1/components/%E0%A4%A');
  assert.equal(badEnc.status, 400);
  const ct = await call('/v1/verify', { method: 'POST', rawBody: '{"html":"<p>x</p>"}', headers: { 'content-type': 'text/plain' } });
  assert.equal(ct.status, 415);
});
test('duplicate Authorization header rejected', async () => {
  const status = await new Promise((resolvePromise, reject) => {
    const req = httpRequest(base + '/v1/version', { headers: { authorization: [`Bearer ${KEY}`, `Bearer ${KEY}`] } },
      (res) => { res.resume(); res.on('end', () => resolvePromise(res.statusCode)); });
    req.on('error', reject);
    req.end();
  });
  assert.equal(status, 401);
});
test('surface enum + brand SSRF shapes rejected generically', async () => {
  assert.equal((await call('/v1/brief/roll', { method: 'POST', body: { business_type: 'bakery', surface: 'banana' } })).status, 400);
  assert.equal((await call('/v1/blueprints/route', { method: 'POST', body: { business_type: 'bakery', surface: 'banana' } })).status, 400);
  for (const u of [
    'https://example.com:8443/logo.svg',
    'https://[::ffff:127.0.0.1]/logo.svg',
    'https://[64:ff9b::a9fe:a9fe]/logo.svg',
    'https://[2002:7f00:1::]/logo.svg',
    'https://user:pass@example.com/logo.svg',
    'https://100.64.0.1/logo.svg',
    'https://localhost/logo.svg',
  ]) {
    const r = await call('/v1/brand/extract', { method: 'POST', body: { logo_url: u } });
    assert.equal(r.status, 400, u + ' -> ' + r.status);
    assert.ok(!JSON.stringify(r.json).includes('pass'), u);
  }
  assert.equal((await call('/v1/brand/extract', { method: 'POST', body: { seed_colour: '#0f766e', logo_url: 'https://example.com/l.svg' } })).status, 400);
});
test('brief validate HTTP: empty brief 422 non-strict, unknown wrapper 400', async () => {
  const empty = await call('/v1/brief/validate', { method: 'POST', body: { brief: {} } });
  assert.equal(empty.status, 422);
  assert.equal(empty.json.verdict, 'fail');
  assert.equal((await call('/v1/brief/validate', { method: 'POST', body: { brief: {}, extra: 1 } })).status, 400);
});
test('maxConnections configured', () => {
  assert.equal(server.maxConnections, cfg.maxConnections);
  assert.ok(cfg.maxConnections >= 1);
});

// --- subprocess: startup fail-closed, pre-auth limit, child queue, symlink ---
const freePort = () => new Promise((resolvePromise) => {
  const s = netServer();
  s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => resolvePromise(p)); });
});
const spawnEnv = (port, extra = {}) => ({
  ...process.env, HOST: '127.0.0.1', PORT: String(port), KIT_DIR: kitRoot,
  TMP_DIR: mkdtempSync(join(tmpdir(), 'harness-api-spawn-')),
  RATE_LIMIT_PER_MIN: '1000', HARNESS_API_KEY_HASHES: KEY_HASH + ':spawn', ...extra,
});
async function spawnServer(extra = {}, entry = join(apiDir, 'src', 'server.mjs')) {
  const port = await freePort();
  const child = spawn(process.execPath, [entry], { env: spawnEnv(port, extra), stdio: ['ignore', 'pipe', 'pipe'] });
  let stderr = '';
  child.stderr.on('data', (d) => { stderr += d; });
  const url = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`server exited ${child.exitCode}: ${stderr}`);
    try { const r = await fetch(url + '/v1/health'); if (r.status === 200) return { child, url }; } catch { /* not up */ }
    await new Promise(r => setTimeout(r, 50));
  }
  child.kill('SIGKILL');
  throw new Error('server did not start: ' + stderr);
}
const stop = (child) => new Promise((resolvePromise) => {
  if (child.exitCode !== null) return resolvePromise();
  child.once('exit', resolvePromise);
  child.kill('SIGTERM');
  setTimeout(() => child.kill('SIGKILL'), 3000).unref();
});

test('startup fails closed: bad numeric env, dup key name, malformed hash, tmp symlink', async () => {
  const port = await freePort();
  const run = (extra) => spawnSync(process.execPath, [join(apiDir, 'src', 'server.mjs')],
    { env: spawnEnv(port, extra), encoding: 'utf8', timeout: 10000 });
  let r = run({ RATE_LIMIT_PER_MIN: 'lots' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr + r.stdout, /RATE_LIMIT_PER_MIN/);
  r = run({ PORT: '99999' });
  assert.notEqual(r.status, 0);
  r = run({ HARNESS_API_KEY_HASHES: `${'a'.repeat(64)}:dup,${'b'.repeat(64)}:dup` });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr + r.stdout, /duplicate key name/);
  r = run({ HARNESS_API_KEY_HASHES: 'zzz-not-a-hash:name' });
  assert.notEqual(r.status, 0);
  assert.ok(!(r.stderr + r.stdout).includes('zzz-not-a-hash'));
  const realTmp = mkdtempSync(join(tmpdir(), 'harness-tmp-real-'));
  const linkTmp = join(tmpdir(), `harness-tmp-spawn-link-${process.pid}`);
  try { symlinkSync(realTmp, linkTmp); } catch { /* exists */ }
  r = run({ TMP_DIR: linkTmp });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr + r.stdout, /TMP_DIR/);
  rmSync(linkTmp, { force: true });
});

test('symlinked invocation starts and serves health', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'harness-link-'));
  const link = join(dir, 'server.mjs');
  symlinkSync(join(apiDir, 'src', 'server.mjs'), link);
  const { child, url } = await spawnServer({}, link);
  try {
    const r = await fetch(url + '/v1/health');
    assert.equal(r.status, 200);
    const j = await r.json();
    assert.deepEqual(Object.keys(j).sort(), ['request_id', 'status']);
  } finally { await stop(child); }
});

test('pre-auth IP rate limit bounds health and 401s with Retry-After', async () => {
  const { child, url } = await spawnServer({ PREAUTH_RATE_PER_MIN: '3' });
  try {
    // spawnServer already consumed 1 health token; 2 more fit, then 429.
    const codes = [];
    let retryAfter = null;
    for (let i = 0; i < 5; i++) {
      const r = await fetch(url + '/v1/health');
      codes.push(r.status);
      if (r.status === 429) retryAfter = r.headers.get('retry-after');
      await r.text();
    }
    assert.ok(codes.includes(429), codes.join(','));
    assert.ok(Number(retryAfter) >= 1);
    // 401 guessing shares the same exhausted bucket -> 429, not free 401s.
    const guess = await fetch(url + '/v1/version', { headers: { authorization: 'Bearer wrong' } });
    assert.equal(guess.status, 429);
    await guess.text();
    // Authenticated traffic is not blocked by the pre-auth bucket.
    const ok = await fetch(url + '/v1/version', { headers: { authorization: `Bearer ${KEY}` } });
    assert.equal(ok.status, 200);
    await ok.text();
  } finally { await stop(child); }
});

test('child semaphore queue cap: excess brand work gets 429 busy', async () => {
  const { child, url } = await spawnServer({ CHILD_CONCURRENCY: '1', CHILD_QUEUE_MAX: '0' });
  try {
    const results = await Promise.all(Array.from({ length: 6 }, async () => {
      const r = await fetch(url + '/v1/brand/extract', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${KEY}` },
        body: JSON.stringify({ seed_colour: '#0f766e' }),
      });
      const j = await r.json().catch(() => null);
      return { status: r.status, retryAfter: r.headers.get('retry-after'), code: j?.error?.code };
    }));
    assert.ok(results.some(r => r.status === 200), JSON.stringify(results));
    const busy = results.filter(r => r.status === 429);
    assert.ok(busy.length >= 1, JSON.stringify(results));
    assert.ok(busy.every(r => r.code === 'busy' && Number(r.retryAfter) >= 1));
  } finally { await stop(child); }
});
