import test from 'node:test'; import assert from 'node:assert';
import { isPrivateHost, assertSafeUrl, fetchBounded } from './lib/safe-path.mjs';
import { readFileSync } from 'node:fs';
test('round2 SSRF encodings + port',()=>{for(const h of ['64:ff9b::a9fe:a9fe','2002:7f00:1::1','::ffff:0:7f00:1'])assert.equal(isPrivateHost(h),true,h);assert.throws(()=>assertSafeUrl('https://example.com:2379/'));assert.ok(assertSafeUrl('https://example.com/'));});
test('round2 installer ships full lib + responsive',()=>{for(const f of ['scripts/install-kit.sh','scripts/new-project.sh']){const s=readFileSync(new URL(f.replace('scripts/','./'),import.meta.url),'utf8');for(const lib of ['safe-path.mjs','palette-scoring.mjs','parallax-plan.mjs','micro-interactions.mjs'])assert.ok(s.includes(lib),f+lib);}assert.ok(readFileSync(new URL('./install-kit.sh',import.meta.url),'utf8').includes('check-responsive.mjs'));});
test('round2 scaffold name control rejected in source',()=>{assert.ok(readFileSync(new URL('./new-project.sh',import.meta.url),'utf8').includes('invalid/control'));});
