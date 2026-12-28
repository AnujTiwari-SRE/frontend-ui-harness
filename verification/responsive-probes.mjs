// responsive-probes.mjs — v20.6.1 responsiveness default law (rendered half).
// The viewport-matrix probe verify.mjs runs once wired: layout reflow and
// zero horizontal overflow at 320/390/768/1024/1440 plus a 2560 wide-geometry
// pass, touch-target rects, theme-toggle and mobile-nav visibility at small
// widths, and pinning/parallax state on small screens and under
// prefers-reduced-motion. scripts/check-responsive.mjs is the static half;
// neither half alone is the law.
//
// Library use (verify.mjs integration):
//   import { runResponsiveMatrix } from './responsive-probes.mjs'
//   const responsive = await runResponsiveMatrix({ browser, baseUrl: base, routes })
//   report.responsive = responsive.results
//   responsive.failures.forEach(f => { failures++; console.log('FAIL responsive: ' + f) })
//   responsive.warnings.forEach(w => console.log('WARN responsive: ' + w))
//
// Standalone use (Playwright installed in the KIT root only; a Playwright
// resolved from the target/cwd/outside the kit is refused, never executed):
//   node verification/responsive-probes.mjs --url http://localhost:5173 [--routes /,/x]
//   [--strict-touch-44] [--no-reduced-motion-pass]
// Exit 0 clean OR skipped_no_playwright (labelled, never a silent pass —
// same honesty rule as verify.mjs), 1 failures, 2 usage/IO.
//
// Touch-target policy mirrors the static checker ratchet: rendered rect
// <36px in either dimension FAILs at touch widths (<=1024), 36-43px WARNs
// against the 44px law; --strict-touch-44 / { strictTouch44: true } makes
// <44px FAIL once starter buttons move from h-9/h-10 to h-11. Inline prose
// links are exempt (WCAG target-size exception), as in verify.mjs tap audit.

export const RESPONSIVE_VIEWPORTS = [
  { name: 'small-phone', width: 320, height: 568 },
  { name: 'phone', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'laptop', width: 1024, height: 768 },
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'wide', width: 2560, height: 1440 },
];

// Browser-context measurement. MUST stay self-contained (Playwright
// serialises the function; no module-scope closures). opts:
// { touchMaxWidth } — widths at/below this get touch-target rects.
export function measureResponsiveInPage(opts = {}) {
  const touchMaxWidth = opts.touchMaxWidth ?? 1024;
  const desc = (el) => {
    const cls = String(el.className && el.className.baseVal === undefined ? el.className : '')
      .split(' ').filter(Boolean).slice(0, 3).join('.');
    const label = (el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('data-component'))) || '';
    return el.tagName.toLowerCase() + (cls ? '.' + cls : '') + (label ? ' [' + label + ']' : '');
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.display !== 'none'
      && cs.visibility !== 'hidden' && cs.opacity !== '0';
  };
  const innerWidth = window.innerWidth;
  const innerHeight = window.innerHeight;
  const scrollWidth = document.documentElement.scrollWidth;
  const bodyScrollWidth = document.body ? document.body.scrollWidth : scrollWidth;
  const overflowPx = Math.max(scrollWidth, bodyScrollWidth) - innerWidth;

  // Widest offenders: visible elements extending past the right edge
  // (excluding fixed/sticky chrome and intentional scroll-container content).
  const offenders = [];
  if (overflowPx > 1) {
    document.querySelectorAll('body *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.right <= innerWidth + 1) return;
      const cs = getComputedStyle(el);
      if (cs.position === 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') return;
      let p = el.parentElement;
      let inScroller = false;
      while (p && p !== document.body) {
        const pcs = getComputedStyle(p);
        if (pcs.overflowX === 'auto' || pcs.overflowX === 'scroll' || pcs.overflowX === 'hidden' || pcs.overflowX === 'clip') { inScroller = true; break; }
        p = p.parentElement;
      }
      if (!inScroller) offenders.push({ desc: desc(el), right: Math.round(r.right), width: Math.round(r.width) });
    });
    offenders.sort((a, b) => b.right - a.right);
  }

  // Touch targets: real rects (padding included) at touch widths.
  const touch = { checked: 0, undersized: [], undersized44: [] };
  if (innerWidth <= touchMaxWidth) {
    document.querySelectorAll('button, a[href], input, select, textarea, [role="button"], [data-theme-toggle]')
      .forEach((el) => {
        if (!visible(el)) return;
        if (el.getAttribute('aria-hidden') === 'true') return;
        if (el.tagName === 'INPUT' && ['checkbox', 'radio', 'hidden', 'range'].includes(el.type)) return; // range thumb size is pseudo-element CSS, not the rect
        if (el.tagName === 'A' && el.closest('p')) return; // inline prose links exempt
        const r = el.getBoundingClientRect();
        touch.checked++;
        const entry = { desc: desc(el), width: Math.round(r.width), height: Math.round(r.height) };
        if (r.width < 36 || r.height < 36) touch.undersized.push(entry);
        else if (r.width < 44 || r.height < 44) touch.undersized44.push(entry);
      });
  }

  // Theme toggle reachability at this width.
  const toggleEls = [...document.querySelectorAll('[data-theme-toggle]')];
  const toggleVisible = toggleEls.filter(visible);
  const themeToggle = {
    present: toggleEls.length > 0,
    visible: toggleVisible.length > 0,
    rect: toggleVisible.length
      ? (() => { const r = toggleVisible[0].getBoundingClientRect(); return { width: Math.round(r.width), height: Math.round(r.height) }; })()
      : null,
  };

  // Mobile nav: is there a nav, are its links visible, is a menu control?
  const navEls = [...document.querySelectorAll('nav, [role="navigation"]')];
  const visibleNavLinks = navEls.reduce((n, nav) =>
    n + [...nav.querySelectorAll('a[href], button')].filter(visible).length, 0);
  const menuButtons = [...document.querySelectorAll(
    'button[aria-label*="menu" i], button[aria-label*="Menu"], [data-mobile-nav], [data-nav-toggle], summary',
  )].filter(visible);
  const bottomNav = navEls.some((nav) => {
    if (!visible(nav)) return false;
    const r = nav.getBoundingClientRect();
    return getComputedStyle(nav).position === 'fixed' && r.bottom >= innerHeight - 2;
  });
  const nav = {
    present: navEls.length > 0,
    visibleLinks: visibleNavLinks,
    menuButtonVisible: menuButtons.length > 0,
    bottomNav,
  };

  // Pinning/parallax state: GSAP leaves .pin-spacer wrappers; the harness
  // parallax engine marks data-parallax. Active = present + transformed/
  // pinned at this width. Sticky storytelling is lawful and not flagged.
  const pinned = [...document.querySelectorAll('.pin-spacer, [data-pinned]')]
    .filter((el) => el.getBoundingClientRect().height > 0)
    .map((el) => desc(el));
  const parallax = [...document.querySelectorAll('[data-parallax]')]
    .filter((el) => {
      if (!visible(el)) return false;
      const t = getComputedStyle(el).transform;
      return t && t !== 'none';
    })
    .map((el) => desc(el));

  // Wide-geometry facts (2560 pass): content measure + stretched media.
  const main = document.querySelector('main') || document.body;
  const mainRect = main ? main.getBoundingClientRect() : { width: 0, left: 0 };
  const stretchedMedia = [...document.querySelectorAll('img')]
    .filter((img) => visible(img) && img.naturalWidth > 0
      && img.getBoundingClientRect().width > img.naturalWidth * 1.5)
    .map((img) => ({ desc: desc(img), rendered: Math.round(img.getBoundingClientRect().width), natural: img.naturalWidth }));

  return {
    innerWidth,
    innerHeight,
    scrollWidth,
    overflowPx: Math.round(overflowPx),
    offenders: offenders.slice(0, 5),
    touch,
    themeToggle,
    nav,
    pinned: pinned.slice(0, 5),
    parallax: parallax.slice(0, 5),
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    coarsePointer: window.matchMedia('(pointer: coarse)').matches,
    contentWidth: Math.round(mainRect.width),
    contentLeft: Math.round(mainRect.left),
    stretchedMedia: stretchedMedia.slice(0, 5),
  };
}

// Pure verdict logic over measurements, so it is unit-testable without a
// browser. measurements: [{ route, viewport: {name,width,height},
// reducedMotionPass?: bool, ...measureResponsiveInPage() output }]
// opts: { strictTouch44, expectThemeToggle (default true; pass false only
// for brief theme single-explicit) }
export function evaluateResponsiveMeasurements(measurements, opts = {}) {
  const failures = [];
  const warnings = [];
  const expectThemeToggle = opts.expectThemeToggle !== false;
  for (const m of measurements) {
    const at = `${m.route} [${m.viewport.name} ${m.viewport.width}px${m.reducedMotionPass ? ' reduced-motion' : ''}]`;
    if (m.overflowPx > 1) {
      const who = m.offenders?.length
        ? ` — widest: ${m.offenders.map((o) => `${o.desc} right=${o.right}px`).join('; ')}` : '';
      failures.push(`${at} horizontal overflow ${m.overflowPx}px (scrollWidth ${m.scrollWidth} > innerWidth ${m.innerWidth})${who}`);
    }
    if (m.touch?.undersized?.length) {
      failures.push(`${at} touch targets <36px: ${m.touch.undersized.slice(0, 5).map((t) => `${t.desc} ${t.width}x${t.height}`).join('; ')} (law: >=44px)`);
    }
    if (m.touch?.undersized44?.length) {
      const line = `${at} touch targets 36-43px, under the 44px law: ${m.touch.undersized44.slice(0, 5).map((t) => `${t.desc} ${t.width}x${t.height}`).join('; ')}`;
      if (opts.strictTouch44) failures.push(line);
      else warnings.push(line);
    }
    if (m.viewport.width <= 768) {
      if (expectThemeToggle && m.themeToggle?.present && !m.themeToggle.visible) {
        failures.push(`${at} theme toggle present but not visible/reachable at mobile width — keep it in the mobile shell/header, outside the desktop-only nav`);
      }
      if (expectThemeToggle && !m.themeToggle?.present && m.viewport.width === 390 && !m.reducedMotionPass) {
        warnings.push(`${at} no data-theme-toggle in rendered DOM — check-contracts theme law owns presence; probe cannot verify mobile reachability`);
      }
      if (m.nav?.present && m.nav.visibleLinks === 0 && !m.nav.menuButtonVisible && !m.nav.bottomNav) {
        failures.push(`${at} nav exists but no links, menu button or bottom nav are visible at mobile width — mobile users get no navigation`);
      }
      if (m.pinned?.length) {
        failures.push(`${at} pinned sections active at small width (${m.pinned.join('; ')}) — pinning must be off/reduced on small/touch screens`);
      }
      if (m.parallax?.length) {
        failures.push(`${at} parallax transforms active at small width (${m.parallax.join('; ')}) — parallax must be reduced/off on small/touch screens`);
      }
    }
    if (m.reducedMotionPass || m.reducedMotion) {
      if (m.pinned?.length) failures.push(`${at} pinned sections active under prefers-reduced-motion (${m.pinned.join('; ')})`);
      if (m.parallax?.length) failures.push(`${at} parallax transforms active under prefers-reduced-motion (${m.parallax.join('; ')})`);
    }
    if (m.viewport.width >= 2560) {
      if (m.stretchedMedia?.length) {
        warnings.push(`${at} images upscaled >1.5x natural width at wide geometry: ${m.stretchedMedia.map((s) => `${s.desc} ${s.rendered}px from ${s.natural}px`).join('; ')} — serve larger sources or cap the measure`);
      }
      if (m.contentWidth > 0 && m.contentWidth < m.viewport.width * 0.35 && m.contentLeft < 24) {
        warnings.push(`${at} content measure ${m.contentWidth}px hugs the left edge of a ${m.viewport.width}px viewport — centre the shell (mx-auto max-w-*) so wide geometry reads designed, not stranded`);
      }
    }
  }
  return { failures, warnings };
}

// Matrix runner. Accepts a Playwright `browser` (verify.mjs already has one)
// or a `pageFactory(viewport, { reducedMotion })` for tests/other drivers.
// No browser and no factory = skipped_no_playwright, labelled, never passed.
export async function runResponsiveMatrix(opts = {}) {
  const {
    browser = null,
    pageFactory = null,
    baseUrl = 'http://localhost:5173',
    routes = ['/'],
    viewports = RESPONSIVE_VIEWPORTS,
    reducedMotionPass = true,
    strictTouch44 = false,
    expectThemeToggle = true,
  } = opts;
  if (!browser && !pageFactory) {
    return {
      status: 'skipped_no_playwright',
      results: [],
      failures: [],
      warnings: ['responsive matrix skipped: no Playwright browser supplied — built-not-run, not a pass'],
    };
  }
  const results = [];
  const passes = viewports.map((viewport) => ({ viewport, reducedMotionPass: false }));
  if (reducedMotionPass) {
    passes.push({ viewport: viewports.find((v) => v.width === 390) || viewports[0], reducedMotionPass: true });
  }
  for (const route of routes) {
    for (const pass of passes) {
      let page;
      try {
        page = pageFactory
          ? await pageFactory(pass.viewport, { reducedMotion: pass.reducedMotionPass })
          : await browser.newPage({
            viewport: { width: pass.viewport.width, height: pass.viewport.height },
            reducedMotion: pass.reducedMotionPass ? 'reduce' : 'no-preference',
            hasTouch: pass.viewport.width <= 1024,
            isMobile: pass.viewport.width <= 768,
          });
        await page.goto(baseUrl + route, { waitUntil: 'networkidle' });
        const measured = await page.evaluate(measureResponsiveInPage, {});
        results.push({ route, viewport: pass.viewport, reducedMotionPass: pass.reducedMotionPass, ...measured });
      } catch (e) {
        results.push({
          route, viewport: pass.viewport, reducedMotionPass: pass.reducedMotionPass,
          status: 'error', error: String(e).slice(0, 200),
          overflowPx: 0, offenders: [], touch: { checked: 0, undersized: [], undersized44: [] },
          themeToggle: { present: false, visible: false }, nav: { present: false, visibleLinks: 0, menuButtonVisible: false, bottomNav: false },
          pinned: [], parallax: [], stretchedMedia: [], contentWidth: 0, contentLeft: 0,
        });
      } finally {
        if (page && page.close) await page.close().catch(() => {});
      }
    }
  }
  const errors = results.filter((r) => r.status === 'error');
  const { failures, warnings } = evaluateResponsiveMeasurements(results, { strictTouch44, expectThemeToggle });
  for (const e of errors) {
    failures.push(`${e.route} [${e.viewport.name} ${e.viewport.width}px] responsive probe error: ${e.error}`);
  }
  return { status: 'ran', results, failures, warnings };
}

// --- standalone CLI ---------------------------------------------------------
const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const args = process.argv.slice(2);
  const get = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  if (args.includes('--help')) {
    console.log('usage: node verification/responsive-probes.mjs --url <url> [--routes /,/x] [--strict-touch-44] [--no-reduced-motion-pass]');
    process.exit(0);
  }
  const baseUrl = get('--url', 'http://localhost:5173');
  const routes = get('--routes', '/').split(',').map((s) => s.trim()).filter(Boolean);
  let chromium;
  try {
    // Kit-only resolution (mirror of verify.mjs): refuse any Playwright
    // resolved outside the kit tree (parent of verification/).
    const { createRequire } = await import('node:module');
    const { realpathSync } = await import('node:fs');
    const { dirname, resolve, sep } = await import('node:path');
    const { fileURLToPath, pathToFileURL } = await import('node:url');
    const kitRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
    const resolved = createRequire(import.meta.url).resolve('playwright');
    const real = realpathSync(resolved);
    const root = realpathSync(kitRoot);
    if (!(real === root || real.startsWith(root + sep))) {
      throw new Error('refused Playwright resolved outside the kit dir: ' + String(resolved).slice(0, 200));
    }
    ({ chromium } = await import(pathToFileURL(resolved).href));
  } catch (loadErr) {
    console.warn('WARNING: Playwright is not available from the kit dir, so the responsive viewport matrix cannot run. ' + String(loadErr && loadErr.message || loadErr).slice(0, 240));
    console.warn('Install it in the KIT root (never the target project; target-resolved Playwright is refused): bun add -d playwright && bun x playwright install chromium');
    console.warn('responsive-probes: SKIPPED (built-not-run, not a pass) — static half: node scripts/check-responsive.mjs <dir>');
    process.exit(0);
  }
  const browser = await chromium.launch();
  try {
    const { status, results, failures, warnings } = await runResponsiveMatrix({
      browser,
      baseUrl,
      routes,
      reducedMotionPass: !args.includes('--no-reduced-motion-pass'),
      strictTouch44: args.includes('--strict-touch-44'),
    });
    for (const r of results) {
      console.log(`${r.route} [${r.viewport.name} ${r.viewport.width}x${r.viewport.height}${r.reducedMotionPass ? ' reduced-motion' : ''}] overflow=${r.overflowPx}px touch-checked=${r.touch.checked} toggle=${r.themeToggle.present ? (r.themeToggle.visible ? 'visible' : 'HIDDEN') : 'absent'} nav-links=${r.nav.visibleLinks} pinned=${r.pinned.length} parallax=${r.parallax.length}`);
    }
    warnings.forEach((w) => console.log('WARN ' + w));
    failures.forEach((f) => console.log('FAIL ' + f));
    console.log(failures.length
      ? `responsive-probes: FAIL (${failures.length} failures, ${warnings.length} warnings, status=${status})`
      : `responsive-probes: PASS (${results.length} route-viewport passes, ${warnings.length} warnings, status=${status})`);
    process.exit(failures.length ? 1 : 0);
  } finally {
    await browser.close();
  }
}
