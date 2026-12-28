#!/usr/bin/env node
// coherence.mjs — Frontend UI Harness v18: one site.brief.json governing a
// multi-page site; drift is an unrecorded override, and this script finds it.
//   node scripts/coherence.mjs --site <dir>            audit (exit 1 on hard drift)
//   node scripts/coherence.mjs --site <dir> --styleguide [--out styleguide.html]
// Audit = static scan (hard-coded colours / non-token values across pages,
// vars used-but-undefined) + Chromium computed-style comparison of
// nav/header/footer/type/rhythm across routes + chrome hash identity.
// Hard drift (exit non-zero): raw colours in page files, chrome mismatch,
// undefined token vars. Warning: rhythm/type drift, unused tokens.
// site.brief.json schema: see core/references/brand-extraction-and-coherence.md
// (DTCG-shaped token subset: $value/$type, {aliases}, OKLCH values;
// inheritance site -> page-type -> page, overrides recorded explicitly).

import { readFileSync, writeFileSync, existsSync, readdirSync, lstatSync } from 'node:fs';
import { escapeXml, chromeEnv } from './lib/safe-path.mjs';
import { join, relative, extname } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : d; };
const SITE = opt('site', '.');
const STYLEGUIDE = args.includes('--styleguide');
const sha = (s) => createHash('sha256').update(s).digest('hex');

// ---------- site.brief.json: load + resolve inheritance ----------
const briefPath = join(SITE, 'site.brief.json');
const brief = existsSync(briefPath) ? JSON.parse(readFileSync(briefPath, 'utf8')) : null;
if (!brief && !STYLEGUIDE) console.log('NOTE: no site.brief.json — auditing against tokens.css + cross-page identity only. Add one (schema in brand-extraction-and-coherence.md) for recorded overrides.');
if (!brief && STYLEGUIDE) { console.error(`--styleguide needs ${briefPath} (schema + example in core/references/brand-extraction-and-coherence.md).`); process.exit(2); }

function flattenTokens(node, prefix = '', out = {}) {
  if (!node || typeof node !== 'object') return out;
  if ('$value' in node) { out[prefix] = node; return out; }
  for (const [k, v] of Object.entries(node)) if (!k.startsWith('$')) flattenTokens(v, prefix ? `${prefix}.${k}` : k, out);
  return out;
}
function resolveTokens(briefIn) {
  const flat = flattenTokens(briefIn?.tokens || {});
  const resolve = (val, seen = new Set()) => {
    if (typeof val !== 'string') return val;
    const m = val.match(/^\{([\w.-]+)\}$/);
    if (!m) return val;
    if (seen.has(m[1])) throw new Error(`token alias cycle at {${m[1]}}`);
    seen.add(m[1]);
    const target = flat[m[1]];
    if (!target) throw new Error(`token alias {${m[1]}} does not resolve`);
    return resolve(target.$value, seen);
  };
  const resolved = {};
  for (const [k, v] of Object.entries(flat)) resolved[k] = { ...v, resolved: resolve(v.$value) };
  return resolved;
}
// Effective brief for a page: site -> page-type -> page, overrides recorded.
function effectiveFor(route) {
  const page = (brief?.pages || []).find((p) => p.route === route) || {};
  const type = brief?.pageTypes?.[page.type] || {};
  return {
    chrome: { ...(brief?.chrome || {}), ...(type.chrome || {}), ...(page.chrome || {}) },
    rhythm: { ...(brief?.rhythm || {}), ...(type.rhythm || {}), ...(page.rhythm || {}) },
    archetype: page.archetype || type.archetype || null,
    overrides: page.overrides || [],
  };
}

// ---------- styleguide generation ----------
if (STYLEGUIDE) {
  const tokens = resolveTokens(brief);
  const esc = escapeXml; // includes quotes: values land inside style="…" attributes
  // Token names/values from site.brief.json are untrusted input to a <style>
  // block: allowlist both, drop (and report) anything that could break out.
  const TOKEN_NAME = /^[a-z][a-z0-9-]*$/;
  const tokenValueOk = (v) => typeof v === 'string' && v.length <= 200 && !/[;{}<>"'\\\n\r]/.test(v) && !/url\s*\(|expression\s*\(|javascript:/i.test(v);
  const safeTokens = Object.entries(tokens).filter(([k, v]) => {
    const name = k.replace(/\./g, '-');
    const ok = TOKEN_NAME.test(name) && tokenValueOk(String(v.resolved));
    if (!ok) console.error(`coherence: dropping unsafe token ${JSON.stringify(k)} = ${JSON.stringify(String(v.resolved).slice(0, 60))} from styleguide`);
    return ok;
  });
  const colours = safeTokens.filter(([, v]) => v.$type === 'color');
  const others = safeTokens.filter(([, v]) => v.$type !== 'color');
  const cssVars = safeTokens.map(([k, v]) => `  --${k.replace(/\./g, '-')}: ${v.resolved};`).join('\n');
  const safeSize = (v) => (/^[\d.]+(rem|em|px|%)$/.test(String(v ?? '')) ? String(v) : '1rem');
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(brief.name || 'Site')} — styleguide</title><style>
:root{\n${cssVars}\n}
body{font-family:system-ui,sans-serif;margin:40px;color:#1a1a1a;background:#fff}
h1{letter-spacing:-.02em}h2{margin-top:44px;border-bottom:1px solid #ddd;padding-bottom:8px}
.swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:14px}
.swatch{border:1px solid #ddd;border-radius:10px;overflow:hidden}.chip{height:72px}
.swatch div:last-child{padding:10px;font-size:12px}.swatch code{display:block;color:#555;margin-top:2px;word-break:break-all}
table{border-collapse:collapse;font-size:14px}td,th{border:1px solid #ddd;padding:7px 12px;text-align:left}
.type-sample{margin:10px 0}.muted{color:#666}
</style></head><body>
<h1>${esc(brief.name || 'Site')} — styleguide</h1>
<p class="muted">Generated by coherence.mjs --styleguide from site.brief.json. Reference + coherence fixture: if this page drifts from the site, the brief is stale.</p>
<h2>Colour tokens</h2><div class="swatches">
${colours.map(([k, v]) => `<div class="swatch"><div class="chip" style="background:${esc(v.resolved)}"></div><div><strong>${esc(k)}</strong><code>${esc(v.resolved)}${v.$value !== v.resolved ? ` (alias ${esc(v.$value)})` : ''}</code></div></div>`).join('\n')}
</div>
<h2>Other tokens</h2><table><tr><th>token</th><th>type</th><th>value</th></tr>
${others.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v.$type || '')}</td><td><code>${esc(v.resolved)}</code></td></tr>`).join('\n')}
</table>
<h2>Type scale</h2>
${(brief.typeScale || [{ name: 'display', size: '3.25rem' }, { name: 'h1', size: '2.125rem' }, { name: 'h2', size: '1.375rem' }, { name: 'body', size: '1rem' }, { name: 'small', size: '0.875rem' }]).map((t) => `<p class="type-sample" style="font-size:${safeSize(t.size)}">${esc(t.name)} — The quick brown fox <span class="muted">(${esc(t.size)})</span></p>`).join('\n')}
<h2>Chrome &amp; rhythm</h2>
<p>Nav: <code>${esc(brief.chrome?.nav || '—')}</code> · Footer: <code>${esc(brief.chrome?.footer || '—')}</code> · Section padding: <code>${esc(brief.rhythm?.sectionPadding || '—')}</code> · Container: <code>${esc(brief.rhythm?.container || '—')}</code></p>
<h2>Components</h2><ul>${(brief.components || []).map((c) => `<li><code>${esc(typeof c === 'string' ? c : c.id)}</code>${c.variants ? ` — variants: ${c.variants.map(esc).join(', ')}` : ''}</li>`).join('') || '<li class="muted">none recorded in site.brief.json</li>'}</ul>
<h2>Pages</h2><table><tr><th>route</th><th>type</th><th>archetype</th><th>recorded overrides</th></tr>
${(brief.pages || []).map((p) => `<tr><td>${esc(p.route)}</td><td>${esc(p.type || '')}</td><td>${esc(p.archetype || '')}</td><td>${(p.overrides || []).map((o) => esc(typeof o === 'string' ? o : `${o.axis}: ${o.reason || ''}`)).join('; ')}</td></tr>`).join('\n')}
</table></body></html>`;
  const out = opt('out', join(SITE, 'styleguide.html'));
  writeFileSync(out, html);
  console.log(`Wrote ${out} (${colours.length} colour tokens, ${others.length} other tokens, ${(brief.pages || []).length} pages).`);
  process.exit(0);
}

// ---------- audit: collect pages ----------
function collect(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (['node_modules', '.git', '.next', 'dist'].includes(name)) continue;
    const p = join(dir, name);
    const st = lstatSync(p);
    if (st.isSymbolicLink()) continue; // never follow links out of the site tree
    if (st.isDirectory()) collect(p, out);
    else if (['.html', '.css', '.tsx', '.jsx', '.vue', '.svelte'].includes(extname(p))) out.push(p);
  }
  return out;
}
const allFiles = collect(SITE);
const isTokenFile = (p) => /(^|\/)(tokens|globals|theme)[^/]*\.css$/.test(p) || p.endsWith('styleguide.html');
const pages = allFiles.filter((p) => extname(p) === '.html' && !p.endsWith('styleguide.html') && !p.endsWith('compare.html'));
const hard = [], warn = [];

// defined vars: tokens.css + site.brief tokens
const defined = new Set();
for (const p of allFiles.filter(isTokenFile)) {
  for (const m of readFileSync(p, 'utf8').matchAll(/(--[\w-]+)\s*:/g)) defined.add(m[1]);
}
if (brief) for (const k of Object.keys(resolveTokens(brief))) { defined.add('--' + k.replace(/\./g, '-')); defined.add('--' + k.split('.').pop()); }

// static scan: raw colours outside token files; undefined vars anywhere
const RAW = /#[0-9a-fA-F]{3,8}\b|\brgba?\([^)]*\)|\bhsla?\([^)]*\)|\boklch\([^)]*\)/g;
const used = new Set();
for (const p of allFiles) {
  const rel = relative(SITE, p);
  const text = readFileSync(p, 'utf8');
  text.split('\n').forEach((line, i) => {
    if (!isTokenFile(p)) {
      for (const m of line.matchAll(RAW)) {
        if (/url\(|href=|src=|content=|#[0-9a-f]{3,8}["']?\s*\/>/.test(line) && m[0].startsWith('#') && !/[:=]\s*["']?#/.test(line)) continue;
        hard.push(`${rel}:${i + 1} raw colour ${m[0]} — use a token var(--…) (raw values live in tokens.css only)`);
      }
    }
    for (const m of line.matchAll(/var\(\s*(--[\w-]+)/g)) {
      used.add(m[1]);
      if (defined.size && !defined.has(m[1])) hard.push(`${rel}:${i + 1} var(${m[1]}) used but never defined in tokens.css/site.brief.json`);
    }
  });
}
const unused = [...defined].filter((v) => !used.has(v) && !v.startsWith('--scrollbar'));
if (unused.length) warn.push(`${unused.length} token(s) defined but unused across the site: ${unused.slice(0, 8).join(', ')}${unused.length > 8 ? ', …' : ''}`);

// chrome hash identity (static): header/nav/footer markup, active-state stripped
function chromeOf(html) {
  const grab = (tag) => {
    const m = html.match(new RegExp(`<${tag}[\\s>][\\s\\S]*?</${tag}>`, 'i'));
    if (!m) return null;
    return m[0].replace(/\saria-current="[^"]*"/g, '').replace(/\sclass="([^"]*)"/g, (_, c) => ` class="${c.split(/\s+/).filter((x) => x !== 'active').join(' ')}"`).replace(/\s+/g, ' ').trim();
  };
  return { header: grab('header'), nav: grab('nav'), footer: grab('footer') };
}
const chromeHashes = {};
for (const p of pages) {
  const rel = relative(SITE, p);
  const chrome = chromeOf(readFileSync(p, 'utf8'));
  chromeHashes[rel] = Object.fromEntries(Object.entries(chrome).map(([k, v]) => [k, v ? sha(v).slice(0, 12) : null]));
}
for (const part of ['header', 'nav', 'footer']) {
  const byHash = {};
  for (const [rel, h] of Object.entries(chromeHashes)) if (h[part]) (byHash[h[part]] ||= []).push(rel);
  const hashes = Object.keys(byHash);
  if (hashes.length > 1) {
    const [main, ...rest] = hashes.sort((a, b) => byHash[b].length - byHash[a].length);
    if (byHash[main].length === byHash[rest[0]].length) {
      // tie (e.g. 2 pages): cannot tell which side drifted — report symmetrically
      hard.push(`<${part}> markup is not identical across pages: ${hashes.map((h) => `${byHash[h].join(', ')} (${h})`).join(' vs ')} — unrecorded chrome drift on one side`);
      continue;
    }
    for (const h of rest) for (const rel of byHash[h]) {
      const eff = effectiveFor('/' + rel.replace(/index\.html$/, '').replace(/\.html$/, ''));
      const recorded = eff.overrides.some((o) => (typeof o === 'string' ? o : o.axis) === 'chrome');
      (recorded ? warn : hard).push(`${rel}: <${part}> markup differs from the site chrome (hash ${h} vs ${main} on ${byHash[main].join(', ')})${recorded ? ' — recorded override, ok' : ' — unrecorded chrome drift'}`);
    }
  }
  const missing = pages.map((p) => relative(SITE, p)).filter((rel) => !chromeHashes[rel][part] && part !== 'header');
  if (missing.length && pages.length > 1 && missing.length < pages.length) warn.push(`<${part}> missing on: ${missing.join(', ')}`);
}

// ---------- audit: computed styles across routes (Chromium CDP) ----------
function findChrome() {
  if (process.env.CHROME_BIN && existsSync(process.env.CHROME_BIN)) return process.env.CHROME_BIN;
  const base = join(homedir(), '.cache', 'ms-playwright');
  try { for (const d of readdirSync(base).filter((x) => x.startsWith('chromium')).sort().reverse()) { const p = join(base, d, 'chrome-linux64/chrome'); if (existsSync(p)) return p; } } catch { /* none */ }
  for (const p of ['/usr/bin/chromium', '/usr/bin/google-chrome']) if (existsSync(p)) return p;
  return null;
}
const MEASURE_JS = `(() => {
  const cs = (el) => el ? getComputedStyle(el) : null;
  const nav = document.querySelector('header, nav'), footer = document.querySelector('footer');
  const h1 = document.querySelector('h1');
  const sections = [...document.querySelectorAll('section, main > div')].slice(0, 12)
    .map(el => Math.round(parseFloat(getComputedStyle(el).paddingTop)));
  return {
    nav: nav ? { height: Math.round(nav.getBoundingClientRect().height), font: cs(nav).fontFamily, bg: cs(nav).backgroundColor, color: cs(nav).color } : null,
    footer: footer ? { font: cs(footer).fontFamily, bg: cs(footer).backgroundColor } : null,
    h1: h1 ? { font: cs(h1).fontFamily, size: cs(h1).fontSize } : null,
    body: { font: getComputedStyle(document.body).fontFamily, bg: getComputedStyle(document.body).backgroundColor, color: getComputedStyle(document.body).color },
    sectionPaddings: sections,
  };
})()`;
async function computedAudit() {
  const bin = findChrome();
  if (!bin || !pages.length) { warn.push('computed-style audit skipped (no Chromium or no HTML pages) — static checks only'); return; }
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
    await send('Page.enable', {}, sid); await send('Runtime.enable', {}, sid);
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false }, sid);
    const measured = {};
    for (const p of pages) {
      await send('Page.navigate', { url: 'file://' + (p.startsWith('/') ? p : join(process.cwd(), p)) }, sid);
      await new Promise((r) => setTimeout(r, 700));
      const r = await send('Runtime.evaluate', { expression: MEASURE_JS, returnByValue: true }, sid);
      measured[relative(SITE, p)] = r.result?.result?.value;
    }
    ws.close();
    // compare each field against the modal value across routes
    const fields = [
      ['nav.height', (m) => m?.nav?.height, 'hard'], ['nav.font', (m) => m?.nav?.font, 'hard'],
      ['nav.bg', (m) => m?.nav?.bg, 'hard'], ['footer.font', (m) => m?.footer?.font, 'hard'],
      ['body.font', (m) => m?.body?.font, 'warn'], ['body.bg', (m) => m?.body?.bg, 'warn'],
      ['h1.font', (m) => m?.h1?.font, 'warn'],
    ];
    for (const [name, get, level] of fields) {
      const vals = Object.entries(measured).map(([rel, m]) => [rel, get(m)]).filter(([, v]) => v !== undefined && v !== null);
      if (vals.length < 2) continue;
      const counts = {}; for (const [, v] of vals) counts[v] = (counts[v] || 0) + 1;
      const modal = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
      for (const [rel, v] of vals) if (String(v) !== String(modal))
        (level === 'hard' ? hard : warn).push(`${rel}: computed ${name} = ${v} (site modal: ${modal})`);
    }
    // rhythm: section padding values should come from a small shared set
    const allPads = [...new Set(Object.values(measured).flatMap((m) => m?.sectionPaddings || []).filter((v) => v > 0))].sort((a, b) => a - b);
    if (allPads.length > 4) warn.push(`section rhythm drift: ${allPads.length} distinct section top-paddings across routes (${allPads.join(', ')}px) — expected a shared rhythm scale (<=4)`);
    console.log('Computed-style snapshot:');
    for (const [rel, m] of Object.entries(measured)) console.log(`  ${rel}: nav ${m?.nav ? m.nav.height + 'px' : '—'} bg=${m?.nav?.bg ?? '—'} bodyFont=${(m?.body?.font || '').split(',')[0]} pads=[${(m?.sectionPaddings || []).join(',')}]`);
  } finally { chrome.kill('SIGKILL'); }
}
await computedAudit();

console.log(`\nCoherence audit — ${SITE} (${pages.length} pages, ${allFiles.length} files scanned)`);
console.log('Chrome hashes:', JSON.stringify(chromeHashes));
for (const w of warn) console.log(`WARN  ${w}`);
for (const h of hard) console.log(`DRIFT ${h}`);
if (hard.length) { console.error(`\nCOHERENCE FAIL: ${hard.length} hard drift item(s), ${warn.length} warning(s). Fix the drift or record it as an override in site.brief.json.`); process.exit(1); }
console.log(`\nCOHERENCE PASS: no hard drift (${warn.length} warning(s)).`);
