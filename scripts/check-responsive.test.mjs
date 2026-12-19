// check-responsive.test.mjs — node:test suite for scripts/check-responsive.mjs
// (v20.6.1 responsiveness default law, static half) and
// verification/responsive-probes.mjs (rendered half: verdict logic, matrix
// runner over a stub page factory, and the in-page measurement function over
// a fake DOM — Playwright itself is built-not-run where not installed, and
// the CLI labels that skip instead of passing).
// Seeded negatives that must FAIL: fixed-width hero, overflow-x page, tiny
// touch targets, hover-only menu, missing viewport (+ table, mobile nav,
// hidden theme toggle, unguarded parallax, invalid brief block).
// A positive fixture exercising the same features lawfully must PASS clean.
// Run: node --test scripts/check-responsive.test.mjs

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  RESPONSIVE_VIEWPORTS,
  measureResponsiveInPage,
  evaluateResponsiveMeasurements,
  runResponsiveMatrix,
} from '../verification/responsive-probes.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const CHECK = join(HERE, 'check-responsive.mjs');

function fixture(files) {
  const dir = mkdtempSync(join(tmpdir(), 'check-responsive-'));
  for (const [rel, text] of Object.entries(files)) {
    const path = join(dir, rel);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  return dir;
}
function run(dir, extra = []) {
  const r = spawnSync(process.execPath, [CHECK, dir, ...extra], { cwd: dir, encoding: 'utf8' });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
}
const HEAD = '<!doctype html><html lang="en"><head><meta charset="utf-8">'
  + '<meta name="viewport" content="width=device-width, initial-scale=1">'
  + '<title>Studio Nine Salon booking</title></head>';
const BRIEF_OK = JSON.stringify({
  schema_version: '1.0',
  project: 'studio-nine-salon',
  stack: 'html-css-js',
  responsive: {
    breakpoints_checked: [320, 390, 768, 1024, 1440, 2560],
    nav_pattern: 'hamburger-sheet',
    touch_targets: 44,
    motion_small_screen: 'reduced',
    data_rule: 'scroll-or-stack',
    rationale: 'Single-column stack under 768, sheet nav, tables scroll in their wrapper, parallax off on touch.',
  },
}, null, 2);

// --- positive fixture: the law, exercised lawfully ---------------------------
test('positive: fluid, reflowable page with mobile nav + reachable toggle passes clean', () => {
  const dir = fixture({
    'design-brief.json': BRIEF_OK,
    'tokens.css': ':root{\n  --text-display:clamp(2.5rem, 6vw, 4.5rem);\n  --space-section:clamp(3rem, 8vw, 6rem);\n}\nimg{max-width:100%;height:auto}\n',
    'index.html': HEAD + `<body class="overflow-x-clip">
<header class="flex items-center justify-between p-4">
  <nav class="hidden items-center gap-6 md:flex" aria-label="Primary">
    <a href="/services">Services</a><a href="/book">Book</a>
  </nav>
  <button type="button" class="h-11 w-11 md:hidden" aria-label="Open menu" aria-expanded="false">Menu</button>
  <button type="button" data-theme-toggle class="h-11 w-11" aria-pressed="false" aria-label="Switch to dark theme">Theme</button>
</header>
<main class="mx-auto w-full max-w-[1200px] px-4">
  <section class="flex min-h-[min(720px,100dvh)] flex-col justify-center">
    <h1 class="text-4xl sm:text-6xl">Studio Nine Salon</h1>
    <img src="/salon.jpg" alt="Salon interior" width="1200" height="900" class="aspect-[4/3] h-auto w-full object-cover">
    <div class="group relative">
      <button type="button" class="h-11 px-5" aria-expanded="false">Price list</button>
      <div class="pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
        <a href="/prices">All prices</a>
      </div>
    </div>
  </section>
  <div class="overflow-x-auto">
    <table class="w-full min-w-[640px]"><thead><tr><th>Service</th><th>Price</th></tr></thead>
    <tbody><tr><td>Cut</td><td>499</td></tr></tbody></table>
  </div>
</main>
</body></html>\n`,
    'src/story.js': `import gsap from 'gsap';\nimport { ScrollTrigger } from 'gsap/ScrollTrigger';\nconst mm = gsap.matchMedia();\nmm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {\n  gsap.to('.story', { scrollTrigger: { trigger: '.story', pin: true, scrub: true } });\n});\n`,
  });
  try {
    const r = run(dir);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /check-responsive: PASS/);
    assert.doesNotMatch(r.out, /WARN/, r.out);
    const j = run(dir, ['--json']);
    const report = JSON.parse(j.out);
    assert.equal(report.ok, true);
    assert.deepEqual(report.violations, []);
    assert.deepEqual(report.warnings, []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// --- seeded negative 1: fixed-width hero --------------------------------------
test('negative fixed-width hero: w-[1200px] h-[900px] fails', () => {
  const dir = fixture({
    'index.html': HEAD + '<body><main><section class="w-[1200px] h-[900px]"><h1>Studio Nine</h1></section></main></body></html>\n',
  });
  try {
    const r = run(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /fixed-width-overflow/);
    assert.match(r.out, /fixed-height/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// --- seeded negative 2: overflow-x page ----------------------------------------
test('negative overflow-x page: 1400px page + 100vw bleed + hidden mask fails', () => {
  const dir = fixture({
    'index.html': HEAD + '<body><main class="page"><section class="bleed"><h1>Studio Nine</h1></section></main></body></html>\n',
    'styles.css': 'body{overflow-x:hidden}\n.page{width:1400px;margin:0 auto}\n.bleed{width:100vw}\n',
  });
  try {
    const r = run(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /fixed-width-overflow/);
    assert.match(r.out, /vw-overflow-trap/);
    assert.match(r.out, /overflow-x-mask/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('negative vw trap unguarded: w-screen fails; clip-guarded only warns', () => {
  const dir = fixture({
    'index.html': HEAD + '<body><main><section class="w-screen"><h1>Studio Nine</h1></section></main></body></html>\n',
  });
  try {
    const r = run(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /vw-overflow-trap/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// --- seeded negative 3: tiny touch targets --------------------------------------
test('negative tiny touch targets: h-6/w-6 icon button and h-8 link fail', () => {
  const dir = fixture({
    'index.html': HEAD + `<body><main>
<button type="button" class="h-6 w-6" aria-label="Close">x</button>
<a href="/book" class="inline-flex h-8 items-center px-3">Book</a>
<button type="button" class="h-10 px-4">Starter-size button (warn band)</button>
</main></body></html>\n`,
  });
  try {
    const r = run(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /touch-target-small.*24px/);
    assert.match(r.out, /WARN .*touch-target-small.*40px/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// --- seeded negative 4: hover-only menu ------------------------------------------
test('negative hover-only menu: group-hover reveal with no focus/click path fails', () => {
  const dir = fixture({
    'index.html': HEAD + `<body><header><nav aria-label="Primary">
<div class="group relative">
  <span>Services</span>
  <div class="pointer-events-none absolute opacity-0 group-hover:pointer-events-auto group-hover:opacity-100">
    <a href="/cut">Cut</a><a href="/colour">Colour</a>
  </div>
</div>
</nav></header></body></html>\n`,
  });
  try {
    const r = run(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /hover-only-disclosure/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// --- seeded negative 5: missing viewport -------------------------------------------
test('negative missing viewport: no meta fails, suppression cannot bypass', () => {
  const dir = fixture({
    'index.html': '<!-- check-responsive-allow: viewport-meta-missing — just trust me -->\n'
      + '<!doctype html><html lang="en"><head><title>Studio Nine Salon booking</title></head>'
      + '<body><main class="w-full"><h1>Studio Nine</h1></main></body></html>\n',
  });
  try {
    const r = run(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /viewport-meta-missing/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('negative zoom disabled: user-scalable=no fails', () => {
  const dir = fixture({
    'index.html': '<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no"><title>Studio Nine Salon</title></head><body><main><h1>Studio Nine</h1></main></body></html>\n',
  });
  try {
    const r = run(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /viewport-zoom-disabled/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// --- further law negatives ------------------------------------------------------------
test('negative table: raw table without scroll-or-stack fails', () => {
  const dir = fixture({
    'index.html': HEAD + '<body><main><table class="w-full min-w-[720px]"><tbody><tr><td>Cut</td><td>499</td></tr></tbody></table></main></body></html>\n',
  });
  try {
    const r = run(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /table-not-responsive/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('negative mobile nav: hidden md:flex nav with no mobile pattern fails', () => {
  const dir = fixture({
    'index.html': HEAD + `<body><header>
<nav class="hidden gap-6 md:flex" aria-label="Primary"><a href="/a">A</a><a href="/b">B</a></nav>
</header><main><h1>Studio Nine</h1></main></body></html>\n`,
  });
  try {
    const r = run(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /mobile-nav-missing/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('negative theme toggle hidden on mobile: hidden md:flex toggle fails, unsuppressible', () => {
  const dir = fixture({
    'index.html': HEAD + `<body><!-- check-responsive-allow: theme-toggle-hidden-mobile — desktop only by design -->
<header><button type="button" data-theme-toggle class="hidden h-11 w-11 md:flex" aria-pressed="false" aria-label="Switch to dark theme">Theme</button></header>
<main><h1>Studio Nine</h1></main></body></html>\n`,
  });
  try {
    const r = run(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /theme-toggle-hidden-mobile/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('negative parallax unguarded: pin:true with neither guard fails naming both', () => {
  const dir = fixture({
    'index.html': HEAD + '<body><main><h1>Studio Nine</h1></main></body></html>\n',
    'src/story.js': `import gsap from 'gsap';\ngsap.to('.story', { scrollTrigger: { trigger: '.story', pin: true, scrub: true } });\n`,
  });
  try {
    const r = run(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /parallax-unguarded/);
    assert.match(r.out, /small-screen\/touch guard/);
    assert.match(r.out, /reduced-motion guard/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('negative brief: malformed responsive block fails; absent block only warns', () => {
  const bad = JSON.parse(BRIEF_OK);
  bad.responsive = {
    breakpoints_checked: [390, 1440],
    nav_pattern: 'whatever',
    touch_targets: 36,
    motion_small_screen: 'full',
    data_rule: 'shrink',
    rationale: 'ok',
  };
  const dir = fixture({
    'design-brief.json': JSON.stringify(bad),
    'index.html': HEAD + '<body><main class="w-full"><h1>Studio Nine</h1></main></body></html>\n',
    'tokens.css': ':root{--text-display:clamp(2rem,6vw,4rem)}\n',
  });
  try {
    const r = run(dir);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /responsive-brief-invalid.*breakpoints_checked/);
    assert.match(r.out, /responsive-brief-invalid.*touch_targets/);
    assert.match(r.out, /responsive-brief-invalid.*nav_pattern/);
  } finally { rmSync(dir, { recursive: true, force: true }); }

  const absent = fixture({
    'design-brief.json': JSON.stringify({ schema_version: '1.0', project: 'x' }),
    'index.html': HEAD + '<body><main class="w-full"><h1>Studio Nine</h1></main></body></html>\n',
    'tokens.css': ':root{--text-display:clamp(2rem,6vw,4rem)}\n',
  });
  try {
    const r = run(absent);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /WARN .*responsive-brief-missing/);
  } finally { rmSync(absent, { recursive: true, force: true }); }
});

test('suppression: audited allow comment downgrades fixed-width to a named warning', () => {
  const dir = fixture({
    'index.html': HEAD + '<body><!-- check-responsive-allow: fixed-width-overflow — embedded partner widget, fixed by contract -->\n'
      + '<main><div class="w-[1200px]">widget</div></main></body></html>\n',
  });
  try {
    const r = run(dir);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /WARN .*fixed-width-overflow.*suppressed: embedded partner widget/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('regressions: cn() classes scanned; aria-hidden spotlight + min-w-0 input not flagged', () => {
  const dir = fixture({
    'index.html': HEAD + '<body><main><h1>Studio Nine</h1></main></body></html>\n',
    'tokens.css': ':root{--text-display:clamp(2rem,6vw,4rem)}\n',
    'src/Card.tsx': `import { cn } from './utils';\nexport function Card() {\n  return <div className={cn("group relative w-[1200px]")}>\n    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100" />\n    <input type="email" className="min-w-0 flex-1 px-4 py-3" />\n  </div>;\n}\n`,
  });
  try {
    const r = run(dir);
    assert.equal(r.code, 1, r.out); // only the cn() fixed width
    assert.match(r.out, /fixed-width-overflow/);
    assert.doesNotMatch(r.out, /hover-only-disclosure/);
    assert.doesNotMatch(r.out, /touch-target-small/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('checker: usage error exits 2; unreadable target exits 2', () => {
  const r = spawnSync(process.execPath, [CHECK], { encoding: 'utf8' });
  assert.equal(r.status, 2);
  const r2 = spawnSync(process.execPath, [CHECK, '/nonexistent-responsive-target'], { encoding: 'utf8' });
  assert.equal(r2.status, 2);
});

// --- probe module: verdict logic -------------------------------------------------------
const cleanMeasurement = (width) => ({
  route: '/',
  viewport: RESPONSIVE_VIEWPORTS.find((v) => v.width === width),
  innerWidth: width, innerHeight: 800, scrollWidth: width, overflowPx: 0, offenders: [],
  touch: { checked: 3, undersized: [], undersized44: [] },
  themeToggle: { present: true, visible: true, rect: { width: 44, height: 44 } },
  nav: { present: true, visibleLinks: 2, menuButtonVisible: true, bottomNav: false },
  pinned: [], parallax: [], reducedMotion: false, coarsePointer: width <= 768,
  contentWidth: Math.min(width, 1200), contentLeft: Math.max(0, (width - 1200) / 2),
  stretchedMedia: [],
});

test('probe verdicts: clean matrix passes; overflow/tiny/hidden-toggle/pinned fail', () => {
  const clean = RESPONSIVE_VIEWPORTS.map((v) => cleanMeasurement(v.width));
  assert.deepEqual(evaluateResponsiveMeasurements(clean), { failures: [], warnings: [] });

  const dirty = cleanMeasurement(320);
  dirty.overflowPx = 880;
  dirty.scrollWidth = 1200;
  dirty.offenders = [{ desc: 'section.hero', right: 1200, width: 1200 }];
  dirty.touch.undersized = [{ desc: 'button.close', width: 24, height: 24 }];
  dirty.touch.undersized44 = [{ desc: 'a.book', width: 80, height: 40 }];
  dirty.themeToggle = { present: true, visible: false, rect: null };
  dirty.nav = { present: true, visibleLinks: 0, menuButtonVisible: false, bottomNav: false };
  dirty.pinned = ['div.pin-spacer'];
  dirty.parallax = ['div[data-parallax]'];
  const verdict = evaluateResponsiveMeasurements([dirty]);
  assert.equal(verdict.failures.length, 6, verdict.failures.join('\n'));
  assert.match(verdict.failures.join('\n'), /horizontal overflow 880px/);
  assert.match(verdict.failures.join('\n'), /touch targets <36px/);
  assert.match(verdict.failures.join('\n'), /theme toggle present but not visible/);
  assert.match(verdict.failures.join('\n'), /no links, menu button or bottom nav/);
  assert.match(verdict.failures.join('\n'), /pinned sections active at small width/);
  assert.equal(verdict.warnings.length, 1); // 36-43px band warns by default
  const strict = evaluateResponsiveMeasurements([dirty], { strictTouch44: true });
  assert.equal(strict.failures.length, 7);
  assert.equal(strict.warnings.length, 0);

  const reduced = { ...cleanMeasurement(390), reducedMotionPass: true, reducedMotion: true, parallax: ['div.hero'] };
  assert.match(evaluateResponsiveMeasurements([reduced]).failures.join('\n'),
    /parallax transforms active under prefers-reduced-motion/);
});

test('probe runner: stub page factory runs 6 viewports + reduced-motion pass; no browser = labelled skip', async () => {
  const seen = [];
  const pageFactory = async (viewport, { reducedMotion }) => {
    seen.push(`${viewport.width}${reducedMotion ? 'r' : ''}`);
    return {
      goto: async () => {},
      evaluate: async () => {
        const m = cleanMeasurement(viewport.width);
        delete m.route; delete m.viewport;
        if (viewport.width === 320) { m.overflowPx = 40; m.scrollWidth = 360; }
        return m;
      },
      close: async () => {},
    };
  };
  const out = await runResponsiveMatrix({ pageFactory, baseUrl: 'http://x', routes: ['/'] });
  assert.equal(out.status, 'ran');
  assert.deepEqual(seen, ['320', '390', '768', '1024', '1440', '2560', '390r']);
  assert.equal(out.results.length, 7);
  assert.equal(out.failures.length, 1);
  assert.match(out.failures[0], /small-phone 320px.*horizontal overflow 40px/);

  const skipped = await runResponsiveMatrix({});
  assert.equal(skipped.status, 'skipped_no_playwright');
  assert.match(skipped.warnings[0], /built-not-run, not a pass/);
});

// --- probe measurement over a fake DOM ---------------------------------------------------
test('probe measurement: in-page function reads overflow, targets, toggle, pinning from the DOM', () => {
  const el = (tagName, rect, extra = {}) => ({
    tagName,
    className: extra.className || '',
    type: extra.type || '',
    naturalWidth: extra.naturalWidth || 0,
    parentElement: extra.parentElement || null,
    _cs: { display: 'block', visibility: 'visible', opacity: '1', position: 'static', overflowX: 'visible', transform: 'none', ...(extra.cs || {}) },
    getBoundingClientRect: () => ({ left: 0, top: 0, bottom: rect.height, right: rect.width, ...rect }),
    getAttribute: (name) => (extra.attrs || {})[name] ?? null,
    closest: () => null,
    querySelectorAll: () => extra.children || [],
  });
  const body = el('BODY', { width: 320, height: 900 });
  const hero = el('SECTION', { width: 1200, height: 600 }, { className: 'hero', parentElement: body });
  const closeBtn = el('BUTTON', { width: 24, height: 24 }, { className: 'close', attrs: { 'aria-label': 'Close' } });
  const toggle = el('BUTTON', { width: 0, height: 0 }, { cs: { display: 'none' } });
  const pin = el('DIV', { width: 320, height: 800 }, { className: 'pin-spacer' });
  const nav = el('NAV', { width: 320, height: 56 }, { children: [] });
  const bySelector = new Map([
    ['body *', [hero]],
    ['button, a[href], input, select, textarea, [role="button"], [data-theme-toggle]', [closeBtn]],
    ['[data-theme-toggle]', [toggle]],
    ['nav, [role="navigation"]', [nav]],
    ['button[aria-label*="menu" i], button[aria-label*="Menu"], [data-mobile-nav], [data-nav-toggle], summary', []],
    ['.pin-spacer, [data-pinned]', [pin]],
    ['[data-parallax]', []],
    ['img', []],
  ]);
  const prev = { window: globalThis.window, document: globalThis.document, getComputedStyle: globalThis.getComputedStyle };
  globalThis.window = {
    innerWidth: 320, innerHeight: 568,
    matchMedia: (q) => ({ matches: q.includes('coarse') }),
  };
  globalThis.document = {
    documentElement: { scrollWidth: 1200 },
    body: { ...body, scrollWidth: 1200 },
    querySelectorAll: (sel) => bySelector.get(sel) || [],
    querySelector: () => el('MAIN', { width: 320, height: 900 }),
  };
  globalThis.getComputedStyle = (node) => node._cs;
  try {
    const m = measureResponsiveInPage({});
    assert.equal(m.overflowPx, 880);
    assert.equal(m.offenders[0].desc, 'section.hero');
    assert.deepEqual(m.touch.undersized, [{ desc: 'button.close [Close]', width: 24, height: 24 }]);
    assert.deepEqual(m.themeToggle, { present: true, visible: false, rect: null });
    assert.equal(m.nav.visibleLinks, 0);
    assert.equal(m.nav.menuButtonVisible, false);
    assert.deepEqual(m.pinned, ['div.pin-spacer']);
    assert.equal(m.coarsePointer, true);
    assert.equal(m.reducedMotion, false);
  } finally {
    globalThis.window = prev.window;
    globalThis.document = prev.document;
    globalThis.getComputedStyle = prev.getComputedStyle;
  }
});
