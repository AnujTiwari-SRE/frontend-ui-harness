#!/usr/bin/env node
// check-responsive.mjs — v20.6.1 responsiveness default law (static gate).
// Responsiveness ships by default, same treatment as the theme button:
// fluid type/spacing (clamp), layout reflow at 320/390/768/1024/1440 plus a
// 2560 wide-geometry check, zero horizontal overflow, a mobile nav pattern,
// touch targets >= 44px, no hover-only content, parallax/pinning reduced or
// off on small/touch screens and under reduced motion, fluid media with
// aspect-ratio, tables that scroll-or-stack, and the theme toggle reachable
// on mobile. This is the STATIC half; verification/responsive-probes.mjs is
// the rendered half (viewport matrix, overflow, target rects, toggle/nav
// visibility, pinning state). lint-ui.sh/.ps1 delegate here once wired
// (catalogue/contract-gate precedent) instead of growing grep twins.
//
//   node scripts/check-responsive.mjs <dir> [--json]
//
// Exit 1 on any violation, 0 clean (warnings allowed), 2 usage/IO.
// Rules (all heuristic, file-level, no AST — limits documented per rule):
//
// viewport-meta-missing — an HTML entry (<html ...>) without
//   <meta name="viewport" content="width=device-width, ...">. Without it
//   phones render a ~980px layout and scale it down: every other responsive
//   rule is moot. NON-suppressible (no legitimate opt-out). Framework-only
//   entries (Next/TanStack/SvelteKit layout, no HTML file in target) with no
//   explicit viewport export warn as viewport-meta-unverified instead —
//   frameworks inject a default, but the law wants it declared.
// viewport-zoom-disabled — viewport meta with user-scalable=no or
//   maximum-scale < 2 (pinch zoom is an accessibility requirement).
//
// fixed-width-overflow — width/min-width fixed in px that cannot reflow:
//   CSS declarations, Tailwind w-[Npx]/min-w-[Npx]/w-N/min-w-N (scale px =
//   N*4), inline style widths. Unprefixed >390px FAILs (breaks phones),
//   321-390px WARNs (breaks the 320 matrix width). A responsive variant
//   (sm/md/lg/xl/2xl) or @media (min-width: M) only excuses values <= M.
//   Guards that excuse: max-w-full / max-width:100%|min()|clamp() in the
//   same class list / declaration block, or an overflow-x-auto scroll
//   container in the preceding markup window (the lawful table/carousel
//   inner-width pattern). Limit: ancestry is a text window, not a DOM —
//   a fixed width far below its scroll wrapper false-positives; suppress
//   with a reason or move the width onto the scrolled child.
// grid-fixed-tracks (WARN) — grid-template-columns with a px track >480px
//   and no minmax()/fr: the grid cannot reflow below the track sum.
//
// vw-overflow-trap — width:100vw/100dvw, w-screen/min-w-screen/w-[100vw]:
//   100vw includes the scrollbar, so the page overflows horizontally by the
//   scrollbar width. FAILs unless the project guards with overflow-x:clip
//   (or hidden) on html/body or an overflow-x-clip wrapper — then WARNs
//   (guarded, but w-full is still the honest width). Full-bleed sections
//   use w-full inside a clip-guarded shell, never 100vw.
//
// fixed-height (WARN >=560px, FAIL >=900px) — height fixed in px (CSS,
//   h-[Npx], inline style) with no max-height/min()/clamp() guard: a fixed
//   hero height clips or strands content on short/small screens. Use
//   min-h-dvh / min-h-[min(720px,100dvh)] / clamp(). min-height fixed px
//   WARNs from 720px (content can still grow past it, so never FAIL).
//   A >=768px breakpoint variant downgrades one level. height:100vh /
//   h-[100vh] WARNs as vh-height (mobile browser chrome clips it; dvh is
//   the unit — lint already bans h-screen, this catches the arbitrary form).
//
// img-not-fluid — <img>/<video>/<iframe> with no fluid evidence: none of
//   max-w-full, w-full, h-auto, aspect-*, object-cover/contain, small fixed
//   size (<=64px icon/avatar), width+height attributes, or a project-global
//   `img { max-width: 100% }` reset. WARN (media usually inherits a sized
//   parent the scanner cannot see); a width attribute >390px with no fluid
//   class FAILs. Aspect-ratio/dimensions also reserve space (CLS) — verify's
//   geometric gate hard-fails dimension-less rendered images.
//
// table-not-responsive — a raw <table> with no scroll-or-stack evidence:
//   no overflow-x-auto/overflow-auto wrapper in the preceding markup
//   window, no block->md:table stack classes, no data-table-scroll marker.
//   The Table/DataTable primitives wrap in overflow-x-auto themselves, so
//   <Table>/<DataTable> are exempt; hand-rolled tables must wrap or stack
//   (secondary columns may hide: hidden md:table-cell).
//
// hover-only-disclosure — content revealed only on hover: group-hover:/
//   hover: opacity-100|visible|block|flex|grid|pointer-events-auto from a
//   hidden base state, or a CSS :hover rule setting opacity/visibility/
//   display, with NO focus twin (focus-within:/focus-visible:/focus: or
//   :focus-within/:focus in CSS) and no click path (click handler +
//   aria-expanded in the file). Touch and keyboard users must reach every
//   disclosure. Decorative hover (colour/transform/shadow) is not flagged.
//
// touch-target-small — interactive element (button, a, input, select,
//   textarea, role="button", data-theme-toggle, onClick) whose size is
//   statically determinable (h-/w-/size-/min-h-/min-w- scale or arbitrary
//   px, inline style, button/.btn CSS height) and below the 44px law:
//   <36px FAILs, 36-43px WARNs. The WARN band is a deliberate ratchet:
//   starter buttons ship h-9/h-10 (36/40px) with an h-11 comfortable
//   variant, so 44 hard-fails only once starters move; the rendered probe
//   measures real rects (padding included) and can run strict-44. Limit:
//   padding-built targets with no explicit height are not determinable
//   statically — the probe owns those. Checkbox/radio/hidden inputs are
//   exempt (their label is the target).
//
// mobile-nav-missing — project-shaped target whose nav is hidden on mobile
//   (hidden md:flex / lg:flex / md:block in a file with <nav>) and no
//   mobile nav pattern anywhere in the project: menu button
//   (aria-label *menu*), data-mobile-nav, Sheet/Drawer, details/summary
//   disclosure, an md:hidden/lg:hidden button, or a fixed bottom nav.
//   A nav that stays visible and wraps on mobile passes without a pattern.
//
// theme-toggle-hidden-mobile — the data-theme-toggle element carries base
//   `hidden`/`invisible` restored only at sm: or above (or never), or CSS
//   sets [data-theme-toggle] display:none outside a >=768px min-width
//   query. The toggle must be reachable at 320/390 — hiding it in the
//   desktop-only nav is the classic failure. NON-suppressible; the only
//   opt-out is brief theme single-explicit (then there is no toggle).
//   Limit: a hidden ancestor container is not tracked statically — the
//   rendered probe measures actual toggle visibility at 320/390.
//
// parallax-unguarded — pinning/parallax (ScrollTrigger pin:true,
//   data-parallax, data-pinned, <Parallax>) without BOTH guards in the file
//   (or a sibling wrapper importing it): a small-screen/touch guard
//   (matchMedia min-width, (hover: hover), (pointer: fine), width check)
//   AND a reduced-motion guard (prefers-reduced-motion, useReducedMotion,
//   motion-reduce:). Parallax/pinning is reduced or off on small/touch
//   screens and under reduced motion — one guard alone is not the law.
//
// fluid-type-missing (WARN) — project-shaped target with no clamp()
//   anywhere in CSS/classes: type/spacing must be fluid (tokens.css
//   --text-*/--space-* clamp scale), not stepped fixed sizes.
// fixed-display-type (WARN) — font-size >=40px / text-[Npx>=40] / bare
//   text-6xl..9xl with no smaller base or clamp: display type must shrink
//   to fit 320px and long business names (start at text-4xl, grow at sm:,
//   or use the fluid --text-display tokens).
//
// overflow-x-mask (WARN) — overflow-x:hidden on html/body/:root or an
//   overflow-x-hidden shell class: masking hides overflow bugs instead of
//   fixing their source and can break position:sticky. Fix the overflowing
//   element; overflow-x:clip on the shell is the acceptable guard.
//
// responsive-brief-missing (WARN) / responsive-brief-invalid (FAIL) —
//   design-brief.json beside the target should commit
//   responsive{breakpoints_checked, nav_pattern, touch_targets,
//   motion_small_screen, data_rule, rationale} (schema: docs/RESPONSIVE-LAW.md).
//   Absent block WARNs here until the brief validator enforces it under
//   --strict (ratchet: existing briefs stay green); a present-but-malformed
//   block FAILs — committing the axis wrong is worse than not yet.
//
// Suppression (audited, never silent): a file-level comment
//   check-responsive-allow: <rule> — <reason>
// downgrades that rule in that file to a warning naming the reason.
// viewport-meta-missing and theme-toggle-hidden-mobile ignore suppression.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, basename, dirname, relative, resolve, sep } from 'node:path';

const args = process.argv.slice(2);
const json = args.includes('--json');
const targets = args.filter((a) => !a.startsWith('--'));
if (targets.length !== 1) {
  console.error('usage: node scripts/check-responsive.mjs <dir> [--json]');
  process.exit(2);
}
const root = resolve(targets[0]);
let rootStat;
try {
  rootStat = statSync(root);
} catch (e) {
  console.error(`check-responsive: cannot read target: ${e.message}`);
  process.exit(2);
}

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'out',
  '.next', '.turbo', 'coverage', '.verify-artifacts', 'vendor', 'memory']);
const SOURCE_EXT = /\.(tsx?|jsx?|mjs|cjs|vue|svelte|astro|html?)$/i;
const MAX_FILES = 5000;
const MAX_BYTES = 1000000;

const files = []; // {path, rel, text, allow}
const cssFiles = [];
function collect(path) {
  if (files.length + cssFiles.length >= MAX_FILES) return;
  let st;
  try { st = statSync(path); } catch { return; }
  if (st.isDirectory()) {
    let entries = [];
    try { entries = readdirSync(path, { withFileTypes: true }); } catch { return; }
    for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (e.isDirectory() && SKIP_DIRS.has(e.name)) continue;
      // Harness tooling copies at a scaffolded project root are not build
      // evidence (their source mentions the patterns they check for).
      if (e.isDirectory() && resolve(path) === root && ['scripts', 'verification'].includes(e.name)) continue;
      if (e.name.startsWith('.') && e.name !== '.') continue;
      collect(join(path, e.name));
    }
  } else if (SOURCE_EXT.test(path) || /\.css$/i.test(path)) {
    if (st.size > MAX_BYTES) return;
    try {
      const entry = {
        path,
        rel: rootStat.isDirectory() ? relative(root, path) : basename(path),
        text: readFileSync(path, 'utf8'),
      };
      if (/\.css$/i.test(path)) cssFiles.push(entry);
      else files.push(entry);
    } catch { /* unreadable file: skipped, scan continues */ }
  }
}
collect(root);
const allFiles = [...files, ...cssFiles];
const posix = (f) => f.rel.split(sep).join('/');

const violations = [];
const warnings = [];
const lineOf = (text, index) => text.slice(0, index).split('\n').length;
const NON_SUPPRESSIBLE = new Set(['viewport-meta-missing', 'theme-toggle-hidden-mobile']);

function allowedRules(text) {
  const map = new Map();
  for (const m of text.matchAll(/check-responsive-allow:\s*([a-z-]+)\s*(?:—|--|-)?\s*([^\n*]*)/g)) {
    map.set(m[1], (m[2] || '').trim() || 'no reason given');
  }
  return map;
}
for (const f of allFiles) f.allow = allowedRules(f.text);

function report(file, rule, index, message, severity = 'fail') {
  const entry = { rule, file: file.rel, line: lineOf(file.text, Math.max(0, index)), message };
  const allow = NON_SUPPRESSIBLE.has(rule) ? undefined : file.allow?.get(rule);
  if (allow) warnings.push({ ...entry, message: `${message} [suppressed: ${allow}]` });
  else if (severity === 'warn') warnings.push(entry);
  else violations.push(entry);
}

// --- shared parsing helpers -------------------------------------------------
const BREAKPOINTS = { sm: 640, md: 768, lg: 1024, xl: 1280, '2xl': 1536 };

// Split a Tailwind token into variants + utility, respecting [] depth.
function splitToken(token) {
  const parts = [];
  let depth = 0;
  let cur = '';
  for (const ch of token) {
    if (ch === '[') depth++;
    else if (ch === ']') depth--;
    if (ch === ':' && depth === 0) { parts.push(cur); cur = ''; }
    else cur += ch;
  }
  parts.push(cur);
  return { variants: parts.slice(0, -1), utility: parts[parts.length - 1] };
}
// Effective min-width a token applies from: breakpoint variant, else 0.
// max-* variants apply BELOW a width, i.e. they include small screens => 0.
function tokenMinWidth(variants) {
  for (const v of variants) if (v in BREAKPOINTS) return BREAKPOINTS[v];
  return 0;
}
// px value of a size utility suffix: [1200px] / [75rem] / scale N (N*4).
function sizePx(suffix) {
  const arb = suffix.match(/^\[(\d+(?:\.\d+)?)(px|rem)\]$/);
  if (arb) return arb[2] === 'rem' ? Number(arb[1]) * 16 : Number(arb[1]);
  if (/^\d+(?:\.\d+)?$/.test(suffix)) return Number(suffix) * 4;
  return null;
}

// class/className attribute values with their start index in the file.
function classAttrs(file) {
  const out = [];
  const re = /\b(?:className|class)\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*`([^`]*)`\s*\}|\{\s*"([^"]*)"\s*\}|\{\s*'([^']*)'\s*\})/g;
  for (const m of file.text.matchAll(re)) {
    const value = m[1] ?? m[2] ?? m[3] ?? m[4] ?? m[5] ?? '';
    out.push({ value, index: m.index, tokens: value.split(/\s+/).filter(Boolean) });
  }
  // Catalogue components compose classes through cn()/clsx()/cva() string
  // literals; without these the scanner is blind to most library markup.
  for (const m of file.text.matchAll(/\b(?:cn|clsx|cva|twMerge)\(\s*((?:"[^"]*"|'[^']*'|`[^`]*`|\s|,)+)/g)) {
    for (const q of m[1].matchAll(/"([^"]*)"|'([^']*)'|`([^`]*)`/g)) {
      const value = q[1] ?? q[2] ?? q[3] ?? '';
      if (value) out.push({ value, index: m.index, tokens: value.split(/\s+/).filter(Boolean) });
    }
  }
  return out;
}

// Opening tags with attribute text; scans to the closing '>' respecting
// quotes and JSX brace depth (arrow functions contain '>').
function scanTags(file, names) {
  const out = [];
  const re = new RegExp(`<(${names.join('|')})\\b`, 'g');
  for (const m of file.text.matchAll(re)) {
    let i = m.index + m[0].length;
    let depth = 0;
    let quote = null;
    while (i < file.text.length) {
      const ch = file.text[i];
      if (quote) { if (ch === quote) quote = null; }
      else if (ch === '"' || ch === "'" || ch === '`') quote = ch;
      else if (ch === '{') depth++;
      else if (ch === '}') depth = Math.max(0, depth - 1);
      else if (ch === '>' && depth === 0) break;
      i++;
    }
    out.push({ name: m[1], attrs: file.text.slice(m.index + m[0].length, i), index: m.index, raw: file.text.slice(m.index, i + 1) });
  }
  return out;
}
const attrClass = (tag) => {
  const m = tag.attrs.match(/\b(?:className|class)\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*`([^`]*)`\s*\})/);
  return (m?.[1] ?? m?.[2] ?? m?.[3] ?? '').split(/\s+/).filter(Boolean);
};

// Minimal CSS block parser: selector + declarations + @media context.
// Comments are blanked (offsets preserved) so line numbers stay true.
function cssRules(file) {
  const text = file.text.replace(/\/\*[\s\S]*?\*\//g, (s) => s.replace(/[^\n]/g, ' '));
  const rules = [];
  function parse(start, end, mediaMin, mediaMax) {
    let i = start;
    while (i < end) {
      const open = text.indexOf('{', i);
      if (open < 0 || open >= end) break;
      const selector = text.slice(i, open).trim();
      let depth = 1;
      let j = open + 1;
      while (j < end && depth > 0) {
        if (text[j] === '{') depth++;
        else if (text[j] === '}') depth--;
        j++;
      }
      const bodyStart = open + 1;
      const bodyEnd = j - 1;
      if (/^@media\b/.test(selector)) {
        const min = selector.match(/min-width\s*:\s*(\d+(?:\.\d+)?)px/);
        const max = selector.match(/max-width\s*:\s*(\d+(?:\.\d+)?)px/);
        parse(bodyStart, bodyEnd,
          min ? Math.max(mediaMin, Number(min[1])) : mediaMin,
          max ? Math.min(mediaMax, Number(max[1])) : mediaMax);
      } else if (/^@(supports|layer|container|scope)\b/.test(selector)) {
        parse(bodyStart, bodyEnd, mediaMin, mediaMax);
      } else if (!selector.startsWith('@')) {
        const decls = [];
        let d = bodyStart;
        for (const part of text.slice(bodyStart, bodyEnd).split(';')) {
          const colon = part.indexOf(':');
          if (colon > 0) {
            decls.push({
              prop: part.slice(0, colon).trim().toLowerCase(),
              value: part.slice(colon + 1).trim(),
              index: d + (part.length - part.trimStart().length),
            });
          }
          d += part.length + 1;
        }
        if (selector) rules.push({ selector, decls, mediaMin, mediaMax, index: i + (text.slice(i, open).length - text.slice(i, open).trimStart().length) });
      }
      i = j;
    }
  }
  parse(0, text.length, 0, Infinity);
  return rules;
}
// Inline <style> blocks in HTML/Astro files get the same CSS treatment.
function styleBlocks(file) {
  const out = [];
  for (const m of file.text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) {
    out.push({ ...file, text: m[1], offset: m.index + m[0].indexOf(m[1]) });
  }
  return out;
}
const cssSources = [
  ...cssFiles.map((f) => ({ file: f, rules: cssRules(f), offset: 0 })),
  ...files.flatMap((f) => styleBlocks(f).map((b) => ({ file: f, rules: cssRules(b), offset: b.offset }))),
];

// Project-shaped target (same entry evidence as check-contracts theme law).
const ENTRY = /(^|\/)(index\.html|app\.html)$|(^|\/)App\.(tsx|jsx|vue|svelte)$|(^|\/)app\/_layout\.(tsx|jsx)$|(^|\/)app\/layout\.(tsx|jsx)$|(^|\/)__root\.(tsx|jsx)$|(^|\/)\+layout\.svelte$|(^|\/)layouts\/[^/]+\.astro$|(^|\/)app\.component\.ts$/;
const entryFiles = files.filter((f) => ENTRY.test(posix(f)));
const briefName = ['design-brief.json', 'enhance-brief.json'].find((n) => existsSync(join(root, n)));
let brief = null;
if (briefName) {
  try { brief = JSON.parse(readFileSync(join(root, briefName), 'utf8')); } catch { /* validator owns parse errors */ }
}
const projectShaped = entryFiles.length > 0 || (brief !== null && files.length > 0);
// Expo native target: no viewport meta / clamp() law; device matrix instead
// (stacks/09-react-native-expo/DEVICE-MATRIX.md). Fixed-width + touch rules
// on classes still apply.
const briefStack = typeof brief?.stack === 'string' ? brief.stack.toLowerCase() : '';
let pkgExpo = false;
try {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  pkgExpo = Boolean(pkg.dependencies?.expo || pkg.dependencies?.['expo-router']);
} catch { /* no package.json in target */ }
const isExpo = ['expo', 'react-native', 'react-native-expo'].includes(briefStack) || pkgExpo;
const anchor = entryFiles[0] || files[0] || cssFiles[0] || { rel: '.', text: '', allow: new Map() };

// Project-wide guards ---------------------------------------------------------
const allSourceText = files.map((f) => f.text).join('\n');
const overflowGuarded = cssSources.some(({ rules }) => rules.some((r) =>
  /(^|[\s,])(html|body|:root)\b/.test(r.selector)
  && r.decls.some((d) => d.prop === 'overflow-x' && /^(clip|hidden)\b/.test(d.value))))
  || /\boverflow-x-(clip|hidden)\b/.test(allSourceText);
const globalImgReset = cssSources.some(({ rules }) => rules.some((r) =>
  /(^|[\s,>+~])img\b/.test(r.selector)
  && r.decls.some((d) => d.prop === 'max-width' && d.value.replace(/\s/g, '') === '100%')));

// --- viewport meta ------------------------------------------------------------
{
  const htmlEntries = files.filter((f) => /\.(html?|astro|vue|svelte)$/i.test(f.path) && /<html[\s>]/i.test(f.text));
  for (const f of htmlEntries) {
    const meta = f.text.match(/<meta[^>]*name\s*=\s*["']viewport["'][^>]*>/i);
    if (!meta) {
      report(f, 'viewport-meta-missing', f.text.search(/<html[\s>]/i),
        'HTML entry has no viewport meta — phones will render a ~980px layout scaled down and no responsive rule can work; add <meta name="viewport" content="width=device-width, initial-scale=1">');
      continue;
    }
    const content = (meta[0].match(/content\s*=\s*["']([^"']*)["']/i)?.[1] || '').toLowerCase();
    if (!/width\s*=\s*device-width/.test(content)) {
      report(f, 'viewport-meta-missing', f.text.indexOf(meta[0]),
        `viewport meta content "${content}" lacks width=device-width — the layout width will not match the device; use content="width=device-width, initial-scale=1"`);
    }
    const maxScale = content.match(/maximum-scale\s*=\s*([\d.]+)/);
    if (/user-scalable\s*=\s*(no|0)/.test(content) || (maxScale && Number(maxScale[1]) < 2)) {
      report(f, 'viewport-zoom-disabled', f.text.indexOf(meta[0]),
        'viewport meta disables pinch zoom (user-scalable=no / maximum-scale < 2) — zoom is an accessibility requirement; remove it');
    }
  }
  if (projectShaped && !htmlEntries.length && !isExpo) {
    const declared = /export\s+const\s+viewport\b|generateViewport|viewport\s*:\s*\{[^}]*width/.test(allSourceText);
    if (!declared) {
      report(anchor, 'viewport-meta-unverified', 0,
        'no HTML entry in target and no explicit viewport export found — framework default assumed; declare it (Next: export const viewport = { width: "device-width", initialScale: 1 }) or run check-responsive at the project root', 'warn');
    }
  }
}

// --- fixed width / vw trap / fixed height / display type (Tailwind classes) --
const SCROLL_WINDOW = 800;
// Scroll-wrapper evidence: overflow utility in the preceding window, an
// explicit data-table-scroll marker anywhere before (author assertion for
// wrappers whose table body outgrows the window), or a wrapper class
// whose same-file CSS rule sets overflow-x:auto/scroll (vanilla twins:
// .scroll/.scroll-x/.table-scroll { overflow-x:auto }).
let _scrollClasses = null;
const scrollClasses = () => {
  if (_scrollClasses) return _scrollClasses;
  const names = new Set();
  // Same-file <style> (vanilla twins) and sibling stylesheets (starters:
  // .table-wrap in components.css wraps the table in index.html).
  for (const f of allFiles) {
    for (const m of f.text.matchAll(/\.([a-zA-Z][\w-]*)\s*\{[^}]*overflow-x\s*:\s*(auto|scroll)/g)) names.add(m[1]);
  }
  _scrollClasses = names;
  return names;
};
const inScrollContainer = (file, index) => {
  const before = file.text.slice(0, index);
  if (/data-table-scroll/.test(before)) return true;
  const windowText = before.slice(-SCROLL_WINDOW);
  if (/overflow-x-auto|overflow-auto/.test(windowText)) return true;
  for (const name of scrollClasses()) {
    if (new RegExp(`class(Name)?=["'][^"']*\\b${name}\\b`).test(windowText)) return true;
  }
  return false;
};

for (const f of files) {
  for (const attr of classAttrs(f)) {
    const guarded = attr.tokens.some((t) => {
      const { utility } = splitToken(t);
      return utility === 'max-w-full' || utility === 'max-w-[100%]';
    });
    for (const token of attr.tokens) {
      const { variants, utility } = splitToken(token);
      const minW = tokenMinWidth(variants);
      const at = f.text.indexOf(token, attr.index);

      // vw trap
      if (/^(min-)?w-(screen|\[100[ds]?vw\])$/.test(utility)) {
        report(f, 'vw-overflow-trap', at,
          overflowGuarded
            ? `"${token}" is 100vw (includes the scrollbar) — guarded by overflow-x clip/hidden here, but w-full inside the clip shell is the honest width`
            : `"${token}" is 100vw, which includes the scrollbar width, so the page overflows horizontally; use w-full (full-bleed: w-full inside an overflow-x-clip shell)`,
          overflowGuarded ? 'warn' : 'fail');
        continue;
      }
      // fixed width
      const wm = utility.match(/^(min-)?w-(.+)$/);
      if (wm && !/^(full|auto|screen|svw|dvw|lvw|fit|min|max|px|0|\d+\/\d+)$/.test(wm[2])) {
        const px = sizePx(wm[2]);
        if (px !== null && px > 320 && !guarded && !inScrollContainer(f, attr.index)) {
          if (minW >= px) { /* only applies where it fits */ }
          else if (minW > 0) {
            report(f, 'fixed-width-overflow', at,
              `"${token}" fixes width at ${Math.round(px)}px from the ${minW}px breakpoint up — it overflows every viewport between ${minW}px and ${Math.round(px)}px; use w-full with max-w-[${Math.round(px)}px] so it can shrink`);
          } else if (px > 390) {
            report(f, 'fixed-width-overflow', at,
              `"${token}" fixes width at ${Math.round(px)}px with no max-w-full guard — it cannot reflow at 320/390px; use w-full + max-w-[${Math.round(px)}px] (or min(${Math.round(px)}px,100%))`);
          } else {
            report(f, 'fixed-width-overflow', at,
              `"${token}" fixes width at ${Math.round(px)}px — fits 390px bare but breaks the 320px matrix width once page padding lands; add max-w-full`, 'warn');
          }
        }
        continue;
      }
      // fixed height
      const hm = utility.match(/^(min-)?h-(.+)$/);
      if (hm) {
        if (/^\[100vh\]$/.test(hm[2])) {
          report(f, 'vh-height', at,
            `"${token}" is 100vh — mobile browser chrome clips it; use h-dvh / min-h-dvh`, 'warn');
        }
        const px = sizePx(hm[2]);
        const heightGuarded = attr.tokens.some((t) => /^(max-h-|h-\[(min|clamp)\()/.test(splitToken(t).utility));
        if (px !== null && px >= 560 && !heightGuarded) {
          let severity = hm[1] ? 'warn' : (px >= 900 ? 'fail' : 'warn');
          if (hm[1] && px < 720) severity = null;
          if (severity && minW >= 768) severity = severity === 'fail' ? 'warn' : null;
          if (severity) {
            report(f, 'fixed-height', at,
              `"${token}" fixes ${hm[1] ? 'min-' : ''}height at ${Math.round(px)}px with no min()/clamp()/max-height guard — small/short screens clip or strand content; use min-h-[min(${Math.round(px)}px,100dvh)] or a clamp() token`, severity);
          }
        }
        continue;
      }
      // fixed display type
      const tm = utility.match(/^text-\[(\d+(?:\.\d+)?)px\]$/);
      if ((tm && Number(tm[1]) >= 40 && minW === 0)
        || (/^text-(6xl|7xl|8xl|9xl)$/.test(utility) && minW === 0)) {
        report(f, 'fixed-display-type', at,
          `"${token}" sets display type at full size from 320px up — long names and small phones clip; start smaller (text-4xl sm:${utility}) or use the fluid --text-display clamp tokens`, 'warn');
      }
    }
  }
  // Inline style widths only: style="width:1200px" / style={{ width: 1200 }}
  // / Svelte style:width="1200px". Dimension attributes (width="1200" on an
  // img) and media queries (matchMedia "(min-width: 768px)") are NOT inline
  // fixed widths — scanning bare width:/min-width: text false-positives both.
  const styleChunks = [];
  for (const m of f.text.matchAll(/\b:?style\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\{([\s\S]*?)\}\})/g)) {
    styleChunks.push({ text: m[1] ?? m[2] ?? m[3] ?? '', index: m.index });
  }
  for (const chunk of styleChunks) {
    for (const m of chunk.text.matchAll(/\b(width|minWidth|min-width)\s*:\s*["']?\s*(\d+(?:\.\d+)?)(px)?\b/g)) {
      const px = Number(m[2]);
      if (px <= 390) continue;
      if (/max-?[Ww]idth\s*:\s*["']?\s*100%/.test(chunk.text)) continue;
      if (inScrollContainer(f, chunk.index)) continue;
      report(f, 'fixed-width-overflow', chunk.index,
        `inline style ${m[1]} fixes width at ${Math.round(px)}px with no max-width:100% guard — it cannot reflow at 320/390px; use width:100% + max-width:${Math.round(px)}px`);
    }
  }
  for (const m of f.text.matchAll(/\bstyle:(?:min-)?width\s*=\s*["'](\d+(?:\.\d+)?)px["']/g)) {
    const px = Number(m[1]);
    if (px <= 390 || inScrollContainer(f, m.index)) continue;
    report(f, 'fixed-width-overflow', m.index,
      `inline style width fixes width at ${Math.round(px)}px with no max-width:100% guard — it cannot reflow at 320/390px; use width:100% + max-width:${Math.round(px)}px`);
  }
}

// --- CSS declarations ---------------------------------------------------------
for (const { file, rules, offset } of cssSources) {
  for (const rule of rules) {
    const decl = (prop) => rule.decls.find((d) => d.prop === prop);
    const maxWidthGuard = (() => {
      const mw = decl('max-width');
      return mw && /^(100%|min\(|clamp\()/.test(mw.value.replace(/\s/g, ''));
    })();
    for (const d of rule.decls) {
      const at = offset + d.index;
      const pxValue = d.value.match(/^(\d+(?:\.\d+)?)px(?:\s*!important)?$/);
      if ((d.prop === 'width' || d.prop === 'min-width') && pxValue) {
        const px = Number(pxValue[1]);
        if (px > 320 && !maxWidthGuard) {
          if (rule.mediaMin >= px) { /* only where it fits */ }
          else if (rule.mediaMin > 0) {
            report(file, 'fixed-width-overflow', at,
              `"${rule.selector}" sets ${d.prop}:${Math.round(px)}px inside @media (min-width:${rule.mediaMin}px) — it overflows viewports between ${rule.mediaMin}px and ${Math.round(px)}px; use width:100% + max-width:${Math.round(px)}px`);
          } else if (px > 390) {
            report(file, 'fixed-width-overflow', at,
              `"${rule.selector}" sets ${d.prop}:${Math.round(px)}px with no max-width:100% guard — it cannot reflow at 320/390px; use width:100% + max-width:${Math.round(px)}px`);
          } else {
            report(file, 'fixed-width-overflow', at,
              `"${rule.selector}" sets ${d.prop}:${Math.round(px)}px — breaks the 320px matrix width once padding lands; add max-width:100%`, 'warn');
          }
        }
      }
      if ((d.prop === 'width' || d.prop === 'min-width') && /^100[ds]?vw\b/.test(d.value)) {
        report(file, 'vw-overflow-trap', at,
          overflowGuarded
            ? `"${rule.selector}" is width:100vw (includes the scrollbar) — guarded by overflow-x clip/hidden here, but width:100% is the honest width`
            : `"${rule.selector}" is width:100vw, which includes the scrollbar width, so the page overflows horizontally; use width:100%`,
          overflowGuarded ? 'warn' : 'fail');
      }
      if ((d.prop === 'height' || d.prop === 'min-height') && pxValue) {
        const px = Number(pxValue[1]);
        const mh = decl('max-height');
        const guarded = mh && /(%|dvh|svh|clamp\(|min\()/.test(mh.value);
        if (px >= 560 && !guarded) {
          let severity = d.prop === 'min-height' ? 'warn' : (px >= 900 ? 'fail' : 'warn');
          if (d.prop === 'min-height' && px < 720) severity = null;
          if (severity && rule.mediaMin >= 768) severity = severity === 'fail' ? 'warn' : null;
          if (severity) {
            report(file, 'fixed-height', at,
              `"${rule.selector}" fixes ${d.prop} at ${Math.round(px)}px with no min()/clamp()/max-height guard — small/short screens clip or strand content; use min-height:min(${Math.round(px)}px,100dvh) or a clamp() token`, severity);
          }
        }
      }
      if (d.prop === 'height' && /^100vh\b/.test(d.value)) {
        report(file, 'vh-height', at,
          `"${rule.selector}" is height:100vh — mobile browser chrome clips it; use 100dvh`, 'warn');
      }
      if (d.prop === 'font-size' && pxValue && Number(pxValue[1]) >= 40 && rule.mediaMin < 768) {
        report(file, 'fixed-display-type', at,
          `"${rule.selector}" sets font-size:${Math.round(Number(pxValue[1]))}px from small screens up — display type must be fluid; use clamp() (the --text-display tokens) or step it inside @media`, 'warn');
      }
      if (d.prop === 'grid-template-columns' && !/minmax\(|fr\b/.test(d.value)) {
        const tracks = [...d.value.matchAll(/(\d+(?:\.\d+)?)px/g)].map((m) => Number(m[1]));
        if (tracks.some((t) => t > 480)) {
          report(file, 'grid-fixed-tracks', at,
            `"${rule.selector}" grid-template-columns uses fixed px tracks (${d.value}) with no minmax()/fr — the grid cannot reflow; use repeat(auto-fit,minmax(min(320px,100%),1fr)) or fr tracks`, 'warn');
        }
      }
      if (d.prop === 'overflow-x' && /^hidden\b/.test(d.value)
        && /(^|[\s,])(html|body|:root)\b/.test(rule.selector)) {
        report(file, 'overflow-x-mask', at,
          `"${rule.selector}" masks horizontal overflow with overflow-x:hidden — that hides overflow bugs and can break position:sticky; fix the overflowing element and guard the shell with overflow-x:clip`, 'warn');
      }
    }
    // hover-only disclosure in CSS
    if (/:hover\b/.test(rule.selector)
      && rule.decls.some((d) => (d.prop === 'opacity' && d.value === '1')
        || (d.prop === 'visibility' && d.value === 'visible')
        || (d.prop === 'display' && /^(block|flex|grid)$/.test(d.value)))) {
      const focusTwin = rules.some((r) => /:focus(-within|-visible)?\b/.test(r.selector));
      if (!focusTwin) {
        report(file, 'hover-only-disclosure', offset + rule.index,
          `"${rule.selector}" reveals content on :hover with no :focus-within/:focus twin in this stylesheet — touch and keyboard users cannot reach it; add the focus twin and a click/tap path`);
      }
    }
    // theme toggle hidden in CSS
    if (/\[data-theme-toggle\]/.test(rule.selector)
      && rule.decls.some((d) => d.prop === 'display' && /^none\b/.test(d.value))
      && rule.mediaMin < 768) {
      report(file, 'theme-toggle-hidden-mobile', offset + rule.index,
        `"${rule.selector}" sets the theme toggle display:none ${rule.mediaMax !== Infinity ? `below ${rule.mediaMax}px` : 'unconditionally'} — the toggle must be reachable at 320/390px; keep it in the mobile shell/header`);
    }
    // tiny button height in CSS
    if (/(^|[\s,>+~])(button|\.btn)\b/.test(rule.selector)) {
      const h = decl('height') || decl('min-height');
      const px = h?.value.match(/^(\d+(?:\.\d+)?)px$/);
      if (px && rule.mediaMin < 768) {
        const v = Number(px[1]);
        if (v < 36) report(file, 'touch-target-small', offset + h.index,
          `"${rule.selector}" height ${Math.round(v)}px is below the 36px floor (law: >=44px touch targets) — raise to min-height:44px on touch widths`);
        else if (v < 44) report(file, 'touch-target-small', offset + h.index,
          `"${rule.selector}" height ${Math.round(v)}px is under the 44px touch-target law — raise to min-height:44px on touch widths (h-11 comfortable)`, 'warn');
      }
    }
  }
}

// --- media fluidity -----------------------------------------------------------
for (const f of files) {
  for (const tag of scanTags(f, ['img', 'video', 'iframe'])) {
    const tokens = attrClass(tag);
    const utils = tokens.map((t) => splitToken(t).utility);
    const small = utils.some((u) => {
      const m = u.match(/^(size|w|h)-(.+)$/);
      if (!m) return false;
      const px = sizePx(m[2]);
      return px !== null && px <= 64;
    });
    const fluid = utils.some((u) => ['max-w-full', 'w-full', 'h-auto'].includes(u)
      || u.startsWith('aspect-') || u === 'object-cover' || u === 'object-contain')
      || (/\bwidth\s*=/.test(tag.attrs) && /\bheight\s*=/.test(tag.attrs))
      || (tag.name === 'img' && globalImgReset)
      || (utils.includes('absolute') && utils.includes('inset-0'));
    if (fluid || small) continue;
    const widthAttr = tag.attrs.match(/\bwidth\s*=\s*["'{]?\s*(\d+)/);
    if (widthAttr && Number(widthAttr[1]) > 390) {
      report(f, 'img-not-fluid', tag.index,
        `<${tag.name}> fixed at width=${widthAttr[1]} with no max-w-full/aspect guard — it overflows 320/390px; add class="h-auto max-w-full" and width/height or aspect-* to reserve space`);
    } else {
      report(f, 'img-not-fluid', tag.index,
        `<${tag.name}> has no fluid evidence (max-w-full / w-full / h-auto / aspect-* / width+height) — media must shrink with its container and reserve aspect space (CLS); add class="h-auto max-w-full" plus aspect-* or dimensions`, 'warn');
    }
  }
}

// --- tables scroll-or-stack -----------------------------------------------------
for (const f of files) {
  if (/components\/ui\/table\./.test(posix(f))) continue; // the primitive itself
  for (const tag of scanTags(f, ['table'])) {
    const tokens = attrClass(tag).map((t) => splitToken(t).utility);
    const stacks = tokens.includes('block') || /data-responsive-table/.test(tag.attrs);
    if (stacks || inScrollContainer(f, tag.index)) continue;
    report(f, 'table-not-responsive', tag.index,
      'raw <table> with no overflow-x-auto wrapper or stack pattern — data must scroll-or-stack at 320/390px; wrap it (overflow-x-auto, table min-w-*) or stack rows (block md:table), hiding secondary columns (hidden md:table-cell). The Table/DataTable primitives already wrap');
  }
}

// --- hover-only disclosure (classes) --------------------------------------------
for (const f of files) {
  const clickPath = /\bonClick\s*=|@click|onclick\s*=|on:click|addEventListener\(\s*['"]click['"]/.test(f.text)
    && /aria-expanded/.test(f.text);
  for (const attr of classAttrs(f)) {
    const utils = attr.tokens.map((t) => splitToken(t));
    const reveals = utils.some(({ variants, utility }) =>
      variants.some((v) => v === 'group-hover' || v === 'hover')
      && /^(opacity-100|visible|block|flex|grid|pointer-events-auto|max-h-(full|\[|screen))/.test(utility));
    if (!reveals) continue;
    const hiddenBase = utils.some(({ variants, utility }) => variants.length === 0
      && /^(opacity-0|invisible|hidden|pointer-events-none|max-h-0)$/.test(utility));
    if (!hiddenBase) continue;
    const focusTwin = utils.some(({ variants }) =>
      variants.some((v) => ['group-focus-within', 'group-focus-visible', 'group-focus', 'focus-within', 'focus-visible', 'focus'].includes(v)));
    if (focusTwin || clickPath) continue;
    // Decorative aria-hidden reveal (spotlight/glow overlay) discloses no
    // content — exempt. The owning tag is the last '<' before the class attr.
    const ownerStart = f.text.lastIndexOf('<', attr.index);
    if (ownerStart >= 0 && attr.index - ownerStart < 300
      && /aria-hidden/.test(f.text.slice(ownerStart, attr.index))) continue;
    report(f, 'hover-only-disclosure', attr.index,
      'content is hidden until hover (group-hover/hover reveal from a hidden base) with no focus-within/focus-visible twin and no click path (handler + aria-expanded) — touch and keyboard users cannot reach it; add group-focus-within: twins and a tap/click toggle');
  }
}

// --- touch targets (classes) ------------------------------------------------------
for (const f of files) {
  for (const tag of scanTags(f, ['button', 'a', 'input', 'select', 'textarea', '[A-Z][A-Za-z]*'])) {
    const interactive = ['button', 'a', 'input', 'select', 'textarea'].includes(tag.name)
      || /role\s*=\s*["']button["']/.test(tag.attrs)
      || /data-theme-toggle/.test(tag.attrs)
      || /\bonClick\s*=/.test(tag.attrs);
    if (!interactive) continue;
    if (tag.name === 'input' && /type\s*=\s*["'](checkbox|radio|hidden|range)["']/.test(tag.attrs)) continue;
    const tokens = attrClass(tag);
    if (tokens.some((t) => splitToken(t).utility === 'sr-only')) continue;
    let height = null;
    let width = null;
    for (const token of tokens) {
      const { variants, utility } = splitToken(token);
      if (tokenMinWidth(variants) >= 768) continue; // desktop-only size; base governs touch
      const m = utility.match(/^(min-h|min-w|size|h|w)-(.+)$/);
      if (!m) continue;
      const px = sizePx(m[2]);
      if (px === null || px === 0) continue; // min-w-0/min-h-0 is the truncate pairing, not a size
      if (m[1] === 'h' || m[1] === 'min-h' || m[1] === 'size') height = height === null ? px : Math.max(height, px);
      if (m[1] === 'w' || m[1] === 'min-w' || m[1] === 'size') width = width === null ? px : Math.max(width, px);
    }
    const dims = [['height', height], ['width', width]].filter(([, v]) => v !== null);
    for (const [dim, px] of dims) {
      if (px < 36) {
        report(f, 'touch-target-small', tag.index,
          `<${tag.name}> ${dim} is ${Math.round(px)}px — below the 36px floor (law: >=44px touch targets at mobile widths); use h-11/min-h-11 (44px) and keep icon buttons size-11`);
      } else if (px < 44) {
        report(f, 'touch-target-small', tag.index,
          `<${tag.name}> ${dim} is ${Math.round(px)}px — under the 44px touch-target law; use h-11/min-h-11 on touch widths (desktop may step down at md:)`, 'warn');
      }
    }
  }
}

// --- mobile nav pattern ------------------------------------------------------------
if (projectShaped) {
  const hiddenNavFiles = files.filter((f) => /<nav[\s>]|role\s*=\s*["']navigation["']/.test(f.text)
    && classAttrs(f).some((a) => {
      const utils = a.tokens.map((t) => splitToken(t));
      return utils.some(({ variants, utility }) => variants.length === 0 && utility === 'hidden')
        && utils.some(({ variants, utility }) => variants.some((v) => v === 'md' || v === 'lg')
          && /^(flex|block|grid)$/.test(utility));
    }));
  const mobilePattern = /data-mobile-nav|aria-label\s*=\s*["'][^"']*[Mm]enu|<Sheet[\s>]|<Drawer[\s>]|data-nav-toggle/.test(allSourceText)
    || files.some((f) => scanTags(f, ['button']).some((t) =>
      attrClass(t).some((tok) => /^(md|lg):(hidden)$/.test(tok))))
    || /<details[\s>]/.test(allSourceText)
    || files.some((f) => /<nav[\s>]/.test(f.text)
      && classAttrs(f).some((a) => a.tokens.includes('fixed') && a.tokens.some((t) => t.startsWith('bottom-'))));
  if (hiddenNavFiles.length && !mobilePattern) {
    report(hiddenNavFiles[0], 'mobile-nav-missing', hiddenNavFiles[0].text.search(/<nav[\s>]/),
      'nav links are hidden on mobile (hidden md:flex pattern) and no mobile nav pattern exists in the project (menu button + Sheet/Drawer, details disclosure, bottom nav, or wrapping links) — mobile users get no navigation; add the pattern and record it as brief responsive.nav_pattern');
  }
}

// --- theme toggle reachable on mobile (markup) ---------------------------------------
for (const f of files) {
  for (const tag of scanTags(f, ['button', 'a', '[A-Z][A-Za-z]*', 'div', 'span'])) {
    if (!/data-theme-toggle(?![-\w])/.test(tag.attrs)) continue;
    const utils = attrClass(tag).map((t) => splitToken(t));
    const baseHidden = utils.some(({ variants, utility }) => variants.length === 0
      && (utility === 'hidden' || utility === 'invisible'));
    if (!baseHidden) continue;
    const restoredSmall = utils.some(({ variants, utility }) =>
      /^(block|flex|grid|inline-flex|visible)$/.test(utility)
      && variants.some((v) => v.startsWith('min-[') && Number(v.match(/min-\[(\d+)px\]/)?.[1] || 9999) <= 390));
    if (restoredSmall) continue;
    report(f, 'theme-toggle-hidden-mobile', tag.index,
      'theme toggle is hidden at mobile widths (base hidden/invisible, restored only at sm: or above) — the toggle must be reachable at 320/390px; keep it visible in the mobile header/shell, outside the desktop-only nav');
  }
}

// --- parallax / pinning guards ---------------------------------------------------------
function importersOf(file) {
  const base = basename(file.path).replace(/\.[^.]+$/, '');
  return files.filter((other) => other !== file
    && dirname(other.path) === dirname(file.path)
    && new RegExp(`from\\s+['"][^'"]*/${base}(\\.[a-z]+)?['"]|import\\(\\s*['"][^'"]*/${base}(\\.[a-z]+)?['"]`).test(other.text));
}
for (const f of files) {
  const trigger = f.text.search(/\bpin\s*:\s*true|data-parallax|data-pinned|<Parallax[\s>]/);
  if (trigger < 0) continue;
  const scope = [f, ...importersOf(f)].map((x) => x.text).join('\n');
  const smallGuard = /matchMedia\s*\([^)]*(min-width|hover\s*:\s*hover|pointer\s*:\s*fine)|gsap\.matchMedia|ScrollTrigger\.matchMedia|innerWidth\s*[<>]=?\s*\d+/.test(scope);
  const reducedGuard = /prefers-reduced-motion|useReducedMotion|reducedMotion|motion-reduce:/.test(scope);
  if (smallGuard && reducedGuard) continue;
  const missing = [!smallGuard && 'small-screen/touch guard (matchMedia "(min-width: 768px)" or "(hover: hover) and (pointer: fine)")',
    !reducedGuard && 'reduced-motion guard (prefers-reduced-motion / useReducedMotion)'].filter(Boolean);
  report(f, 'parallax-unguarded', trigger,
    `parallax/pinning without ${missing.join(' and ')} — pinning/parallax must be reduced or off on small/touch screens and under reduced motion; gate it with gsap.matchMedia() and serve the static layout otherwise`);
}

// --- fluid type presence + overflow mask (classes) ---------------------------------------
if (projectShaped && !isExpo) {
  const hasClamp = allFiles.some((f) => /clamp\(/.test(f.text));
  if (!hasClamp) {
    report(anchor, 'fluid-type-missing', 0,
      'no clamp() anywhere in the target — type and section spacing must be fluid (tokens.css --text-*/--space-* clamp scale), not stepped fixed sizes; if tokens.css lives outside this target, run check-responsive at the project root', 'warn');
  }
  for (const f of entryFiles) {
    if (/\boverflow-x-hidden\b/.test(f.text)) {
      report(f, 'overflow-x-mask', f.text.indexOf('overflow-x-hidden'),
        'shell masks horizontal overflow with overflow-x-hidden — that hides overflow bugs and can break position:sticky; fix the overflowing element and guard with overflow-x-clip', 'warn');
    }
  }
}

// --- brief responsive block ---------------------------------------------------------------
if (briefName && brief) {
  const briefFile = { rel: briefName, text: readFileSync(join(root, briefName), 'utf8'), allow: new Map() };
  const r = brief.responsive;
  if (!r || typeof r !== 'object') {
    report(briefFile, 'responsive-brief-missing', 0,
      'brief has no responsive{breakpoints_checked, nav_pattern, touch_targets, motion_small_screen, data_rule, rationale} block — responsiveness is a committed axis like theme/composition (docs/RESPONSIVE-LAW.md); the brief validator enforces it under --strict once wired', 'warn');
  } else {
    const bad = (field, message) => report(briefFile, 'responsive-brief-invalid',
      Math.max(0, briefFile.text.indexOf('"responsive"')), `brief responsive.${field}: ${message}`);
    const required = isExpo ? [320, 390, 768] : [320, 390, 768, 1024, 1440, 2560];
    const checked = Array.isArray(r.breakpoints_checked)
      ? r.breakpoints_checked.map((v) => Number(String(v).replace(/px$/, ''))) : [];
    const missingBp = required.filter((bp) => !checked.includes(bp));
    if (missingBp.length) bad('breakpoints_checked', `must include the full matrix ${required.join('/')} (missing ${missingBp.join(', ')}) — reflow is checked at every width, wide geometry at 2560`);
    const enums = {
      nav_pattern: ['bottom-nav', 'hamburger-sheet', 'hamburger-drawer', 'details-disclosure', 'wrap-links', 'sidebar-collapse', 'none-single-page', 'native-stack', 'bottom-tabs'],
      motion_small_screen: ['off', 'reduced', 'static-poster', 'none-no-motion'],
      data_rule: ['scroll', 'stack', 'scroll-or-stack', 'hide-secondary-columns', 'none-no-data'],
    };
    for (const [field, allowed] of Object.entries(enums)) {
      if (!allowed.includes(r[field])) bad(field, `"${r[field]}" is not one of ${allowed.join('|')}`);
    }
    const touch = Number(String(r.touch_targets ?? '').replace(/px$/, ''));
    if (!(touch >= 44)) bad('touch_targets', `"${r.touch_targets}" is under the 44px law — commit touch_targets >= 44`);
    if (typeof r.rationale !== 'string' || r.rationale.trim().length < 12) {
      bad('rationale', 'needs a real rationale (>=12 chars) naming how this surface reflows — never a silent default');
    }
    if (r.nav_pattern === 'none-single-page' && (typeof r.rationale !== 'string' || r.rationale.trim().length < 24)) {
      bad('nav_pattern', '"none-single-page" needs the rationale to say why no nav pattern is required (>=24 chars)');
    }
  }
}

// --- report ---------------------------------------------------------------------------------
violations.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
warnings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
const ok = violations.length === 0;
if (json) {
  console.log(JSON.stringify({
    target: targets[0], ok, filesScanned: allFiles.length, violations, warnings,
  }, null, 2));
} else {
  for (const w of warnings) console.log(`WARN ${w.file}:${w.line}: ${w.rule}: ${w.message}`);
  for (const v of violations) console.log(`${v.file}:${v.line}: ${v.rule}: ${v.message}`);
  console.log(ok
    ? `check-responsive: PASS (${allFiles.length} files, ${warnings.length} warnings)`
    : `check-responsive: FAIL (${violations.length} violations, ${warnings.length} warnings, ${allFiles.length} files)`);
}
process.exit(ok ? 0 : 1);
