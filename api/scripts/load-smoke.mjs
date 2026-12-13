#!/usr/bin/env node
// Load smoke: spins the server in-process on an ephemeral port (or uses
// HARNESS_API_URL + HARNESS_API_KEY if set), fires concurrent verify+route,
// reports p50/p95 + max RSS of this process. Zero deps.
import { createHash } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const N = parseInt(process.env.LOAD_N || '40', 10);
const CONC = parseInt(process.env.LOAD_CONCURRENCY || '8', 10);
let base = process.env.HARNESS_API_URL, key = process.env.HARNESS_API_KEY, server = null;
if (!base) {
  process.env.KIT_DIR = process.env.KIT_DIR || join(dirname(fileURLToPath(import.meta.url)), '..', '..'); // kit root (parent of api/)
  process.env.TMP_DIR = mkdtempSync(join(tmpdir(), 'harness-api-load-'));
  process.env.RATE_LIMIT_PER_MIN = '100000';
  key = 'load-smoke-key';
  process.env.HARNESS_API_KEY_HASHES = createHash('sha256').update(key).digest('hex') + ':load';
  const { createApp } = await import('../src/server.mjs');
  server = createApp();
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
}
const html = '<html lang="en"><body style="background:#fff;color:#111">' +
  Array.from({ length: 60 }, (_, i) => `<section><h2>Section ${i}</h2><p style="color:#222">Distinct content block number ${i} with enough text to scan.</p><button style="height:44px">Action ${i}</button></section>`).join('') + '</body></html>';
const times = { verify: [], route: [] }; let errors = 0, maxRss = 0;
const rssTimer = setInterval(() => { maxRss = Math.max(maxRss, process.memoryUsage().rss); }, 25);
async function job(i) {
  const kind = i % 2 ? 'route' : 'verify';
  const t0 = performance.now();
  const res = await fetch(base + (kind === 'verify' ? '/v1/verify' : '/v1/blueprints/route'), {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify(kind === 'verify' ? { html } : { business_type: 'clinic', screen: 'landing page booking' }),
  }).catch(() => null);
  if (!res || res.status !== 200) errors++; else await res.json();
  times[kind].push(performance.now() - t0);
}
const queue = Array.from({ length: N }, (_, i) => i);
await Promise.all(Array.from({ length: CONC }, async () => { while (queue.length) await job(queue.shift()); }));
clearInterval(rssTimer);
const pct = (a, p) => a.length ? a.sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(p * a.length))].toFixed(1) : 'n/a';
console.log(JSON.stringify({ requests: N, concurrency: CONC, errors,
  verify_ms: { p50: pct(times.verify, 0.5), p95: pct(times.verify, 0.95), n: times.verify.length },
  route_ms: { p50: pct(times.route, 0.5), p95: pct(times.route, 0.95), n: times.route.length },
  max_rss_mb: +(maxRss / 1048576).toFixed(1) }, null, 2));
server?.close();
process.exit(errors ? 1 : 0);
