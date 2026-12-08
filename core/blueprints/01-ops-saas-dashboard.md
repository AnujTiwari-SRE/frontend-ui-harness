# Blueprint 01: Executive & Cloud Operations SaaS Dashboard

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "dashboard", "analytics", "ops console", "admin home", "metrics overview", "build me a dashboard for X".
- Default archetype for any SaaS/ops product home screen. Pairs with Baseline 00 (always), plus 14 (command palette), 15 (table + filter bar), 16 (charts), 24 (KPI cards).
- If the product is incident-focused rather than metrics-focused, route to Blueprint 02 instead.

## 2. Default Theme, Surface Ladder & Color Allocation
- Preset `precision-slate`; Dark Mode default for cloud/ops products, Light Mode for business SaaS.
- Ladder per Baseline 00 Section 2: canvas `--background`, rail `--surface`, cards `--card`, popovers/active rows `--elevated`, hairlines `--border`.
- 90/8/2: neutral surfaces dominate; status appears only as tint pills and delta badges; `--primary` reserved for the single header CTA, active nav indicator, and focus rings.
- Chart series strictly `var(--chart-1..5)`; delta pills use `bg-success-subtle text-success` / `bg-destructive-subtle text-destructive` with matching borders.

## 3. Typography, Hierarchy & Concentric Geometry
- Page H1 per Baseline (`clamp(1.375rem, 1.5vw + 0.875rem, 1.875rem)` semibold); section H2 16px–18px semibold `tracking-[-0.015em]`; card H3 15px semibold.
- KPI figures: 26px–28px `font-semibold tabular-nums tracking-[-0.02em]`. Every number on the page is `tabular-nums`; IDs and timestamps are `JetBrains Mono`.
- Concentric: segmented switchers live in `rounded-xl bg-surface p-1` shells with `rounded-lg` active tabs; KPI cards `rounded-xl` with inner sparkline wells `rounded-lg`.

## 4. Exact Layout Architecture & Spatial Rhythm
- Shell: collapsible 240px sidebar (64px collapsed) per Blueprint 20 + sticky `h-14` PageHeader; canvas `p-4 sm:p-6 lg:p-8 space-y-6`.
- Row 1: KPI grid `grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4` of MetricCards (Blueprint 24).
- Row 2: asymmetric `lg:grid-cols-12 gap-6` — 8-col ChartCard (Blueprint 16) + 4-col ActivityTimeline (Blueprint 17). Never a monotonous 50/50 split.
- Row 3: full-width card `p-5` with FilterBar above a DataTable (Blueprint 15).
- Mobile: rows stack in order KPI → chart → timeline → table; the table scrolls inside its own `overflow-x-auto` shell.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Sidebar: workspace switcher at top, grouped nav with 11px uppercase section labels, active row `bg-elevated` + 2px left `--primary` indicator, pinned footer system-health widget (StatusWidget).
- PageHeader: breadcrumb or title left; right cluster = Cmd+K search pill, NotificationBell, ThemeToggle, ONE primary CTA ("Deploy service" / "Create project" — a domain verb, never "Submit").
- MetricCard: micro-label, 26px figure, tinted delta pill, muted comparison line ("Peak 162,900 req/m · 24h window"), 40px sparkline in `var(--chart-1)`.
- ChartCard: title + tabular aggregate + segmented 24h | 7d | 30d switcher + multi-series area chart with hover crosshair tooltip.
- ActivityTimeline: `max-h-[380px] overflow-y-auto`, timestamp gutter, semantic dots, CopyButton on IDs, hover-revealed Inspect action.
- DataTable: 48px rows, sticky `bg-surface` header, tinted status pills, right-aligned numeric columns.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- `Cmd+K` / `Ctrl+K` opens the CommandPalette (Blueprint 14) from anywhere; palette actions navigate rows and trigger the primary CTA.
- Table rows are focusable; sort headers are buttons with `aria-sort`; filter popovers follow Blueprint 15 keyboard rules.
- All transitions `150ms cubic-bezier(0.2, 0, 0, 1)` on color/border/transform/opacity; cards `hover:border-border-strong`; press feedback `active:scale-[0.99]` on the CTA.
- Create/deploy opens a ResponsiveDialog (Blueprint 19) whose submit mutates the live table and prepends a timeline event — the demo must feel wired, not static.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: domain-authentic metrics (requests/min, p99 latency, error rate, active pods) with realistic magnitudes.
- Loading: skeleton KPI tiles, chart block, and table rows matched to final geometry (CLS < 0.05).
- Empty: filtered table with zero rows shows the 3-part empty state with "Reset filters" CTA; timeline empty state offers "Adjust range".
- Error: chart and table regions fail independently as tinted AlertSurfaces with Retry; the shell never collapses.
- A state-switcher bar (Live | Loading | Empty | Error) is included when the dashboard is built as a standalone preview.
- Mobile: KPI grid 1-col then 2-col; chart keeps `h-[280px]`; touch targets ≥ 40px; inputs 16px.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER equal 50/50 card grids as the only layout → ALWAYS the asymmetric 8/4 workspace row.
- NEVER hardcoded hex chart colors → ALWAYS `var(--chart-1..5)`.
- NEVER solid status KPI cards → ALWAYS neutral card + tint pill.
- NEVER clipped tables on mobile → ALWAYS `overflow-x-auto` shell or column shedding.
- NEVER missing `tabular-nums` on any figure → verify.mjs numeric audit + lint type rules.
- Verified by: verify.mjs overflow/contrast/CLS audits on `/` and the dashboard route in both themes; lint-ui PASS on the stack.
- NEVER a dashboard whose only interactive element is a date picker → ALWAYS the palette, filters, sort, and a working create dialog.
- NEVER sparklines without data → ALWAYS 20+ plausible points per series.
- Cross-references: shell anatomy in Blueprint 20, KPI anatomy in 24, chart rules in 16, table rules in 15, timeline rules in 17.
- Delivery check: open the built dashboard and resize 1440 → 390 → 1440; no region may overlap, clip, or lose its CTA at any width.
- Delivery check: toggle the theme twice; the sidebar health widget, chart colors, and tint pills must remain legible in both modes.
