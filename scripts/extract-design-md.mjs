#!/usr/bin/env node
// extract-design-md.mjs — Frontend UI Harness v19: reference/code -> DESIGN.md draft.
//
// Adapted concept: google-labs-code/stitch-skills "extract-design-md"
// (Apache-2.0, https://github.com/google-labs-code/stitch-skills) — analyse an
// existing codebase/site and emit a DESIGN.md describing its design system.
// This implementation is standalone: Node stdlib only, NO Stitch MCP server,
// NO Google account, no network required for local mode. It is rewritten for
// the harness: output is a harness-format DESIGN.md *draft* + a
// tokens-direction.json (direction, not a copy), colours re-derived in OKLCH
// via scripts/lib/color.mjs, primary contrast-solved, every value labelled
// with provenance + confidence. It never copies assets, images, logos or
// text content — only design signals (colour/font/radius/spacing values).
//
// Usage:
//   node scripts/extract-design-md.mjs --dir <project-dir> [--out <dir>]
//   node scripts/extract-design-md.mjs --url <https://…>   [--out <dir>]
//   node scripts/extract-design-md.mjs <dir-or-url>        [--out <dir>]
// Options: --out <dir> (default ./design-extract)  --max-files <n> (default 400)
// Outputs in --out: DESIGN.draft.md, tokens-direction.json (also summarised).
// Exit codes: 0 ok · 2 usage / missing input · 3 URL fetch failed (honest
// failure, nothing written) · 4 no design signals found (draft still written
// with UNKNOWNs so the gap is visible, never invented).

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, extname, relative, resolve } from 'node:path';
import { parseOklch, formatOklch, hexToOklch, rgbToOklch, contrastRatio, solveLightness, deltaEOK } from './lib/color.mjs';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d; };
const positional = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const OUT = opt('out', 'design-extract');
const MAX_FILES = Math.max(1, parseInt(opt('max-files', '400'), 10) || 400);
const input = opt('dir', null) || opt('url', null) || positional[0] || null;

if (!input || args.includes('--help') || args.includes('-h')) {
  console.error('Usage: node scripts/extract-design-md.mjs --dir <project-dir>|--url <https://…> [--out <dir>] [--max-files <n>]');
  process.exit(2);
}
const isUrl = /^https?:\/\//i.test(input);

// ---------- colour parsing (same shapes extract-brand.mjs accepts) ----------
function parseCssColor(s) {
  if (!s) return null;
  s = String(s).trim().toLowerCase();
  if (s.startsWith('#')) return hexToOklch(s);
  if (s.startsWith('oklch(')) return parseOklch(s);
  let m = s.match(/^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
  if (m) { const o = rgbToOklch(+m[1], +m[2], +m[3]); if (m[4] !== undefined) o.alpha = m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]); return o; }
  m = s.match(/^hsla?\(\s*([\d.]+)(?:deg)?[ ,]+([\d.]+)%[ ,]+([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
  if (m) {
    const h = (+m[1]) / 360, sat = +m[2] / 100, li = +m[3] / 100;
    const f = (n) => { const k = (n + h * 12) % 12; return li - sat * Math.min(li, 1 - li) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    const o = rgbToOklch(f(0) * 255, f(8) * 255, f(4) * 255);
    if (m[4] !== undefined) o.alpha = m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return o;
  }
  return null;
}

// ---------- signal collection ----------
const signals = {
  colors: new Map(),   // key -> {oklch, count, sources:Set, names:Set}
  fonts: new Map(),    // family -> {count, sources:Set, roles:Set}
  radii: new Map(),    // px -> {count, sources:Set}
  spacing: new Map(),  // px -> {count, sources:Set}
  customProps: new Map(), // --name -> {value, count, source}
  filesScanned: 0, bytesScanned: 0,
};
const bump = (map, key, init, source) => {
  if (!map.has(key)) map.set(key, init);
  const e = map.get(key); e.count++; if (source) e.sources.add(source); return e;
};

function scanText(text, source) {
  // Custom properties first: a named token (--primary: …) is high-confidence.
  for (const m of text.matchAll(/(--[a-zA-Z][\w-]*)\s*:\s*([^;}{]+)[;}]/g)) {
    const name = m[1], value = m[2].trim().slice(0, 80);
    const e = bump(signals.customProps, name, { value, count: 0, sources: new Set() }, source);
    e.value = value;
    const c = parseCssColor(value);
    if (c && (c.alpha === undefined || c.alpha > 0.05)) {
      const key = formatOklch({ ...c, alpha: undefined });
      const ce = bump(signals.colors, key, { oklch: { l: c.l, c: c.c, h: c.h }, count: 0, sources: new Set(), names: new Set() }, source);
      ce.names.add(name);
    }
    if (/radius/i.test(name)) {
      const rm = value.match(/^([\d.]+)(px|rem)$/);
      if (rm) bump(signals.radii, rm[2] === 'rem' ? Math.round(parseFloat(rm[1]) * 16) : Math.round(parseFloat(rm[1])), { count: 0, sources: new Set() }, source);
    }
  }
  for (const m of text.matchAll(/#[0-9a-fA-F]{3,8}\b|oklch\([^)]+\)|rgba?\([^)]+\)|hsla?\([^)]+\)/g)) {
    const c = parseCssColor(m[0]);
    if (!c || (c.alpha !== undefined && c.alpha <= 0.05)) continue;
    const key = formatOklch({ ...c, alpha: undefined });
    bump(signals.colors, key, { oklch: { l: c.l, c: c.c, h: c.h }, count: 0, sources: new Set(), names: new Set() }, source);
  }
  for (const m of text.matchAll(/font-family\s*:\s*([^;}{]+)/gi)) {
    const first = m[1].split(',')[0].trim().replace(/^['"]|['"]$/g, '');
    if (!first || /^(inherit|initial|unset|var\()/i.test(first)) continue;
    bump(signals.fonts, first, { count: 0, sources: new Set(), roles: new Set() }, source);
  }
  for (const m of text.matchAll(/--font-(sans|serif|mono|display|body|heading)\s*:\s*([^;}{]+)/gi)) {
    const first = m[2].split(',')[0].trim().replace(/^['"]|['"]$/g, '');
    if (!first || /^var\(/i.test(first)) continue;
    const e = bump(signals.fonts, first, { count: 0, sources: new Set(), roles: new Set() }, source);
    e.roles.add(m[1].toLowerCase());
  }
  for (const m of text.matchAll(/border-radius\s*:\s*([\d.]+)(px|rem)/gi)) {
    const px = m[2] === 'rem' ? Math.round(parseFloat(m[1]) * 16) : Math.round(parseFloat(m[1]));
    if (px >= 0 && px <= 999) bump(signals.radii, px, { count: 0, sources: new Set() }, source);
  }
  for (const m of text.matchAll(/(?:padding|margin|gap)(?:-[a-z]+)?\s*:\s*([\d.]+)(px|rem)/gi)) {
    const px = m[2] === 'rem' ? Math.round(parseFloat(m[1]) * 16) : Math.round(parseFloat(m[1]));
    if (px > 0 && px <= 256) bump(signals.spacing, px, { count: 0, sources: new Set() }, source);
  }
}

const SCAN_EXT = new Set(['.css', '.scss', '.sass', '.less', '.html', '.htm', '.tsx', '.jsx', '.ts', '.js', '.vue', '.svelte', '.json']);
const SKIP_DIR = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'out', 'coverage', 'vendor', '.verify-artifacts']);
function scanDir(dir) {
  const root = resolve(dir);
  if (!existsSync(root) || !statSync(root).isDirectory()) {
    console.error(`extract-design-md: not a directory: ${dir}`);
    process.exit(2);
  }
  const walk = (d) => {
    if (signals.filesScanned >= MAX_FILES) return;
    let entries;
    try { entries = readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)); }
    catch { return; }
    for (const e of entries) {
      if (signals.filesScanned >= MAX_FILES) return;
      const p = join(d, e.name);
      if (e.isDirectory()) { if (!SKIP_DIR.has(e.name)) walk(p); continue; }
      if (!e.isFile() || !SCAN_EXT.has(extname(e.name).toLowerCase())) continue;
      // tokens.json / theme json count; lockfiles and data json do not.
      if (extname(e.name) === '.json' && !/(token|theme|tailwind|design)/i.test(e.name)) continue;
      try {
        if (statSync(p).size > 2_000_000) continue;
        const text = readFileSync(p, 'utf8');
        signals.filesScanned++; signals.bytesScanned += text.length;
        scanText(text, relative(root, p));
      } catch { /* unreadable file: skip, never fatal */ }
    }
  };
  walk(root);
  return { kind: 'dir', source: dir };
}

async function scanUrl(url) {
  let html;
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'frontend-ui-harness/extract-design-md (design-signal extraction; no content copy)' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    html = await res.text();
  } catch (err) {
    console.error(`extract-design-md: URL fetch failed for ${url}: ${err.message}. Nothing written — use --dir on a local checkout, or reference mode's image path (core/references/reference-mode-and-design-extraction.md).`);
    process.exit(3);
  }
  signals.filesScanned++; signals.bytesScanned += html.length;
  scanText(html, url);
  // Best-effort same-origin stylesheets (cap 8). Cross-origin / blocked CSS
  // is reported as a gap, not silently treated as "no styles".
  const gaps = [];
  const hrefs = [...html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]*>/gi)]
    .map((m) => (m[0].match(/href=["']([^"']+)["']/i) || [])[1]).filter(Boolean).slice(0, 8);
  for (const href of hrefs) {
    try {
      const cssUrl = new URL(href, url);
      if (cssUrl.origin !== new URL(url).origin) { gaps.push(`cross-origin stylesheet not fetched: ${cssUrl.origin}`); continue; }
      const res = await fetch(cssUrl, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const css = await res.text();
      signals.filesScanned++; signals.bytesScanned += css.length;
      scanText(css, cssUrl.pathname);
    } catch (err) { gaps.push(`stylesheet fetch failed (${href}): ${err.message}`); }
  }
  if (/<(form|input)[^>]+(password|login|sign-in)/i.test(html)) gaps.push('page looks like a login wall — extracted signals may be the sign-in screen, not the product');
  return { kind: 'url', source: url, gaps };
}

// ---------- derivation (direction, not copy) ----------
const confidence = (e, named) => (named || e.count >= 8 ? 'high' : e.count >= 3 ? 'medium' : 'low');

function derive(meta) {
  // Merge near-identical colours (ΔE < 0.02, same rule as extract-brand).
  const merged = [];
  for (const e of [...signals.colors.values()].sort((a, b) => b.count - a.count)) {
    const hit = merged.find((o) => deltaEOK(o.oklch, e.oklch) < 0.02);
    if (hit) { hit.count += e.count; e.sources.forEach((s) => hit.sources.add(s)); e.names.forEach((n) => hit.names.add(n)); }
    else merged.push({ oklch: e.oklch, count: e.count, sources: new Set(e.sources), names: new Set(e.names) });
  }
  const chromatic = merged.filter((e) => e.oklch.c >= 0.03);
  const neutrals = merged.filter((e) => e.oklch.c < 0.03);
  // Primary candidate: named --primary/--brand wins; else chromatic ranked by
  // share^0.5 × chroma × lightness-usability (extract-brand's scoring shape).
  const namedPrimary = chromatic.find((e) => [...e.names].some((n) => /^--(primary|brand|accent|main)/i.test(n)));
  const scored = [...chromatic].sort((a, b) => {
    const score = (e) => Math.sqrt(e.count) * e.oklch.c * (e.oklch.l > 0.85 || e.oklch.l < 0.25 ? 0.3 : 1);
    return score(b) - score(a);
  });
  const primarySrc = namedPrimary || scored[0] || null;
  let primary = null;
  if (primarySrc) {
    const white = { l: 1, c: 0, h: 0 }, darkBg = { l: 0.15, c: 0.01, h: primarySrc.oklch.h };
    const light = solveLightness(primarySrc.oklch, white, 4.55);
    const dark = solveLightness(primarySrc.oklch, darkBg, 4.55);
    primary = {
      direction: formatOklch(primarySrc.oklch),
      hue: Math.round(primarySrc.oklch.h * 10) / 10,
      solvedLight: formatOklch(light), solvedDark: formatOklch(dark),
      contrastLightVsWhite: Math.round(contrastRatio(light, white) * 100) / 100,
      contrastDarkVsDarkBg: Math.round(contrastRatio(dark, darkBg) * 100) / 100,
      confidence: confidence(primarySrc, !!namedPrimary),
      provenance: [...primarySrc.sources].slice(0, 5),
      tokenNames: [...primarySrc.names],
      note: 'Direction only: hue/chroma family borrowed, lightness re-solved for contrast. Apply via tokens.css / apply-brief, never paste the source value into components.',
    };
  }
  const colourRow = (e) => ({
    oklch: formatOklch(e.oklch), count: e.count,
    confidence: confidence(e, e.names.size > 0),
    tokenNames: [...e.names].slice(0, 4), provenance: [...e.sources].slice(0, 3),
  });
  const fonts = [...signals.fonts.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 6)
    .map(([family, e]) => ({ family, count: e.count, roles: [...e.roles], confidence: confidence(e, e.roles.size > 0), provenance: [...e.sources].slice(0, 3) }));
  const radii = [...signals.radii.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 8)
    .map(([px, e]) => ({ px, count: e.count, confidence: confidence(e, false) }));
  const spacing = [...signals.spacing.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 10)
    .map(([px, e]) => ({ px, onHarnessScale: [4, 8, 12, 16, 24, 32, 48, 64, 80, 96, 128].includes(px), count: e.count }));
  return {
    schema: 'harness.tokens-direction/1',
    generatedBy: 'scripts/extract-design-md.mjs (v19, standalone; concept adapted from google-labs-code/stitch-skills extract-design-md, Apache-2.0)',
    source: meta,
    scanned: { files: signals.filesScanned, bytes: signals.bytesScanned },
    antiCopy: 'Design signals only. No assets, images, logos, brand marks or text content were copied. Palette is a direction to re-derive through harness tokens with contrast solved; content must come from the user\'s business + facts ledger (Stage 0.5 honesty gate).',
    primary,
    chromatic: chromatic.slice(0, 10).map(colourRow),
    neutrals: neutrals.slice(0, 8).map(colourRow),
    fonts, radii, spacingHints: spacing,
    customPropertyCount: signals.customProps.size,
    unknowns: [
      ...(primary ? [] : ['primary colour: UNKNOWN — no chromatic colour found']),
      ...(fonts.length ? [] : ['typography: UNKNOWN — no font-family found']),
      ...(radii.length ? [] : ['radius: UNKNOWN — no border-radius found']),
      'layout archetype / section order / density: UNKNOWN from code signals alone — classify via reference mode (vision) or Stage 0.5, do not guess here',
      'motion feel: UNKNOWN — not extracted; set Motion Tier in the brief',
    ],
  };
}

function renderDraft(d) {
  const lines = [];
  lines.push('# DESIGN.md — DRAFT extracted direction (review before use)');
  lines.push('');
  lines.push(`> Generated by \`scripts/extract-design-md.mjs\` from ${d.source.kind === 'url' ? 'URL' : 'directory'} \`${d.source.source}\``);
  lines.push(`> (${d.scanned.files} files, ${d.scanned.bytes} bytes scanned). Concept adapted from`);
  lines.push('> google-labs-code/stitch-skills `extract-design-md` (Apache-2.0); standalone,');
  lines.push('> no Stitch MCP / Google account. **Direction, not a copy:** no assets, logos,');
  lines.push('> images or text were taken. Confirm every line, then fold the kept choices');
  lines.push('> into the project `DESIGN.md` "Project choices" + `tokens.css`. UNKNOWN = not');
  lines.push('> found in the source; never fill an UNKNOWN by invention.');
  if (d.source.gaps?.length) { lines.push('>'); d.source.gaps.forEach((g) => lines.push(`> Gap: ${g}`)); }
  lines.push('');
  lines.push('## Colour direction (OKLCH, re-derived)');
  if (d.primary) {
    lines.push(`- Primary direction: \`${d.primary.direction}\` (hue ${d.primary.hue}, confidence: ${d.primary.confidence}${d.primary.tokenNames.length ? `, source tokens: ${d.primary.tokenNames.join(', ')}` : ''})`);
    lines.push(`- Contrast-solved \`--primary\` candidates: light \`${d.primary.solvedLight}\` (${d.primary.contrastLightVsWhite}:1 vs white), dark \`${d.primary.solvedDark}\` (${d.primary.contrastDarkVsDarkBg}:1 vs dark bg). Use solved values verbatim via tokens; keep 90/8/2 budget.`);
    lines.push(`- Provenance: ${d.primary.provenance.join(', ') || 'n/a'}`);
  } else lines.push('- Primary: UNKNOWN — no chromatic colour found. Roll a palette (`roll-brief.mjs --surface <class>`) instead.');
  if (d.chromatic.length) { lines.push('- Other chromatic signals:'); d.chromatic.forEach((c) => lines.push(`  - \`${c.oklch}\` ×${c.count} (${c.confidence})${c.tokenNames.length ? ` [${c.tokenNames.join(', ')}]` : ''}`)); }
  if (d.neutrals.length) { lines.push('- Neutral signals (background/text family hints, never the primary):'); d.neutrals.forEach((c) => lines.push(`  - \`${c.oklch}\` ×${c.count} (${c.confidence})`)); }
  lines.push('');
  lines.push('## Typography direction');
  if (d.fonts.length) d.fonts.forEach((f) => lines.push(`- ${f.family} ×${f.count} (${f.confidence}${f.roles.length ? `, roles: ${f.roles.join('/')}` : ''}) — map to a harness typographic voice; max 2 families + mono, never a third without an Architect decision.`));
  else lines.push('- UNKNOWN — no font-family found. Choose a voice via the roll.');
  lines.push('- Scale/hierarchy: harness DESIGN.md defaults (Display 36/40 … Body 16/24) unless the brief overrides.');
  lines.push('');
  lines.push('## Shape & spacing hints');
  lines.push(d.radii.length ? `- Radii seen (px, by frequency): ${d.radii.map((r) => `${r.px}×${r.count}`).join(', ')}. Map to the concentric radius trio; do not import ad-hoc radii.` : '- Radius: UNKNOWN.');
  lines.push(d.spacingHints.length ? `- Spacing values seen (px): ${d.spacingHints.map((s) => `${s.px}${s.onHarnessScale ? '' : ' (off-scale)'}`).join(', ')}. Harness scale 4/8/12/16/24/32/48/64/80/96/128 still governs; off-scale source values are direction (density feel), not values to copy.` : '- Spacing: UNKNOWN.');
  lines.push('');
  lines.push('## Not extracted (classify elsewhere — do not guess)');
  d.unknowns.forEach((u) => lines.push(`- ${u}`));
  lines.push('');
  lines.push('## Anti-copy record');
  lines.push(`- ${d.antiCopy}`);
  lines.push('- Borrowed: colour family, type voice direction, radius/density feel (structure-level signals).');
  lines.push('- Original: all copy, imagery, logo/brand marks, layout composition for the user\'s business (facts ledger + honesty gate, Stage 0.5).');
  lines.push('');
  return lines.join('\n');
}

const meta = isUrl ? await scanUrl(input) : scanDir(input);
const direction = derive(meta);
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'tokens-direction.json'), JSON.stringify(direction, null, 2) + '\n');
writeFileSync(join(OUT, 'DESIGN.draft.md'), renderDraft(direction));
const found = direction.primary || direction.fonts.length || direction.radii.length;
console.log(`extract-design-md: scanned ${direction.scanned.files} file(s) from ${input}`);
console.log(`  primary: ${direction.primary ? `${direction.primary.direction} -> solved light ${direction.primary.solvedLight} / dark ${direction.primary.solvedDark} (${direction.primary.confidence})` : 'UNKNOWN'}`);
console.log(`  fonts: ${direction.fonts.map((f) => f.family).join(', ') || 'UNKNOWN'} · radii(px): ${direction.radii.map((r) => r.px).join(', ') || 'UNKNOWN'} · custom props: ${direction.customPropertyCount}`);
console.log(`  wrote ${join(OUT, 'DESIGN.draft.md')} + ${join(OUT, 'tokens-direction.json')}`);
if (!found) { console.error('extract-design-md: no design signals found — draft written with UNKNOWNs (exit 4).'); process.exit(4); }
