# Blueprint 15: Enterprise Data Table + Faceted FilterBar

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "table", "data grid", "list with filters", "export CSV", "admin list", "records page" — and inside Blueprints 01, 04, 06, 07, 09 wherever tabular data appears.
- Pairs with Baseline 00 (always), plus 13 (facet popovers reuse listbox mechanics), 24 (summary tiles above dense tables).

## 2. Default Theme, Surface Ladder & Color Allocation
- Shell on `--card`; header row on `--surface`; row hover `bg-elevated/50`; selected rows `bg-primary-subtle/40`.
- Status cells are tint pills only; numeric columns carry no color except delta values in success/destructive text.
- Filter chips on `--elevated`; the Reset action is ghost; Export is the single outline button; no primary inside the table region.

## 3. Typography, Hierarchy & Concentric Geometry
- Headers: 11px `font-medium uppercase tracking-[0.06em] text-muted-foreground`. Primary cell: `font-medium text-foreground`. Body cells `text-sm`.
- All numeric, currency, and latency cells: right-aligned `tabular-nums`. IDs: `font-mono text-xs text-muted-foreground` + inline CopyButton.
- Concentric: shell `rounded-xl` → inner wells n/a; filter popovers `rounded-xl p-1.5` → rows `rounded-lg`; chips `rounded-full`.

## 4. Exact Layout Architecture & Spatial Rhythm
- FilterBar: `flex flex-wrap items-center justify-between gap-2 pb-4` — left cluster (search + facet triggers + active chips + Reset), right cluster (column visibility + Export CSV).
- Table shell: `rounded-xl border border-border bg-card overflow-x-auto`; the table itself `w-full` with a sticky header inside vertical scroll regions where used.
- Row height 48px–52px (`py-3` cells); pagination footer `px-4 py-3 border-t flex items-center justify-between`.
- Above-table option: a 4-tile summary strip (Blueprint 24) when the table is the page's main surface (Blueprint 32 pass 4).

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Search input: `w-full sm:w-64 h-10 md:h-9` with Search icon, debounced 200ms filtering.
- Facet trigger: outline button showing facet name + active count pill ("Status · 2"); popover = checkbox list (Blueprint 13 rows with checkboxes) + "Clear" footer action.
- Active chips: `bg-elevated rounded-full px-2.5 py-1 text-xs flex items-center gap-1.5` with an X button each; Reset (ghost) appears only when any filter is active.
- Header cells: sortable ones are buttons with ArrowUpDown/Caret icons and `aria-sort` on the `<th>`; a resize/visibility menu lives in the column-visibility popover (checkbox list).
- Body rows: `border-b border-border/60 transition-colors hover:bg-elevated/50`; row actions (View, Edit, overflow menu) reveal on hover AND focus-within; checkbox column for bulk selection with a header select-all.
- Bulk bar: when ≥ 1 row is checked, a floating bar (`sticky bottom-4 mx-auto w-fit rounded-full border bg-popover shadow-lg px-4 py-2`) shows "N selected" + bulk actions + Clear.
- Pagination: "Showing 1–10 of 42" in `tabular-nums` + Prev/Next outline buttons + optional page-size Blueprint 13 select.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Sort headers are native buttons (Enter/Space toggles direction, announced via `aria-sort`); focus rings visible on every header and row action.
- Checkbox selection supports Shift+click range select; the bulk bar is reachable by Tab and announced via `aria-live`.
- Filter popovers: Escape closes and refocuses the trigger; selections apply live (no Apply button) except in the column-visibility popover.
- Transitions: row background 150ms color only; no layout animation on filter changes (content swaps, CLS budget respected).

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: 10+ rows of domain-authentic records with mixed statuses, regions, and numeric spreads.
- Loading: skeleton rows at exact 48px height with cell-width-matched bars.
- Empty: filtered-to-zero → full-width 3-part empty state inside the shell ("No services match" + "Reset filters" CTA); a truly empty dataset uses the create-first CTA variant.
- Error: load failure = tinted AlertSurface row spanning all columns with Retry; pagination disables during error.
- Mobile: shell scrolls horizontally; secondary columns shed via `hidden md:table-cell`; FilterBar wraps (`flex-wrap gap-2`); row actions stay reachable via the overflow menu.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER tables without a filter/search path → ALWAYS the FilterBar anatomy.
- NEVER left-aligned numbers → ALWAYS right-aligned `tabular-nums` numerics.
- NEVER hover-only row actions → ALWAYS focus-within parity.
- NEVER page-level horizontal scroll from a wide table → ALWAYS the `overflow-x-auto` shell (verify.mjs overflow audit).
- NEVER status as colored text alone → ALWAYS tint pills with borders.
- Verified by: lint-ui PASS; verify.mjs overflow + contrast audits; skeleton CLS ≤ 0.05 on the table route.
- NEVER a table whose header scrolls away in a tall region → ALWAYS sticky header inside the scroll shell.
- NEVER exporting a different dataset than the filtered view → ALWAYS Export CSV respects active filters and says so.
- Cross-references: facet popovers in Blueprint 13, summary tiles in 24, states in 25.
- Delivery check: select 3 rows across two pages of results; the bulk bar count must persist correctly.
- Delivery check: sort every sortable column twice; aria-sort must track direction on the active header only.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Cross-check: every overlay on the surface opens, closes with Escape, and restores focus to its trigger.
