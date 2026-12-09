# Visual Asset & Imagery Pipeline (v13)

Zero placeholders. A page ships with real, art-directed, palette-matched
assets — generated photography, transparent parallax subjects, or
bespoke structured illustration — or it does not ship. Gray boxes,
broken URLs, blurry gradient circles, generic abstract blobs, and crude
hand-coded SVG scenes are banned (the v0 anti-slop rule). The one
exception is honesty: a real business with no photos gets a structured
data card or a *clearly labeled* schematic — never a fabricated
"photo" of a storefront that does not exist.

## 1. The manifest contract

Every project that needs imagery carries `visual-manifest.json` at its
root — the single source the generator and the verifier both read:

```json
{
  "palette": "terracotta-linen",
  "assets": [
    { "id": "hero-workshop", "kind": "photo", "aspect": "16:9",
      "subject": "electrician rewiring a panel, warm workshop light",
      "usage": "hero", "parallax": null },
    { "id": "cutout-van", "kind": "cutout", "aspect": "4:5",
      "subject": "service van, three-quarter view, studio rim light",
      "usage": "hero-plane", "parallax": -0.18 },
    { "id": "how-it-works", "kind": "illustration", "style": "blueprint",
      "aspect": "4:3", "subject": "circuit schematic of a home panel",
      "usage": "section" }
  ]
}
```

`scripts/generate-visuals.mjs` consumes it and writes deterministic
files to `public/assets/generated/<id>.webp` (photos/cutouts) or
`<id>.svg` (structured illustration styles it can build natively).

## 2. Provider chain (env-configured, provider-agnostic)

`generate-visuals.mjs` tries, in order:
1. `GEMINI_API_KEY` → Gemini image model (photography + cutouts).
2. `OPENAI_API_KEY` → OpenAI image model.
3. `FAL_KEY` → Flux via fal.ai.
4. `COMFYUI_URL` → a local ComfyUI-compatible endpoint.
5. **Offline / no key:** manifest mode — validates the manifest, writes
   `public/assets/generated/MANIFEST.md` with the exact prompts and
   specs, and exits 0 with a clear "assets pending generation" report.
   The build proceeds; verify.mjs records ungenerated assets as
   `assets: pending` rather than failing on missing files the pipeline
   was never given a key to produce.

Prompts are assembled from the manifest + the active palette tokens, so
output is colour-harmonised by construction, not by luck.

## 3. Art-directed prompt recipes

### Editorial hero photography (16:9 / 4:5)
Specify: subject + action, lens (35mm environmental / 50mm portrait),
one directional light source, shallow depth of field, **40% clean
negative space on the headline side**, colour temperature harmonised to
`--background`, wardrobe/props accents in `--primary`. Ban stock-photo
smiles-at-camera and purple/blue gradient backdrops.

### Parallax foreground cutouts (1:1 / 4:5)
One isolated tactile subject (product, tool, architectural fragment),
studio rim light, shot on a clean removable background (or the exact
`--surface` token colour for a grounded plane), generous padding so the
plane can drift ±24px without clipping. Ships at `data-parallax`
−0.16…−0.18.

### Bespoke illustration — 5 sanctioned styles
1. **Tactile risograph / editorial grain** — 2–3 spot inks = `--primary`
   + `--accent` + paper `--background`; visible grain; no gradients.
2. **Isometric 3D cutaway** — 30° projection, clean tonal shading from
   the palette ladder, hairline edges.
3. **Layered cut-paper planes** — 3–4 separate depth layers exported
   individually for real scroll separation.
4. **Precision blueprint schematic** — token-coloured 1px lines on
   `--surface`, animated pulses (see motion reference); the right
   choice for technical/trust sections and zero-photo businesses.
5. **Fine monoline + spot colour** — 1.5px monoline in `--foreground`,
   one spot fill in `--primary`; editorial, quiet, cheap to render.

Hand-rolled SVG is allowed ONLY in styles 4–5 (structured, geometric,
token-coloured). Organic scenes are generated, never hand-coded.

### Atmospheric textures
Low-frequency noise (SVG feTurbulence at ≤ 3% opacity), architectural
shadow play, brushed linen/metal — always behind text at ≥ 7:1
contrast. A texture that fights the copy is a defect, not a style.

## 4. Integration standards (verified)

- Explicit `width` + `height` (or CSS `aspect-ratio`) on every `<img>` —
  CLS target < 0.05; verify.mjs fails dimension-less media.
- `object-fit: cover` with a deliberate `object-position` per asset
  (recorded in the manifest as `"position": "center 30%"` when the
  subject is high in frame).
- Inner 1px hairline ring (`box-shadow: inset 0 0 0 1px var(--border)`)
  on framed media; `fetchpriority="high"` on the LCP hero only;
  `loading="lazy"` + `decoding="async"` below the fold.
- Alt text describes the subject for real images; decorative planes get
  `alt=""` + `aria-hidden`.

## 5. Truthfulness (non-negotiable)

For real, unverified local businesses: `photos.length === 0` → the
Quick-Facts / dispatch card or a labeled blueprint-style schematic
("Illustrated service area map"), never a generated photo presented as
the business. Generated photography is for the *product's own*
marketing surfaces and fictional/demo content, where no real-world
claim is made. Ratings, reviews, and credentials follow the
design-thinking protocol: nothing fabricated, nothing showcased below
4.0 stars / 10 reviews.
