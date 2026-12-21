# Blueprint 39: Parallax Layer Planning (transparent depth-layer scenes)

> **Opt-in blueprint (inside the router cap):** counts toward the 1–3 component blueprints and loads ONLY on an explicit layered-parallax trigger below. Ordinary parallax bands and scroll choreography stay Blueprints 27/34; 39 never loads just because a page has a hero.

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "parallax scene", "parallax story", "parallax layers", "parallax hero", "layered parallax", "depth layers", "transparent layers", "nano-banana" — or a validated brief declaring blueprint `39` / carrying `parallax_plan`. Plain "parallax" alone does not trigger (27/34 territory).
- Pairs with Baseline 00 (always) and the page blueprint (usually 03 landing or 12 showcase). Blueprint 34 owns pin/scrub choreography if the scenes are scroll-pinned; 27 owns micro-interactions; one engine per element per property (Blueprint 34 Section 5). Only one of 34/35/37/39 owns a given viewport's orchestrated moment.
- Marketing/showcase surfaces only. Workspaces, dashboards and data-dense boards never get depth-layer scenes (Tier 0 law).
- The plan comes before the assets: brief `parallax_plan` (schema below) validates `--strict` before any layer is drawn or generated. Generating first and planning around whatever came back is the failure this blueprint exists to prevent.
- Adapted pattern: google-gemini/demolab `nano-banana-parallax` skill (Apache-2.0, see THIRD-PARTY-NOTICES.md) — 5–6 scenes, 3 transparent depth layers per scene, text-readability check. Adapted, not vendored: no upstream code, prompts, assets or API keys ship in the kit.

## 2. The Scene/Layer Plan (brief schema)
`parallax_plan` in the enhance-brief (validator: `scripts/lib/parallax-plan.mjs`, mirrored in the API; pixel QA: `scripts/check-parallax-layers.mjs`):
- `asset_route`: `zero-spend-svg-canvas` (DEFAULT — hand-authored SVG/canvas planes from tokens, no key, no spend) or `byok-gemini-paid` (opt-in image generation on the user's own paid Gemini API key). Absent means zero-spend.
- `cost_ack` (paid route only, mandatory): `{acknowledged: true, warning}` where the warning names in words that the Gemini image route is **paid with no free tier** and generation is billed to the user's own key. Paid route without a real ack FAILS validation — spend is never entered silently, and the kit never supplies, stores or asks for the key in the brief.
- `scenes[1–6]`: a layered story is 5–6 scenes, a single hero scene is 1. Each scene: kebab `id`, `section` naming its `section_order` slot, `planes[]`, `text_safe_zones[]`, `fallback_poster`, `reduced_motion` (settled state, ≥15 chars), `small_screen` (`static|reduced-depth|poster`).
- `readability: {method: "pixel-contrast"}` — text over moving layers is proven by sampling the composited planes, never by eyeballing a screenshot.

## 3. The Three Planes
- Every scene is the same stack: **`z-scene`** (backdrop, anchors the scene), **`z-mid`** (mid-ground cutouts), **`z-near`** (foreground framing). Extra planes may repeat a role; no role may be absent. A missing plane is a validation FAIL, not a thinner scene.
- Every plane declares `transparent: true`, an `asset`, a `format` (`png|webp|svg|canvas` — jpeg has no alpha and can never be a plane), a `depth_factor` (0–1 scroll-travel multiplier), and `alt` text or `decorative: true`.
- Depth increases toward the viewer: every z-scene `depth_factor` < every z-mid < every z-near. Caps: z-scene ≤ 0.25 (the backdrop does not chase the scroll), z-near ≤ 0.7 (beyond that the foreground outruns reading).
- Depth comes from alpha cutouts composited over the scene. An opaque rectangle sliding over another opaque rectangle is a slideshow, and the alpha-bounds check (Section 8) fails it.
- Plane colours are tokens (zero-spend route) or token-checked generated assets (paid route): a layer that only reads against one palette is a defect. Generated planes are re-tokenised/scrimmed to the brief palette, never shipped raw because the generator liked them.

## 4. Text-Safe Zones & Readability
- Text never floats over unplanned layers. Every scene carrying text declares ≥1 `text_safe_zones[]` entry: `id`, `text_role` (`headline|body|cta`), normalised `rect {x,y,w,h}` (0–1 scene coordinates), `min_contrast` (≥4.5 body/cta, ≥3 large headline — WCAG AA floors), `scrim` (`token` = token-coloured scrim behind text, the reliable route; `none` = raw layers must pass alone), `text_token` (brief form) or `text_color` (QA-manifest form), and `themes: ["light","dark"]`.
- Both themes, always (theme-button law 14d): layers that read in dark wash out in light. Only a recorded `theme.mode: "single-explicit"` brief may declare one theme.
- Readability is measured on the composited stack (z-scene → z-mid → z-near) inside the zone rect: the 5th-percentile pixel contrast must meet the floor. "Readable on average" fails — glyphs land on the worst pixels, not the mean.
- Headline/CTA copy stays real DOM text in reading order over the planes; text baked into a generated layer image is banned (unreadable to assistive tech, untranslatable, and exactly what the zone check cannot see).

## 5. Asset Routes & the Transparent-Layer Pipeline
- **Zero-spend (default):** planes are authored SVG (token fills, real alpha) or canvas-drawn from tokens. No API key, no network, deterministic, themeable by construction. This is the route unless the user explicitly chooses otherwise.
- **BYOK Gemini (paid, opt-in):** the user generates layers with their own paid key outside the kit; the kit receives finished transparent PNG/WebP planes plus the plan. The brief records the route + cost ack, never the key. No free tier exists on that route — say so before the first generation, in the ack, not after the invoice.
- Pipeline contract (naming, alpha requirements, poster, QA manifest): `docs/PARALLAX-LAYER-PIPELINE.md`. Every scene ships its `fallback_poster` (the composed static frame) alongside the planes.
- Catalogue starting point: `templates-parallax-scene-template` (React) + `vanilla-templates-parallax-scene-template-html` (vanilla twin) — a token-drawn 3-plane scene with text-safe zone, poster fallback and reduced-motion settled state. Planned components are real imports / included twins with `data-component` markers, never marker-only.

## 6. Motion, Theme & Responsive Law
- One GPU allowlist: planes animate `transform`/`opacity` only (shared rAF + lerp engine, IntersectionObserver-gated, pauses off-screen). No layout-property travel, no `background-attachment: fixed`.
- Theme button (14d) is untouched by scenes: the toggle stays in the shell/header, reachable at 320/390, and switching theme re-renders planes from tokens (zero-spend) or swaps the checked asset set (paid) — both themes passed the zone check before build.
- Responsiveness (14e): matrix 320/390/768/1024/1440/2560, zero horizontal overflow (planes are clipped by the scene shell, never `100vw`), fluid type, touch ≥44px, no hover-only content. Per-scene `small_screen` behaviour is committed in the plan: `static` (composed poster state), `reduced-depth` (depth factors damped), or `poster` (fallback image only). No pinning below 1024px (Blueprint 34 law).
- Reduced motion: planes compose statically at settled offsets (or the poster shows), text in DOM order, zero scroll travel. The settled state is the design's resting frame, not a broken mid-animation.

## 7. Complete 5-State Pass
- Live: scenes travel on scroll forwards and backwards, text zones hold contrast at every progress value, including 0.
- Loading: poster first (reserved aspect-ratio, no CLS), planes fade in as they decode; headline/CTA are never gated on layer assets.
- Empty/Error: a failed plane asset leaves the poster + text fully readable — never a blank stage, never a hole where a layer should be.
- Mobile: committed `small_screen` behaviour renders; content order and copy identical to desktop.
- No-JS: poster + DOM text. The scene is an enhancement, never the content.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER generate assets before the plan validates → ALWAYS brief `parallax_plan` `--strict` first.
- NEVER enter the paid route silently → ALWAYS `byok-gemini-paid` + recorded cost ack naming paid/no-free-tier; zero-spend is the default.
- NEVER a missing plane, opaque rectangle plane, or jpeg plane → ALWAYS the z-scene/z-mid/z-near alpha stack.
- NEVER text over undeclared layers or baked into layer images → ALWAYS text-safe zones + DOM text.
- NEVER one-theme checking → ALWAYS light + dark zone contrast (single-explicit briefs excepted, recorded).
- NEVER parallax travel under reduced motion or full depth on small/touch → ALWAYS the committed settled/small-screen state.
- Verified by: `scripts/enhance-brief.mjs validate --strict` (plan structure, cost law, contrast floors), `scripts/check-parallax-layers.mjs <manifest>` (alpha-bounds per plane + 5th-percentile pixel contrast per zone per theme; unreadable text, missing plane and paid-without-ack fixtures FAIL), lint + check-responsive, and verify.mjs (reduced-motion pass, overflow matrix, theme toggle probe). Where a gate is not wired, label the audit manual — never claim a gate ran that did not.
- Delivery check: toggle the theme mid-scroll; zones stay readable in both. Enable reduced motion; scenes settle, nothing travels. Resize 1440 → 390; the committed small-screen state renders with no overflow and the toggle still reachable.
