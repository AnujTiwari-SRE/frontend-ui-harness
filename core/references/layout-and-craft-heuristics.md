# Layout & Craft Heuristics — composition, sparse data, ergonomics

The layout companion to `design-thinking-protocol.md`. These rules are deterministic: when a condition holds, the transformation is not a matter of taste. verify.mjs enforces the geometric subset (see `skills/ui-verify`).

## Hero & section composition

- **Asymmetric split:** landing, marketing and client heroes use a `7/5` desktop grid — `grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr)` — with the eyebrow pill, H1, lead paragraph (`max-w-[54ch]`), dual CTAs and a 3-column verified quick-facts strip grouped *inside the primary column*. A CTA that drifts into the other column or floats below a gap is an orphaned CTA: a defect, not a style.
- **Proximity is meaning.** Related items stay glued: headline + its paragraph + its actions form one visual group with tight internal spacing; groups separate with the section rhythm. If the eye cannot find the anchor in one pass, the grouping is wrong.
- **Merge thin sections.** A one-sentence About, a two-line Reviews note and a Coverage line are not three full-width bands. Merge sparse neighbours into one balanced 2-column split card instead of stacking empty-feeling vertical stripes.
- **Above the fold = actionable.** On marketing and client surfaces the primary CTA is visible in the initial viewport at 1440×900 *and* 375×812 — no scroll, no exceptions (verify.mjs gate).

## Deterministic sparse & zero-media fallbacks (the worst-data rule)

Templates are judged on their worst listing, not their best demo. Apply exactly:

- `photos.length === 0` → **omit the gallery section entirely** and convert the hero's visual slot into a structured Quick-Facts / Info Summary Card (hours, service area, contact, dispatch info). Never render an empty placeholder box, a grey void, or a "no photos" panel.
- `photos.length === 1` → the photo appears in the hero only; **omit the gallery** (never duplicate the hero photo into a gallery grid).
- `items.length === 1` → the grid collapses into a balanced 2-column horizontal feature card: details left, primary action + metadata right. A lone card stretched across a 3-column grid reads as a loading error.
- `rating < 4.0 || reviewCount < 10` → no rating callout (see the protocol's trust discipline).
- Long strings are data too: the longest realistic business name, address and service title must truncate or wrap inside `min-w-0` flex children without pushing actions off-screen.

## Fixed & sticky geometry

- A fixed or sticky element must never intersect a heading or hero media — at the top of the page or scrolled (verify.mjs collision gate). The classic failure is a fixed promo bar slicing through the hero photo and the next section's H2.
- **Mobile bottom action docks** are scoped strictly to `@media (max-width: 767px)`, padded with `padding-bottom: max(0.65rem, env(safe-area-inset-bottom))`, and the page footer carries matching clearance. A dock visible on desktop, or covering content on mobile, fails verification.

## Form & mobile chrome ergonomics

- **Labels always stack:** `<label>` sits directly above its control (`display: flex; flex-direction: column; gap: 0.4rem` on the field wrapper, control at `width: 100%`). Inline labels beside fixed-width inputs — and labels baseline-aligned next to a `<textarea>` — are banned outright (verify.mjs label gate: `labelRect.bottom <= controlRect.top + 2`).
- Mobile inputs (`< 768px`): `font-size: 16px` minimum (stops iOS focus zoom) and `min-height: 44px` targets.
- **Mobile headers never wrap:** brand containers take `min-w-0` + ellipsis truncation; compact header CTAs take `white-space: nowrap` and `min-height: 40px`. At 375px no header button exceeds 48px in height (verify.mjs gate) and the business name never gets pushed off-screen by its own phone button.
- Exactly **one** obvious primary action per viewport. If two elements compete for the eye as "the" action, one of them is demoted to secondary/ghost.

## Universal thin rounded scrollbar (v17)

Every scroll surface in a harness project — the root scroller and every
inner container (tables, code blocks, drawers, modals, sidebars, listboxes,
split panes) — wears the same thin, pill-rounded, token-coloured scrollbar.
It is defined once in `tokens.css` and never re-implemented per component:

- Tokens: `--scrollbar-size: 6px`, `--scrollbar-radius: 999px`,
  `--scrollbar-track: transparent`, and `--scrollbar-thumb` /
  `--scrollbar-thumb-hover` / `--scrollbar-thumb-active` as `color-mix`
  derivations of `--foreground` / `--primary` in `:root` and `.dark`. Any
  palette — curated, seed-hue, Geist, or a Homepage-Preservation extract —
  recolours the scrollbar automatically. Raw values are banned here as
  everywhere else.
- Engines: `::-webkit-scrollbar*` (6px width/height, transparent track,
  pill thumb with a 1px transparent border + `background-clip: padding-box`
  for the inset look, hidden arrow buttons, transparent corner) for
  Chromium/Safari, and `scrollbar-width: thin; scrollbar-color:` on `html`
  and `*` for Firefox.
- Containment: dialogs, sheets, drawers, popovers, selects and command
  lists carry `overscroll-behavior: contain` from the same stylesheet
  block, so an inner scroll never chains into the page behind an overlay.
- Radix `ScrollArea` stays the choice for designed scroll regions (custom
  thumb, cross-browser); the global layer is the guarantee for everything
  else, including plain `overflow-auto` wrappers.
- Enforcement: lint fails a project whose root stylesheet lacks the layer
  (`scrollbar-rules`); verify measures the rendered scrollbar (probe
  element, both themes) and warns above 10px (`scrollbar` report section).
