import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
process.env.KIT_DIR = process.env.KIT_DIR || join(dirname(fileURLToPath(import.meta.url)), '..', '..'); // kit root (parent of api/)
process.env.TMP_DIR = mkdtempSync(join(tmpdir(), 'harness-api-rl-'));
process.env.RATE_LIMIT_PER_MIN = '3';
const KEY = 'rl-key';
process.env.HARNESS_API_KEY_HASHES = createHash('sha256').update(KEY).digest('hex') + ':rl';
const { createApp } = await import('../src/server.mjs');
let server, base;
before(async () => { server = createApp(); await new Promise(r => server.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => server.close());
test('rate limit 429 after bucket empties; health unaffected', async () => {
  const codes = [];
  for (let i = 0; i < 5; i++) codes.push((await fetch(base + '/v1/version', { headers: { authorization: `Bearer ${KEY}` } })).status);
  assert.deepEqual(codes.slice(0, 3), [200, 200, 200]);
  assert.ok(codes.slice(3).includes(429), codes.join(','));
  assert.equal((await fetch(base + '/v1/health')).status, 200);
});
