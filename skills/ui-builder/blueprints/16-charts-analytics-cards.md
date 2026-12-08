# Blueprint 16: High-Craft Data Visualization & Chart Cards

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "chart", "graph", "analytics card", "sparkline", "metrics graph", "traffic chart" — and inside Blueprints 01, 03, 24 wherever data is visualized.
- Pairs with Baseline 00 (always), plus 24 (the KPI card that often hosts the aggregate), 25 (chart states).

## 2. Default Theme, Surface Ladder & Color Allocation
- Card on `--card`; chart plot area transparent; gridlines `var(--border)` at 45% opacity, horizontal dashed only.
- Series strictly `var(--chart-1..5)` in order; area fills are vertical gradients of the series color (22% opacity at top → 0% at baseline).
- Tooltip on `--popover/95` with backdrop blur; legend pills neutral with series-color dots.

## 3. Typography, Hierarchy & Concentric Geometry
- Card header: eyebrow micro-label, H3 title 15px semibold, aggregate 26px `font-semibold tabular-nums` + tint delta pill.
- Axis ticks: 11px `tabular-nums text-muted-foreground`. Tooltip values `tabular-nums font-medium`; tooltip timestamp mono or `tabular-nums`.
- Concentric: timeframe switcher `bg-surface p-1 rounded-xl` → active tab `rounded-lg bg-card shadow-xs`; the card is `rounded-xl`, the plot well is unframed (no inner border box).

## 4. Exact Layout Architecture & Spatial Rhythm
- Card: `rounded-xl border bg-card p-5 space-y-4`; header is a flex split (title block left, switcher right, wrapping on mobile).
- Chart height: `h-[260px]` standard, `h-[300px]` for the primary dashboard chart; sparklines 40px (KPI) or 48×20 inline (bento).
- Legend row below the header or above the plot: clickable pills with dot + label + aggregate.
- The chart never touches card edges: plot inset by the card padding; axis labels inside the plot box.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Switcher: 24h | 7d | 30d segmented control (Blueprint 03 concentric pattern); switching re-renders data with a 180ms opacity fade, no layout shift.
- Axes: horizontal dashed gridlines only (4–5 lines); zero vertical gridlines; zero heavy axis borders — a single baseline hairline.
- Tooltip: crosshair line + floating card following pointer AND keyboard focus (arrow keys step data points when the chart has focus), listing timestamp + per-series dot/value rows.
- Legend pills toggle series visibility on click (with `aria-pressed`); hidden series render at 15% opacity in the legend.
- Empty data region: centered icon + "No data in this range" + "Widen range" action, inside the exact chart height.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- The chart container is focusable (`tabIndex={0}`, `role="img"` with a dynamic `aria-label` summarizing trend + latest values); arrow keys move the tooltip point when focused.
- Hover crosshair snaps to the nearest data point; pointer leave hides the tooltip after 100ms.
- Series toggle pills are real buttons; switcher follows the segmented-control keyboard pattern (arrows + Home/End).
- Motion: line draw-in is banned on data-dense ops charts; fades only (opacity 180ms), fully disabled under reduced motion.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: 24h of plausible multi-series data with realistic variance (no sine-wave-perfect fake data).
- Loading: skeleton plot (gridline ghosts + one shimmer area path) at the exact chart height — CLS < 0.05.
- Empty: the in-height empty state above; Error: tinted AlertSurface inside the card body with Retry, header and switcher still functional.
- Disabled/hover states: switcher tabs show hover bg; the active tab is unambiguous in both themes.
- Mobile: header stacks (title block, then switcher full-width); chart keeps its height; legend wraps; tooltip clamps inside the card.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER hardcoded hex series colors → ALWAYS `var(--chart-1..5)` (lint chart-token rule).
- NEVER vertical gridlines or boxed plot borders → ALWAYS horizontal dashed hairlines only.
- NEVER rainbow series beyond 5 → ALWAYS the token ramp, with additional series as dashed variants.
- NEVER a spinner over the chart → ALWAYS the geometry-matched skeleton.
- NEVER inaccessible canvas-only charts → ALWAYS the focus + aria summary contract.
- Verified by: verify.mjs chartChecks (series colors resolve to chart tokens), CLS audit, contrast PASS.
- NEVER a chart whose tooltip shows raw floats → ALWAYS formatted values (units, 1 decimal max) with tabular-nums.
- NEVER y-axes starting at arbitrary minima to exaggerate movement → ALWAYS zero-based for counts, documented min for latencies.
- Cross-references: card chrome in Blueprint 24, states in 25, color system in 26.
- Delivery check: toggle every legend pill off and on; the plot must reflow without changing the card height.
- Delivery check: read the chart's aria-label aloud; it must state the trend and the latest value understandably.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
