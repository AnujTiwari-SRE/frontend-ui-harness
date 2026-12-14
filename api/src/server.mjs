#!/usr/bin/env node
// Frontend UI Harness API — Node stdlib only, zero dependencies.
// Private by default (loopback on host, harness-net in Docker); hashed API keys; kit read-only.
import { createServer } from 'node:http';
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { execFile } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import { loadKit, routeBlueprints } from './kit.mjs';
import { verifyHtml, CHECKS } from './verify.mjs';
import { validateBrief } from './brief-validate.mjs';

const API_VERSION = '0.2.0';

const env = process.env;
const cfg = {
  host: env.HOST || '127.0.0.1',
  port: parseInt(env.PORT || '8791', 10),
  // Default: the kit checkout this api/ folder lives in (parent dir), when it
  // looks like the kit; otherwise the VM path. KIT_DIR env always wins
  // (compose/systemd set it explicitly).
  kitDir: env.KIT_DIR || (() => {
    const parent = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
    return existsSync(join(parent, 'core', 'blueprints')) ? parent : '/opt/frontend-ui-harness-kit';
  })(),
  ratePerMin: parseInt(env.RATE_LIMIT_PER_MIN || '120', 10),
  maxPayload: parseInt(env.MAX_PAYLOAD_BYTES || '1048576', 10),
  timeoutMs: parseInt(env.REQUEST_TIMEOUT_MS || '10000', 10),
  verifyTimeoutMs: parseInt(env.VERIFY_TIMEOUT_MS || '65000', 10),
  verifyConcurrency: parseInt(env.VERIFY_CONCURRENCY || '2', 10),
  verifyQueueMs: parseInt(env.VERIFY_QUEUE_TIMEOUT_MS || '2000', 10),
  tmpDir: env.TMP_DIR || '/tmp/harness-api',
};
// HARNESS_API_KEY_HASHES="sha256hex:name,sha256hex:name2"
const keyHashes = (env.HARNESS_API_KEY_HASHES || '').split(',').map(s => s.trim()).filter(Boolean)
  .map(s => { const i = s.indexOf(':'); return { hash: Buffer.from(s.slice(0, i), 'hex'), name: s.slice(i + 1) || 'key' }; })
  .filter(k => k.hash.length === 32);

const kit = loadKit(cfg.kitDir);
mkdirSync(cfg.tmpDir, { recursive: true });
const startedAt = Date.now();
const log = (obj) => process.stdout.write(JSON.stringify({ ts: new Date().toISOString(), ...obj }) + '\n');

class ApiError extends Error { constructor(status, code, message) { super(message); this.status = status; this.code = code; } }
const bad = (msg) => new ApiError(400, 'validation', msg);

function authKey(req) {
  // Contract: exactly `Authorization: Bearer <key>` (scheme case-insensitive).
  // X-API-Key is NOT accepted.
  const header = req.headers['authorization'];
  const m = typeof header === 'string' && header.match(/^Bearer[ \t]+(\S+)$/i);
  if (!m) return null;
  const presented = m[1];
  const digest = createHash('sha256').update(presented).digest();
  for (const k of keyHashes) if (timingSafeEqual(digest, k.hash)) return k.name;
  return null;
}
// Token bucket per key.
const buckets = new Map();
function rateOk(name) {
  const now = Date.now();
  let b = buckets.get(name);
  if (!b) { b = { tokens: cfg.ratePerMin, last: now }; buckets.set(name, b); }
  b.tokens = Math.min(cfg.ratePerMin, b.tokens + (now - b.last) / 60000 * cfg.ratePerMin);
  b.last = now;
  if (b.tokens < 1) return false;
  b.tokens -= 1; return true;
}
// Verify semaphore.
let verifyActive = 0; const verifyWaiters = [];
function acquireVerify() {
  return new Promise((resolve, reject) => {
    if (verifyActive < cfg.verifyConcurrency) { verifyActive++; return resolve(); }
    const w = { resolve, timer: setTimeout(() => {
      const i = verifyWaiters.indexOf(w); if (i >= 0) verifyWaiters.splice(i, 1);
      reject(new ApiError(429, 'busy', 'verify concurrency cap reached; retry shortly'));
    }, cfg.verifyQueueMs) };
    verifyWaiters.push(w);
  });
}
function releaseVerify() {
  const w = verifyWaiters.shift();
  if (w) { clearTimeout(w.timer); w.resolve(); } else verifyActive--;
}

function runKitScript(script, args, timeoutMs = 5000) {
  return new Promise((resolve, reject) => {
    execFile(process.execPath, [join(kit.dir, 'scripts', script), ...args],
      { timeout: timeoutMs, maxBuffer: 2 * 1024 * 1024, cwd: cfg.tmpDir, env: { PATH: env.PATH, HOME: cfg.tmpDir } },
      (err, stdout, stderr) => err ? reject(new ApiError(422, 'kit_script', `${script} failed: ${String(stderr || err.message).slice(0, 300)}`)) : resolve(stdout));
  });
}
const SURFACE = [[/bakery|restaurant|clinic|salon|tea|flower|repair|local|shop|store/, 'local-business'], [/landing|marketing|homepage/, 'landing'],
  [/commerce|ecommerce|marketplace|catalog|cart/, 'commerce'], [/portfolio|profile/, 'portfolio'],
  [/devtool|developer|cli|api|terminal/, 'devtools'], [/blog|docs|editorial|news/, 'editorial'],
  [/dashboard|analytics|metrics/, 'dashboard'], [/saas|workspace|app|crm|admin/, 'workspace']];

const isPrivateIp = (ip) => {
  if (isIP(ip) === 4) { const p = ip.split('.').map(Number);
    return p[0] === 10 || p[0] === 127 || p[0] === 0 || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
      (p[0] === 192 && p[1] === 168) || (p[0] === 169 && p[1] === 254) || p[0] >= 224; }
  const s = ip.toLowerCase();
  return s === '::1' || s.startsWith('fe80') || s.startsWith('fc') || s.startsWith('fd') || s.startsWith('::ffff:127.') || s.startsWith('::ffff:10.') || s.startsWith('::ffff:192.168.');
};
async function fetchLogoSvg(urlStr) {
  let url;
  try { url = new URL(urlStr); } catch { throw bad('logo_url is not a valid URL'); }
  if (url.protocol !== 'https:') throw bad('logo_url must be https');
  for (let hop = 0; hop < 4; hop++) {
    const addrs = await lookup(url.hostname, { all: true }).catch(() => { throw bad('logo_url host does not resolve'); });
    if (!addrs.length || addrs.some(a => isPrivateIp(a.address))) throw bad('logo_url resolves to a private/loopback address (SSRF guard)');
    const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(5000), headers: { accept: 'image/svg+xml,image/png,image/jpeg' } })
      .catch(() => { throw new ApiError(422, 'fetch_failed', 'logo_url fetch failed or timed out'); });
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const loc = res.headers.get('location'); if (!loc) throw bad('logo_url redirect without location');
      url = new URL(loc, url);
      if (url.protocol !== 'https:') throw bad('logo_url redirect to non-https (SSRF guard)');
      continue;
    }
    if (!res.ok) throw new ApiError(422, 'fetch_failed', `logo_url returned HTTP ${res.status}`);
    const ct = (res.headers.get('content-type') || '').split(';')[0].trim();
    if (!['image/svg+xml', 'image/png', 'image/jpeg'].includes(ct)) throw bad(`logo_url content-type ${ct || 'unknown'} not in image allowlist`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 2 * 1024 * 1024) throw new ApiError(413, 'too_large', 'logo exceeds 2MB cap');
    if (ct !== 'image/svg+xml') throw new ApiError(422, 'unsupported', 'raster logo extraction needs Chromium (kit extract-brand raster path) — phase 2; send an SVG logo_url or seed_colour');
    return buf.toString('utf8');
  }
  throw bad('logo_url too many redirects');
}

const etagCache = new Map();
function sendJson(req, res, status, obj, { etag = false } = {}) {
  const body = JSON.stringify(obj);
  const headers = { 'content-type': 'application/json', 'x-request-id': req.requestId };
  if (etag) {
    const tag = '"' + createHash('sha256').update(body).digest('hex').slice(0, 32) + '"';
    headers.etag = tag; headers['cache-control'] = 'private, max-age=60';
    if (req.headers['if-none-match'] === tag) { res.writeHead(304, headers); return res.end(); }
  }
  res.writeHead(status, headers); res.end(body);
}
const base = (req) => ({ request_id: req.requestId, kit_version: kit.kitVersion });

async function handle(req, res) {
  const url = new URL(req.url, 'http://loopback');
  const path = url.pathname.replace(/\/$/, '') || '/';
  const method = req.method;
  const readBody = () => new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > cfg.maxPayload) { req.removeAllListeners('data'); req.resume(); reject(new ApiError(413, 'too_large', `payload exceeds ${cfg.maxPayload} bytes`)); } else chunks.push(c); });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { reject(bad('body is not valid JSON')); }
    });
    req.on('error', reject);
  });

  if (method === 'GET' && path === '/v1/health') {
    return sendJson(req, res, 200, { ...base(req), status: 'ok', uptime_s: Math.round((Date.now() - startedAt) / 1000),
      kit_sha: kit.kitSha, verify_tooling: kit.tooling, verify_active: verifyActive });
  }
  const keyName = authKey(req);
  if (!keyName) throw new ApiError(401, 'unauthorized', 'missing or invalid Authorization: Bearer <key>');
  if (!rateOk(keyName)) throw new ApiError(429, 'rate_limited', `rate limit ${cfg.ratePerMin}/min per key exceeded`);
  req.keyName = keyName;

  if (method === 'GET' && path === '/v1/version') {
    return sendJson(req, res, 200, { ...base(req), kit_sha: kit.kitSha, catalogue_hash: kit.catalogueHash,
      kit_files_indexed: kit.fileCount, blueprints: kit.blueprints.size, components: kit.components.size,
      catalogue_total: kit.catalogue.total, catalogue_families: Object.keys(kit.catalogue.families).length,
      catalogue_available: kit.catalogue.available,
      business_themes: kit.businessThemes.entries.length, font_pairings: kit.fontPairings.entries.length,
      palette_characters: kit.paletteCharacters.entries.length,
      api_version: API_VERSION }, { etag: true });
  }
  if (method === 'GET' && path === '/v1/catalogue') {
    if (!kit.catalogue.available) throw new ApiError(503, 'catalogue_unavailable', kit.catalogue.error || 'catalogue unavailable in mounted kit');
    const q = url.searchParams;
    const filters = { family: q.get('family'), source: q.get('source'), route: q.get('route') };
    const wantsList = Object.values(filters).some(Boolean) || q.has('limit') || q.has('offset') || q.get('list') === '1';
    const summary = { ...base(req), total: kit.catalogue.total, catalogue_kit_version: kit.catalogue.kitVersion,
      families: kit.catalogue.families, sources: kit.catalogue.sources, routes: kit.catalogue.routes };
    if (!wantsList) return sendJson(req, res, 200, summary, { etag: true });
    const parsePage = (name, fallback, cap) => {
      if (!q.has(name)) return fallback;
      const n = Number(q.get(name));
      if (!Number.isInteger(n) || n < 0) throw bad(`${name} must be a non-negative integer`);
      return Math.min(n, cap);
    };
    const limit = parsePage('limit', 50, 200);
    const offset = parsePage('offset', 0, kit.catalogue.total);
    const matched = kit.catalogue.entries.filter(e =>
      (!filters.family || e.family === filters.family) &&
      (!filters.source || e.source === filters.source) &&
      (!filters.route || e.route === filters.route));
    const page = matched.slice(offset, offset + limit).map(e => ({
      id: e.id, family: e.family, source: e.source, licence: e.licence,
      route: e.route, path: e.path, frameworks: e.frameworks }));
    return sendJson(req, res, 200, { ...summary, filters, matched: matched.length,
      pagination: { limit, offset, returned: page.length, has_more: offset + page.length < matched.length },
      components: page }, { etag: true });
  }
  let mCat = path.match(/^\/v1\/catalogue\/(.+)$/);
  if (method === 'GET' && mCat) {
    if (!kit.catalogue.available) throw new ApiError(503, 'catalogue_unavailable', kit.catalogue.error || 'catalogue unavailable in mounted kit');
    const id = decodeURIComponent(mCat[1]);
    const entry = kit.catalogue.byId.get(id);
    if (!entry) throw new ApiError(404, 'not_found', `catalogue component ${id} not found (GET /v1/catalogue lists ids)`);
    return sendJson(req, res, 200, { ...base(req), component: entry }, { etag: true });
  }
  if (method === 'GET' && path === '/v1/themes') {
    if (!kit.businessThemes.available && !kit.fontPairings.available && !kit.paletteCharacters.available) {
      throw new ApiError(503, 'themes_unavailable', [kit.businessThemes.error, kit.fontPairings.error, kit.paletteCharacters.error].filter(Boolean).join('; '));
    }
    const full = url.searchParams.get('full') === '1';
    return sendJson(req, res, 200, { ...base(req),
      business_themes_available: kit.businessThemes.available, font_pairings_available: kit.fontPairings.available,
      palette_characters_available: kit.paletteCharacters.available,
      ...(kit.businessThemes.available ? {} : { business_themes_error: kit.businessThemes.error }),
      ...(kit.fontPairings.available ? {} : { font_pairings_error: kit.fontPairings.error }),
      ...(kit.paletteCharacters.available ? {} : { palette_characters_error: kit.paletteCharacters.error }),
      counts: { business_themes: kit.businessThemes.entries.length, font_pairings: kit.fontPairings.entries.length,
        palette_characters: kit.paletteCharacters.entries.length },
      business_themes: full ? kit.businessThemes.entries
        : kit.businessThemes.entries.map(t => ({ id: t.id, label: t.label ?? t.id, aliases: t.aliases ?? [] })),
      font_pairings: full ? kit.fontPairings.entries
        : kit.fontPairings.entries.map(p => ({ id: p.id, label: `${p.display} / ${p.body}`, display: p.display, body: p.body, mono: p.mono ?? null, voices: p.voices ?? [] })),
      palette_characters: full ? kit.paletteCharacters.entries
        : kit.paletteCharacters.entries.map(c => ({ id: c.id, label: c.label ?? c.id, serious: c.serious === true,
            hue_bands: c.hueBands ?? null, chroma_cap: c.chromaCap ?? null,
            richness_floor: c.richness?.chromaFloor ?? null,
            accent_area_budget_pct: c.accentAreaBudgetPct ?? null,
            saturation_character: c.saturationCharacter ?? null,
            surfaces: c.surfaces ?? [], business_themes: c.businessThemes ?? [] })),
      ...(full ? { registries: { business_themes: kit.businessThemes.raw, font_pairings: kit.fontPairings.raw,
        palette_characters: kit.paletteCharacters.raw } } : {}) }, { etag: true });
  }
  if (method === 'POST' && path === '/v1/brief/validate') {
    const b = await readBody();
    if (!b || typeof b !== 'object' || Array.isArray(b) || !b.brief || typeof b.brief !== 'object' || Array.isArray(b.brief)) {
      throw bad('body must be {brief:{...}, strict?:boolean}');
    }
    if (b.strict !== undefined && typeof b.strict !== 'boolean') throw bad('strict must be a boolean');
    const report = validateBrief(b.brief, { strict: b.strict === true, kit });
    return sendJson(req, res, report.verdict === 'pass' ? 200 : 422, { ...base(req), ...report });
  }
  if (method === 'POST' && path === '/v1/blueprints/route') {
    const b = await readBody();
    if (!b.business_type && !b.screen) throw bad('business_type or screen is required');
    const routed = routeBlueprints(kit, b);
    const includeTexts = b.include_texts === true;
    return sendJson(req, res, 200, { ...base(req), ...routed,
      ...(includeTexts ? { blueprint_texts: Object.fromEntries(routed.active_blueprints.map(x => [x.id, kit.blueprints.get(x.id)?.text ?? ''])) } : {}) });
  }
  let m = path.match(/^\/v1\/blueprints\/([\w-]+)$/);
  if (method === 'GET' && m) {
    const id = m[1].slice(0, 2);
    const bp = kit.blueprints.get(id);
    if (!bp || (m[1].length > 2 && m[1] !== bp.slug)) throw new ApiError(404, 'not_found', `blueprint ${m[1]} not in catalogue`);
    return sendJson(req, res, 200, { ...base(req), id: bp.id, slug: bp.slug, title: bp.title, text: bp.text }, { etag: true });
  }
  if (method === 'GET' && path === '/v1/components') {
    const list = [...kit.components.values()].map(({ _file, ...c }) => c);
    return sendJson(req, res, 200, { ...base(req), count: list.length, components: list, manifest: kit.manifest }, { etag: true });
  }
  m = path.match(/^\/v1\/components\/(.+)$/);
  if (method === 'GET' && m) {
    const id = decodeURIComponent(m[1]);
    const c = kit.components.get(id);
    if (!c) throw new ApiError(404, 'not_found', `component ${id} not in catalogue`);
    const { _file, ...meta } = c;
    return sendJson(req, res, 200, { ...base(req), ...meta, source: kit.componentSource(id),
      usage: 'Copy the pattern; semantic tokens only (see components-manifest.md via GET /v1/components).' }, { etag: true });
  }
  if (method === 'GET' && path === '/v1/tokens') {
    return sendJson(req, res, 200, { ...base(req), tokens: kit.tokens, tokens_css: kit.tokensCss, themes: kit.themes }, { etag: true });
  }
  if (method === 'POST' && path === '/v1/brief/roll') {
    const b = await readBody();
    const history = Array.isArray(b.history) ? b.history.slice(-50) : [];
    const dir = mkdtempSync(join(cfg.tmpDir, 'roll-'));
    try {
      writeFileSync(join(dir, 'generation-history.json'), JSON.stringify({ builds: history.map(x => ({
        layoutArchetype: x.layoutArchetype ?? x.layout_archetype ?? x.tuple?.[0],
        hueFamily: x.hueFamily ?? x.hue_family ?? x.tuple?.[1],
        typographyVoice: x.typographyVoice ?? x.typography_voice ?? x.tuple?.[2] })) }));
      writeFileSync(join(dir, 'diversity-state.json'), JSON.stringify({ diversityWindow: Math.max(3, history.length) }));
      const args = ['--memory-dir', dir];
      if (Number.isFinite(b.seed)) args.push('--seed', String(Math.trunc(b.seed)));
      const surface = b.surface || SURFACE.find(([re]) => re.test(String(b.business_type || '').toLowerCase()))?.[1];
      if (surface) args.push('--surface', surface);
      const out = await runKitScript('roll-brief.mjs', args);
      return sendJson(req, res, 200, { ...base(req), tuple: JSON.parse(out), surface: surface ?? null,
        anti_repetition: `excluded last ${Math.max(3, history.length)} history tuple(s) via kit roll-brief diversity window` });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }
  if (method === 'POST' && path === '/v1/brand/extract') {
    const b = await readBody();
    if (!b.seed_colour && !b.logo_url) throw bad('seed_colour or logo_url is required');
    if (b.seed_colour && !/^#[0-9a-fA-F]{6}$/.test(b.seed_colour) && !/^oklch\(/.test(b.seed_colour)) throw bad('seed_colour must be #rrggbb or oklch(...)');
    const dir = mkdtempSync(join(cfg.tmpDir, 'brand-'));
    try {
      const args = ['--out', join(dir, 'out')];
      if (b.logo_url) { const svg = await fetchLogoSvg(b.logo_url); writeFileSync(join(dir, 'logo.svg'), svg); args.push('--logo', join(dir, 'logo.svg')); }
      else args.push('--seed', b.seed_colour);
      await runKitScript('extract-brand.mjs', args);
      const fragment = JSON.parse(readFileSync(join(dir, 'out', 'design-brief.fragment.json'), 'utf8'));
      const tokensCss = readFileSync(join(dir, 'out', 'tokens.css'), 'utf8');
      return sendJson(req, res, 200, { ...base(req), brand: fragment.brand, hints: fragment.hints ?? null, assumed: fragment.assumed ?? [], tokens_css: tokensCss });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  }
  if (method === 'POST' && path === '/v1/verify') {
    const b = await readBody();
    if (typeof b.html !== 'string' || !b.html.trim()) throw bad('html (string) is required');
    if (b.checks !== undefined && !Array.isArray(b.checks)) throw bad('checks must be an array');
    await acquireVerify();
    try {
      const t0 = Date.now();
      const result = verifyHtml({ html: b.html, css: typeof b.css === 'string' ? b.css : '', checks: b.checks });
      return sendJson(req, res, 200, { ...base(req), ...result, duration_ms: Date.now() - t0,
        tool_versions: { harness_api: API_VERSION, kit: kit.kitVersion, axe: kit.tooling.axe_vendored ? 'vendored-in-kit, not runnable stdlib-only' : 'absent' } });
    } finally { releaseVerify(); }
  }
  if (method === 'POST' && path === '/v1/screenshot') {
    throw new ApiError(501, 'phase2', 'screenshot is phase 2 (needs sandboxed Chromium); use kit verification/verify.mjs locally meanwhile');
  }
  throw new ApiError(404, 'not_found', `no route ${method} ${path}`);
}

export function createApp() {
  const server = createServer((req, res) => {
    req.requestId = randomUUID();
    const t0 = Date.now();
    // Per-route deadline: verify gets 65s server-side so the client's 60s
    // verify timeout is never pre-empted; everything else 10s.
    const deadlineMs = (req.url || '').split('?')[0].replace(/\/$/, '') === '/v1/verify' ? cfg.verifyTimeoutMs : cfg.timeoutMs;
    const timer = setTimeout(() => { if (!res.headersSent) { res.writeHead(503, { 'content-type': 'application/json', 'x-request-id': req.requestId });
      res.end(JSON.stringify({ error: { code: 'timeout', message: 'request timed out', request_id: req.requestId }, kit_version: kit.kitVersion })); } }, deadlineMs);
    handle(req, res)
      .catch(err => {
        if (res.headersSent) return;
        const status = err.status || 500;
        sendJson(req, res, status, { error: { code: err.code || 'internal', message: status === 500 ? 'internal error' : err.message, request_id: req.requestId }, kit_version: kit.kitVersion });
        if (status === 500) log({ level: 'error', request_id: req.requestId, msg: String(err.stack || err).slice(0, 500) });
      })
      .finally(() => { clearTimeout(timer); log({ level: 'info', request_id: req.requestId, method: req.method, path: req.url?.split('?')[0], key: req.keyName ?? null, status: res.statusCode, ms: Date.now() - t0 }); });
  });
  server.headersTimeout = cfg.timeoutMs;
  server.requestTimeout = Math.max(cfg.timeoutMs, cfg.verifyTimeoutMs) + 1000;
  return server;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (!keyHashes.length) log({ level: 'warn', msg: 'HARNESS_API_KEY_HASHES empty — all authenticated endpoints will 401' });
  const server = createApp();
  server.listen(cfg.port, cfg.host, () => log({ level: 'info', msg: 'harness-api listening', host: cfg.host, port: cfg.port, kit_version: kit.kitVersion, kit_sha: kit.kitSha }));
  for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { log({ level: 'info', msg: sig + ' — graceful shutdown' }); server.close(() => process.exit(0)); setTimeout(() => process.exit(1), 5000).unref(); });
}
export { cfg, kit, CHECKS };
