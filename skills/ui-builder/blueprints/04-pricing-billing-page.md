# Blueprint 04: Pricing Tiers, Comparison Matrix & Billing Portal

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "pricing", "plans", "billing page", "subscription", "upgrade", "invoices", "usage limits".
- Two variants: public pricing page (marketing chrome) and in-app billing portal (app shell). Both share the tier and matrix anatomy.
- Pairs with Baseline 00 (always), plus 15 (invoice table), 18 (forms), 25 (states).

## 2. Default Theme, Surface Ladder & Color Allocation
- Light Mode default for public pricing; in-app billing inherits the app theme.
- Featured tier: `border-primary/60 ring-1 ring-primary/20 bg-card shadow-md`; flanking tiers plain `border-border bg-card`. The "Save 20%" pill uses `bg-success-subtle text-success border-success-border`.
- Solid neon "POPULAR" card floods are banned; emphasis comes from border, ring, and shadow only.
- Usage meters: track `bg-muted`, fill `bg-primary`; overage (> 85%) fill and label switch to warning tint tokens.

## 3. Typography, Hierarchy & Concentric Geometry
- Prices: 36px `font-semibold tabular-nums tracking-[-0.02em]` with a muted `/mo` suffix at 14px. All money and quotas are `tabular-nums`.
- Tier names H3 15px semibold; feature lines `text-sm`; matrix headers 11px uppercase micro-labels.
- Concentric: billing switch shell `rounded-xl bg-surface p-1` → pills `rounded-lg`; cards `rounded-2xl` with inner meter wells `rounded-full` tracks.

## 4. Exact Layout Architecture & Spatial Rhythm
- Header block: centered H1 + one-line subtitle + billing-cycle segmented switch (Monthly | Annual + Save 20% pill).
- Tier grid: `grid-cols-1 lg:grid-cols-3 gap-6 max-w-6xl mx-auto`; each card `rounded-2xl p-6 sm:p-8 flex flex-col justify-between` so CTAs align across tiers.
- Comparison matrix below: `overflow-x-auto` shell, sticky first column and header row, category group subheader rows.
- Billing portal variant: 3 usage meter cards on top, then the invoice DataTable (Blueprint 15) with PDF download actions and status badges.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Tier card order: name, 1-line description, price row, hairline divider, feature list (Check `size-4 text-primary shrink-0` per line), CTA pinned to the card bottom.
- Featured card adds the "Recommended" pill centered on its top edge (`-mt-3` overlap, `bg-primary text-primary-foreground`).
- Matrix cells: Check (included), Minus (excluded, muted), or a `tabular-nums` limit value; technical limits carry a tooltip (Blueprint 20 popover pattern).
- Usage meter: label row (name + `tabular-nums` "7,240 / 10,000 runs"), progress bar `h-2 rounded-full`, muted reset-date line; overage adds a warning-tint AlertSurface strip.
- Invoice rows: mono invoice ID + CopyButton, date, amount right-aligned, status pill (Paid success tint / Overdue destructive tint), Download icon button.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- The Monthly/Annual switch is a real tablist/segmented control: arrow keys move, selection animates prices (150ms opacity/transform only — numbers swap, never count via layout animation).
- Matrix tooltips open on hover AND focus; table is fully keyboard scrollable.
- CTA buttons: one primary (featured tier), outline elsewhere; `active:scale-[0.99]`.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: 3 tiers with realistic feature differentiation and prices in the product's actual currency context.
- Loading: skeleton cards at final geometry; matrix skeleton rows.
- Empty: billing portal with no invoices shows the 3-part empty state ("No invoices yet" + explanation + "View plans" CTA).
- Error: usage data failure shows a tinted AlertSurface with Retry inside the meter card; the rest of the page stays live.
- Mobile: tiers stack with the featured tier first; matrix scrolls horizontally inside its shell; switch stays ≥ 40px tall.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER 5-column cramped pricing grids → ALWAYS 3 tiers max per row.
- NEVER solid neon featured cards → ALWAYS border + ring + shadow emphasis.
- NEVER misaligned CTAs from variable card heights → ALWAYS `flex flex-col justify-between` with pinned CTA row.
- NEVER prices in proportional figures → ALWAYS `tabular-nums`.
- NEVER a billing page without usage + invoices when in-app → ALWAYS the portal extension.
- Verified by: lint-ui PASS; verify.mjs overflow audit at 390px (matrix shell scrolls, page does not), contrast PASS.
- NEVER annual prices shown without the monthly equivalent note → ALWAYS a muted per-month line under annual figures.
- NEVER a matrix cell that is only a color → ALWAYS Check, Minus, or a numeric value.
- Cross-references: invoice table in Blueprint 15, form rules in 18, empty/error anatomy in 25.
- Delivery check: flip Monthly/Annual ten times; prices must swap cleanly with no layout shift in the tier grid.
- Delivery check: at 390px the matrix must scroll inside its shell while the tier cards stack with the featured tier first.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
