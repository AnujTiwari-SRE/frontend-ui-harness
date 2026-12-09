#!/usr/bin/env node
// generate-visuals.mjs — art-directed asset generation for the harness.
// Reads visual-manifest.json (see core/references/visual-asset-and-imagery-pipeline.md)
// and produces palette-matched assets in public/assets/generated/.
//
// Provider chain (first configured wins, per asset kind):
//   GEMINI_API_KEY  -> Gemini image model        (photo, cutout, illustration)
//   OPENAI_API_KEY  -> OpenAI image model        (photo, cutout, illustration)
//   FAL_KEY         -> Flux via fal.ai           (photo, cutout, illustration)
//   COMFYUI_URL     -> adapter endpoint POST {prompt,width,height} -> {image_base64}
//   none            -> manifest mode: validates + writes MANIFEST.md, exit 0
// Structured SVG styles (blueprint, monoline) are generated natively with
// token colours — no provider needed, fully offline.
//
// Usage: node scripts/generate-visuals.mjs [visual-manifest.json] [--out public/assets/generated]

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const manifestPath = args.find((a) => !a.startsWith('--')) || 'visual-manifest.json';
const outDir = args.includes('--out') ? args[args.indexOf('--out') + 1] : 'public/assets/generated';

if (!existsSync(manifestPath)) {
  console.error(`generate-visuals: ${manifestPath} not found. Create it per core/references/visual-asset-and-imagery-pipeline.md.`);
  process.exit(1);
}
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
if (!manifest.assets || !Array.isArray(manifest.assets)) { console.error('generate-visuals: manifest has no assets[]'); process.exit(1); }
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
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${asset.subject}">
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

async function viaGemini(asset) {
  const key = process.env.GEMINI_API_KEY;
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${key}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: promptFor(asset) }] }] }),
  });
  if (!res.ok) throw new Error('gemini ' + res.status);
  const j = await res.json();
  const part = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part) throw new Error('gemini: no image part');
  return Buffer.from(part.inlineData.data, 'base64');
}
async function viaOpenAI(asset) {
  const [w, h] = dims(asset.aspect);
  const size = w === h ? '1024x1024' : w > h ? '1536x1024' : '1024x1536';
  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model: 'gpt-image-1', prompt: promptFor(asset), size }),
  });
  if (!res.ok) throw new Error('openai ' + res.status);
  const j = await res.json();
  return Buffer.from(j.data[0].b64_json, 'base64');
}
async function viaFal(asset) {
  const res = await fetch('https://fal.run/fal-ai/flux/dev', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Key ${process.env.FAL_KEY}` },
    body: JSON.stringify({ prompt: promptFor(asset) }),
  });
  if (!res.ok) throw new Error('fal ' + res.status);
  const j = await res.json();
  const img = await fetch(j.images[0].url);
  return Buffer.from(await img.arrayBuffer());
}
async function viaComfy(asset) {
  const [w, h] = dims(asset.aspect);
  const res = await fetch(process.env.COMFYUI_URL.replace(/\/$/, '') + '/generate', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: promptFor(asset), width: w, height: h }),
  });
  if (!res.ok) throw new Error('comfyui ' + res.status);
  const j = await res.json();
  return Buffer.from(j.image_base64, 'base64');
}
const PROVIDERS = [
  ['GEMINI_API_KEY', viaGemini], ['OPENAI_API_KEY', viaOpenAI], ['FAL_KEY', viaFal], ['COMFYUI_URL', viaComfy],
].filter(([env]) => process.env[env]);

const report = [`# Generated assets — ${manifest.palette || 'palette unset'}`, ''];
let generated = 0, pending = 0;
for (const asset of manifest.assets) {
  const native = asset.kind === 'illustration' && ['blueprint', 'monoline'].includes(asset.style);
  if (native) {
    writeFileSync(join(outDir, asset.id + '.svg'), nativeSvg(asset));
    report.push(`- ${asset.id}.svg — native ${asset.style} SVG (token colours) — ${asset.usage}`);
    generated++;
    continue;
  }
  let done = false;
  for (const [env, fn] of PROVIDERS) {
    try {
      const buf = await fn(asset);
      writeFileSync(join(outDir, asset.id + '.png'), buf);
      report.push(`- ${asset.id}.png — via ${env} — ${asset.usage}${asset.parallax ? ` — parallax ${asset.parallax}` : ''}`);
      generated++; done = true; break;
    } catch (e) { report.push(`- ${asset.id}: ${env} failed (${e.message}), trying next provider`); }
  }
  if (!done) {
    pending++;
    report.push(`- ${asset.id} — PENDING (no provider produced it). Prompt: ${promptFor(asset)}`);
  }
}
writeFileSync(join(outDir, 'MANIFEST.md'), report.join('\n') + '\n');
console.log(`generate-visuals: ${generated} generated, ${pending} pending -> ${outDir}/ (see MANIFEST.md)`);
if (pending && !PROVIDERS.length) console.log('generate-visuals: manifest mode — no image provider configured (set GEMINI_API_KEY, OPENAI_API_KEY, FAL_KEY, or COMFYUI_URL). Build proceeds; verify records assets as pending.');
