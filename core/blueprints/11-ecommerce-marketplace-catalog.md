# Blueprint 11: Commerce Catalog, PDP & Cart Drawer

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "shop", "store", "catalog", "marketplace", "product listing", "product page", "PDP", "cart", "checkout UI".
- Covers catalog grid + filters, product cards, and the slide-over cart. Checkout forms follow Blueprint 18.
- Pairs with Baseline 00 (always), plus 15 (sort/filter), 19 (cart sheet), 22 (media), 25 (states).

## 2. Default Theme, Surface Ladder & Color Allocation
- Light Mode default (`commerce-ink` or `editorial-sand`) for product photography clarity; dark only when the brand is dark-native.
- Cards on `--card`; media frames on `--surface`; discount badges are tint pills (success tint for savings, neutral for "New") — never saturated sale-red blocks.
- Primary appears on the header cart CTA state, Quick add hover pill, and the Checkout button only.

## 3. Typography, Hierarchy & Concentric Geometry
- Product titles `text-sm font-medium truncate`; brand lines 11px uppercase micro-labels; prices `tabular-nums font-semibold` with compare-at prices muted + strikethrough.
- Ratings (only when real reviews exist): star icons `size-3.5` filled `--chart-3` token color + `tabular-nums` review counts in muted text. No real reviews → no ratings row; never sample stars presented as real.
- Concentric: card `rounded-xl overflow-hidden`; media inset wells `rounded-lg`; cart line-item thumbs `rounded-lg`.

## 4. Exact Layout Architecture & Spatial Rhythm
- Shell: sticky SiteHeader with search bar + cart trigger (live `tabular-nums` count pill).
- Catalog: `max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)] gap-8`.
- Left: facet sidebar (Categories, Price range, Availability, Rating) — collapses into a mobile Drawer below 1024px.
- Right: results header (count + Blueprint 13 sort dropdown) + `grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6` product grid.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Product card: `rounded-xl border bg-card overflow-hidden group` — media `aspect-[4/5] bg-surface relative overflow-hidden` with `group-hover:scale-[1.03] transition-transform duration-300` on the image, ONE top-left badge max, hover-revealed "Quick add" pill bottom-center.
- Card footer `p-4`: brand micro-label, title, rating row, price row (price + compare-at).
- Facets: checkbox rows with `tabular-nums` counts; price dual-slider with mono min/max labels; "Clear all" ghost appears only when filters are active.
- Cart Sheet: header "Your bag · 3" (`tabular-nums`), scrollable items (64×80 thumbs, title, variant micro-label, `h-8 w-8` quantity steppers with `tabular-nums`, remove button), sticky footer: shipping progress meter ("₹480 away from free shipping" style with real currency), subtotal, promo input, full-width primary Checkout CTA.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Quick add is focus-revealed as well as hover-revealed; adding flies no layout — the cart count pill pulses once (scale, 150ms) and a toast confirms (Blueprint 21).
- Quantity steppers are real buttons with `aria-labels` ("Increase quantity"); the count is an `aria-live` region.
- Facet checkboxes are native inputs styled via tokens (accessible by default); the sort control is Blueprint 13.
- Image zoom on PDP uses transform only; gallery thumbs are buttons with `aria-pressed`.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: 9+ products with mixed availability and layout-stressing name lengths. Names, brands and prices are real when supplied; from a vague prompt they come from `core/content-packs/commerce-catalog.md` as badged sample content (`data-assumed` region + badge, prices ledgered in `design-brief.json` `assumed[]`). Ratings/review counts render ONLY with real reviews — a sample catalogue omits stars rather than inventing 4.8★ (212) (honesty gate, `core/references/prompt-repair-and-content-packs.md` §4).
- Loading: card skeletons at exact `aspect-[4/5]` media + footer bars (CLS < 0.05).
- Empty: zero-result filter state with icon disc + "No products match these filters" + "Clear filters" CTA; empty cart state inside the sheet with "Browse products".
- Error: a failed add-to-cart keeps the cart unchanged and toasts the reason; catalog load error = tinted panel with Retry.
- Mobile: facets in a Drawer with an "N results" apply button; grid 1-col → 2-col; cart steppers ≥ 40px touch height via padding.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER distorted image aspect ratios → ALWAYS fixed aspect media frames with `object-cover`.
- NEVER 5-badge thumbnail clutter → ALWAYS one badge per product.
- NEVER hidden cart totals → ALWAYS subtotal + shipping state in the sticky footer.
- NEVER prices without `tabular-nums` → ALWAYS mono figures for money.
- NEVER invented prices, compare-at discounts, ratings, sales counts, or scarcity claims presented as real → ALWAYS real data, or badged sample content with ledgered prices and single honest prices (no fake strikethrough discounts).
- NEVER hover-only purchase paths → ALWAYS focus-revealed Quick add.
- Verified by: lint-ui PASS; verify.mjs overflow PASS at 390px, tap-target audit PASS on steppers.
- NEVER a catalog whose sort is a native select → ALWAYS Blueprint 13 (lint raw-select rule).
- NEVER a cart that hides shipping until checkout → ALWAYS the progress meter and subtotal in the sheet footer.
- Cross-references: sort/filter in Blueprint 15, sheet in 19, media discipline in 22, states in 25.
- Delivery check: add 3 items, change quantities, remove one; the count pill, subtotal, and shipping meter must agree at every step.
- Delivery check: filter to zero products and confirm the empty state offers one clear reset action.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
