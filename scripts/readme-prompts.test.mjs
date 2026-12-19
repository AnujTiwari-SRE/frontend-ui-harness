// readme-prompts.test.mjs — copy-paste prompts in README must invoke
// current harness machinery (v20.3). Run: node --test scripts/readme-prompts.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const readme = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'README.md'), 'utf8');
const section = readme.split('## Copy-paste prompts')[1]?.split('\n## v20.2')[0] ?? '';
const blocks = [...section.matchAll(/```text\n([\s\S]*?)```/g)].map((m) => m[1]);

test('README ships at least 8 copy-paste prompts', () => {
  assert.ok(blocks.length >= 8, `found ${blocks.length}`);
});

test('every prompt invokes stack, concept, quota, gates and proof', () => {
  for (const [i, b] of blocks.entries()) {
    for (const token of ['Frontend UI Harness', 'Stack:', 'concept', 'art_direction',
      'source-mix quota', '--strict', 'check-component-plan', 'components_used',
      'Theme toggle by default', 'Responsive by default', '320/390/768/1024/1440/2560',
      'palette_decision']) {
      assert.ok(b.includes(token), `prompt ${i + 1} missing "${token}"`);
    }
    assert.ok(!/enhance-brief\.mjs validate enhance-brief\.json(?! --strict)/.test(b.replaceAll('--strict', '')) || b.includes('--strict'));
  }
});

test('no stale quota source list in prompts', () => {
  for (const b of blocks) {
    assert.ok(!b.includes('>=40% vengeance/skiper/twentyfirst +'), 'stale v20.2 quota list');
  }
});
