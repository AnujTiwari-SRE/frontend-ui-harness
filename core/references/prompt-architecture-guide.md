# Prompt Architecture Guide — writing UI prompts that cannot drift

Most UI prompts fail because they describe vibes ("modern, clean, SaaS-style, responsive") instead of constraints. Left any decision ambiguous and a coding agent defaults to the generic mean: padded layouts, purple gradients, placeholder copy. Every build or refactor prompt in this system follows five blocks, in this order.

## Block 1 — Mandatory pre-code blueprint (≤ 20 lines)

Force the agent to commit *before* code: surface classification, the 3-axis blueprint (Concept × Aesthetic Preset × Data Density), the `Active Blueprints: 00 + …` selection, token preset, layout proportions, route/component map, and the fallback rules for sparse data. Half of all drift is architectural indecision surfacing mid-build; a committed blueprint makes drift visible and correctable.

## Block 2 — Preserve / Add / Modify contract

When handing an agent an existing file or reference, separate the three verbs explicitly:

- **Preserve** — what is frozen: layout grid, OKLCH tokens, spacing rhythm, the components that already pass verification.
- **Add** — what does not exist yet and must be built for real: routing, persistence/API wiring, auth, credits/entitlements, all 5 UI states.
- **Modify / delete** — which prototype shortcuts must be stripped: preview switchers, hardcoded mock arrays, demo-only toggles, placeholder origins.

Without this contract, agents either rewrite what worked or keep the scaffolding and call it the product.

## Block 3 — Deterministic data-to-UI conditionals

Never write "handle missing data gracefully." Write the exact rules the builder must implement:

```text
if photos.length === 0  -> omit Gallery; hero slot becomes the Quick-Facts Card
if photos.length === 1  -> photo in Hero only; omit Gallery
if services.length === 1 -> render the 2-column feature highlight, not a grid
if rating < 4.0 || reviewCount < 10 -> render no rating callout
if name.length > 28 -> truncate with ellipsis inside a min-w-0 container
```

Grammar is data too: specify inflection ("1 review" / "12 reviews", "an electrician" / "a plumber") instead of letting templates produce "is a electricians business".

## Block 4 — Explicit anti-pattern bans

Name the exact defects, never adjectives. The standing ban list (extend per project, never shorten silently):

- Raw hex / `rgb()` / raw palette classes outside token files; `transition-all`
- Solid status-coloured card floods (use subtle tint + border)
- Inline labels beside fixed-width inputs; labels beside `<textarea>`
- Desktop-visible mobile docks; fixed bars intersecting headings or hero media
- Broken or empty `<img>` slots; grey placeholder voids; duplicated hero photos in galleries
- Leaked pipeline/scraper voice; fabricated testimonials, stats, prices
- Weak-metric callouts (rating < 4.0 or < 10 reviews showcased as proof)

## Block 5 — Machine-verifiable acceptance gates

Translate taste into assertions an agent cannot argue with. The harness gates (lint-ui + verify.mjs) already assert, among others:

```text
labelRect.bottom <= controlRect.top + 2        (stacked labels)
img.complete && img.naturalWidth > 0           (zero broken media)
headerButton.height <= 48 at 375px             (no wrapped header CTAs)
documentElement.scrollWidth <= innerWidth      (zero horizontal overflow)
primary CTA visible within the initial viewport (above-the-fold rule, marketing/client surfaces)
no position:fixed box intersects any h1/h2 box (collision rule)
```

A prompt that ends with gates gets verified output; a prompt that ends with adjectives gets a first draft. When you add a project-specific rule, add its gate in the same sentence — if it cannot be measured, phrase it as a Preserve/Add/Modify instruction instead.
