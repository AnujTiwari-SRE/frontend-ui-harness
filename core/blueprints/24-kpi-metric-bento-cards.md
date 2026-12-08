# Blueprint 24: KPI Metric Cards & Container-Responsive Bento Tiles

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "KPI", "metric card", "stat tile", "bento", "summary cards", "overview tiles" — and inside Blueprints 01 (Row 1), 03 (bento showcase), 12 (project grid), 15 (table summary strip).
- Pairs with Baseline 00 (always), plus 16 (sparklines/charts inside tiles).

## 2. Default Theme, Surface Ladder & Color Allocation
- Tiles on `--card` with the mode-correct shadow (dark specular top edge mandatory); hover firms the border to `--border-strong`.
- Delta pills: positive `bg-success-subtle text-success border-success-border`; negative `bg-destructive-subtle text-destructive border-destructive-border`; neutral deltas use the info or neutral pair — direction alone never picks the color (a latency DROP is positive).
- Sparklines use `var(--chart-1)` by default; a second series uses `var(--chart-2)`.

## 3. Typography, Hierarchy & Concentric Geometry
- Label: 11px uppercase micro-label; figure: `text-2xl sm:text-[28px] font-semibold tracking-[-0.02em] tabular-nums`; comparison text `text-xs text-muted-foreground`.
- Bento titles 15px–16px semibold; bento body `text-sm text-muted-foreground`.
- Concentric: KPI card `rounded-xl`; bento card `rounded-2xl` → inner interactive well `rounded-xl`; pills `rounded-full`.

## 4. Exact Layout Architecture & Spatial Rhythm
- Every card wraps in a `@container` context (`container-type: inline-size`): narrow placements (< 320px) stack figure over delta; wider placements align in rows (`@sm:flex-row` behavior).
- KPI grid: `grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4` (dashboard) or `grid-cols-2 sm:grid-cols-4 gap-3` (compact strips).
- Card padding: `p-4 sm:p-5` KPI; `p-6` bento with `flex flex-col justify-between gap-5`.
- Summary-strip variant (above tables): 4 tiles, compact height, no sparklines, figures 20px.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- MetricCard top row: micro-label left + muted `size-4` icon right. Middle: the figure. Bottom row: delta pill + comparison period ("vs 7d") + optional 48×20 sparkline right-aligned.
- Delta pill: arrow icon (TrendingUp/Down `size-3.5`) + `tabular-nums` percentage; the pill always pairs with its comparison text — a naked percentage is banned.
- BentoCard: top text block (micro-label, title, 1-line benefit) + framed interactive mini-surface (`rounded-xl border bg-surface p-3.5`) demonstrating real behavior (mini chart, toggle, copyable command, live filter).
- Loading shimmer respects the same internal grid: label bar, figure bar, pill ghost.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- KPI cards are informational by default (not links); when a card IS a drill-down, the whole card is one link with a visible focus ring and the delta pill stays non-interactive inside it.
- Bento interactive wells contain real controls (buttons/switches) with their own focus states — nested interactive elements never sit inside a card-level link.
- Hover: border-color 150ms only; no lift/shadow growth on data tiles (bento marketing cards may use a 1.02 image scale inside the well).
- Container responsiveness is CSS-only (`@container` queries); no JS resize observers for card layout.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: four metrics with realistic magnitudes, mixed delta directions, and comparison periods.
- Loading: geometry-matched skeleton tiles (CLS < 0.05).
- Empty: a metric with no data shows "—" figure + muted "No data yet" + the setup CTA as a text link (never a fake zero).
- Error: tile-level tint strip at the card bottom with Retry icon button; sibling tiles stay live.
- Mobile: 1-col stack then 2-col; figures stay 24px+; touch targets n/a unless drill-down (then full card ≥ 56px tall).

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER naked delta percentages → ALWAYS pill + comparison period.
- NEVER fake zeros for missing data → ALWAYS the "—" + setup path.
- NEVER viewport-breakpoint card internals → ALWAYS `@container` responsiveness.
- NEVER colored figure text for deltas → ALWAYS neutral figure + tint pill.
- NEVER static bento cards on marketing pages → ALWAYS an interactive well.
- Verified by: verify.mjs spatial audit (card padding floors), CLS audit; lint-ui PASS.
- NEVER KPI figures that change width as values update → ALWAYS tabular-nums with reserved figure width.
- NEVER more than one sparkline style per dashboard → ALWAYS a single line/area language per surface.
- Cross-references: dashboard placement in Blueprint 01, charts in 16, bento marketing use in 03.
- Delivery check: place the same card at 280px and 560px container widths; internals must reflow via container queries without overlap.
- Delivery check: a missing metric must render the em-dash state, never a zero.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
- Cross-check: every color in the built surface resolves to a ladder or tint token; every number renders in tabular figures.
