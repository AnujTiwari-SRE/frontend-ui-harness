#!/usr/bin/env node
// extract-brand.mjs — Frontend UI Harness v18: brand -> token system.
// Inputs (one): --logo <file.svg|png|jpg> | --image <screenshot.png> |
//               --url <https://…> | --seed <#hex|oklch(…)>  (chat fallback)
// --url is https + public-host only by default; --allow-private is the
// explicit opt-in for a localhost/LAN site you own (also allows http).
// Options: --out <dir> (default ./brand-extract)  --primary <#hex|oklch(…)>
//          force the primary swatch (ranked swatches are always printed).
// Outputs in --out: tokens.css fragment (:root + .dark), design-brief
// fragment JSON (extracted vs inferred, with assumed[]), swatches.md.
// Zero npm installs: SVG parsed exactly; raster decoded by the already-
// required Chromium via canvas over raw CDP (no Playwright package needed);
// URL = computed-style census in that Chromium, weighted by area x role.
// Quantisation is hand-rolled in OKLab: alpha<128 skipped, neutrals split
// from chromatic, histogram bins + merge dE<0.02 + seeded k-means refine.
// The raw brand colour is kept as --brand; --primary is contrast-solved
// separately (conflating them is the classic generated-palette bug).
// Purple band (hue 255-295): if the brand IS purple it is kept (the user's
// brand wins) and noted; purple is never invented for accent/chart hues.

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
import { assertSafeUrl, chromeEnv, sanitizeFontFamily, collapseText, redactSecrets } from './lib/safe-path.mjs';
import { join, extname, basename } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import {
  parseOklch, formatOklch, hexToOklch, oklchToHex, rgbToOklch, contrastRatio,
  solveLightness, generateScale, deltaEOK, oklchToOklab, oklabToOklch, gamutMapOklch,
} from './lib/color.mjs';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d; };
const OUT = opt('out', 'brand-extract');
const ALLOW_PRIVATE = args.includes('--allow-private');
const assumed = [];
const notes = [];

// ---------------- Chromium over raw CDP (no Playwright package) ----------------
function findChrome() {
  if (process.env.CHROME_BIN && existsSync(process.env.CHROME_BIN)) return process.env.CHROME_BIN;
  const base = join(homedir(), '.cache', 'ms-playwright');
  try {
    for (const d of readdirSync(base).filter((x) => x.startsWith('chromium')).sort().reverse()) {
      for (const rel of ['chrome-linux64/chrome', 'chrome-linux/chrome', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium']) {
        const p = join(base, d, rel); if (existsSync(p)) return p;
      }
    }
  } catch { /* no playwright cache */ }
  for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable']) if (existsSync(p)) return p;
  return null;
}

async function withChrome(fn) {
  const bin = findChrome();
  if (!bin) throw new Error('No Chromium found (set CHROME_BIN or install Playwright Chromium). SVG/--seed inputs need no browser.');
  const profile = join(tmpdir(), `harness-chrome-${process.pid}-${Date.now()}`);
  // Sandbox stays ON by default; HARNESS_CHROME_NO_SANDBOX=1 is the explicit
  // opt-out for containers that cannot sandbox. Env is allowlisted so the
  // (untrusted) page's browser never inherits API keys from the parent.
  const chrome = spawn(bin, ['--headless=new', '--disable-gpu',
    ...(process.env.HARNESS_CHROME_NO_SANDBOX === '1' ? ['--no-sandbox'] : []),
    '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'],
    { stdio: ['ignore', 'pipe', 'pipe'], env: chromeEnv() });
  try {
    const wsUrl = await new Promise((resolve, reject) => {
      let buf = '';
      const to = setTimeout(() => reject(new Error('Chromium DevTools did not start: ' + buf.slice(-300))), 30000);
      chrome.stderr.on('data', (d) => { buf = (buf + d).slice(-4096); const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(to); resolve(m[1]); } });
      chrome.on('exit', (c) => { clearTimeout(to); reject(new Error(`Chromium exited (${c}): ` + buf.slice(-300))); });
    });
    const ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    let id = 0; const pend = new Map(); const events = [];
    ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } else events.push(m); };
    const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const i = ++id; const to = setTimeout(() => { pend.delete(i); rej(new Error(`CDP ${method} timed out after 30s`)); }, 30000); pend.set(i, (m) => { clearTimeout(to); res(m); }); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) })); });
    const t = await send('Target.createTarget', { url: 'about:blank' });
    const a = await send('Target.attachToTarget', { targetId: t.result.targetId, flatten: true });
    const sid = a.result.sessionId;
    await send('Page.enable', {}, sid); await send('Runtime.enable', {}, sid);
    const api = {
      async navigate(url, waitMs = 1200) {
        await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false }, sid);
        await send('Page.navigate', { url }, sid);
        const deadline = Date.now() + 30000;
        while (Date.now() < deadline && !events.some((e) => e.method === 'Page.loadEventFired' && e.sessionId === sid)) await new Promise((r) => setTimeout(r, 150));
        await new Promise((r) => setTimeout(r, waitMs));
      },
      async evaluate(expression) {
        const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sid);
        if (r.result?.exceptionDetails) throw new Error('page evaluate failed: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 400));
        return r.result?.result?.value;
      },
      async screenshot() {
        const r = await send('Page.captureScreenshot', { format: 'png' }, sid);
        const buf = Buffer.from(r.result.data, 'base64');
        if (buf.length > 25 * 1024 * 1024) throw new Error('screenshot exceeds the 25MB cap');
        return buf;
      },
    };
    return await fn(api);
  } finally { chrome.kill('SIGKILL'); }
}

// ---------------- colour parsing helpers ----------------
const NAMED = { white: '#ffffff', black: '#000000', red: '#ff0000', green: '#008000', blue: '#0000ff', orange: '#ffa500', teal: '#008080', navy: '#000080', gray: '#808080', grey: '#808080', silver: '#c0c0c0', maroon: '#800000', purple: '#800080', yellow: '#ffff00', pink: '#ffc0cb', brown: '#a52a2a', cyan: '#00ffff', magenta: '#ff00ff', lime: '#00ff00', olive: '#808000', aqua: '#00ffff', fuchsia: '#ff00ff', gold: '#ffd700', coral: '#ff7f50', salmon: '#fa8072', khaki: '#f0e68c', beige: '#f5f5dc', ivory: '#fffff0', indigo: '#4b0082', violet: '#ee82ee', crimson: '#dc143c', tomato: '#ff6347', turquoise: '#40e0d0', skyblue: '#87ceeb', royalblue: '#4169e1', forestgreen: '#228b22', seagreen: '#2e8b57', darkblue: '#00008b', darkgreen: '#006400', lightblue: '#add8e6', lightgray: '#d3d3d3', lightgrey: '#d3d3d3', transparent: null, none: null, currentcolor: null, inherit: null };
function parseCssColor(s) {
  if (!s) return null;
  s = String(s).trim().toLowerCase();
  if (s in NAMED) return NAMED[s] ? hexToOklch(NAMED[s]) : null;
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

// ---------------- quantisation (OKLab) ----------------
// samples: [{ oklch, weight }] exact/weighted, OR pixels for k-means refine.
function mergeClose(swatches, thresh = 0.02) {
  const out = [];
  for (const s of [...swatches].sort((a, b) => b.weight - a.weight)) {
    const hit = out.find((o) => deltaEOK(o.oklch, s.oklch) < thresh);
    if (hit) {
      const A = oklchToOklab(hit.oklch), B = oklchToOklab(s.oklch), w = hit.weight + s.weight;
      hit.oklch = oklabToOklch({ l: (A.l * hit.weight + B.l * s.weight) / w, a: (A.a * hit.weight + B.a * s.weight) / w, b: (A.b * hit.weight + B.b * s.weight) / w });
      hit.weight = w;
    } else out.push({ oklch: { ...s.oklch }, weight: s.weight });
  }
  return out;
}

function quantise(samples, { pixelLab = null, minShare = 0.003 } = {}) {
  const total = samples.reduce((n, s) => n + s.weight, 0) || 1;
  let swatches = mergeClose(samples.filter((s) => s.weight / total >= minShare / 4));
  // Seeded k-means refinement over raw pixels (chromatic centres only;
  // neutrals stay as histogram centroids — they are already exact-ish).
  if (pixelLab && pixelLab.length > 200) {
    const chromaCentres = swatches.filter((s) => s.oklch.c >= 0.03).slice(0, 8);
    if (chromaCentres.length > 1) {
      let centres = chromaCentres.map((s) => oklchToOklab(s.oklch));
      const sample = pixelLab.filter((p) => Math.hypot(p.a, p.b) >= 0.03);
      const step = Math.max(1, Math.floor(sample.length / 20000));
      const pts = sample.filter((_, i) => i % step === 0);
      for (let iter = 0; iter < 10; iter++) {
        const sums = centres.map(() => ({ l: 0, a: 0, b: 0, n: 0 }));
        for (const p of pts) {
          let best = 0, bd = Infinity;
          centres.forEach((c, i) => { const d = (p.l - c.l) ** 2 + (p.a - c.a) ** 2 + (p.b - c.b) ** 2; if (d < bd) { bd = d; best = i; } });
          const s = sums[best]; s.l += p.l; s.a += p.a; s.b += p.b; s.n++;
        }
        centres = centres.map((c, i) => (sums[i].n ? { l: sums[i].l / sums[i].n, a: sums[i].a / sums[i].n, b: sums[i].b / sums[i].n } : c));
        chromaCentres.forEach((s, i) => { if (sums[i].n) s.weight = (sums[i].n / pts.length) * total * (sample.length / Math.max(1, pixelLab.length)); });
      }
      chromaCentres.forEach((s, i) => { s.oklch = oklabToOklch(centres[i]); });
      swatches = mergeClose(swatches);
    }
  }
  swatches = swatches.filter((s) => s.weight / total >= minShare).sort((a, b) => b.weight - a.weight);
  for (const s of swatches) {
    s.share = s.weight / total;
    const usability = Math.max(0.1, 1 - (s.oklch.l > 0.85 ? (s.oklch.l - 0.85) * 3 : 0) - (s.oklch.l < 0.25 ? (0.25 - s.oklch.l) * 2 : 0));
    s.usability = usability;
    s.score = Math.sqrt(s.share) * s.oklch.c * usability;
    s.neutral = s.oklch.c < 0.03;
    s.hex = oklchToHex(s.oklch);
  }
  return swatches;
}

function pixelsToSamples(rgba, w, h) {
  const bins = new Map(); const pixelLab = [];
  for (let i = 0; i + 3 < rgba.length; i += 4) {
    if (rgba[i + 3] < 128) continue; // transparent canvas must not count
    const o = rgbToOklch(rgba[i], rgba[i + 1], rgba[i + 2]);
    const lab = oklchToOklab(o); pixelLab.push(lab);
    const key = `${Math.round(lab.l / 0.04)},${Math.round(lab.a / 0.04)},${Math.round(lab.b / 0.04)}`;
    const bin = bins.get(key) || { l: 0, a: 0, b: 0, weight: 0 };
    bin.l += lab.l; bin.a += lab.a; bin.b += lab.b; bin.weight++;
    bins.set(key, bin);
  }
  const samples = [...bins.values()].map((b) => ({ oklch: oklabToOklch({ l: b.l / b.weight, a: b.a / b.weight, b: b.b / b.weight }), weight: b.weight }));
  return { samples, pixelLab, counted: pixelLab.length, total: w * h };
}

// ---------------- input: SVG (exact) ----------------
function svgSamples(svg) {
  const samples = [];
  const push = (val, weight) => { const o = parseCssColor(val); if (o && (o.alpha === undefined || o.alpha >= 0.5)) samples.push({ oklch: o, weight }); };
  // element fills/strokes weighted by rough painted area when knowable
  for (const m of svg.matchAll(/<(rect|circle|ellipse|path|polygon|polyline|text|stop|use)[^>]*>/gi)) {
    const tag = m[0];
    const num = (name) => { const mm = tag.match(new RegExp(`${name}\\s*=\\s*"([\\d.]+)"`)); return mm ? parseFloat(mm[1]) : null; };
    let area = 1;
    if (m[1] === 'rect' && num('width') && num('height')) area = num('width') * num('height');
    else if (m[1] === 'circle' && num('r')) area = Math.PI * num('r') ** 2;
    else if (m[1] === 'ellipse' && num('rx') && num('ry')) area = Math.PI * num('rx') * num('ry');
    for (const attr of ['fill', 'stroke', 'stop-color']) {
      const mm = tag.match(new RegExp(`${attr}\\s*=\\s*"([^"]+)"`));
      if (mm && !mm[1].startsWith('url(')) push(mm[1], area);
    }
    const style = tag.match(/style\s*=\s*"([^"]+)"/);
    if (style) for (const decl of style[1].split(';')) { const [k, v] = decl.split(':').map((x) => x?.trim()); if (['fill', 'stroke', 'stop-color', 'color'].includes(k)) push(v, area); }
  }
  // <style> block colours (class fills etc.) — count once each
  for (const m of svg.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi))
    for (const c of m[1].matchAll(/(?:fill|stroke|stop-color|color)\s*:\s*([^;}\s]+)/gi)) push(c[1], 1);
  // gradient stops already covered; bare hexes as last resort
  if (!samples.length) for (const c of svg.matchAll(/#[0-9a-f]{3,8}\b/gi)) push(c[0], 1);
  return samples;
}

// ---------------- input: raster via Chromium canvas ----------------
async function rasterSamples(api, dataUrl) {
  const res = await api.evaluate(`(async () => {
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = ${JSON.stringify(dataUrl)}; });
    if (img.naturalWidth > 16384 || img.naturalHeight > 16384) throw new Error('image dimensions exceed cap');
    const scale = Math.min(1, 256 / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale)), h = Math.max(1, Math.round(img.naturalHeight * scale));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d'); ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    let bin = ''; const CH = 8192;
    for (let i = 0; i < data.length; i += CH) bin += String.fromCharCode.apply(null, data.subarray(i, i + CH));
    return { w, h, b64: btoa(bin) };
  })()`);
  const rgba = Buffer.from(res.b64, 'base64');
  return pixelsToSamples(rgba, res.w, res.h);
}

// ---------------- input: URL census ----------------
const CENSUS_JS = `(() => {
  const out = { colors: [], themeColor: null, rootVars: {}, fonts: { heading: null, body: null }, radii: [], googleFonts: [], logoCandidates: [], title: document.title };
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) out.themeColor = meta.getAttribute('content');
  const rootStyle = getComputedStyle(document.documentElement);
  for (let i = 0; i < rootStyle.length; i++) { const p = rootStyle[i]; if (p.startsWith('--')) { const v = rootStyle.getPropertyValue(p).trim(); if (v) out.rootVars[p] = v; } }
  document.querySelectorAll('link[href*="fonts.googleapis"], link[href*="fonts.gstatic"]').forEach(l => out.googleFonts.push(l.href));
  const icon = document.querySelector('link[rel~="icon"]'); if (icon) out.logoCandidates.push({ src: icon.href, kind: 'favicon' });
  const og = document.querySelector('meta[property="og:image"]'); if (og) out.logoCandidates.push({ src: og.getAttribute('content'), kind: 'og:image' });
  document.querySelectorAll('header img, nav img, img[alt*="logo" i], img[src*="logo" i], a[href="/"] img').forEach(im => { if (im.src) out.logoCandidates.push({ src: im.src, kind: 'logo-img' }); });
  const roleWeight = (el) => {
    const t = el.tagName.toLowerCase();
    if (['button','a','h1','h2'].includes(t) || el.getAttribute('role') === 'button') return 4;
    if (['header','nav','footer','h3','h4'].includes(t)) return 3;
    if (['p','li','span','label','td'].includes(t)) return 1.5;
    return 1;
  };
  const els = document.querySelectorAll('body *');
  let seen = 0;
  for (const el of els) {
    if (seen++ > 4000) break;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
    // exclude likely cookie/consent banners: fixed + consent-ish text/class
    const hint = (el.className && String(el.className)) + ' ' + (el.id || '');
    if (cs.position === 'fixed' && /cookie|consent|gdpr|banner/i.test(hint)) continue;
    const area = Math.min(r.width * r.height, 1280 * 900);
    const w = Math.sqrt(area) * roleWeight(el);
    for (const prop of ['backgroundColor','color','borderTopColor','fill']) {
      const v = cs[prop]; if (v && v !== 'rgba(0, 0, 0, 0)' && v !== 'transparent') out.colors.push({ value: v, weight: prop === 'backgroundColor' ? w * 2 : w, prop, tag: el.tagName.toLowerCase() });
    }
    if (['button','a'].includes(el.tagName.toLowerCase()) || /card/i.test(hint)) { const rad = parseFloat(cs.borderTopLeftRadius); if (!Number.isNaN(rad)) out.radii.push(rad); }
  }
  const h = document.querySelector('h1, h2'); if (h) out.fonts.heading = getComputedStyle(h).fontFamily;
  out.fonts.body = getComputedStyle(document.body).fontFamily;
  out.bodyBg = getComputedStyle(document.body).backgroundColor;
  return out;
})()`;

async function urlSamples(api, url) {
  const safe = assertSafeUrl(url, { allowPrivate: ALLOW_PRIVATE, label: '--url' });
  await api.navigate(safe.href);
  const census = await api.evaluate(CENSUS_JS);
  const samples = [];
  for (const c of census.colors) { const o = parseCssColor(c.value); if (o && (o.alpha === undefined || o.alpha >= 0.5)) samples.push({ oklch: o, weight: c.weight }); }
  const extra = { census };
  if (census.themeColor) { const o = parseCssColor(census.themeColor); if (o) { samples.push({ oklch: o, weight: Math.max(...samples.map((s) => s.weight), 1) * 2 }); notes.push(`theme-color meta ${collapseText(census.themeColor, 40)} weighted as a strong brand signal.`); } }
  for (const [k, v] of Object.entries(census.rootVars)) {
    if (/primary|brand|accent|main|theme/i.test(k)) { const o = parseCssColor(v); if (o) { samples.push({ oklch: o, weight: Math.max(...samples.map((s) => s.weight), 1) * 1.5 }); notes.push(`:root ${collapseText(k, 60)}: ${collapseText(v, 80)} weighted as a brand signal.`); } }
  }
  // logo recursion: fetch candidate in-page (same-origin usually), decode
  for (const cand of census.logoCandidates.slice(0, 3)) {
    try {
      // Logo candidate URLs come from the untrusted page: same https/public
      // guard as --url, resolved against it, before any fetch happens.
      const candUrl = assertSafeUrl(new URL(cand.src, safe.href).href, { allowPrivate: ALLOW_PRIVATE, label: 'logo candidate' });
      const dataUrl = await api.evaluate(`(async () => {
        const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 15000);
        try {
          const r = await fetch(${JSON.stringify(candUrl.href)}, { signal: ctl.signal }); if (!r.ok) return null;
          const declared = Number(r.headers.get('content-length'));
          if (Number.isFinite(declared) && declared > 10 * 1024 * 1024) return null;
          const blob = await r.blob();
          if (blob.size > 10 * 1024 * 1024) return null;
          return await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => res(null); fr.readAsDataURL(blob); });
        } finally { clearTimeout(to); }
      })()`);
      if (typeof dataUrl === 'string' && dataUrl.length > 14 * 1024 * 1024) continue;
      if (!dataUrl) continue;
      if (dataUrl.startsWith('data:image/svg')) {
        const svg = Buffer.from(dataUrl.split(',')[1], 'base64').toString('utf8');
        const s = svgSamples(svg); const tot = s.reduce((n, x) => n + x.weight, 0) || 1;
        const boost = Math.max(...samples.map((x) => x.weight), 1) * 3;
        for (const x of s) samples.push({ oklch: x.oklch, weight: (x.weight / tot) * boost });
        notes.push(`Logo recursion: ${cand.kind} SVG parsed exactly and weighted strongly.`);
      } else if (dataUrl.startsWith('data:image/')) {
        const px = await rasterSamples(api, dataUrl);
        const tot = px.samples.reduce((n, x) => n + x.weight, 0) || 1;
        const boost = Math.max(...samples.map((x) => x.weight), 1) * 3;
        for (const x of px.samples) samples.push({ oklch: x.oklch, weight: (x.weight / tot) * boost });
        notes.push(`Logo recursion: ${cand.kind} raster decoded and weighted strongly.`);
      }
      break;
    } catch (e) { assumed.push(`Logo recursion via ${cand.kind} failed (${redactSecrets(e.message).slice(0, 120)}); census colours only.`); }
  }
  // type / radius hints
  const firstFamily = (f) => (f ? sanitizeFontFamily(f.split(',')[0].trim().replace(/["']/g, '')) : null);
  extra.hints = {
    fontHeading: firstFamily(census.fonts.heading), fontBody: firstFamily(census.fonts.body),
    googleFonts: (census.googleFonts || []).filter((u) => /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u)).slice(0, 8).map((u) => collapseText(u, 300)),
    radiusPx: census.radii.length ? census.radii.sort((a, b) => a - b)[Math.floor(census.radii.length / 2)] : null,
  };
  return { samples, extra };
}


// Solve primary lightness against BOTH its foreground and the background
// (sequential solves can oscillate when fg is ink and bg is light).
function solveBoth(colour, fg, bg, target = 4.5) {
  let best = null;
  for (let l = 0.02; l <= 0.98; l += 0.002) {
    const cand = gamutMapOklch({ l, c: colour.c, h: colour.h });
    if (contrastRatio(cand, fg) >= target && contrastRatio(cand, bg) >= target) {
      const d = Math.abs(l - colour.l);
      if (!best || d < best.d) best = { cand, d };
    }
  }
  return best ? best.cand : null; // infeasible band for this fg
}

// ---------------- token generation ----------------
function buildTokens(primary, accent, neutralHue, hints = {}) {
  const mode = (m) => {
    const P = generateScale(primary, m), A = generateScale(accent, m);
    const N = generateScale({ l: 0.5, c: 0.012, h: neutralHue }, m);
    const bg = N[0];
    // primary: choose foreground, then solve primary against fg AND bg
    const white = { l: 0.99, c: 0, h: 0 }, ink = { l: 0.17, c: 0.012, h: neutralHue };
    let pFg = white, prim = null;
    for (const fg of [white, ink].sort((a, b) => contrastRatio(b, P[8]) - contrastRatio(a, P[8]))) {
      prim = solveBoth(P[8], fg, bg);
      if (prim) { pFg = fg; break; }
    }
    if (!prim) { pFg = white; prim = solveLightness(P[8], white, 4.5); }
    const status = (hue, c) => {
      const s = generateScale({ l: m === 'dark' ? 0.68 : 0.58, c, h: hue }, m)[8];
      const fg = contrastRatio(white, s) >= contrastRatio(ink, s) ? white : ink;
      return [solveLightness(s, fg, 4.5), fg];
    };
    const [success, successFg] = status(155, 0.14);
    const [warning, warningFg] = status(75, 0.15);
    const [destructive, destructiveFg] = status(27, 0.19);
    const [info, infoFg] = status(245, 0.13);
    const chartHues = [primary.h, accent.h, primary.h + 90, primary.h + 180, accent.h + 120]
      .map((h) => { h = ((h % 360) + 360) % 360; if (h >= 255 && h <= 295 && !(primary.h >= 255 && primary.h <= 295)) h = (h + 55) % 360; return h; });
    const t = {
      '--brand': gamutMapOklch(primary), '--brand-accent': gamutMapOklch(accent),
      '--background': bg, '--surface': N[1], '--card': m === 'dark' ? N[2] : { l: 1, c: 0, h: 0 },
      '--card-foreground': N[11], '--elevated': m === 'dark' ? N[3] : N[1],
      '--popover': m === 'dark' ? N[2] : { l: 1, c: 0, h: 0 }, '--popover-foreground': N[11],
      '--foreground': N[11], '--muted': N[2], '--muted-foreground': solveLightness(N[10], bg, 4.5),
      '--primary': prim, '--primary-foreground': pFg,
      '--secondary': N[2], '--secondary-foreground': N[11],
      '--accent': A[2], '--accent-foreground': solveLightness(A[10], A[2], 4.5),
      '--success': success, '--success-foreground': successFg,
      '--warning': warning, '--warning-foreground': warningFg,
      '--destructive': destructive, '--destructive-foreground': destructiveFg,
      '--info': info, '--info-foreground': infoFg,
      '--border': N[5], '--border-strong': N[7], '--input': N[6], '--ring': prim,
    };
    chartHues.forEach((h, i) => { t[`--chart-${i + 1}`] = gamutMapOklch({ l: m === 'dark' ? 0.72 : 0.58, c: 0.15, h }); });
    return t;
  };
  const light = mode('light'), dark = mode('dark');
  const block = (t) => Object.entries(t).map(([k, v]) => `  ${k}: ${formatOklch(v)};`).join('\n');
  let css = `/* Brand-extracted tokens (v18 extract-brand). --brand is the RAW brand colour;\n   --primary is contrast-solved for text/buttons. Merge into tokens.css. */\n:root {\n${block(light)}\n`;
  css += `  --primary-subtle: color-mix(in oklch, var(--primary) 10%, var(--background));\n  --primary-border: color-mix(in oklch, var(--primary) 35%, var(--background));\n`;
  if (hints.radiusPx !== null && hints.radiusPx !== undefined) css += `  --radius: ${Math.round(hints.radiusPx)}px; /* extracted median control radius */\n`;
  if (hints.fontBody) css += `  --font-sans: "${hints.fontBody}", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; /* extracted */\n`;
  if (hints.fontHeading && hints.fontHeading !== hints.fontBody) css += `  --font-display: "${hints.fontHeading}", var(--font-sans); /* extracted heading face */\n`;
  css += `}\n.dark, [data-theme="dark"] {\n${block(dark)}\n  --primary-subtle: color-mix(in oklch, var(--primary) 14%, var(--background));\n  --primary-border: color-mix(in oklch, var(--primary) 40%, var(--background));\n}\n`;
  const pairs = [
    ['foreground/background', '--foreground', '--background', 4.5],
    ['muted-foreground/background', '--muted-foreground', '--background', 4.5],
    ['primary-foreground/primary', '--primary-foreground', '--primary', 4.5],
    ['primary/background (link)', '--primary', '--background', 4.5],
    ['accent-foreground/accent', '--accent-foreground', '--accent', 4.5],
    ['destructive-foreground/destructive', '--destructive-foreground', '--destructive', 4.5],
    ['ring/background (non-text)', '--ring', '--background', 3.0],
  ];
  const matrix = [];
  for (const [modeName, t] of [['light', light], ['dark', dark]])
    for (const [name, fg, bg, floor] of pairs) {
      const ratio = contrastRatio(t[fg], t[bg]);
      matrix.push({ mode: modeName, pair: name, ratio: Math.round(ratio * 100) / 100, floor, pass: ratio >= floor });
    }
  return { css, light, dark, matrix };
}

// ---------------- main ----------------
const logo = opt('logo'), image = opt('image'), url = opt('url'), seedArg = opt('seed');
if (!logo && !image && !url && !seedArg) {
  console.error('Usage: extract-brand.mjs (--logo <file.svg|png|jpg> | --image <shot.png> | --url <https://…> | --seed <#hex>) [--out <dir>] [--primary <#hex|oklch(…)>]');
  process.exit(2);
}
let samples = [], pixelLab = null, source = '', hints = {}, censusExtra = null;
if (seedArg) {
  const o = parseCssColor(seedArg); if (!o) { console.error(`--seed unparseable: ${seedArg}`); process.exit(2); }
  samples = [{ oklch: o, weight: 1 }]; source = `seed ${seedArg}`;
  assumed.push('Seed mode (chat fallback): colour eyeballed by the agent, not measured from pixels.');
} else if (logo && extname(logo).toLowerCase() === '.svg') {
  if (statSync(logo).size > 5 * 1024 * 1024) { console.error('extract-brand: SVG logo exceeds the 5MB cap'); process.exit(1); }
  samples = svgSamples(readFileSync(logo, 'utf8')); source = `SVG logo ${basename(logo)} (exact fills)`;
  if (!samples.length) { console.error('No colours found in SVG.'); process.exit(1); }
} else if (logo || image) {
  const file = logo || image;
  if (statSync(file).size > 20 * 1024 * 1024) { console.error('extract-brand: image exceeds the 20MB cap'); process.exit(1); }
  const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif' }[extname(file).toLowerCase()] || 'image/png';
  const dataUrl = `data:${mime};base64,${readFileSync(file).toString('base64')}`;
  const px = await withChrome((api) => rasterSamples(api, dataUrl));
  samples = px.samples; pixelLab = px.pixelLab;
  source = `${image ? 'screenshot' : 'raster logo'} ${basename(file)} (${px.counted}/${px.total} opaque px sampled)`;
  if (px.counted < px.total * 0.5) notes.push('Over half the image is transparent — background treated as unknown, not white.');
} else if (url) {
  try { assertSafeUrl(url, { allowPrivate: ALLOW_PRIVATE, label: '--url' }); }
  catch (e) { console.error(`extract-brand: ${e.message}`); process.exit(2); }
  const r = await withChrome((api) => urlSamples(api, url));
  samples = r.samples; hints = r.extra.hints; censusExtra = r.extra.census;
  source = `URL census ${collapseText(url, 300)}`;
  if (hints.fontBody) notes.push(`Type hints: body "${hints.fontBody}"${hints.fontHeading ? `, heading "${hints.fontHeading}"` : ''}${hints.googleFonts?.length ? ` (Google Fonts: ${hints.googleFonts.join(', ')})` : ''}.`);
  if (hints.radiusPx !== null && hints.radiusPx !== undefined) notes.push(`Radius hint: median control radius ${Math.round(hints.radiusPx)}px.`);
  assumed.push('Density not extracted from URL census; take it from the brief voice.');
}

const swatches = quantise(samples, { pixelLab });
const chromatic = swatches.filter((s) => !s.neutral).sort((a, b) => b.score - a.score);
const neutrals = swatches.filter((s) => s.neutral).sort((a, b) => b.share - a.share);

let primary, primaryHow;
const forced = opt('primary');
if (forced) {
  primary = parseCssColor(forced); if (!primary) { console.error(`--primary unparseable: ${forced}`); process.exit(2); }
  primaryHow = `forced via --primary ${forced}`;
} else if (chromatic.length) {
  primary = chromatic[0].oklch; primaryHow = `top score (share^0.5 x chroma x usability = ${chromatic[0].score.toFixed(4)})`;
} else if (neutrals.length) {
  primary = { ...neutrals[0].oklch, c: Math.max(neutrals[0].oklch.c, 0.01) };
  primaryHow = 'no chromatic swatch (monochrome brand) — ink neutral used';
  assumed.push('Monochrome brand: primary is the dominant neutral; accent is inferred by hue rotation.');
} else { console.error('No usable colours extracted.'); process.exit(1); }

const hueDist = (a, b) => Math.min(Math.abs(a - b) % 360, 360 - (Math.abs(a - b) % 360));
let accent, accentHow;
const accentCand = chromatic.find((s) => hueDist(s.oklch.h, primary.h) > 40 && deltaEOK(s.oklch, primary) > 0.05);
if (accentCand) { accent = accentCand.oklch; accentHow = `second distinct hue in source (score ${accentCand.score.toFixed(4)})`; }
else {
  let h = (primary.h + 160) % 360;
  if (h >= 255 && h <= 295) h = (h + 60) % 360;
  accent = { l: primary.l, c: Math.max(0.06, primary.c * 0.8), h };
  accentHow = 'inferred: hue-rotate +160 at reduced chroma (no second brand hue found)';
  assumed.push('Accent colour inferred by hue rotation — no second distinct hue in the source.');
}
const neutralHue = neutrals.find((s) => s.oklch.c > 0.004)?.oklch.h ?? primary.h;
if (!neutrals.some((s) => s.oklch.c > 0.004)) assumed.push('Neutral tint hue taken from primary (no tinted neutral in source).');
const isPurple = primary.h >= 255 && primary.h <= 295;
if (isPurple) notes.push(`Brand primary hue ${Math.round(primary.h)} is inside the purple band (255-295) — kept as-is: the user's brand wins over the purple ban. Accent/chart hues still avoid inventing more purple.`);
if (!hints.fontBody && !url) assumed.push('Type/radius/density not extractable from a logo/screenshot alone — take from brief voice.');

const { css, matrix } = buildTokens(primary, accent, neutralHue, hints);
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'tokens.css'), css);

const swatchRows = swatches.map((s, i) => `| ${i + 1} | ${s.hex} | ${formatOklch(s.oklch)} | ${(s.share * 100).toFixed(1)}% | ${s.neutral ? 'neutral' : 'chromatic'} | ${s.score.toFixed(4)} |`).join('\n');
const matrixRows = matrix.map((m) => `| ${m.mode} | ${m.pair} | ${m.ratio.toFixed(2)} | ${m.floor} | ${m.pass ? 'PASS' : 'FAIL'} |`).join('\n');
const report = `# Brand extraction — ${source}

Ranked swatches (override with \`--primary <#hex>\` if the pick is wrong —
dominant is not always brand):

| # | hex | oklch | share | kind | score |
|---|-----|-------|-------|------|-------|
${swatchRows}

- **Primary:** ${oklchToHex(primary)} ${formatOklch(primary)} — ${primaryHow}
- **Accent:** ${oklchToHex(accent)} ${formatOklch(accent)} — ${accentHow}
- **Neutral hue:** ${Math.round(neutralHue)} (tinted greys, chroma capped 0.012)
${notes.map((n) => `- Note: ${n}`).join('\n')}
${assumed.map((a) => `- Assumed: ${a}`).join('\n')}

## Contrast matrix (generated tokens)

| mode | pair | ratio | floor | result |
|------|------|-------|-------|--------|
${matrixRows}
`;
writeFileSync(join(OUT, 'swatches.md'), report);

const fragment = {
  source: 'brand-extraction', input: source,
  brand: {
    primary: { hex: oklchToHex(primary), oklch: formatOklch(primary), how: primaryHow, purpleBand: isPurple },
    accent: { hex: oklchToHex(accent), oklch: formatOklch(accent), how: accentHow },
    neutralHue: Math.round(neutralHue),
    swatches: swatches.map((s) => ({ hex: s.hex, oklch: formatOklch(s.oklch), share: Math.round(s.share * 1000) / 1000, kind: s.neutral ? 'neutral' : 'chromatic', score: Math.round(s.score * 10000) / 10000 })),
  },
  hints: { fontBody: hints.fontBody || null, fontHeading: hints.fontHeading || null, radiusPx: hints.radiusPx ?? null },
  contrastMatrix: matrix,
  notes, assumed,
};
writeFileSync(join(OUT, 'design-brief.fragment.json'), JSON.stringify(fragment, null, 2) + '\n');

console.log(report);
console.log(`Wrote ${join(OUT, 'tokens.css')}, ${join(OUT, 'design-brief.fragment.json')}, ${join(OUT, 'swatches.md')}`);
const failed = matrix.filter((m) => !m.pass);
if (failed.length) { console.error(`CONTRAST FAIL: ${failed.map((f) => `${f.mode} ${f.pair} ${f.ratio}`).join('; ')}`); process.exit(1); }
console.log('Contrast matrix: all pairs pass.');
