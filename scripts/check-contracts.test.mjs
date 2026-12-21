// check-contracts.test.mjs — node:test suite for scripts/check-contracts.mjs
// and scripts/emit-ai-rules.mjs (v20.5 contract gate + AI_RULES digest).
// Fixtures are inline temp dirs; each case runs the real CLIs so exit codes
// and stdout are what get asserted. Five seeded probes (dynamic-class,
// unreverted-gsap, canvas-in-scene, rules-drift, missing-fallback) must all
// be caught; a clean fixture exercising the same features correctly passes.
// v20.6.1 theme-button default law probes: page without toggle, marker-only
// non-switching toggle, single-explicit without rationale must all FAIL;
// a wired toggle and a rationale-recorded single-explicit must PASS.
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
const TOKENS = ':root{\n  --background:oklch(0.985 0.003 250); --primary:oklch(0.54 0.19 258);\n  --foreground:oklch(0.17 0.012 255); --radius:0.5rem;\n}\n.dark,[data-theme="dark"]{\n  --background:oklch(0.125 0.012 255); --primary:oklch(0.66 0.17 255);\n  --foreground:oklch(0.955 0.006 250);\n}\n';
const FOUC = '<script>(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||((!t||t==="system")&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.dataset.theme=d?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}})();</script>';
const INDEX_HTML = '<!doctype html><html lang="en"><head><title>Studio Nine Salon booking</title>' + FOUC + '</head><body><div id="root"></div></body></html>\n';
const THEME_TOGGLE_TSX = `import { useState } from 'react';\nexport function ThemeToggle() {\n  const [dark, setDark] = useState(false);\n  const toggle = () => { const next = !dark; setDark(next); document.documentElement.classList.toggle("dark", next); document.documentElement.dataset.theme = next ? "dark" : "light"; window.localStorage.setItem("theme", next ? "dark" : "light"); };\n  return <button type="button" data-theme-toggle onClick={toggle} aria-pressed={dark} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}>{dark ? "Light" : "Dark"}</button>;\n}\n`;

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
    'index.html': INDEX_HTML,
    'src/ThemeToggle.tsx': THEME_TOGGLE_TSX,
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
    assert.ok(report.filesScanned >= 7);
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

// --- theme-button default law (v20.6.1) -------------------------------------
test('theme negative: page without a toggle fails (brief absent defaults to required)', () => {
  const dir = fixture({
    'index.html': '<!doctype html><html lang="en"><head><title>Studio Nine Salon booking</title></head><body><header><h1>Studio Nine</h1></header></body></html>\n',
    'tokens.css': TOKENS,
  });
  try {
    const r = check(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /theme-toggle-missing/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('theme negative: marker-only non-switching toggle fails', () => {
  const dir = fixture({
    'index.html': INDEX_HTML,
    'tokens.css': TOKENS,
    'src/App.tsx': `export function App() { return <header><button type="button" data-theme-toggle aria-pressed={false} aria-label="Switch to dark theme" onClick={() => {}}>Dark</button></header>; }\n`,
  });
  try {
    const r = check(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /theme-toggle-unwired/);
    assert.match(r.out, /theme-persistence-missing/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('theme negative: toggle without aria-pressed fails a11y', () => {
  const dir = fixture({
    'index.html': INDEX_HTML,
    'tokens.css': TOKENS,
    'src/App.tsx': `export function App() { const toggle = () => { const dark = document.documentElement.classList.toggle("dark"); document.documentElement.dataset.theme = dark ? "dark" : "light"; window.localStorage.setItem("theme", dark ? "dark" : "light"); }; return <button type="button" data-theme-toggle onClick={toggle} aria-label="Toggle colour theme">Theme</button>; }\n`,
  });
  try {
    const r = check(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /theme-toggle-a11y/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('theme negative: single-explicit without rationale fails', () => {
  const brief = JSON.parse(BRIEF);
  brief.theme = { mode: 'single-explicit', default_theme: 'dark' };
  const dir = fixture({
    'design-brief.json': JSON.stringify(brief),
    'index.html': '<!doctype html><html lang="en"><head><title>Night Garden installation</title></head><body><h1>Night Garden</h1></body></html>\n',
  });
  try {
    const r = check(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /theme-opt-out-rationale/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('theme positive: wired toggle + FOUC + paired tokens passes', () => {
  const dir = fixture({
    'index.html': INDEX_HTML,
    'tokens.css': TOKENS,
    'src/App.tsx': `import { ThemeToggle } from './ThemeToggle';\nexport function App() { return <header><ThemeToggle /></header>; }\n`,
    'src/ThemeToggle.tsx': THEME_TOGGLE_TSX,
  });
  try {
    const r = check(dir);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /check-contracts: PASS/);
    assert.doesNotMatch(r.out, /theme-/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('theme positive: single-explicit with rationale passes without a toggle', () => {
  const brief = JSON.parse(BRIEF);
  brief.theme = { mode: 'single-explicit', default_theme: 'dark', rationale: 'User explicitly asked for a dark-only night-garden art piece.' };
  const dir = fixture({
    'design-brief.json': JSON.stringify(brief),
    'index.html': '<!doctype html><html lang="en"><head><title>Night Garden installation</title></head><body><h1>Night Garden</h1></body></html>\n',
  });
  try {
    const r = check(dir);
    assert.equal(r.code, 0, r.out);
    assert.doesNotMatch(r.out, /theme-toggle-missing/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('theme: suppression comment cannot bypass the default law', () => {
  const dir = fixture({
    'index.html': '<!-- check-contracts-allow: theme-toggle-missing — just trust me -->\n<!doctype html><html lang="en"><head><title>Studio Nine Salon booking</title></head><body><h1>Studio Nine</h1></body></html>\n',
  });
  try {
    const r = check(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /theme-toggle-missing/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('theme expo: native toggle evidence passes, missing toggle fails', () => {
  const brief = JSON.parse(BRIEF);
  brief.stack = 'expo';
  const base = {
    'design-brief.json': JSON.stringify(brief),
    'package.json': JSON.stringify({ dependencies: { expo: '~58.1.4', 'expo-router': '~58.1.1' } }),
    'app/_layout.tsx': 'export default function RootLayout() { return null; }\n',
  };
  const missing = fixture({ ...base });
  try {
    const r = check(missing);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /theme-toggle-missing/);
    assert.match(r.out, /testID="theme-toggle"/);
  } finally { rmSync(missing, { recursive: true, force: true }); }

  const wired = fixture({
    ...base,
    'components/ThemeToggle.tsx':
      'export const ThemeToggle = () => <Pressable testID="theme-toggle" accessibilityLabel="Switch to dark theme" accessibilityState={{ selected: false }} onPress={toggle} />;\n',
    'lib/theme.tsx':
      "import AsyncStorage from '@react-native-async-storage/async-storage';\n" +
      'const scheme = useColorScheme();\n' +
      "AsyncStorage.setItem('theme', 'dark');\n" +
      'export const lightTokens = { background: "x" };\n' +
      'export const darkTokens = { background: "y" };\n',
  });
  try {
    const r = check(wired);
    assert.equal(r.code, 0, r.out);
    assert.doesNotMatch(r.out, /theme-/);
  } finally { rmSync(wired, { recursive: true, force: true }); }
});
