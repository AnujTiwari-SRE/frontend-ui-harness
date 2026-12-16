// check-contracts.test.mjs — node:test suite for scripts/check-contracts.mjs
// and scripts/emit-ai-rules.mjs (v20.5 contract gate + AI_RULES digest).
// Fixtures are inline temp dirs; each case runs the real CLIs so exit codes
// and stdout are what get asserted. Five seeded probes (dynamic-class,
// unreverted-gsap, canvas-in-scene, rules-drift, missing-fallback) must all
// be caught; a clean fixture exercising the same features correctly passes.
// Run: node --test scripts/check-contracts.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const CHECK = join(HERE, 'check-contracts.mjs');
const EMIT = join(HERE, 'emit-ai-rules.mjs');

function fixture(files) {
  const dir = mkdtempSync(join(tmpdir(), 'check-contracts-'));
  for (const [rel, text] of Object.entries(files)) {
    const path = join(dir, rel);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  return dir;
}
function run(script, args, cwd) {
  const r = spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8' });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
}
const check = (dir, extra = []) => run(CHECK, [dir, ...extra], dir);

const BRIEF = JSON.stringify({
  schema_version: '1.0',
  project: 'studio-nine-salon',
  stack: 'react-tailwind',
  stack_reason: 'Component-rich booking surface.',
  concept: { id: 'workshop-bench', metaphor: 'The page is a workbench.' },
  palette_roles: { background: '--background', primary: '--primary' },
  section_order: ['hero', 'services', 'footer'],
  component_plan: [{ catalogue_id: 'vengeance-aurora-hero' }, { catalogue_id: 'shadcn-date-picker' }],
  facts_ledger: { known: { business_name: 'Studio Nine Salon', haircut_price_inr: 499 } },
  art_direction: {
    rationale: 'A neighbourhood salon sells trust and craft: bench-order layout, price-first typography.',
    anti_default: { cluster: 'cream-serif-terracotta', declaration: 'Warmth comes from photography on token surfaces.' },
    orchestrated_moment: { section: 'hero', description: 'Hero headline settles once with the price chip.', reduced_motion_fallback: 'Static headline, no movement.' },
    type_layout_intent: { display_role: 'Display voice is direct and price-led.', layout_rhythm: 'Tight bench rhythm.' },
  },
}, null, 2);
const TOKENS = ':root{\n  --background:oklch(0.985 0.003 250); --primary:oklch(0.54 0.19 258);\n  --foreground:oklch(0.17 0.012 255); --radius:0.5rem;\n}\n';

function emitRules(dir) {
  const r = run(EMIT, ['--brief', 'design-brief.json', '--tokens', 'tokens.css', '--out', 'AI_RULES.md'], dir);
  assert.equal(r.code, 0, r.out);
  return readFileSync(join(dir, 'AI_RULES.md'), 'utf8');
}

// --- seeded probe 1: dynamic Tailwind class interpolation -------------------
test('probe dynamic-class: interpolated partial class is caught', () => {
  const dir = fixture({
    'src/Badge.tsx': `export function Badge({ tone }: { tone: string }) {\n  return <span className={\`bg-\${tone}-500 text-white\`}>New</span>;\n}\n`,
  });
  try {
    const r = check(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /dynamic-class/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// --- seeded probe 2: unreverted GSAP in useEffect ---------------------------
test('probe unreverted-gsap: effect without cleanup/revert/useGSAP is caught', () => {
  const dir = fixture({
    'src/Hero.tsx': `import { useEffect, useRef } from 'react';\nimport gsap from 'gsap';\n\nexport function Hero() {\n  const ref = useRef(null);\n  useEffect(() => {\n    gsap.to(ref.current, { opacity: 1, y: 0, duration: 0.8 });\n  }, []);\n  return <section ref={ref} className="opacity-0" />;\n}\n`,
  });
  try {
    const r = check(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /unreverted-gsap/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// --- seeded probe 3: Canvas inside a *Scene file ----------------------------
test('probe canvas-in-scene: Canvas owned by scene file is caught', () => {
  const dir = fixture({
    'src/ProductScene.tsx': `import { Canvas } from '@react-three/fiber';\n\nexport function ProductScene() {\n  return (\n    <Canvas>\n      <mesh><boxGeometry /><meshStandardMaterial /></mesh>\n    </Canvas>\n  );\n}\n`,
  });
  try {
    const r = check(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /canvas-isolation/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// --- seeded probe 4: AI_RULES drift -----------------------------------------
test('probe rules-drift: stale AI_RULES hash vs brief+tokens is caught', () => {
  const dir = fixture({ 'design-brief.json': BRIEF, 'tokens.css': TOKENS });
  try {
    emitRules(dir);
    // Brief changes after generation: digest is now stale.
    writeFileSync(join(dir, 'design-brief.json'), BRIEF.replace('workshop-bench', 'different-concept'));
    const r = check(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /ai-rules-drift/);
    // Emitter --check agrees, exit 1.
    const c = run(EMIT, ['--brief', 'design-brief.json', '--tokens', 'tokens.css', '--out', 'AI_RULES.md', '--check'], dir);
    assert.equal(c.code, 1, c.out);
    assert.match(c.out, /ai-rules-drift/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('probe rules-drift: hand-written AI_RULES without hash header is caught', () => {
  const dir = fixture({
    'design-brief.json': BRIEF,
    'tokens.css': TOKENS,
    'AI_RULES.md': '# AI_RULES\n\nUse nice colours and rounded corners everywhere.\n',
  });
  try {
    const r = check(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /ai-rules-drift/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// --- seeded probe 5: Spline/R3F without fallback ----------------------------
test('probe missing-fallback: Spline embed without poster/reduced-motion is caught', () => {
  const dir = fixture({
    'src/Hero.tsx': `import Spline from '@splinetool/react-spline';\n\nexport function Hero() {\n  return (\n    <section>\n      <Spline scene="https://prod.spline.design/example/scene.splinecode" />\n    </section>\n  );\n}\n`,
  });
  try {
    const r = check(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /missing-fallback/);
    assert.match(r.out, /missing-reduced-motion/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// --- clean fixture: same features, contract-correct -------------------------
test('clean fixture passes: static classes, useGSAP, stage-owned Canvas, poster, current AI_RULES', () => {
  const dir = fixture({
    'design-brief.json': BRIEF,
    'tokens.css': TOKENS,
    'src/Badge.tsx': `export function Badge({ active }: { active: boolean }) {\n  return <span className={\`rounded-full px-2 \${active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}\`}>New</span>;\n}\n`,
    'src/Hero.tsx': `import { useRef } from 'react';\nimport gsap from 'gsap';\nimport { useGSAP } from '@gsap/react';\n\nexport function Hero() {\n  const ref = useRef(null);\n  useGSAP(() => {\n    gsap.to(ref.current, { opacity: 1, y: 0, duration: 0.8 });\n  }, { scope: ref });\n  return <section ref={ref} className="opacity-0" />;\n}\n`,
    'src/ProductScene.tsx': `import { useFrame } from '@react-three/fiber';\nimport { useRef } from 'react';\n\nexport function ProductScene() {\n  const mesh = useRef(null);\n  useFrame((_, delta) => { if (mesh.current) mesh.current.rotation.y += delta * 0.2; });\n  return (\n    <mesh ref={mesh}>\n      <boxGeometry />\n      <meshStandardMaterial />\n    </mesh>\n  );\n}\n`,
    'src/ProductStage.tsx': `import { Suspense } from 'react';\nimport { Canvas } from '@react-three/fiber';\nimport { ProductScene } from './ProductScene';\n\nexport function ProductStage() {\n  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;\n  if (reduced) return <img src="/poster.jpg" alt="Product" className="aspect-[4/3] w-full" />;\n  return (\n    <div className="relative aspect-[4/3]">\n      <img src="/poster.jpg" alt="" aria-hidden className="absolute inset-0" />\n      <Suspense fallback={null}>\n        <Canvas aria-hidden>\n          <ProductScene />\n        </Canvas>\n      </Suspense>\n    </div>\n  );\n}\n`,
  });
  try {
    emitRules(dir);
    const r = check(dir);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /check-contracts: PASS/);
    const j = check(dir, ['--json']);
    assert.equal(j.code, 0, j.out);
    const report = JSON.parse(j.out);
    assert.equal(report.ok, true);
    assert.deepEqual(report.violations, []);
    assert.ok(report.filesScanned >= 5);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// --- emitter contract --------------------------------------------------------
test('emitter: deterministic, under 120 lines, subordinate note, token names without values', () => {
  const dir = fixture({ 'design-brief.json': BRIEF, 'tokens.css': TOKENS });
  try {
    const first = emitRules(dir);
    const second = emitRules(dir);
    assert.equal(first, second, 'same inputs must produce byte-identical output');
    assert.ok(first.split('\n').length < 120, `lines: ${first.split('\n').length}`);
    assert.match(first, /source-sha256: [0-9a-f]{64}/);
    assert.match(first, /subordinate to the brief/i);
    assert.match(first, /--primary/);
    assert.ok(!first.includes('oklch(0.54'), 'token values must not be copied (they go stale)');
    assert.match(first, /vengeance-aurora-hero/);
    const c = run(EMIT, ['--brief', 'design-brief.json', '--tokens', 'tokens.css', '--out', 'AI_RULES.md', '--check'], dir);
    assert.equal(c.code, 0, c.out);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('emitter: usage error exits 2; --check on missing file exits 1', () => {
  const dir = fixture({ 'design-brief.json': BRIEF, 'tokens.css': TOKENS });
  try {
    assert.equal(run(EMIT, [], dir).code, 2);
    const c = run(EMIT, ['--brief', 'design-brief.json', '--tokens', 'tokens.css', '--out', 'AI_RULES.md', '--check'], dir);
    assert.equal(c.code, 1, c.out);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('checker: usage error exits 2; suppression downgrades to warning with reason', () => {
  const dir = fixture({
    'src/Legacy.tsx': `// check-contracts-allow: unreverted-gsap — legacy page, removal tracked\nimport { useEffect } from 'react';\nimport gsap from 'gsap';\nexport function Legacy() {\n  useEffect(() => { gsap.to('.x', { opacity: 1 }); }, []);\n  return null;\n}\n`,
  });
  try {
    assert.equal(run(CHECK, [], dir).code, 2);
    const r = check(dir);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /WARN .*unreverted-gsap.*suppressed: legacy page/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
