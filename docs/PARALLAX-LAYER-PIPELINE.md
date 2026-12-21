# Transparent-Layer Pipeline Contract (Blueprint 39)

How parallax depth-layer scenes are planned, produced and proven in this
kit. The blueprint is `core/blueprints/39-parallax-layer-planning.md`;
this doc is the asset pipeline contract it points at.

Adapted pattern: google-gemini/demolab `nano-banana-parallax` skill
(Apache-2.0, see `THIRD-PARTY-NOTICES.md`) — 5–6 scenes, 3 transparent
depth layers per scene, text-readability check. Adapted, not vendored:
no upstream code, prompts, assets or API keys ship here, and the default
route below spends nothing.

## 1. Plan first, assets second

The brief commits `parallax_plan` and
`node scripts/enhance-brief.mjs validate <brief.json> --strict` passes
before any layer is drawn or generated. Schema (validator:
`scripts/lib/parallax-plan.mjs`, mirrored in `api/src/brief-validate.mjs`):

```json
"parallax_plan": {
  "asset_route": "zero-spend-svg-canvas",
  "readability": { "method": "pixel-contrast" },
  "scenes": [{
    "id": "hero-depth", "section": "hero",
    "planes": [
      { "role": "z-scene", "asset": "layers/hero-backdrop.svg", "format": "svg",
        "transparent": true, "depth_factor": 0.08, "decorative": true },
      { "role": "z-mid", "asset": "layers/hero-ridge.svg", "format": "svg",
        "transparent": true, "depth_factor": 0.22, "decorative": true },
      { "role": "z-near", "asset": "layers/hero-foreground.svg", "format": "svg",
        "transparent": true, "depth_factor": 0.45, "alt": "Foreground framing shapes" }
    ],
    "text_safe_zones": [{
      "id": "headline-zone", "text_role": "headline",
      "rect": { "x": 0.08, "y": 0.1, "w": 0.6, "h": 0.3 },
      "min_contrast": 4.5, "scrim": "token", "text_token": "--foreground",
      "themes": ["light", "dark"]
    }],
    "fallback_poster": "layers/hero-poster.png",
    "reduced_motion": "Planes compose statically at settled offsets; text in DOM order.",
    "small_screen": "static"
  }]
}
```

Rules the validator enforces: 1–6 scenes; every scene has z-scene +
z-mid + z-near planes (extra planes may repeat a role, none may be
absent); every plane `transparent: true`, format `png|webp|svg|canvas`
(never jpeg — no alpha), depth ordered toward the viewer with caps
(z-scene ≤ 0.25, z-near ≤ 0.7); text-safe zones with WCAG AA contrast
floors (4.5 body/cta, 3 headline), normalised rects, both themes
(single-explicit briefs excepted); fallback poster, reduced-motion
settled state and small-screen behaviour committed per scene.

## 2. Asset routes — the cost law

| Route | What it is | Cost |
|---|---|---|
| `zero-spend-svg-canvas` | **Default.** Planes hand-authored as SVG (token fills, real alpha) or canvas-drawn from tokens. Deterministic, themeable, no key, no network. | Nothing. |
| `byok-gemini-paid` | Opt-in. Layers generated with the user's own Gemini API key, outside the kit; the kit receives finished transparent planes. | **Paid, no free tier.** Every generation is billed to the user's key. |

The paid route requires `cost_ack: { acknowledged: true, warning }` in
the brief, where the warning names the paid/no-free-tier fact in words.
Without it, validation fails (`parallax-cost-ack`) in the CLI, the API
mirror and the QA checker alike. The brief records the route and the
ack — never the key. The kit does not supply, store or transmit keys,
and no paid asset is vendored into the kit or its catalogue.

## 3. Plane asset contract

- **Alpha is the material.** z-mid/z-near planes are cutouts: the QA
  checker requires ≥2% transparent pixels and a non-empty content
  bounding box (reported per plane). An opaque rectangle fails
  (`parallax-plane-not-transparent`); a fully transparent layer fails as
  empty. The z-scene backdrop may be mostly opaque but not >98%
  transparent.
- **Same canvas per scene.** All planes of a scene share the scene's
  aspect ratio; the shell clips overflow (never `100vw`). Export at 2x
  the largest rendered size; keep each plane's payload in the scene
  budget and lazy-load below-fold scenes behind their poster.
- **Naming:** `layers/<scene-id>-<role>.<ext>` (`hero-depth-z-mid.svg`)
  plus `layers/<scene-id>-poster.png`. The plan's `asset` paths are the
  contract — renaming a file without updating the plan fails QA as a
  missing asset.
- **Poster:** every scene ships its composed static frame as the
  fallback poster (reduced motion, small screen, asset failure, no-JS,
  pre-decode placeholder with reserved aspect-ratio — no CLS).
- **Text is DOM.** Headline/CTA copy is never baked into a plane image.
- **Theme:** zero-spend planes re-render from tokens per theme; paid
  planes are produced/checked per theme. Both themes pass the zone
  check before build (theme-button law).

## 4. Readability QA (pixel contrast)

```bash
node scripts/check-parallax-layers.mjs <manifest.json> [--assets <dir>] [--tokens <tokens.css>] [--json]
```

Input is a QA manifest: a bare `parallax_plan` or a brief carrying one,
with asset paths resolved relative to `--assets` or the manifest. The
checker runs the structural plan rules first (missing plane, paid route
without ack, contrast floors — same codes as brief validation), then:

1. **Alpha-bounds** per raster plane (PNG decoded in-script, zero
   dependencies; colour types 0/2/3/4/6, 8/16-bit, non-interlaced).
   SVG planes get a structural check (viewBox present, no opaque
   full-canvas background on z-mid/z-near). Canvas/WebP planes are
   declared and warned as unchecked-pixels — the checker says so
   instead of pretending; export a PNG twin when pixel proof is needed.
2. **Pixel contrast** per text-safe zone per theme: planes composite
   z-scene → z-mid → z-near, the zone rect is sampled, and the
   5th-percentile WCAG contrast of the text colour must meet the
   zone's `min_contrast`. Zone colour resolves from `text_color`
   (QA form) or `text_token` via `--tokens` (`:root` light, `.dark`
   dark, oklch/hex). A declared token scrim is applied when the
   manifest resolves `scrim_color` + `scrim_opacity` (or `scrim_token`
   via `--tokens`); unresolved text colour fails closed, never skips.

Exit 0 pass, 1 violations, 2 usage/IO. Fixtures with the three named
failures live in `scripts/fixtures/parallax/` (unreadable text, missing
plane, paid route without ack — plus an opaque-plane case and a passing
scene); `scripts/check-parallax-layers.test.mjs` asserts them.

## 5. Runtime contract (what the built scene must do)

- Transform/opacity only, shared rAF + lerp, IntersectionObserver
  gating, pause off-screen; no `background-attachment: fixed`.
- Poster first, planes fade in on decode; headline/CTA never gated.
- Reduced motion: settled composition or poster, text in DOM order,
  zero travel. Small/touch: the plan's `small_screen` behaviour
  (`static|reduced-depth|poster`); no pinning below 1024px.
- Responsive matrix 320/390/768/1024/1440/2560 with zero horizontal
  overflow; theme toggle reachable at 320/390 and both themes checked.
- Starting point: catalogue `templates-parallax-scene-template`
  (React) / `vanilla-templates-parallax-scene-template-html` (twin).
