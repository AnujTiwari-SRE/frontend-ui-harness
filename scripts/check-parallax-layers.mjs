#!/usr/bin/env node
// check-parallax-layers.mjs — Blueprint 39 pixel QA for parallax scenes.
//
// The brief validator (scripts/lib/parallax-plan.mjs) proves the PLAN is
// well-formed; this checker proves the ASSETS keep its promises:
//
//   alpha-bounds      every transparent plane really carries alpha: a
//                     z-mid/z-near cutout must be partly transparent and
//                     partly present (an opaque rectangle or an empty
//                     layer FAILS), and the content bounding box is
//                     reported so a layer that only paints a corner is
//                     visible in the report, not discovered in the page.
//   pixel-contrast    the plane stack is composited (z-scene -> z-mid ->
//                     z-near, in declared order) and each text-safe zone
//                     is sampled: the 5th-percentile WCAG contrast of the
//                     zone's text colour against the composited pixels
//                     must meet the zone's min_contrast. Text that is
//                     readable "on average" but not where glyphs land
//                     FAILS — that is the readability check this pattern
//                     is adapted from (google-gemini/demolab
//                     nano-banana-parallax, Apache-2.0; see
//                     THIRD-PARTY-NOTICES.md).
//   plan              the shared structural rules run first: a missing
//                     plane, an unreadable contrast floor, or the paid
//                     byok-gemini-paid route without a cost ack FAIL here
//                     exactly as they fail brief validation.
//
// Input is a QA manifest: either a bare parallax_plan object or a brief
// JSON carrying one. Raster planes are PNG (decoded here, zero deps:
// colour types 0/2/3/4/6, bit depths 8/16, non-interlaced). SVG planes get
// a structural transparency check (no opaque full-viewBox background);
// canvas planes and WebP are declared in the plan and checked through
// their fallback poster PNG — the checker says so in the report instead
// of pretending to sample pixels it cannot decode. Zone text colour is
// text_color "#rrggbb" (QA form) or text_token resolved via --tokens
// <tokens.css> (:root = light, .dark = dark; oklch/hex values).
// A zone scrim ("token") is applied when the manifest resolves it:
// zone.scrim_color "#rrggbb" + zone.scrim_opacity 0-1.
//
// Usage:
//   node scripts/check-parallax-layers.mjs <manifest.json>
//        [--assets <dir>] [--tokens <tokens.css>] [--json]
// Asset paths resolve relative to --assets, else the manifest's directory.
// Exit: 0 pass · 1 violations · 2 usage / IO / parse error.

import { readFileSync, existsSync, statSync } from 'node:fs';
import { containedPath } from './lib/safe-path.mjs';
import { dirname, join, resolve } from 'node:path';
import { inflateSync } from 'node:zlib';
import { validateParallaxPlan } from './lib/parallax-plan.mjs';

// ---------- PNG decode (non-interlaced, 8/16-bit) -------------------------
export function decodePng(buf) {
  if (buf.length < 8 || buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG file');
  let off = 8, width = 0, height = 0, bitDepth = 0, colorType = -1, interlace = 0;
  let palette = null, trns = null;
  const idat = [];
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0); height = data.readUInt32BE(4);
      bitDepth = data[8]; colorType = data[9]; interlace = data[12];
    } else if (type === 'PLTE') palette = data;
    else if (type === 'tRNS') trns = data;
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    off += 12 + len;
  }
  if (!width || !height) throw new Error('PNG has no IHDR');
  if (width > 8192 || height > 8192 || width * height > 64 * 1024 * 1024) throw new Error(`PNG dimensions ${width}x${height} exceed the QA cap (8192px / 64Mpx)`);
  if (interlace !== 0) throw new Error('interlaced (Adam7) PNG not supported — export non-interlaced');
  if (![8, 16].includes(bitDepth)) throw new Error(`PNG bit depth ${bitDepth} not supported (8/16)`);
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colorType];
  if (!channels) throw new Error(`PNG colour type ${colorType} not supported (0/2/3/4/6)`);
  const bpp = channels * (bitDepth / 8); // bytes per pixel
  const rowBytes = width * bpp;
  const raw = inflateSync(Buffer.concat(idat), { maxOutputLength: height * (rowBytes + 1) + 1024 });
  if (raw.length < height * (rowBytes + 1)) throw new Error('PNG pixel data truncated');
  const rows = [];
  let prev = Buffer.alloc(rowBytes);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (rowBytes + 1)];
    const row = Buffer.from(raw.subarray(y * (rowBytes + 1) + 1, (y + 1) * (rowBytes + 1)));
    for (let x = 0; x < rowBytes; x++) {
      const a = x >= bpp ? row[x - bpp] : 0;
      const b = prev[x];
      const c = x >= bpp ? prev[x - bpp] : 0;
      let v = row[x];
      if (filter === 1) v = (v + a) & 0xff;
      else if (filter === 2) v = (v + b) & 0xff;
      else if (filter === 3) v = (v + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 0xff;
      } else if (filter !== 0) throw new Error(`PNG filter ${filter} unknown`);
      row[x] = v;
    }
    rows.push(row);
    prev = row;
  }
  // Normalise to RGBA8.
  const rgba = new Uint8Array(width * height * 4);
  const step = bitDepth / 8;
  for (let y = 0; y < height; y++) {
    const row = rows[y];
    for (let x = 0; x < width; x++) {
      const src = x * bpp, dst = (y * width + x) * 4;
      const ch = (i) => row[src + i * step]; // high byte for 16-bit
      if (colorType === 6) { rgba[dst] = ch(0); rgba[dst + 1] = ch(1); rgba[dst + 2] = ch(2); rgba[dst + 3] = ch(3); }
      else if (colorType === 2) { rgba[dst] = ch(0); rgba[dst + 1] = ch(1); rgba[dst + 2] = ch(2); rgba[dst + 3] = 255; }
      else if (colorType === 4) { rgba[dst] = rgba[dst + 1] = rgba[dst + 2] = ch(0); rgba[dst + 3] = ch(1); }
      else if (colorType === 0) { rgba[dst] = rgba[dst + 1] = rgba[dst + 2] = ch(0); rgba[dst + 3] = 255; }
      else { // palette
        const idx = ch(0);
        if (!palette || idx * 3 + 2 >= palette.length) throw new Error('PNG palette index out of range');
        rgba[dst] = palette[idx * 3]; rgba[dst + 1] = palette[idx * 3 + 1]; rgba[dst + 2] = palette[idx * 3 + 2];
        rgba[dst + 3] = trns && idx < trns.length ? trns[idx] : 255;
      }
    }
  }
  return { width, height, rgba };
}

// ---------- colour helpers -------------------------------------------------
export function hexToRgb(hex) {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) return null;
  const h = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

// oklch(L C H) -> sRGB 0-255 (for resolving token colours from tokens.css).
export function oklchToRgb(l, c, hDeg) {
  const h = (hDeg * Math.PI) / 180;
  const a = c * Math.cos(h), b = c * Math.sin(h);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const L = l_ ** 3, M = m_ ** 3, S = s_ ** 3;
  const lin = [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
  return lin.map((v) => {
    const srgb = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, srgb)) * 255);
  });
}

const luminance = ([r, g, b]) => {
  const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
export const contrastRatio = (rgbA, rgbB) => {
  const [hi, lo] = [luminance(rgbA), luminance(rgbB)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Parse --token: value pairs from a tokens.css (:root light, .dark dark).
export function parseTokens(css) {
  const grab = (selectorRe) => {
    const out = {};
    for (const block of css.matchAll(selectorRe)) {
      for (const decl of block[1].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) out[decl[1]] = decl[2].trim();
    }
    return out;
  };
  return {
    light: grab(/:root\s*\{([^}]*)\}/g),
    dark: grab(/\.dark\s*\{([^}]*)\}/g),
  };
}
export function resolveTokenColor(value) {
  if (!value) return null;
  const hex = hexToRgb(value);
  if (hex) return hex;
  const m = /oklch\(\s*([\d.]+%?)\s+([\d.]+)\s+([\d.]+)/i.exec(value);
  if (m) {
    const l = m[1].endsWith('%') ? parseFloat(m[1]) / 100 : parseFloat(m[1]);
    return oklchToRgb(l, parseFloat(m[2]), parseFloat(m[3]));
  }
  return null;
}

// ---------- alpha bounds ---------------------------------------------------
export function alphaBounds(img) {
  let transparent = 0, opaque = 0, partial = 0;
  let minX = img.width, minY = img.height, maxX = -1, maxY = -1;
  for (let y = 0; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      const a = img.rgba[(y * img.width + x) * 4 + 3];
      if (a === 0) transparent += 1;
      else {
        if (a === 255) opaque += 1; else partial += 1;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const total = img.width * img.height;
  return {
    width: img.width, height: img.height,
    transparent_fraction: transparent / total,
    opaque_fraction: opaque / total,
    partial_fraction: partial / total,
    content_bbox: maxX < 0 ? null : {
      x: minX / img.width, y: minY / img.height,
      w: (maxX - minX + 1) / img.width, h: (maxY - minY + 1) / img.height,
    },
  };
}

// Composite decoded planes (declared order) onto an opaque base, scaled to
// the first raster plane's size (nearest neighbour; QA sampling, not art).
export function compositeStack(images, base = [255, 255, 255]) {
  const { width, height } = images[0];
  const out = new Float64Array(width * height * 3);
  for (let i = 0; i < width * height; i++) { out[i * 3] = base[0]; out[i * 3 + 1] = base[1]; out[i * 3 + 2] = base[2]; }
  for (const img of images) {
    for (let y = 0; y < height; y++) {
      const sy = Math.min(img.height - 1, Math.floor((y / height) * img.height));
      for (let x = 0; x < width; x++) {
        const sx = Math.min(img.width - 1, Math.floor((x / width) * img.width));
        const src = (sy * img.width + sx) * 4, dst = (y * width + x) * 3;
        const a = img.rgba[src + 3] / 255;
        if (a === 0) continue;
        out[dst] = img.rgba[src] * a + out[dst] * (1 - a);
        out[dst + 1] = img.rgba[src + 1] * a + out[dst + 1] * (1 - a);
        out[dst + 2] = img.rgba[src + 2] * a + out[dst + 2] * (1 - a);
      }
    }
  }
  return { width, height, rgb: out };
}

// 5th-percentile contrast of textRgb over the composited zone rect,
// with an optional scrim colour/opacity composited under the text.
export function zoneContrast(comp, rect, textRgb, scrim = null) {
  const x0 = Math.floor(rect.x * comp.width), x1 = Math.max(x0 + 1, Math.ceil((rect.x + rect.w) * comp.width));
  const y0 = Math.floor(rect.y * comp.height), y1 = Math.max(y0 + 1, Math.ceil((rect.y + rect.h) * comp.height));
  const ratios = [];
  const stepX = Math.max(1, Math.floor((x1 - x0) / 64));
  const stepY = Math.max(1, Math.floor((y1 - y0) / 64));
  for (let y = y0; y < y1; y += stepY) {
    for (let x = x0; x < x1; x += stepX) {
      const i = (y * comp.width + x) * 3;
      let px = [comp.rgb[i], comp.rgb[i + 1], comp.rgb[i + 2]];
      if (scrim) px = px.map((v, k) => scrim.rgb[k] * scrim.opacity + v * (1 - scrim.opacity));
      ratios.push(contrastRatio(textRgb, px));
    }
  }
  ratios.sort((a, b) => a - b);
  const pick = (q) => ratios[Math.min(ratios.length - 1, Math.floor(q * ratios.length))];
  return { samples: ratios.length, min: ratios[0], p5: pick(0.05), median: pick(0.5) };
}

// ---------- checker ---------------------------------------------------------
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export function checkParallaxManifest(manifest, { assetDir, tokens = null } = {}) {
  const errors = [], warnings = [], scenes = [];
  const err = (code, field, message) => errors.push({ code, field, message });
  const warn = (code, field, message) => warnings.push({ code, field, message });
  const plan = isObj(manifest) && isObj(manifest.parallax_plan) ? manifest.parallax_plan : manifest;
  const themeMode = isObj(manifest?.theme) && manifest.theme.mode === 'single-explicit' ? 'single-explicit' : 'toggle';
  const sectionOrder = Array.isArray(manifest?.section_order) ? manifest.section_order : [];
  const audit = validateParallaxPlan(plan, { err, warn, sectionOrder, themeMode });
  if (!isObj(plan) || !Array.isArray(plan.scenes)) {
    return { verdict: 'fail', audit, errors, warnings, scenes };
  }

  for (const [i, scene] of plan.scenes.entries()) {
    if (!isObj(scene)) continue;
    const at = `parallax_plan.scenes[${i}]`;
    const sceneReport = { id: scene.id ?? null, planes: [], zones: [] };
    const raster = [];
    for (const [j, plane] of (Array.isArray(scene.planes) ? scene.planes : []).entries()) {
      if (!isObj(plane)) continue;
      const pat = `${at}.planes[${j}]`;
      const report = { role: plane.role ?? null, asset: plane.asset ?? null, format: plane.format ?? null, checked: 'declared' };
      sceneReport.planes.push(report);
      // Manifest asset paths are untrusted: contained under assetDir, no symlinks.
      let assetPath = null;
      if (typeof plane.asset === 'string') {
        try { assetPath = containedPath(assetDir, plane.asset); }
        catch (e) { err('parallax-plane-asset-unsafe', `${pat}.asset`, `plane asset path refused: ${e.message}`); continue; }
      }
      if (plane.format === 'canvas') {
        report.checked = 'declared-canvas';
        warn('parallax-plane-unchecked-pixels', pat,
          'canvas plane pixels are not sampled by this checker; its transparency is declared in the plan and the fallback poster carries the pixel proof');
        continue;
      }
      if (!assetPath || !existsSync(assetPath)) {
        err('parallax-plane-asset-missing', `${pat}.asset`, `plane asset not found: ${plane.asset} (resolved under ${assetDir})`);
        continue;
      }
      if (plane.format === 'svg') {
        if (statSync(assetPath).size > 5 * 1024 * 1024) { err('parallax-plane-too-large', pat, 'SVG plane exceeds the 5MB QA cap'); continue; }
        const svg = readFileSync(assetPath, 'utf8');
        report.checked = 'svg-structural';
        const vb = /viewBox\s*=\s*"([\d.\s-]+)"/.exec(svg);
        const opaqueBg = /<rect[^>]*\bwidth\s*=\s*"(?:100%|[\d.]+)"[^>]*>/i.test(svg) &&
          /<rect[^>]*(?:fill\s*=\s*"(?!none|transparent)[^"]+"|fill-opacity\s*=\s*"1")/i.test(svg);
        if (!vb) err('parallax-svg-viewbox', pat, 'SVG plane needs a viewBox so it scales as a scene layer');
        if (opaqueBg && plane.role !== 'z-scene') {
          err('parallax-svg-opaque-background', pat,
            'SVG plane paints an opaque full-canvas rect — a transparent depth layer must let the planes behind it show through');
        }
        continue;
      }
      if (plane.format === 'webp') {
        report.checked = 'declared-webp';
        warn('parallax-plane-unchecked-pixels', pat,
          'WebP pixels are not decoded by this zero-dependency checker; export a PNG twin for QA or rely on the fallback poster proof');
        continue;
      }
      // png
      let img;
      try {
        if (statSync(assetPath).size > 50 * 1024 * 1024) throw new Error('PNG plane exceeds the 50MB QA cap');
        img = decodePng(readFileSync(assetPath));
      }
      catch (e) { err('parallax-plane-decode', pat, `cannot decode plane PNG ${plane.asset}: ${e.message}`); continue; }
      report.checked = 'png-pixels';
      report.alpha = alphaBounds(img);
      raster.push(img);
      const { transparent_fraction: tf, content_bbox: bbox } = report.alpha;
      if (!bbox) err('parallax-plane-empty', pat, 'plane is fully transparent — an empty layer is a missing plane with extra steps');
      if (plane.role !== 'z-scene' && tf < 0.02) {
        err('parallax-plane-not-transparent', pat,
          `${plane.role} plane is ${(tf * 100).toFixed(1)}% transparent — a depth cutout must let the scene show through (>=2% transparent pixels); an opaque rectangle kills the parallax`);
      }
      if (plane.role === 'z-scene' && tf > 0.98) {
        err('parallax-plane-empty', pat, 'z-scene backdrop is >98% transparent — the scene has no ground to composite over');
      }
    }

    // Text-safe zone pixel contrast over the composited raster stack.
    const zones = Array.isArray(scene.text_safe_zones) ? scene.text_safe_zones : [];
    if (zones.length && !raster.length) {
      err('parallax-zone-unchecked', `${at}.text_safe_zones`,
        'text-safe zones exist but no raster plane could be sampled — readability is unproven; provide PNG planes or a PNG fallback poster in the manifest');
    }
    if (zones.length && raster.length) {
      const comp = compositeStack(raster);
      zones.forEach((zone, j) => {
        if (!isObj(zone) || !isObj(zone.rect)) return;
        const zat = `${at}.text_safe_zones[${j}]`;
        const themes = Array.isArray(zone.themes) && zone.themes.length ? zone.themes : ['light', 'dark'];
        for (const theme of themes) {
          let textRgb = hexToRgb(zone.text_color || '');
          if (!textRgb && zone.text_token && tokens) {
            textRgb = resolveTokenColor(tokens[theme]?.[zone.text_token]);
          }
          const zoneReport = { id: zone.id ?? null, theme, min_contrast: zone.min_contrast ?? null };
          sceneReport.zones.push(zoneReport);
          if (!textRgb) {
            err('parallax-zone-text-colour-unresolved', zat,
              `cannot resolve text colour for ${theme} theme (text_color ${JSON.stringify(zone.text_color ?? null)}, text_token ${JSON.stringify(zone.text_token ?? null)}${tokens ? '' : ', no --tokens given'}) — unreadable-by-default is a fail, not a skip`);
            continue;
          }
          let scrim = null;
          if (zone.scrim === 'token') {
            const scrimRgb = hexToRgb(zone.scrim_color || '') ||
              (zone.scrim_token && tokens ? resolveTokenColor(tokens[theme]?.[zone.scrim_token]) : null);
            if (scrimRgb && typeof zone.scrim_opacity === 'number') {
              scrim = { rgb: scrimRgb, opacity: Math.min(1, Math.max(0, zone.scrim_opacity)) };
            } else {
              warn('parallax-zone-scrim-unresolved', zat,
                'zone declares a token scrim but the manifest does not resolve scrim_color/scrim_opacity (or scrim_token via --tokens); contrast is measured without it');
            }
          }
          const measured = zoneContrast(comp, zone.rect, textRgb, scrim);
          zoneReport.measured = {
            samples: measured.samples,
            p5_contrast: Number(measured.p5.toFixed(2)),
            median_contrast: Number(measured.median.toFixed(2)),
          };
          if (measured.p5 < zone.min_contrast) {
            err('parallax-zone-unreadable', zat,
              `text in zone "${zone.id ?? j}" (${theme}) measures ${measured.p5.toFixed(2)}:1 at the 5th percentile over the composited layers, below its ${zone.min_contrast}:1 floor — move the zone, add/resolve a token scrim, or repaint the planes behind it`);
          }
        }
      });
    }
    scenes.push(sceneReport);
  }

  return { verdict: errors.length ? 'fail' : 'pass', audit, errors, warnings, scenes };
}

// ---------- CLI -------------------------------------------------------------
function main(argv) {
  const [manifestPath, ...rest] = argv;
  if (!manifestPath || manifestPath.startsWith('--')) {
    console.error('Usage: node scripts/check-parallax-layers.mjs <manifest.json> [--assets <dir>] [--tokens <tokens.css>] [--json]');
    return 2;
  }
  const opt = (name) => {
    const i = rest.indexOf('--' + name);
    return i >= 0 && rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[i + 1] : undefined;
  };
  let manifest;
  try { manifest = JSON.parse(readFileSync(resolve(manifestPath), 'utf8')); }
  catch (e) { console.error(`check-parallax-layers: cannot read manifest ${manifestPath}: ${e.message}`); return 2; }
  let tokens = null;
  const tokensPath = opt('tokens');
  if (tokensPath) {
    try { tokens = parseTokens(readFileSync(resolve(tokensPath), 'utf8')); }
    catch (e) { console.error(`check-parallax-layers: cannot read tokens ${tokensPath}: ${e.message}`); return 2; }
  }
  const assetDir = resolve(opt('assets') || dirname(resolve(manifestPath)));
  const report = checkParallaxManifest(manifest, { assetDir, tokens });
  if (rest.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    for (const w of report.warnings) console.log(`WARN ${w.code} ${w.field}: ${w.message}`);
    for (const e of report.errors) console.log(`FAIL ${e.code} ${e.field}: ${e.message}`);
    for (const s of report.scenes) {
      for (const p of s.planes) {
        if (p.alpha) console.log(`scene ${s.id} ${p.role} ${p.asset}: transparent ${(p.alpha.transparent_fraction * 100).toFixed(1)}%, bbox ${JSON.stringify(p.alpha.content_bbox)}`);
      }
      for (const z of s.zones) {
        if (z.measured) console.log(`scene ${s.id} zone ${z.id} (${z.theme}): p5 contrast ${z.measured.p5_contrast}:1 (floor ${z.min_contrast}:1)`);
      }
    }
    console.log(report.verdict === 'pass'
      ? `check-parallax-layers: PASS (${report.audit.scenes} scene(s), ${report.audit.planes} plane(s), route ${report.audit.asset_route})`
      : `check-parallax-layers: FAIL (${report.errors.length} error(s))`);
  }
  return report.verdict === 'pass' ? 0 : 1;
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  process.exit(main(process.argv.slice(2)));
}
