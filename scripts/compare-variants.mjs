#!/usr/bin/env node
// compare-variants.mjs — Frontend UI Harness v18: 3 rendered directions,
// one shared content.json, pick before the full build.
// Rolls 3 briefs via scripts/roll-brief.mjs --variants 3 and enforces
// pairwise difference on >=2 axes including one structural (layout
// archetype) — re-rolling seeds until true, or reporting failure.
// Renders nav+hero+1 section per variant as static HTML from each brief's
// tokens (no framework build), emits compare.html (iframe srcdoc grid,
// labelled with the tuple) + compare.png (Chromium screenshot grid).
// Usage: node scripts/compare-variants.mjs [--content content.json]
//        [--out <dir>] [--seed <n>]

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { formatOklch, contrastRatio, solveLightness, generateScale, gamutMapOklch } from './lib/color.mjs';
import { childEnv, chromeEnv, escapeXml } from './lib/safe-path.mjs';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d; };
const OUT = opt('out', 'variant-compare');
let seed = opt('seed') !== undefined ? Number(opt('seed')) >>> 0 : 42;

const DEFAULT_CONTENT = {
  brand: 'Northwind Studio', nav: ['Work', 'Services', 'Studio', 'Contact'],
  eyebrow: 'Brand & digital studio', headline: 'We build brands people remember.',
  sub: 'Strategy, identity and websites for teams who would rather be distinct than loud.',
  cta: 'Start a project', ctaSecondary: 'See the work',
  sectionTitle: 'What we do',
  features: [
    { title: 'Identity', body: 'Logos, systems and guidelines that survive contact with real teams.' },
    { title: 'Websites', body: 'Fast, accessible marketing sites designed around one clear story.' },
    { title: 'Campaigns', body: 'Launch pages and creative that carry the brand into the wild.' },
  ],
  _assumed: 'Default sample content — pass --content content.json with real copy; placeholder copy makes variant judgement meaningless.',
};
const contentPath = opt('content');
const content = contentPath ? JSON.parse(readFileSync(contentPath, 'utf8')) : DEFAULT_CONTENT;
if (!contentPath) console.log('NOTE: no --content given, using sample content (flagged assumed in output). Real copy required for a real pick.');

// ---------- roll 3 briefs, enforce structural difference ----------
const here = dirname(fileURLToPath(import.meta.url));
function rollVariants(s) {
  const out = execFileSync(process.execPath, [join(here, 'roll-brief.mjs'), '--variants', '3', '--seed', String(s)], { encoding: 'utf8', env: childEnv(), timeout: 30000, maxBuffer: 4 * 1024 * 1024 });
  return JSON.parse(out);
}
const axesOf = (b) => ({ layout: b.layoutArchetype, palette: b.hueFamily, voice: b.typographyVoice, polarity: b.polarity });
function pairwiseOk(briefs) {
  const problems = [];
  for (let i = 0; i < briefs.length; i++) for (let j = i + 1; j < briefs.length; j++) {
    const a = axesOf(briefs[i]), b = axesOf(briefs[j]);
    const diff = Object.keys(a).filter((k) => a[k] !== b[k]);
    if (diff.length < 2 || !diff.includes('layout')) problems.push(`variants ${i + 1}/${j + 1} differ only on [${diff.join(', ') || 'nothing'}]`);
  }
  return problems;
}
let briefs = null, problems = [];
for (let attempt = 0; attempt < 25; attempt++) {
  briefs = rollVariants(seed + attempt);
  problems = pairwiseOk(briefs);
  if (!problems.length) { seed = seed + attempt; break; }
}
if (problems.length) {
  console.error(`Could not roll 3 structurally distinct variants in 25 seeds: ${problems.join('; ')}. Reporting instead of rendering near-duplicates.`);
  process.exit(1);
}
console.log(`Rolled 3 variants (seed ${seed}), pairwise >=2 axes differ incl. layout:`);
briefs.forEach((b, i) => console.log(`  ${'ABC'[i]}: ${b.layoutArchetype} / ${b.palette} (hue ${b.hue ?? 'neutral'}, ${b.hueFamily}, ${b.polarity}) / ${b.typographyVoice}`));

// ---------- tokens per brief ----------
const VOICE_FONTS = {
  'Swiss Precision': '"Inter", "Helvetica Neue", sans-serif',
  'Warm Craft Serif': '"Source Serif 4", Georgia, serif',
  'Editorial Magazine': '"Newsreader", Georgia, serif',
  'Expressive Modern': '"Sora", "Space Grotesk", sans-serif',
  'Approachable Consumer': '"Nunito Sans", "DM Sans", sans-serif',
  'Industrial Technical': '"IBM Plex Sans", "Archivo", sans-serif',
  'Geist Precision': '"Geist", "Inter", sans-serif',
};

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

function tokensFor(brief) {
  const hue = brief.hue ?? 250;
  const mode = brief.polarity === 'dark' ? 'dark' : 'light';
  const P = generateScale({ l: mode === 'dark' ? 0.66 : 0.58, c: brief.hue === undefined ? 0.01 : 0.16, h: hue }, mode);
  const N = generateScale({ l: 0.5, c: 0.012, h: hue }, mode);
  const white = { l: 0.99, c: 0, h: 0 }, ink = { l: 0.17, c: 0.012, h: hue };
  let pFg = white, prim = null;
  for (const fg of [white, ink].sort((a, b) => contrastRatio(b, P[8]) - contrastRatio(a, P[8]))) {
    prim = solveBoth(P[8], fg, N[0]);
    if (prim) { pFg = fg; break; }
  }
  if (!prim) { pFg = white; prim = solveLightness(P[8], white, 4.5); }
  return {
    '--background': N[0], '--surface': N[1], '--card': mode === 'dark' ? N[2] : { l: 1, c: 0, h: 0 },
    '--foreground': N[11], '--muted-foreground': solveLightness(N[10], N[0], 4.5),
    '--primary': prim, '--primary-foreground': pFg, '--border': N[5], '--accent': P[2],
  };
}
const esc = escapeXml;

// Hero structures per archetype — deliberately different skeletons, same slots.
function heroHtml(brief, c) {
  const ctas = `<div class="ctas"><a class="btn" href="#">${esc(c.cta)}</a><a class="btn ghost" href="#">${esc(c.ctaSecondary)}</a></div>`;
  const text = `<p class="eyebrow">${esc(c.eyebrow)}</p><h1>${esc(c.headline)}</h1><p class="sub">${esc(c.sub)}</p>${ctas}`;
  const media = `<div class="media" aria-hidden="true"><div class="media-card"><span>${esc(c.brand)}</span></div></div>`;
  switch (brief.layoutArchetype) {
    case 'L1': return `<section class="hero split"><div>${text}</div>${media}</section>`;
    case 'L2': return `<section class="hero centered">${text}${media}</section>`;
    case 'L3': return `<section class="hero editorial"><div class="rule"></div>${text}</section>`;
    case 'L4': return `<section class="hero bento"><div class="bento-main">${text}</div><div class="bento-side">${media}<div class="stat"><strong>120+</strong><span>launches shipped</span></div></div></section>`;
    case 'L5': return `<section class="hero reversed">${media}<div>${text}</div></section>`;
    case 'L6': return `<section class="hero stacked"><h1 class="mega">${esc(c.headline)}</h1><div class="stacked-row"><p class="sub">${esc(c.sub)}</p>${ctas}</div></section>`;
    case 'L7': return `<section class="hero sidebar"><aside><p class="eyebrow">${esc(c.eyebrow)}</p><p class="sub">${esc(c.sub)}</p></aside><div><h1>${esc(c.headline)}</h1>${ctas}</div></section>`;
    default: return `<section class="hero split alt"><div>${text}</div>${media}</section>`; // L8
  }
}
function variantHtml(brief, c, label) {
  const vars = Object.entries(tokensFor(brief)).map(([k, v]) => `${k}:${formatOklch(v)}`).join(';');
  const font = VOICE_FONTS[brief.typographyVoice] || VOICE_FONTS['Swiss Precision'];
  const radius = { L1: '12px', L2: '999px', L3: '0px', L4: '20px', L5: '8px', L6: '4px', L7: '2px', L8: '16px' }[brief.layoutArchetype] || '12px';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Variant ${label}</title><style>
:root{${vars};--radius:${radius}}
*{box-sizing:border-box;margin:0}body{font-family:${font};background:var(--background);color:var(--foreground)}
nav{display:flex;justify-content:space-between;align-items:center;padding:18px 40px;border-bottom:1px solid var(--border)}
.logo{font-weight:700;letter-spacing:-.02em}.links{display:flex;gap:26px;font-size:14px;color:var(--muted-foreground)}
.hero{padding:72px 40px}.split,.reversed{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}
.centered{text-align:center;max-width:820px;margin:0 auto}.centered .ctas{justify-content:center}.centered .media{margin-top:44px}
.editorial{max-width:900px}.editorial .rule{height:3px;background:var(--primary);width:72px;margin-bottom:36px}
.bento{display:grid;grid-template-columns:1.4fr 1fr;gap:20px}.bento-main,.bento-side{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:40px}
.stacked .mega{font-size:76px;line-height:.98;letter-spacing:-.04em;max-width:12ch}.stacked-row{display:flex;gap:40px;align-items:end;margin-top:36px}
.sidebar{display:grid;grid-template-columns:280px 1fr;gap:56px}.sidebar aside{border-right:1px solid var(--border);padding-right:32px}
.eyebrow{text-transform:uppercase;letter-spacing:.14em;font-size:12px;color:var(--primary);font-weight:700;margin-bottom:18px}
h1{font-size:52px;line-height:1.04;letter-spacing:-.03em;margin-bottom:20px}.sub{font-size:18px;line-height:1.55;color:var(--muted-foreground);max-width:52ch}
.ctas{display:flex;gap:12px;margin-top:30px}.btn{background:var(--primary);color:var(--primary-foreground);padding:13px 24px;border-radius:var(--radius);text-decoration:none;font-weight:600;font-size:15px}
.btn.ghost{background:transparent;color:var(--foreground);border:1px solid var(--border)}
.media-card{background:var(--accent);border:1px solid var(--border);border-radius:var(--radius);min-height:300px;display:grid;place-items:center;font-weight:700;color:var(--muted-foreground)}
.stat{margin-top:20px}.stat strong{font-size:34px;display:block}.stat span{color:var(--muted-foreground);font-size:14px}
.features{padding:20px 40px 64px}.features h2{font-size:28px;letter-spacing:-.02em;margin-bottom:22px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.feat{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:24px}
.feat h3{margin-bottom:8px}.feat p{color:var(--muted-foreground);line-height:1.5;font-size:15px}
</style></head><body>
<nav><span class="logo">${esc(c.brand)}</span><span class="links">${(c.nav || []).map((n) => `<span>${esc(n)}</span>`).join('')}</span></nav>
${heroHtml(brief, c)}
<section class="features"><h2>${esc(c.sectionTitle)}</h2><div class="grid">${(c.features || []).map((f) => `<article class="feat"><h3>${esc(f.title)}</h3><p>${esc(f.body)}</p></article>`).join('')}</div></section>
</body></html>`;
}

mkdirSync(OUT, { recursive: true });
const labels = ['A', 'B', 'C'];
const pages = briefs.map((b, i) => variantHtml(b, content, labels[i]));
pages.forEach((p, i) => writeFileSync(join(OUT, `variant-${labels[i].toLowerCase()}.html`), p));
const tuple = (b) => `${b.layoutArchetype} · ${b.palette} · hue ${b.hue ?? 'neutral'} ${b.hueFamily} · ${b.polarity} · ${b.typographyVoice}`;
const compare = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Variant comparison</title><style>
body{font-family:system-ui,sans-serif;background:#181818;color:#eee;margin:0;padding:24px}
h1{font-size:20px;margin:0 0 4px}p{color:#aaa;margin:0 0 20px;font-size:14px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
figure{margin:0;min-width:0}figcaption{font-size:13px;margin-bottom:8px}figcaption strong{font-size:15px}
.frame{position:relative;width:100%;height:640px;overflow:hidden;border:1px solid #333;border-radius:10px;background:#fff}
iframe{position:absolute;left:0;top:0;width:1280px;height:1067px;border:0;transform:scale(.46875);transform-origin:0 0}
</style></head><body><h1>Pick a direction</h1><p>Same content, 3 rolled briefs (seed ${seed}). Nav + hero + one section each, rendered at 1280px and scaled. Winner's brief becomes design-brief.json; record the pick + one-line why.</p>
<div class="grid">${briefs.map((b, i) => `<figure><figcaption><strong>Variant ${labels[i]}</strong><br>${esc(tuple(b))}</figcaption><div class="frame"><iframe title="Variant ${labels[i]}" srcdoc="${esc(pages[i])}"></iframe></div></figure>`).join('')}</div>
</body></html>`;
writeFileSync(join(OUT, 'compare.html'), compare);
writeFileSync(join(OUT, 'variants.json'), JSON.stringify({ seed, contentAssumed: !contentPath, variants: briefs.map((b, i) => ({ label: labels[i], tuple: tuple(b), brief: b })) }, null, 2) + '\n');
console.log(`Wrote ${join(OUT, 'compare.html')} + variant-a/b/c.html + variants.json`);

// ---------- screenshot grid via Chromium CDP ----------
function findChrome() {
  if (process.env.CHROME_BIN && existsSync(process.env.CHROME_BIN)) return process.env.CHROME_BIN;
  const base = join(homedir(), '.cache', 'ms-playwright');
  try {
    for (const d of readdirSync(base).filter((x) => x.startsWith('chromium')).sort().reverse()) {
      const p = join(base, d, 'chrome-linux64/chrome'); if (existsSync(p)) return p;
    }
  } catch { /* fall through */ }
  for (const p of ['/usr/bin/chromium', '/usr/bin/google-chrome']) if (existsSync(p)) return p;
  return null;
}
const bin = findChrome();
if (!bin) { console.error('No Chromium found — compare.html written, compare.png skipped (set CHROME_BIN).'); process.exit(0); }
const profile = join(tmpdir(), `harness-chrome-${process.pid}-${Date.now()}`);
const chrome = spawn(bin, ['--headless=new', '--disable-gpu', ...(process.env.HARNESS_CHROME_NO_SANDBOX === '1' ? ['--no-sandbox'] : []), '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'pipe', 'pipe'], env: chromeEnv() });
try {
  const wsUrl = await new Promise((resolve, reject) => {
    let buf = ''; const to = setTimeout(() => reject(new Error(buf.slice(-200))), 30000);
    chrome.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) { clearTimeout(to); resolve(m[1]); } });
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pend = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
  const send = (method, params = {}, sessionId) => new Promise((res) => { const i = ++id; pend.set(i, res); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) })); });
  const t = await send('Target.createTarget', { url: 'about:blank' });
  const a = await send('Target.attachToTarget', { targetId: t.result.targetId, flatten: true });
  const sid = a.result.sessionId;
  await send('Page.enable', {}, sid);
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 860, deviceScaleFactor: 1, mobile: false }, sid);
  const fileUrl = 'file://' + resolve(OUT, 'compare.html');
  await send('Page.navigate', { url: fileUrl }, sid);
  await new Promise((r) => setTimeout(r, 1800));
  const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1920, height: 860, scale: 1 } }, sid);
  writeFileSync(join(OUT, 'compare.png'), Buffer.from(shot.result.data, 'base64'));
  console.log(`Wrote ${join(OUT, 'compare.png')} (screenshot grid, 1920px wide)`);
  ws.close();
} finally { chrome.kill('SIGKILL'); }
