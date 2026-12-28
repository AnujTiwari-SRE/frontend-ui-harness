#!/usr/bin/env node
// generate-visuals.mjs — art-directed asset generation for the harness.
// Reads visual-manifest.json (see core/references/visual-asset-and-imagery-pipeline.md)
// and produces palette-matched assets in public/assets/generated/.
//
// Providers are NEVER auto-selected from ambient env keys (that spends
// money silently). A paid provider runs only when named explicitly AND
// cost-acknowledged:  --provider gemini|openai|fal --cost-ack
//   gemini  GEMINI_API_KEY (sent as x-goog-api-key header, never in URL)
//   openai  OPENAI_API_KEY          fal  FAL_KEY
//   comfyui COMFYUI_URL adapter POST {prompt,width,height} -> {image_base64}
//           (local/self-hosted: --provider comfyui, no cost ack; https +
//           public host by default, --allow-private for a LAN/local box)
// No --provider -> manifest mode: validates + writes MANIFEST.md, exit 0.
// A failing provider never falls through to another provider (that would
// spend on a second service unasked); the asset is reported PENDING.
// Structured SVG styles (blueprint, monoline) are generated natively with
// token colours — no provider needed, fully offline.
//
// Usage: node scripts/generate-visuals.mjs [visual-manifest.json] [--out public/assets/generated]

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { escapeXml, isSlug, fetchBounded, fetchJsonBounded, assertSafeUrl, redactSecrets, collapseText } from './lib/safe-path.mjs';

const args = process.argv.slice(2);
const manifestPath = args.find((a) => !a.startsWith('--')) || 'visual-manifest.json';
const outDir = args.includes('--out') ? args[args.indexOf('--out') + 1] : 'public/assets/generated';

if (!existsSync(manifestPath)) {
  console.error(`generate-visuals: ${manifestPath} not found. Create it per core/references/visual-asset-and-imagery-pipeline.md.`);
  process.exit(1);
}
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
if (!manifest.assets || !Array.isArray(manifest.assets)) { console.error('generate-visuals: manifest has no assets[]'); process.exit(1); }
const MAX_ASSETS = 64;
if (manifest.assets.length > MAX_ASSETS) { console.error(`generate-visuals: manifest has ${manifest.assets.length} assets, over the ${MAX_ASSETS} cap (split the manifest; each paid asset costs money)`); process.exit(1); }
for (const asset of manifest.assets) {
  if (!asset || !isSlug(asset.id)) { console.error(`generate-visuals: asset.id must be a kebab-case slug (got ${JSON.stringify(asset?.id)}); refusing to use it as a filename`); process.exit(1); }
  if (typeof asset.subject !== 'string' || !asset.subject.trim()) { console.error(`generate-visuals: asset ${asset.id} has no subject`); process.exit(1); }
}
if (new Set(manifest.assets.map((a) => a.id)).size !== manifest.assets.length) { console.error('generate-visuals: duplicate asset.id in manifest'); process.exit(1); }
// Explicit provider selection + cost acknowledgement for paid providers.
const providerArg = args.includes('--provider') ? args[args.indexOf('--provider') + 1] : null;
const PAID = { gemini: 'GEMINI_API_KEY', openai: 'OPENAI_API_KEY', fal: 'FAL_KEY' };
if (providerArg && !PAID[providerArg] && providerArg !== 'comfyui') { console.error(`generate-visuals: unknown --provider ${JSON.stringify(providerArg)} (gemini|openai|fal|comfyui)`); process.exit(2); }
if (providerArg && PAID[providerArg] && !args.includes('--cost-ack')) {
  console.error(`generate-visuals: --provider ${providerArg} is a PAID provider. Re-run with --cost-ack to acknowledge per-image charges on ${PAID[providerArg]}. Nothing was generated or charged.`);
  process.exit(2);
}
if (providerArg && PAID[providerArg] && !process.env[PAID[providerArg]]) { console.error(`generate-visuals: --provider ${providerArg} needs ${PAID[providerArg]} in the environment`); process.exit(2); }
if (providerArg === 'comfyui' && !process.env.COMFYUI_URL) { console.error('generate-visuals: --provider comfyui needs COMFYUI_URL in the environment'); process.exit(2); }
const allowPrivate = args.includes('--allow-private');
mkdirSync(outDir, { recursive: true });

const RATIOS = { '16:9': [1536, 864], '4:5': [1024, 1280], '1:1': [1024, 1024], '4:3': [1280, 960], '3:2': [1440, 960] };
const dims = (aspect) => RATIOS[aspect] || RATIOS['16:9'];

function promptFor(asset) {
  const pal = manifest.palette || 'the project palette';
  const base = asset.subject;
  if (asset.kind === 'photo') return `${base}. Editorial photography, ${asset.aspect === '4:5' ? '50mm lens' : '35mm lens'}, one directional light source, shallow depth of field, 40% clean negative space on the headline side, colour temperature harmonised to the ${pal} palette, no text, no watermark, no purple or blue gradient backdrop.`;
  if (asset.kind === 'cutout') return `${base}. Single isolated subject, studio rim lighting, clean solid background, generous padding on all sides, colour harmonised to the ${pal} palette, no text, no watermark.`;
  return `${base}. Editorial illustration, spot colours from the ${pal} palette, clean composition, no text.`;
}

// Native structured SVG (blueprint / monoline): token-coloured, geometric.
function nativeSvg(asset) {
  const [w, h] = dims(asset.aspect);
  const grid = [];
  for (let x = 0; x <= w; x += 64) grid.push(`<line x1="${x}" y1="0" x2="${x}" y2="${h}"/>`);
  for (let y = 0; y <= h; y += 64) grid.push(`<line x1="0" y1="${y}" x2="${w}" y2="${y}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escapeXml(asset.subject)}">
<rect width="${w}" height="${h}" fill="var(--surface)"/>
<g stroke="var(--border)" stroke-width="1">${grid.join('')}</g>
<g fill="none" stroke="var(--primary)" stroke-width="1.5">
<rect x="${w * 0.18}" y="${h * 0.2}" width="${w * 0.4}" height="${h * 0.5}" rx="4"/>
<circle cx="${w * 0.68}" cy="${h * 0.45}" r="${h * 0.18}"/>
<line x1="${w * 0.18}" y1="${h * 0.82}" x2="${w * 0.82}" y2="${h * 0.82}"/>
</g>
<g fill="var(--accent)"><circle cx="${w * 0.38}" cy="${h * 0.45}" r="5"/><circle cx="${w * 0.68}" cy="${h * 0.45}" r="5"/></g>
</svg>
`;
}

const LIMITS = { timeoutMs: 120000, maxBytes: 25 * 1024 * 1024 };
async function viaGemini(asset) {
  // Key in header only — never in the URL (URLs land in logs/proxies).
  const j = await fetchJsonBounded('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ parts: [{ text: promptFor(asset) }] }] }),
  }, { ...LIMITS, label: 'gemini' });
  const part = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part?.inlineData?.data) throw new Error('gemini: no image part');
  return Buffer.from(part.inlineData.data, 'base64');
}
async function viaOpenAI(asset) {
  const [w, h] = dims(asset.aspect);
  const size = w === h ? '1024x1024' : w > h ? '1536x1024' : '1024x1536';
  const j = await fetchJsonBounded('https://api.openai.com/v1/images/generations', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model: 'gpt-image-1', prompt: promptFor(asset), size }),
  }, { ...LIMITS, label: 'openai' });
  if (!j.data?.[0]?.b64_json) throw new Error('openai: no image data');
  return Buffer.from(j.data[0].b64_json, 'base64');
}
async function viaFal(asset) {
  const j = await fetchJsonBounded('https://fal.run/fal-ai/flux/dev', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Key ${process.env.FAL_KEY}` },
    body: JSON.stringify({ prompt: promptFor(asset) }),
  }, { ...LIMITS, label: 'fal' });
  const imgUrl = j.images?.[0]?.url;
  if (!imgUrl) throw new Error('fal: no image url');
  // Provider-returned URL is untrusted: https + public host + caps.
  const img = await fetchBounded(imgUrl, {}, { ...LIMITS, label: 'fal image download' });
  if (!img.ok) throw new Error('fal image download ' + img.status);
  return img.body;
}
async function viaComfy(asset) {
  const [w, h] = dims(asset.aspect);
  const base = assertSafeUrl(process.env.COMFYUI_URL, { allowPrivate, label: 'COMFYUI_URL' });
  const j = await fetchJsonBounded(new URL('/generate', base).href, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: promptFor(asset), width: w, height: h }),
  }, { ...LIMITS, allowPrivate, label: 'comfyui' });
  if (!j.image_base64) throw new Error('comfyui: no image_base64');
  return Buffer.from(j.image_base64, 'base64');
}
const PROVIDER_FNS = { gemini: viaGemini, openai: viaOpenAI, fal: viaFal, comfyui: viaComfy };

const report = [`# Generated assets — ${collapseText(manifest.palette) || 'palette unset'}`, ''];
let generated = 0, pending = 0;
for (const asset of manifest.assets) {
  const native = asset.kind === 'illustration' && ['blueprint', 'monoline'].includes(asset.style);
  if (native) {
    writeFileSync(join(outDir, asset.id + '.svg'), nativeSvg(asset));
    report.push(`- ${asset.id}.svg — native ${asset.style} SVG (token colours) — ${collapseText(asset.usage)}`);
    generated++;
    continue;
  }
  let done = false;
  if (providerArg) {
    try {
      const buf = await PROVIDER_FNS[providerArg](asset);
      if (!buf.length || buf.length > LIMITS.maxBytes) throw new Error(`${providerArg}: image size ${buf.length} out of bounds`);
      writeFileSync(join(outDir, asset.id + '.png'), buf);
      report.push(`- ${asset.id}.png — via ${providerArg} — ${collapseText(asset.usage)}${asset.parallax ? ` — parallax ${collapseText(asset.parallax)}` : ''}`);
      generated++; done = true;
    } catch (e) { report.push(`- ${asset.id}: ${providerArg} failed (${redactSecrets(e.message)}). No cross-provider fallback (that would spend unasked).`); }
  }
  if (!done) {
    pending++;
    report.push(`- ${asset.id} — PENDING (no provider produced it). Prompt: ${collapseText(promptFor(asset))}`);
  }
}
writeFileSync(join(outDir, 'MANIFEST.md'), report.join('\n') + '\n');
console.log(`generate-visuals: ${generated} generated, ${pending} pending -> ${outDir}/ (see MANIFEST.md)`);
if (pending && !providerArg) console.log('generate-visuals: manifest mode — no --provider named, so no paid provider was touched (ambient API keys are never auto-used). Pass --provider gemini|openai|fal --cost-ack, or --provider comfyui. Build proceeds; verify records assets as pending.');
