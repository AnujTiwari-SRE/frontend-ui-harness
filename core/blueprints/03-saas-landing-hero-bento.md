# Blueprint 03: High-Conversion SaaS Marketing Landing Page

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "landing page", "marketing site", "homepage", "product site", "waitlist page", "launch page".
- Pairs with Baseline 00 (always), plus 26 (theme engine), 27 (motion); 24 (bento cards) only in bento-boxed composition mode or with a functional reason.
- **Composition routes (v20.6, first-class):** frameless-editorial (monumental type, hairline chapters, product object full-bleed), product-stage, ledger-hairline, split-bleed — chosen in brief.composition; bento-boxed is one option, not the landing default. ≥50% frameless/hairline sections, boxed ≤1/3, card-grid+bento ≤1, hero ≥56px@1440, H2 ≥32px ≥2 sizes.
- Product must be named and real in the copy when the user supplies one. When the user gives none, Stage 0.5 prompt repair (`core/references/prompt-repair-and-content-packs.md`) expands the brief from `core/content-packs/saas-landing.md`: a plausible sample product is allowed ONLY as recorded, badged sample content — every invented fact in `design-brief.json` `assumed[]`, rendered inside `data-assumed` regions with the `data-assumed-badge`, disclosed in the build report. Invented proof presented as real is banned.

## 2. Default Theme, Surface Ladder & Color Allocation
- Light Mode default with `editorial-sand`, `fintech-emerald`, or `vercel-mono`; Dark Mode default for devtool/infrastructure products.
- Ladder per Baseline 00; separation per composition section_map (none/hairline default on marketing; tint-band/boxed/stage where committed).
- 90/8/2 strictly: primary appears on the header CTA, hero primary CTA, active states, and small accents — never as section backgrounds or gradient washes.

## 3. Typography, Hierarchy & Concentric Geometry
- H1: `--text-display-xl`/`--text-display-lg` (≥56px@1440) display font, `font-semibold tracking-[-0.03em] leading-[1.06]`, `text-wrap: balance`.
- Subhead: `text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl`. Section H2 per Baseline fluid token; eyebrow pills 11px uppercase `tracking-[0.06em]`.
- Proof numbers are `tabular-nums` semibold; bento card titles 15px–16px semibold.
- Concentric: mockup frame `rounded-2xl border bg-card shadow-lg` with inner UI wells `rounded-xl`; CTA band `rounded-2xl` with inner cards `rounded-xl`.

## 4. Exact Layout Architecture & Spatial Rhythm
- SiteHeader: `h-16 sticky top-0 border-b bg-background/85 backdrop-blur` — BrandMark left, 4 nav links center (Product, Pricing, Docs, Changelog), ThemeToggle + Sign in (ghost) + Start free (primary) right; mobile Sheet drawer below 768px.
- Hero: `py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6`, centered or 60/40 asymmetric; order: eyebrow pill → H1 → subhead → CTA cluster (`h-11 px-6` buttons) → proof strip → framed product mockup or HeroIllustration.
- Feature proof per composition family: hairline index / ledger rows / product-object chapters / frameless reel — or, in bento-boxed mode only, `grid-cols-1 md:grid-cols-6 gap-4` bento rows.
- Then: mechanism chapters at varied rhythm (≥3 padding tiers, ≥2 widths, no consecutive identical rhythm), proof in ledger rows, closing statement + CTA on the canvas (framed CTA band only if composition commits it), SiteFooter.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Eyebrow: `rounded-full border border-border bg-surface px-3 py-1 text-[11px] uppercase tracking-[0.06em] text-muted-foreground` with a small primary dot.
- Every bento card pairs text (micro-label, title, 1-line benefit) with a LIVE interactive preview: mini chart with token colors, a copyable CLI command with CopyButton, a working toggle, or a keyboard-shortcut visual. Static icon-card walls are banned.
- Mockup: a real miniature of the product UI (sidebar, rows, chart) built from harness primitives — not a gray rectangle with bars.
- Proof strip: 3–4 metrics with `tabular-nums` figures and muted labels — ONLY from facts the user supplied. With no real metrics, the strip becomes mechanism proof instead (live preview, process steps, guarantees-to-confirm per the honesty gate §4.3) or badged sample metrics inside a `data-assumed` region; invented figures like "2.75M ops/sec" / "1,400+ teams" presented as real are banned.
- Footer: BrandMark + 3–4 link columns + live StatusWidget + legal row.
- Head block: title 10–65 chars in the pattern "Product — Outcome", meta description 50–170 chars, absolute canonical, full OG set (title, description, type, url), and a JSON-LD @graph with WebSite + Organization (plus SoftwareApplication on SaaS product pages).
- Discovery files: robots.txt with an absolute Sitemap line and sitemap.xml listing every public route ship in the static root from day one; the ui-seo skill owns this contract.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Above-the-fold content renders at `opacity: 1` immediately — scroll-triggered hero reveals are banned.
- CopyButton on the CLI snippet swaps Copy → Check for 1500ms; toggles in bento previews actually toggle.
- Nav links have hover underline offset animations (150ms, color/opacity only); CTAs `active:scale-[0.99]`.
- All interactive previews are keyboard reachable with visible `focus-visible` rings.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: complete page with the real product name and feature language; metrics are real, or badged sample, or replaced by mechanism proof — never invented-and-presented-as-real.
- Loading: the page is static-first; images/illustrations use token-colored SVG (HeroIllustration) so there is no broken-image state.
- Empty/Error: forms on the page (waitlist email) show inline validation and a tinted error line with Retry; success shows a success-tint confirmation, not a page change.
- Mobile: hero type steps down via the clamp; bento stacks 1-col; header collapses to the Sheet drawer; CTAs full-width `h-11`; targets ≥ 40px.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER purple-cyan (or any un-tokenized) gradients → ALWAYS flat token surfaces (lint anti-slop-gradient rule).
- NEVER Lorem ipsum / Acme copy → ALWAYS domain-authentic product copy (lint anti-slop-copy rule; verify.mjs rendered-copy scan).
- NEVER 3 identical icon cards without interactive proof → ALWAYS hairline index / ledger rows / bento (per composition mode) + live preview widgets.
- NEVER scroll-hidden hero content → ALWAYS opacity 1 above the fold.
- NEVER stock-photo heroes → ALWAYS product mockup or token SVG illustration.
- NEVER a landing page without canonical, JSON-LD, or sitemap entries → ALWAYS the full head contract; lint seo-* rules and the verify.mjs seo gates fail the build without them.
- NEVER two <h1> elements (wordmark text, hero, section title) → ALWAYS exactly one h1 per page; sections take h2.
- Verified by: lint-ui PASS; verify.mjs antiSlopCopy empty, contrast PASS both themes, no horizontal overflow at 390px.
- NEVER a hero whose primary CTA scrolls off on a 13-inch laptop → ALWAYS the full hero stack inside the first viewport at 1440x900.
- NEVER feature claims without proof → ALWAYS at least one proof element per bento row: a live interactive preview, a mechanism specific, or a real `tabular-nums` metric. A number invented to fill the slot is fabrication, not proof (honesty gate, prompt-repair reference §4).
- Cross-references: bento anatomy in Blueprint 24, theme choice in 26, motion discipline in 27, header/footer goldens via Blueprint 20 patterns.
- Delivery check: disable JavaScript; the hero, bento text, and CTA must still read completely (no JS-gated opacity).
- Delivery check: tab through the page; every bento preview control must be reachable and visibly focused.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
