---
name: ui-builder
description: Surgical, accessible, token-locked UI assembly from the harness's 47 primitives and 17 Golden components — React/Vite, Next.js, TanStack Start and vanilla HTML/CSS/JS. Use for EVERY UI build or edit task (pages, components, forms, tables, charts, dashboards) after ui-hydrate, in any agent on macOS, Linux or Windows.
---

# UI Builder

Read the Context Packet (from ui-hydrate), `core/AGENTS.md`, `core/DESIGN.md`, `core/components-manifest.md`, and the Golden components the packet names. Nothing else is needed. Scope: the packet's 2-4 files only.

## Assemble, never hand-roll
- Compose from the **47 `components/ui/*` primitives** and **17 `components/golden/*` components** (contracts in the manifest). Mirror the nearest Golden: same imports, same class order (layout -> surface -> text), same spacing rhythm.
- In React/Next/TanStack, NEVER use raw `<select>`, `<input>`, `<button>` or `<dialog>` where the primitives exist — use `Select`, `Input`, `Button`, `Dialog`, `AlertDialog`, `Sheet`, `Drawer`. (Vanilla stack 01: use the `components.css` classes — `.btn`, `.input`, `.select`, `.dialog`, `.drawer`.)
- Validated forms: the `Form` primitive pattern (react-hook-form + zod, `FormDialog` Golden). Sortable/filterable grids: `DataTable` (@tanstack/react-table). Data viz: `ChartCard` / `ChartContainer` (recharts) with `var(--chart-1..5)` only.
- Callouts and warnings: `AlertSurface` (`bg-*-subtle border-*-border` + 3px accent) — NEVER flood a card, row or panel with solid `bg-warning`, `bg-destructive` or `bg-success`.
- Operational / inspector views: `PageHeader` (full-width, `border-b`, above everything) + `SplitWorkspace` (scrollable primary pane, full-height inspector rail, sticky bottom composer with `data-sticky-composer`) + `ActivityTimeline` (left-gutter `tabular-nums` timestamps, hover-revealed row actions — always visible on warning/error rows).

## Tokens & colour discipline
- Semantic tokens only: no raw hex/rgb/hsl/oklch, no raw palette classes, in any file except `tokens.css`. Follow the 90/8/2 budget (DESIGN.md): `--primary` is for the one CTA, active indicators and focus rings.
- Icons: Lucide only (16px in buttons, 20px standalone), no inline SVG, no emoji icons. Real copy only — no lorem, placeholder names or sample text. Errors surface; never an empty catch block.

## Complete 5-state pass (first pass, every interactive surface)
Default · hover / focus-visible (visible `ring-ring` focus) · loading (`Skeleton` / `StateViews.Loading`) · empty (`StateViews.Empty` with an action) · error (`StateViews.Error` with retry). Use realistic domain data in every state. Forms: label + control + description/error linked by id / `aria-describedby`; buttons name the action.

## Visual edit targeting (dev only)
The JS starters ship dev-only react-grab: on localhost, hold Ctrl+C (Windows/Linux) or Cmd+C / ⌘C (macOS) and click a rendered element to copy its exact component file + line, then paste it into the task for a surgical ~5-line diff instead of a page rewrite. Never ship it in production builds (the starters gate it behind DEV / NODE_ENV).

## After editing — hand to ui-verify with the gates already run
- Lint — macOS/Linux: `bash scripts/lint-ui.sh` · Windows: `powershell -ExecutionPolicy Bypass -File scripts/lint-ui.ps1` (or `scripts\lint-ui.bat`). Fix every line it reports; never annotate away a violation except a genuine sprite.
- Typecheck (JS stacks): `bun x tsc --noEmit` (macOS/Linux) / `bun x tsc --noEmit` (Windows — same command).
