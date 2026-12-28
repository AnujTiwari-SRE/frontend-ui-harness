#!/usr/bin/env node
// Frontend UI Harness API — Node stdlib only, zero dependencies.
// Private by default (loopback on host, harness-net in Docker); hashed API keys; kit read-only.
//
// Group C hardening: fail-closed env/key config, per-fingerprint rate
// buckets, pre-auth IP limiting (health + 401s), SSRF-pinned logo fetch
// (public IPs only, port 443, streamed 2MB cap), bounded child/verify
// semaphores, security headers, minimal unauthenticated health, private
// 0700 tmp dir, redacted logs/errors. See API.md / RUNBOOK.md.
import { createServer } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { execFile } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync, lstatSync, existsSync, realpathSync } from 'node:fs';
import { join, dirname, basename, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import { loadKit, routeBlueprints } from './kit.mjs';
import { verifyHtml, CHECKS } from './verify.mjs';
import { validateBrief, SURFACES } from './brief-validate.mjs';
import {
  envInt, envString, parseKeyHashes, isPublicIp, Semaphore, BusyError,
  redactText, ensurePrivateTmpDir, isMainModule,
} from './security.mjs';

const API_VERSION = '0.2.0';
const env = process.env;

// Numeric env is fail-closed: set-but-malformed/out-of-range aborts startup
// (a NaN cap would silently disable the limit it was meant to enforce).
const cfg = {
  host: envString(env, 'HOST', '127.0.0.1'),
  port: envInt(env, 'PORT', 8791, 0, 65535),
  kitDir: env.KIT_DIR !== undefined ? envString(env, 'KIT_DIR', '') : (() => {
    const parent = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
    return existsSync(join(parent, 'core', 'blueprints')) ? parent : '/opt/frontend-ui-harness-kit';
  })(),
  ratePerMin: envInt(env, 'RATE_LIMIT_PER_MIN', 120, 1, 100000),
  preAuthRatePerMin: envInt(env, 'PREAUTH_RATE_PER_MIN', 300, 1, 100000),
  maxPayload: envInt(env, 'MAX_PAYLOAD_BYTES', 1048576, 1024, 8388608),
  timeoutMs: envInt(env, 'REQUEST_TIMEOUT_MS', 10000, 100, 120000),
  verifyTimeoutMs: envInt(env, 'VERIFY_TIMEOUT_MS', 65000, 1000, 300000),
  verifyConcurrency: envInt(env, 'VERIFY_CONCURRENCY', 2, 1, 16),
  verifyQueueMs: envInt(env, 'VERIFY_QUEUE_TIMEOUT_MS', 2000, 0, 60000),
  verifyQueueMax: envInt(env, 'VERIFY_QUEUE_MAX', 8, 0, 256),
  childConcurrency: envInt(env, 'CHILD_CONCURRENCY', 2, 1, 16),
  childQueueMs: envInt(env, 'CHILD_QUEUE_TIMEOUT_MS', 2000, 0, 60000),
  childQueueMax: envInt(env, 'CHILD_QUEUE_MAX', 8, 0, 256),
  maxConnections: envInt(env, 'MAX_CONNECTIONS', 128, 1, 10000),
  tmpDir: envString(env, 'TMP_DIR', '/tmp/harness-api'),
};
// Strict key config: malformed entries / duplicate names / duplicate
// hashes abort startup instead of being silently dropped or merged.
const keyHashes = parseKeyHashes(env.HARNESS_API_KEY_HASHES);

const kit = loadKit(cfg.kitDir);
ensurePrivateTmpDir(cfg.tmpDir);
const startedAt = Date.now();
const LOG_PLAIN_KEYS = new Set(['ts', 'level', 'request_id', 'method', 'status', 'ms', 'port', 'kit_version', 'kit_sha', 'key', 'key_fingerprint']);
const log = (obj) => {
  const out = { ts: new Date().toISOString() };
  for (const [k, v] of Object.entries(obj)) {
    out[k] = typeof v === 'string' && !LOG_PLAIN_KEYS.has(k) ? redactText(v, 500) : v;
  }
  process.stdout.write(JSON.stringify(out) + '\n');
};

class ApiError extends Error {
  constructor(status, code, message, extra = {}) {
    super(message);
    this.status = status;
    this.code = code;
    Object.assign(this, extra); // retryAfterSec / allow
  }
}
const bad = (msg) => new ApiError(400, 'validation', msg);

// --- Auth --------------------------------------------------------------------
// Contract: exactly one `Authorization: Bearer <key>` header (scheme
// case-insensitive). X-API-Key is NOT accepted. Duplicate Authorization
// headers are rejected outright (ambiguity = smuggling surface).
function authIdentity(req) {
  const dup = req.rawHeaders.filter((h, i) => i % 2 === 0 && h.toLowerCase() === 'authorization').length > 1;
  if (dup) return { duplicate: true };
  const header = req.headers['authorization'];
  const m = typeof header === 'string' && header.match(/^Bearer[ \t]+(\S+)$/i);
  if (!m) return null;
  const digest = createHash('sha256').update(m[1]).digest();
  let match = null;
  for (const k of keyHashes) if (timingSafeEqual(digest, k.hash)) match = k; // no early exit
  return match ? { name: match.name, fingerprint: match.fingerprint, hashHex: match.hashHex } : null;
}

// --- Token buckets -----------------------------------------------------------
// Per-key buckets are keyed by key fingerprint (hash), never by name, so
// identity/rate attribution cannot be merged by naming. A separate per-IP
// bucket bounds unauthenticated traffic (health probes + 401 guessing).
function makeBuckets(maxEntries = 10000) {
  const buckets = new Map();
  return {
    take(id, ratePerMin) {
      const now = Date.now();
      let b = buckets.get(id);
      if (!b) {
        if (buckets.size >= maxEntries) {
          // Evict oldest-inserted entries; bounded memory under IP churn.
          for (const k of buckets.keys()) { buckets.delete(k); if (buckets.size < maxEntries) break; }
        }
        b = { tokens: ratePerMin, last: now };
        buckets.set(id, b);
      }
      b.tokens = Math.min(ratePerMin, b.tokens + (now - b.last) / 60000 * ratePerMin);
      b.last = now;
      if (b.tokens < 1) {
        const retryAfterSec = Math.max(1, Math.ceil((1 - b.tokens) / ratePerMin * 60));
        return { ok: false, retryAfterSec };
      }
      b.tokens -= 1;
      return { ok: true, retryAfterSec: 0 };
    },
  };
}
const keyBuckets = makeBuckets(1024);
const ipBuckets = makeBuckets(10000);
const clientIp = (req) => {
  let ip = String(req.socket?.remoteAddress || 'unknown').toLowerCase();
  if (ip.startsWith('::ffff:') && isIP(ip.slice(7)) === 4) ip = ip.slice(7);
  return ip.slice(0, 64);
};
const preAuthOk = (req) => ipBuckets.take(clientIp(req), cfg.preAuthRatePerMin);

// --- Bounded concurrency -----------------------------------------------------
const verifySem = new Semaphore({ concurrency: cfg.verifyConcurrency, queueMax: cfg.verifyQueueMax, queueTimeoutMs: cfg.verifyQueueMs, name: 'verify' });
const childSem = new Semaphore({ concurrency: cfg.childConcurrency, queueMax: cfg.childQueueMax, queueTimeoutMs: cfg.childQueueMs, name: 'kit script' });

// --- Kit child scripts -------------------------------------------------------
// Fixed allowlist, no shell, minimal env, timeout + SIGKILL, output cap.
// stderr is never returned or logged (it can carry paths/values); clients
// get a generic 422.
const KIT_SCRIPTS = new Set(['roll-brief.mjs', 'extract-brand.mjs']);
function runKitScript(script, args, timeoutMs = 5000) {
  return new Promise((resolvePromise, reject) => {
    if (!KIT_SCRIPTS.has(script) || basename(script) !== script) {
      return reject(new ApiError(422, 'kit_script', 'kit script failed'));
    }
    const scriptPath = join(kit.dir, 'scripts', script);
    try {
      const st = lstatSync(scriptPath);
      if (st.isSymbolicLink() || !st.isFile()) throw new Error('not a regular file');
      const real = realpathSync(scriptPath);
      const scriptsRoot = resolve(kit.dir, 'scripts');
      if (!(real === scriptsRoot || real.startsWith(scriptsRoot + sep))) throw new Error('escapes kit');
    } catch {
      return reject(new ApiError(422, 'kit_script', 'kit script failed'));
    }
    execFile(process.execPath, [scriptPath, ...args],
      { timeout: timeoutMs, killSignal: 'SIGKILL', maxBuffer: 2 * 1024 * 1024, cwd: cfg.tmpDir, env: { PATH: env.PATH, HOME: cfg.tmpDir } },
      (err, stdout, stderr) => {
        if (err) {
          log({ level: 'error', msg: `kit script ${script} failed (stderr ${String(stderr || '').length} bytes, redacted)` });
          reject(new ApiError(422, 'kit_script', 'kit script failed'));
        } else resolvePromise(stdout);
      });
  });
}
const SURFACE = [[/bakery|restaurant|clinic|salon|tea|flower|repair|local|shop|store/, 'local-business'], [/landing|marketing|homepage/, 'landing'],
  [/commerce|ecommerce|marketplace|catalog|cart/, 'commerce'], [/portfolio|profile/, 'portfolio'],
  [/devtool|developer|cli|api|terminal/, 'devtools'], [/blog|docs|editorial|news/, 'editorial'],
  [/dashboard|analytics|metrics/, 'dashboard'], [/saas|workspace|app|crm|admin/, 'workspace']];

// --- SSRF-safe logo fetch ----------------------------------------------------
// https only, port 443 only, no URL credentials, host must resolve (all
// answers) to public IPs, and the connection is pinned to a validated
// address via a custom lookup so DNS cannot rebind between check and
// connect (SNI/cert identity still use the hostname). Body is streamed
// with a hard 2MB cap and cancelled on overflow. Errors are generic.
export function validateLogoUrl(urlStr) {
  if (typeof urlStr !== 'string' || !urlStr || urlStr.length > 2048) throw bad('logo_url is not a valid URL');
  let url;
  try { url = new URL(urlStr); } catch { throw bad('logo_url is not a valid URL'); }
  if (url.protocol !== 'https:' || url.username || url.password) throw bad('logo_url not allowed');
  if (url.port && url.port !== '443') throw bad('logo_url not allowed');
  let host = url.hostname.toLowerCase();
  if (host.startsWith('[') && host.endsWith(']')) host = host.slice(1, -1); // bracket literal
  if (!host) throw bad('logo_url not allowed');
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') ||
      host.endsWith('.internal') || host.endsWith('.home.arpa')) throw bad('logo_url not allowed');
  if (!isIP(host) && !/^(?=.{1,253}\.?$)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.?$/.test(host)) {
    throw bad('logo_url not allowed');
  }
  return { url, host };
}

function pinnedHttpsGet(url, host, pinned) {
  return new Promise((resolvePromise, reject) => {
    const req = httpsRequest({
      protocol: 'https:',
      hostname: host,
      port: 443,
      path: url.pathname + url.search,
      method: 'GET',
      agent: false,
      servername: isIP(host) ? undefined : host.replace(/\.$/, ''),
      rejectUnauthorized: true,
      timeout: 5000,
      headers: { accept: 'image/svg+xml,image/png,image/jpeg', 'accept-encoding': 'identity', 'user-agent': 'harness-api' },
      lookup: (hostname, opts, cb) => {
        if (opts && opts.all) cb(null, [{ address: pinned.address, family: pinned.family }]);
        else cb(null, pinned.address, pinned.family);
      },
    }, (res) => resolvePromise({ req, res }));
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', reject);
    req.end();
  });
}

const LOGO_MAX_BYTES = 2 * 1024 * 1024;
async function fetchLogoSvg(urlStr) {
  let { url, host } = validateLogoUrl(urlStr);
  for (let hop = 0; hop < 4; hop++) {
    let addrs;
    if (isIP(host)) {
      addrs = [{ address: host, family: isIP(host) }];
    } else {
      addrs = await lookup(host.replace(/\.$/, ''), { all: true, verbatim: true }).catch(() => null);
      if (!addrs || !addrs.length) throw bad('logo_url not allowed');
    }
    if (addrs.some((a) => !isPublicIp(a.address))) throw bad('logo_url not allowed');
    const { req, res } = await pinnedHttpsGet(url, host, addrs[0])
      .catch(() => { throw new ApiError(422, 'fetch_failed', 'logo_url fetch failed'); });
    if ([301, 302, 303, 307, 308].includes(res.statusCode)) {
      const loc = res.headers.location;
      res.destroy(); req.destroy();
      if (!loc) throw bad('logo_url not allowed');
      let next;
      try { next = new URL(loc, url); } catch { throw bad('logo_url not allowed'); }
      ({ url, host } = validateLogoUrl(next.toString()));
      continue;
    }
    if (res.statusCode < 200 || res.statusCode >= 300) {
      res.destroy(); req.destroy();
      throw new ApiError(422, 'fetch_failed', 'logo_url fetch failed');
    }
    const ct = String(res.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    if (!['image/svg+xml', 'image/png', 'image/jpeg'].includes(ct)) {
      res.destroy(); req.destroy();
      throw bad('logo_url content-type not in image allowlist');
    }
    const declared = Number(res.headers['content-length']);
    if (Number.isFinite(declared) && declared > LOGO_MAX_BYTES) {
      res.destroy(); req.destroy();
      throw new ApiError(413, 'too_large', 'logo exceeds 2MB cap');
    }
    const chunks = [];
    let size = 0;
    try {
      for await (const chunk of res) {
        size += chunk.length;
        if (size > LOGO_MAX_BYTES) {
          res.destroy(); req.destroy(); // cancel the stream, don't drain it
          throw new ApiError(413, 'too_large', 'logo exceeds 2MB cap');
        }
        chunks.push(chunk);
      }
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(422, 'fetch_failed', 'logo_url fetch failed');
    }
    const buf = Buffer.concat(chunks);
    if (ct !== 'image/svg+xml') throw new ApiError(422, 'unsupported', 'raster logo extraction needs Chromium (kit extract-brand raster path) — phase 2; send an SVG logo_url or seed_colour');
    const text = buf.toString('utf8');
    if (!/^\s*(?:<\?xml[^>]*\?>\s*)?(?:<!--[\s\S]*?-->\s*)?<svg[\s>]/i.test(text.slice(0, 8192))) {
      throw new ApiError(422, 'unsupported', 'logo_url did not return an SVG document');
    }
    return text;
  }
  throw bad('logo_url not allowed');
}

// --- Responses ---------------------------------------------------------------
function sendJson(req, res, status, obj, { etag = false, headOnly = false, extraHeaders = {} } = {}) {
  if (res.headersSent || res.writableEnded) return;
  const body = JSON.stringify(obj);
  const headers = {
    'content-type': 'application/json',
    'x-request-id': req.requestId,
    'x-content-type-options': 'nosniff',
    'cache-control': 'no-store',
    'referrer-policy': 'no-referrer',
    ...extraHeaders,
  };
  if (etag) {
    const tag = '"' + createHash('sha256').update(body).digest('hex').slice(0, 32) + '"';
    headers.etag = tag;
    if (req.headers['if-none-match'] === tag) { res.writeHead(304, headers); return res.end(); }
  }
  res.writeHead(status, headers);
  res.end(headOnly ? undefined : body);
}
const base = (req) => ({ request_id: req.requestId, kit_version: kit.kitVersion });
const safeDecode = (s) => { try { return decodeURIComponent(s); } catch { throw bad('malformed percent-encoding in path'); } };

const ROUTES = [
  [/^\/v1\/health$/, ['GET', 'HEAD']],
  [/^\/v1\/version$/, ['GET']],
  [/^\/v1\/catalogue$/, ['GET']],
  [/^\/v1\/catalogue\/.+$/, ['GET']],
  [/^\/v1\/themes$/, ['GET']],
  [/^\/v1\/brief\/validate$/, ['POST']],
  [/^\/v1\/blueprints\/route$/, ['POST']],
  [/^\/v1\/blueprints\/[\w-]+$/, ['GET']],
  [/^\/v1\/components$/, ['GET']],
  [/^\/v1\/components\/.+$/, ['GET']],
  [/^\/v1\/tokens$/, ['GET']],
  [/^\/v1\/brief\/roll$/, ['POST']],
  [/^\/v1\/brand\/extract$/, ['POST']],
  [/^\/v1\/verify$/, ['POST']],
  [/^\/v1\/screenshot$/, ['POST']],
];
const allowedMethods = (path) => {
  const out = new Set();
  for (const [re, methods] of ROUTES) if (re.test(path)) methods.forEach((m) => out.add(m));
  return [...out];
};

async function handle(req, res) {
  if (!req.url || req.url.length > 8192) throw new ApiError(414, 'too_large', 'request target too long');
  let url;
  try { url = new URL(req.url, 'http://loopback'); } catch { throw bad('malformed request target'); }
  const path = url.pathname.replace(/\/$/, '') || '/';
  safeDecode(path); // malformed percent-encoding -> 400, never 500
  const method = req.method;

  const readBody = () => new Promise((resolvePromise, reject) => {
    const dupCt = req.rawHeaders.filter((h, i) => i % 2 === 0 && h.toLowerCase() === 'content-type').length > 1;
    if (dupCt) return reject(bad('duplicate Content-Type header'));
    const hasBody = Number(req.headers['content-length'] || 0) > 0 || req.headers['transfer-encoding'] !== undefined;
    if (hasBody) {
      const ct = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
      if (ct !== 'application/json') {
        req.resume();
        return reject(new ApiError(415, 'unsupported_media_type', 'Content-Type must be application/json'));
      }
    }
    const declared = Number(req.headers['content-length']);
    if (Number.isFinite(declared) && declared > cfg.maxPayload) {
      req.resume();
      return reject(new ApiError(413, 'too_large', `payload exceeds ${cfg.maxPayload} bytes`));
    }
    let size = 0; const chunks = []; let settled = false;
    req.on('data', (c) => {
      if (settled) return;
      size += c.length;
      if (size > cfg.maxPayload) {
        settled = true;
        req.resume();
        reject(new ApiError(413, 'too_large', `payload exceeds ${cfg.maxPayload} bytes`));
      } else chunks.push(c);
    });
    req.on('end', () => {
      if (settled) return;
      if (!chunks.length) return resolvePromise({});
      try { resolvePromise(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(bad('body is not valid JSON')); }
    });
    req.on('error', (e) => { if (!settled) reject(e); });
  });
  const bodyObject = async () => {
    const b = await readBody();
    if (!b || typeof b !== 'object' || Array.isArray(b)) throw bad('body must be a JSON object');
    return b;
  };
  const optString = (b, field, max = 500) => {
    if (b[field] === undefined) return undefined;
    if (typeof b[field] !== 'string' || b[field].length > max) throw bad(`${field} must be a string up to ${max} chars`);
    return b[field];
  };

  // 405 for known paths (Allow header), counted against the pre-auth IP
  // bucket so method probing is bounded too.
  const allowed = allowedMethods(path);
  if (allowed.length && !allowed.includes(method)) {
    const pre = preAuthOk(req);
    if (!pre.ok) throw new ApiError(429, 'rate_limited', 'rate limit exceeded', { retryAfterSec: pre.retryAfterSec });
    throw new ApiError(405, 'method_not_allowed', 'method not allowed', { allow: allowed.join(', ') });
  }

  if (path === '/v1/health' && (method === 'GET' || method === 'HEAD')) {
    const pre = preAuthOk(req);
    if (!pre.ok) throw new ApiError(429, 'rate_limited', 'rate limit exceeded', { retryAfterSec: pre.retryAfterSec });
    const identity = authIdentity(req);
    if (identity?.duplicate) throw new ApiError(401, 'unauthorized', 'missing or invalid Authorization: Bearer <key>');
    if (!identity) {
      // Minimal unauthenticated health: liveness only, no versions/tooling.
      return sendJson(req, res, 200, { status: 'ok', request_id: req.requestId }, { headOnly: method === 'HEAD' });
    }
    req.keyName = identity.name;
    req.keyFingerprint = identity.fingerprint;
    return sendJson(req, res, 200, { ...base(req), status: 'ok', uptime_s: Math.round((Date.now() - startedAt) / 1000),
      kit_sha: kit.kitSha, verify_tooling: kit.tooling, verify_active: verifySem.active }, { headOnly: method === 'HEAD' });
  }

  const identity = authIdentity(req);
  if (!identity || identity.duplicate) {
    const pre = preAuthOk(req);
    if (!pre.ok) throw new ApiError(429, 'rate_limited', 'rate limit exceeded', { retryAfterSec: pre.retryAfterSec });
    throw new ApiError(401, 'unauthorized', 'missing or invalid Authorization: Bearer <key>');
  }
  // Identity is attached before the rate check so 429s are attributable.
  req.keyName = identity.name;
  req.keyFingerprint = identity.fingerprint;
  const rate = keyBuckets.take(identity.hashHex, cfg.ratePerMin);
  if (!rate.ok) throw new ApiError(429, 'rate_limited', `rate limit ${cfg.ratePerMin}/min per key exceeded`, { retryAfterSec: rate.retryAfterSec });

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
    if (!kit.catalogue.available) throw new ApiError(503, 'catalogue_unavailable', 'catalogue unavailable in mounted kit');
    const q = url.searchParams;
    const filterVal = (name) => {
      const v = q.get(name);
      if (v !== null && v.length > 128) throw bad(`${name} filter too long`);
      return v;
    };
    const filters = { family: filterVal('family'), source: filterVal('source'), route: filterVal('route') };
    const wantsList = Object.values(filters).some(Boolean) || q.has('limit') || q.has('offset') || q.get('list') === '1';
    const summary = { ...base(req), total: kit.catalogue.total, catalogue_kit_version: kit.catalogue.kitVersion,
      families: kit.catalogue.families, sources: kit.catalogue.sources, routes: kit.catalogue.routes };
    if (!wantsList) return sendJson(req, res, 200, summary, { etag: true });
    const parsePage = (name, fallback, cap) => {
      if (!q.has(name)) return fallback;
      const raw = q.get(name);
      if (!/^(0|[1-9]\d*)$/.test(raw)) throw bad(`${name} must be a non-negative integer`);
      return Math.min(Number(raw), cap);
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
    if (!kit.catalogue.available) throw new ApiError(503, 'catalogue_unavailable', 'catalogue unavailable in mounted kit');
    const id = safeDecode(mCat[1]);
    if (id.length > 256) throw bad('catalogue id too long');
    const entry = kit.catalogue.byId.get(id);
    if (!entry) throw new ApiError(404, 'not_found', 'catalogue component not found (GET /v1/catalogue lists ids)');
    return sendJson(req, res, 200, { ...base(req), component: entry }, { etag: true });
  }
  if (method === 'GET' && path === '/v1/themes') {
    if (!kit.businessThemes.available && !kit.fontPairings.available && !kit.paletteCharacters.available) {
      throw new ApiError(503, 'themes_unavailable', 'themes unavailable in mounted kit');
    }
    const fullParam = url.searchParams.get('full');
    if (fullParam !== null && !['0', '1'].includes(fullParam)) throw bad('full must be 0 or 1');
    const full = fullParam === '1';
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
    const b = await bodyObject();
    for (const k of Object.keys(b)) if (!['brief', 'strict'].includes(k)) throw bad(`unknown field "${k.slice(0, 64)}"`);
    if (!b.brief || typeof b.brief !== 'object' || Array.isArray(b.brief)) {
      throw bad('body must be {brief:{...}, strict?:boolean}');
    }
    if (b.strict !== undefined && typeof b.strict !== 'boolean') throw bad('strict must be a boolean');
    const report = validateBrief(b.brief, { strict: b.strict === true, kit });
    return sendJson(req, res, report.verdict === 'pass' ? 200 : 422, { ...base(req), ...report });
  }
  if (method === 'POST' && path === '/v1/blueprints/route') {
    const b = await bodyObject();
    const businessType = optString(b, 'business_type');
    const screen = optString(b, 'screen');
    const styleHint = optString(b, 'style_hint');
    if (b.surface !== undefined && !SURFACES.includes(b.surface)) throw bad(`surface must be one of ${SURFACES.join(', ')}`);
    if (b.include_texts !== undefined && typeof b.include_texts !== 'boolean') throw bad('include_texts must be a boolean');
    if (!businessType && !screen) throw bad('business_type or screen is required');
    const routed = routeBlueprints(kit, { business_type: businessType || '', screen: screen || '', style_hint: styleHint || '' });
    const includeTexts = b.include_texts === true;
    return sendJson(req, res, 200, { ...base(req), ...routed,
      ...(includeTexts ? { blueprint_texts: Object.fromEntries(routed.active_blueprints.map(x => [x.id, kit.blueprints.get(x.id)?.text ?? ''])) } : {}) });
  }
  let m = path.match(/^\/v1\/blueprints\/([\w-]+)$/);
  if (method === 'GET' && m) {
    const id = m[1].slice(0, 2);
    const bp = kit.blueprints.get(id);
    if (!bp || (m[1].length > 2 && m[1] !== bp.slug)) throw new ApiError(404, 'not_found', 'blueprint not in catalogue');
    return sendJson(req, res, 200, { ...base(req), id: bp.id, slug: bp.slug, title: bp.title, text: bp.text }, { etag: true });
  }
  if (method === 'GET' && path === '/v1/components') {
    const list = [...kit.components.values()].map(({ _file, ...c }) => c);
    return sendJson(req, res, 200, { ...base(req), count: list.length, components: list, manifest: kit.manifest }, { etag: true });
  }
  m = path.match(/^\/v1\/components\/(.+)$/);
  if (method === 'GET' && m) {
    const id = safeDecode(m[1]);
    if (id.length > 256) throw bad('component id too long');
    const c = kit.components.get(id);
    const source = c ? kit.componentSource(id) : null;
    if (!c || source === null) throw new ApiError(404, 'not_found', 'component not in catalogue');
    const { _file, ...meta } = c;
    return sendJson(req, res, 200, { ...base(req), ...meta, source,
      usage: 'Copy the pattern; semantic tokens only (see components-manifest.md via GET /v1/components).' }, { etag: true });
  }
  if (method === 'GET' && path === '/v1/tokens') {
    return sendJson(req, res, 200, { ...base(req), tokens: kit.tokens, tokens_css: kit.tokensCss, themes: kit.themes }, { etag: true });
  }
  if (method === 'POST' && path === '/v1/brief/roll') {
    const b = await bodyObject();
    if (b.history !== undefined && !Array.isArray(b.history)) throw bad('history must be an array');
    const history = (b.history || []).slice(-50);
    for (const x of history) {
      if (!x || typeof x !== 'object' || Array.isArray(x)) throw bad('history entries must be objects');
      for (const f of ['layoutArchetype', 'layout_archetype', 'hueFamily', 'hue_family', 'typographyVoice', 'typography_voice']) {
        if (x[f] !== undefined && (typeof x[f] !== 'string' || x[f].length > 128)) throw bad(`history.${f} must be a short string`);
      }
      if (x.tuple !== undefined && (!Array.isArray(x.tuple) || x.tuple.length > 8 || x.tuple.some((v) => typeof v !== 'string' || v.length > 128))) {
        throw bad('history.tuple must be an array of short strings');
      }
    }
    if (b.seed !== undefined && (!Number.isInteger(b.seed) || b.seed < -2147483648 || b.seed > 2147483647)) throw bad('seed must be a 32-bit integer');
    const businessType = optString(b, 'business_type') || '';
    let surface;
    if (b.surface !== undefined) {
      if (!SURFACES.includes(b.surface)) throw bad(`surface must be one of ${SURFACES.join(', ')}`);
      surface = b.surface;
    } else {
      surface = SURFACE.find(([re]) => re.test(businessType.toLowerCase()))?.[1];
    }
    return childSem.run(async () => {
      const dir = mkdtempSync(join(cfg.tmpDir, 'roll-'));
      try {
        writeFileSync(join(dir, 'generation-history.json'), JSON.stringify({ builds: history.map(x => ({
          layoutArchetype: x.layoutArchetype ?? x.layout_archetype ?? x.tuple?.[0],
          hueFamily: x.hueFamily ?? x.hue_family ?? x.tuple?.[1],
          typographyVoice: x.typographyVoice ?? x.typography_voice ?? x.tuple?.[2] })) }), { mode: 0o600 });
        writeFileSync(join(dir, 'diversity-state.json'), JSON.stringify({ diversityWindow: Math.max(3, history.length) }), { mode: 0o600 });
        const args = ['--memory-dir', dir];
        if (b.seed !== undefined) args.push('--seed', String(b.seed));
        if (surface) args.push('--surface', surface);
        const out = await runKitScript('roll-brief.mjs', args);
        let tuple;
        try { tuple = JSON.parse(out); } catch { throw new ApiError(422, 'kit_script', 'kit script failed'); }
        return sendJson(req, res, 200, { ...base(req), tuple, surface: surface ?? null,
          anti_repetition: `excluded last ${Math.max(3, history.length)} history tuple(s) via kit roll-brief diversity window` });
      } finally { rmSync(dir, { recursive: true, force: true }); }
    });
  }
  if (method === 'POST' && path === '/v1/brand/extract') {
    const b = await bodyObject();
    const seedColour = optString(b, 'seed_colour', 128);
    const logoUrl = optString(b, 'logo_url', 2048);
    if (!seedColour && !logoUrl) throw bad('seed_colour or logo_url is required');
    if (seedColour && logoUrl) throw bad('send seed_colour or logo_url, not both');
    if (seedColour && !/^#[0-9a-fA-F]{6}$/.test(seedColour) &&
        !/^oklch\(\s*(?:0?\.\d+|1(?:\.0+)?|\d{1,3}%)\s+\d+(?:\.\d+)?\s+\d+(?:\.\d+)?(?:\s*\/\s*(?:0?\.\d+|1|\d{1,3}%))?\s*\)$/i.test(seedColour)) {
      throw bad('seed_colour must be #rrggbb or oklch(L C H)');
    }
    return childSem.run(async () => {
      const dir = mkdtempSync(join(cfg.tmpDir, 'brand-'));
      try {
        const args = ['--out', join(dir, 'out')];
        if (logoUrl) {
          const svg = await fetchLogoSvg(logoUrl);
          writeFileSync(join(dir, 'logo.svg'), svg, { mode: 0o600 });
          args.push('--logo', join(dir, 'logo.svg'));
        } else args.push('--seed', seedColour);
        await runKitScript('extract-brand.mjs', args);
        const readOut = (name) => {
          const p = join(dir, 'out', name);
          const st = lstatSync(p);
          if (st.isSymbolicLink() || !st.isFile() || st.size > 1024 * 1024) throw new ApiError(422, 'kit_script', 'kit script failed');
          return readFileSync(p, 'utf8');
        };
        let fragment;
        try { fragment = JSON.parse(readOut('design-brief.fragment.json')); }
        catch (e) { if (e instanceof ApiError) throw e; throw new ApiError(422, 'kit_script', 'kit script failed'); }
        const tokensCss = readOut('tokens.css');
        return sendJson(req, res, 200, { ...base(req), brand: fragment.brand, hints: fragment.hints ?? null, assumed: fragment.assumed ?? [], tokens_css: tokensCss });
      } finally { rmSync(dir, { recursive: true, force: true }); }
    });
  }
  if (method === 'POST' && path === '/v1/verify') {
    const b = await bodyObject();
    if (typeof b.html !== 'string' || !b.html.trim()) throw bad('html (string) is required');
    if (b.css !== undefined && typeof b.css !== 'string') throw bad('css must be a string');
    if (b.checks !== undefined && !Array.isArray(b.checks)) throw bad('checks must be an array');
    return verifySem.run(async () => {
      const t0 = Date.now();
      const result = verifyHtml({ html: b.html, css: b.css || '', checks: b.checks });
      return sendJson(req, res, 200, { ...base(req), ...result, duration_ms: Date.now() - t0,
        tool_versions: { harness_api: API_VERSION, kit: kit.kitVersion, axe: kit.tooling.axe_vendored ? 'vendored-in-kit, not runnable stdlib-only' : 'absent' } });
    });
  }
  if (method === 'POST' && path === '/v1/screenshot') {
    throw new ApiError(501, 'phase2', 'screenshot is phase 2 (needs sandboxed Chromium); use kit verification/verify.mjs locally meanwhile');
  }
  throw new ApiError(404, 'not_found', 'no such route');
}

export function createApp() {
  const server = createServer((req, res) => {
    req.requestId = randomUUID();
    const t0 = Date.now();
    // Per-route deadline: verify gets 65s server-side so the client's 60s
    // verify timeout is never pre-empted; everything else 10s.
    const deadlineMs = (req.url || '').split('?')[0].replace(/\/$/, '') === '/v1/verify' ? cfg.verifyTimeoutMs : cfg.timeoutMs;
    const timer = setTimeout(() => {
      sendJson(req, res, 503, { error: { code: 'timeout', message: 'request timed out', request_id: req.requestId }, kit_version: kit.kitVersion });
      req.destroy();
    }, deadlineMs);
    if (timer.unref) timer.unref();
    handle(req, res)
      .catch(err => {
        if (res.headersSent || res.writableEnded) return;
        const status = err.status || 500;
        const extraHeaders = {};
        if (status === 401) extraHeaders['www-authenticate'] = 'Bearer realm="harness-api"';
        if (status === 429) extraHeaders['retry-after'] = String(err.retryAfterSec || 1);
        if (status === 405 && err.allow) extraHeaders.allow = err.allow;
        const message = status < 500 || status === 501 || status === 503 ? err.message : 'internal error';
        sendJson(req, res, status, { error: { code: err.code || 'internal', message, request_id: req.requestId }, kit_version: kit.kitVersion }, { extraHeaders });
        if (status >= 500 && status !== 501 && status !== 503) {
          log({ level: 'error', request_id: req.requestId, msg: redactText(String(err.stack || err), 500) });
        }
      })
      .finally(() => {
        clearTimeout(timer);
        log({ level: 'info', request_id: req.requestId, method: req.method, path: redactText(String(req.url || '').split('?')[0], 200),
          key: req.keyName ?? null, key_fingerprint: req.keyFingerprint ?? null, status: res.statusCode, ms: Date.now() - t0 });
      });
  });
  server.maxConnections = cfg.maxConnections;
  server.headersTimeout = Math.min(cfg.timeoutMs, 60000);
  server.requestTimeout = Math.max(cfg.timeoutMs, cfg.verifyTimeoutMs) + 1000;
  server.keepAliveTimeout = 5000;
  server.maxRequestsPerSocket = 1000;
  server.on('clientError', (err, socket) => {
    if (socket.writable) {
      socket.end('HTTP/1.1 400 Bad Request\r\nContent-Type: application/json\r\nX-Content-Type-Options: nosniff\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n{"error":{"code":"bad_request","message":"bad request"}}');
    } else socket.destroy();
  });
  return server;
}

if (isMainModule(import.meta.url, process.argv[1])) {
  if (!keyHashes.length) log({ level: 'warn', msg: 'HARNESS_API_KEY_HASHES empty — all authenticated endpoints will 401' });
  const server = createApp();
  server.listen(cfg.port, cfg.host, () => log({ level: 'info', msg: 'harness-api listening', host: cfg.host, port: server.address().port, kit_version: kit.kitVersion, kit_sha: kit.kitSha }));
  for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { log({ level: 'info', msg: sig + ' — graceful shutdown' }); server.close(() => process.exit(0)); setTimeout(() => process.exit(1), 5000).unref(); });
}
export { cfg, kit, CHECKS, isPublicIp, redactText, BusyError };
