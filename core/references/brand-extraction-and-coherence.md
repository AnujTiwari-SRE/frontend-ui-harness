# Brand Extraction, Axis Re-Roll, Variant Comparison & Site Coherence (v18)

Four scripts, one colour core (`scripts/lib/color.mjs` — OKLCH↔OKLab↔linear
sRGB, gamut mapping by chroma reduction, WCAG contrast, lightness solver,
Radix-role 12-step scales). Zero npm installs: raster/URL work drives the
already-required Chromium over raw CDP (no Playwright package needed;
`CHROME_BIN` overrides discovery). Raw colour values still live in
`tokens.css` only — every script below emits or edits that file, never
component code.

## 1. Brand extraction — `scripts/extract-brand.mjs`

```bash
node scripts/extract-brand.mjs --logo logo.svg            # exact fills
node scripts/extract-brand.mjs --logo logo.png            # canvas decode
node scripts/extract-brand.mjs --image screenshot.png
node scripts/extract-brand.mjs --url https://example.com  # computed-style census
node scripts/extract-brand.mjs --seed '#0ba58f'           # chat fallback (eyeballed)
# options: --out <dir> (default ./brand-extract)  --primary <#hex|oklch(…)>
```

Outputs: `tokens.css` fragment (`:root` + `.dark`, merge into the project
tokens), `design-brief.fragment.json` (swatches, picks, hints, contrast
matrix, `notes[]`, `assumed[]`), `swatches.md` (also printed).

How it works:

- **SVG** — `fill`/`stroke`/`stop-color` parsed exactly, weighted by painted
  area where knowable (rect/circle/ellipse), `<style>` colours counted once.
- **Raster** — Chromium canvas downscale to ≤256px, `getImageData`. Pixels
  with alpha < 128 are skipped (transparent ≠ white).
- **URL** — computed-style census weighted by √(area) × role (button/link/
  heading ≫ generic div; fixed cookie/consent banners excluded), plus
  `<meta name="theme-color">`, colour-named `:root` custom properties
  (`--primary`/`--brand`/…), and logo recursion (favicon → og:image → header
  logo img, decoded through the same pipeline, weighted strongly). Also
  extracts type hints (heading/body family, Google Fonts links) and median
  control radius. Density is not extracted — take it from the brief voice.
- **Quantisation** (OKLab): histogram bins → merge ΔE < 0.02 → seeded
  k-means refinement (k ≤ 8, chromatic only). Neutrals (chroma < 0.03) are
  split from chromatic swatches; the largest neutral is a background hint,
  never the primary.
- **Primary scoring:** `share^0.5 × chroma × lightness-usability`
  (usability penalises L > 0.85 and L < 0.25 — a primary must carry white
  text or read as a link). Ranked swatches are always printed: dominant ≠
  brand, so override with `--primary` when the pick is wrong. Accent = second
  distinct hue (> 40° away) or, if none, inferred hue-rotate +160 at reduced
  chroma (recorded in `assumed[]`). Monochrome brand → ink neutral primary.
- **Generation:** 12-step OKLCH scales (1–2 bg, 3–5 component, 6–8 borders,
  9–10 solid, 11–12 text; dark is its own curve, not an inversion) mapped to
  the semantic token names. `--brand` keeps the **raw** brand colour for
  feature use; `--primary` is contrast-solved (≥ 4.5 vs its foreground and vs
  background). Conflating the two is the classic generated-palette bug.
- **Purple band (hue 255–295):** if the brand *is* purple it is kept — the
  user's brand wins over the purple ban — and noted in the report. Accent and
  chart hues never invent purple.

## 2. Axis re-roll — `scripts/reroll.mjs`

**The law: never LLM-regenerate the page for one axis.** Palette / type /
radius / density are token axes — the script swaps values in `tokens.css`
only. Layout is a section-variant swap behind the shared props contract.
Everything else stays byte-stable, and `build.lock.json` hashes prove it.

```bash
node scripts/reroll.mjs --project <dir> --axis palette [--seed 7]
node scripts/reroll.mjs --project <dir> --axis type|radius|density
node scripts/reroll.mjs --project <dir> --axis layout --section hero
node scripts/reroll.mjs --project <dir> --init   # re-baseline lock after manual edits
```

- Palette/type draws come from `scripts/roll-brief.mjs` (called as a
  subprocess — the roll, purple ban, and diversity window still apply).
- Before writing, token-pair contrast is re-checked via `lib/color.mjs`;
  a re-roll that breaks a pair is **refused, unwritten**, with the failing
  pairs printed. After writing, locked axis slices + section hashes + every
  untouched file hash are asserted unchanged and the proof is printed.
- `design-brief.json` axis fields are updated to match; history is appended
  to the lock. No timestamps/random ids are embedded — same seed, same bytes.

### `build.lock.json` format

```json
{
  "version": 1,
  "axes": {
    "palette": { "hash": "<sha256 of palette token slice>", "value": "terracotta-linen", "hue": 38 },
    "type":    { "hash": "…", "value": "Warm Craft Serif" },
    "radius":  { "hash": "…", "value": "0.5rem" },
    "density": { "hash": "…", "value": "comfortable" },
    "layout":  { "hash": "…", "value": "L4" }
  },
  "sections": { "hero": "<sha256 of {variant, props}>", "features": "…" },
  "files": { "tokens.css": "<sha256>", "index.html": "<sha256>" },
  "history": [ { "axis": "palette", "section": null, "seed": 7, "summary": "…" } ]
}
```

Axis hash = SHA-256 of that axis's token slice (light+dark values of its
vars, JSON). Do not hand-edit; re-baseline with `--init` after intentional
manual changes.

### Sections manifest (`sections.json` in the project root)

```json
{
  "sections": [
    {
      "id": "hero",
      "variant": "split-media",
      "variants": [
        { "id": "split-media", "file": "sections/hero.split.html" },
        { "id": "centered", "file": "sections/hero.centered.html", "requires": ["headline", "cta"] },
        "editorial"
      ],
      "file": "sections/hero.html",
      "props": { "eyebrow": "…", "headline": "…", "body": "…", "cta": "…", "media": "…" }
    }
  ]
}
```

Shared props contract: every variant consumes the same slots
(`eyebrow/headline/body/cta/media` + section-specific extras). A variant may
declare `requires` slots; the swap is refused if props lack them. Variants
with `file` are copied over the section's `file`; bare-string variants are
manifest-only swaps for renderers that read the manifest. Content (`props`)
never changes during a layout re-roll — only the variant id (and its file).

## 3. Variant comparison — `scripts/compare-variants.mjs`

```bash
node scripts/compare-variants.mjs --content content.json --out variant-compare [--seed 42]
```

Rolls 3 briefs (`roll-brief.mjs --variants 3`) and enforces pairwise
difference on **≥ 2 axes including layout** (structural), re-rolling seeds
until true or reporting failure — hue-only variants are not a real choice.
Renders nav + hero + one section per variant from the **same** `content.json`
(real copy only; the built-in sample is flagged `assumed`) as static HTML
with each brief's tokens — no framework build. Emits `compare.html`
(iframe `srcdoc` grid at true 1280px, scaled, labelled with the tuple),
`variant-a/b/c.html`, `variants.json`, and `compare.png` (Chromium
screenshot grid for chat). Winner's brief becomes `design-brief.json`;
record the pick + one-line why there.

`content.json` shape: `{ brand, nav[], eyebrow, headline, sub, cta,
ctaSecondary, sectionTitle, features[{title, body}] }`.

## 4. Site coherence — `scripts/coherence.mjs` + `site.brief.json`

```bash
node scripts/coherence.mjs --site <dir>              # audit; exit 1 on hard drift
node scripts/coherence.mjs --site <dir> --styleguide # -> <dir>/styleguide.html
```

**Drift = an unrecorded override.** One brief governs the site; inheritance
runs site → page-type → page, each layer overriding only named axes, and
page overrides are recorded explicitly in the brief.

### `site.brief.json` schema (DTCG-shaped subset)

Tokens use the DTCG shape (`$value`/`$type`, `{group.token}` aliases, OKLCH
colour values) as an interchange subset — the brief stays the source of
truth; no Style Dictionary runtime dependency.

```json
{
  "name": "Acme",
  "tokens": {
    "color": {
      "brand":   { "$value": "oklch(0.66 0.13 178)", "$type": "color" },
      "primary": { "$value": "{color.brand}", "$type": "color" },
      "background": { "$value": "oklch(0.99 0.004 178)", "$type": "color" },
      "foreground": { "$value": "oklch(0.2 0.012 190)", "$type": "color" }
    },
    "radius": { "control": { "$value": "0.5rem", "$type": "dimension" } },
    "font":   { "sans": { "$value": "\"Inter\", system-ui, sans-serif", "$type": "fontFamily" } }
  },
  "chrome": { "nav": "nav-standard", "footer": "footer-standard" },
  "rhythm": { "sectionPadding": "clamp(2.5rem, 5vw, 4.5rem)", "container": "72rem" },
  "typeScale": [ { "name": "h1", "size": "2.125rem" }, { "name": "body", "size": "1rem" } ],
  "components": [ { "id": "hero", "variants": ["split-media", "centered"] }, "feature-grid" ],
  "pageTypes": {
    "marketing": { "archetype": "L4" },
    "app": { "rhythm": { "sectionPadding": "1.5rem" } }
  },
  "pages": [
    { "route": "/", "type": "marketing", "archetype": "L4", "overrides": [] },
    { "route": "/pricing", "type": "marketing",
      "overrides": [ { "axis": "chrome", "reason": "campaign nav, no footer links" } ] }
  ]
}
```

### Coherence rules (what the audit enforces)

Hard drift — exit non-zero:

- Raw colour literals (`#hex`, `rgb()`, `hsl()`, `oklch()`) in any page/
  component file. Raw values live in `tokens.css` only.
- `var(--x)` used but never defined in `tokens.css` / `site.brief.json`.
- Chrome mismatch: `<header>`/`<nav>`/`<footer>` markup hash differs across
  pages (active-state `aria-current`/`active` class whitelisted), or computed
  nav height/font/background differs across routes — unless a `chrome`
  override is recorded for that page in `site.brief.json`.

Warnings:

- Rhythm drift (> 4 distinct section top-paddings across routes; page-types
  may carry their own rhythm), body/h1 font drift, missing chrome on some
  pages, defined-but-unused tokens.

`--styleguide` renders `styleguide.html` from the brief (colour swatches
with resolved alias values, other tokens, type scale, chrome/rhythm,
components, pages + recorded overrides) — the human/agent reference and a
coherence fixture: if it drifts from the site, the brief is stale. Run the
audit in the verify path, not as an optional extra — per-page "small tweaks"
compound exactly when nobody is checking.

## Colour core — `scripts/lib/color.mjs`

```bash
node scripts/lib/color.mjs --self-test
```

API (other scripts code against this): `parseOklch`, `formatOklch`,
`oklchToLinearSrgb`, `gamutMapOklch`, `relativeLuminance`, `contrastRatio`,
`solveLightness`, `generateScale(seed, 'light'|'dark')` (12 Radix-role
steps), `hexToOklch`, `oklchToHex`, `deltaEOK` (+ `rgbToOklch`,
`oklchToOklab`/`oklabToOklch` helpers). Oklch objects `{l, c, h, alpha?}`,
l 0..1, c 0..~0.4, h degrees.
