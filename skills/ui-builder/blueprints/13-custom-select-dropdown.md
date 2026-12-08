# Blueprint 13: Accessible Custom Dropdown / Select / Combobox

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "dropdown", "select", "combobox", "picker", "menu", "choose", "filter by" — and AUTOMATICALLY whenever any UI needs single-choice input.
- HARD BAN: a raw `<select>` element NEVER renders in a visual UI surface, in any stack, including vanilla HTML. The only exception is a user explicitly demanding a native control.
- Pairs with Baseline 00 (always); consumed by 02 (fix picker), 06 (roles/timezone), 11 (sort), 29 (timezone), 31 (candidate fix).

## 2. Default Theme, Surface Ladder & Color Allocation
- Trigger on `--card` with `--border`; open panel on `--popover` (dark: `--card` L 0.185) with the dark specular edge `inset 0 1px 0 0 oklch(1 0 0 / 0.06)`.
- Highlighted option: `bg-elevated`; selected option check in `--primary`; group labels muted.
- Error state: `border-destructive` + destructive helper text; disabled trigger: `opacity-55`.

## 3. Typography, Hierarchy & Concentric Geometry
- Trigger label `text-base md:text-sm`; option rows `text-sm`; group labels 11px uppercase `tracking-[0.06em]`; right-side metadata (latency, code) `tabular-nums text-muted-foreground`.
- Concentric: panel `rounded-xl p-1.5` → option rows `rounded-lg`; trigger `rounded-lg` matching sibling inputs.
- Chevron: `size-4 shrink-0` Lucide ChevronDown, rotates 180deg when open (transform, 150ms).

## 4. Exact Layout Architecture & Spatial Rhythm
- Trigger: `w-full h-10 md:h-9 rounded-lg border border-border bg-card px-3 flex items-center justify-between gap-2 transition-[border-color,background-color] duration-150 hover:border-border-strong focus-visible:ring-2 focus-visible:ring-ring`.
- Trigger slots: left = optional icon or 8px status dot + `truncate min-w-0` selected label + optional right-aligned muted metadata; right = chevron.
- Panel: `rounded-xl border border-border bg-popover p-1.5 shadow-lg`, 4px offset from the trigger; flips upward when remaining space below < 260px; max-height with internal scroll (`max-h-[280px] overflow-y-auto`).
- Searchable variant (> 6 options): sticky search input at the panel top (`h-9 rounded-lg bg-surface px-2.5 text-base md:text-sm`).

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Option row: `rounded-lg px-2.5 py-2 flex items-center justify-between gap-2 text-sm cursor-pointer` — left = optional dot/icon + label; right = optional metadata + Check (`size-4 text-primary`) when selected.
- Selected: `aria-selected="true"` + Check visible; active descendant: `bg-elevated`; disabled: `opacity-45 cursor-not-allowed` + `aria-disabled="true"`, skipped by keyboard.
- Group label row: `px-2.5 py-1.5` 11px uppercase muted, non-interactive.
- Footer hint (optional): keyboard legend microcopy in `text-xs text-muted-foreground` ("↑↓ navigate · Enter select").

## 6. Keyboard, Pointer & Micro-Interaction Contract
- WAI-ARIA: trigger `role="combobox" aria-haspopup="listbox" aria-expanded`; panel `role="listbox"`; rows `role="option"`; active descendant managed via `aria-activedescendant` or roving focus.
- Keys: Enter/Space/ArrowDown/ArrowUp open; ArrowDown/ArrowUp move (skipping disabled); Home/End jump to first/last enabled; printable characters run a 500ms type-ahead buffer; Enter/Space commit and restore focus to the trigger; Escape and outside-click dismiss without changes.
- Pointer: hover sets the active descendant; click commits; the panel never traps focus; opening animation is 150ms opacity + translateY(2px) (transform/opacity only).

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: populated options with realistic labels + metadata (regions with ms latencies, roles with descriptions, fixes with risk hints).
- Loading: trigger shows a skeleton bar at the exact trigger height; panel shows 3 skeleton rows.
- Empty: no options → panel message with icon + "No regions available"; search with no match → "No matches for '<query>'" + Clear search action.
- Error: trigger `border-destructive`, helper line with alert icon + Retry that refetches options.
- Disabled: `opacity-55 cursor-not-allowed`, `aria-disabled`, no keyboard opening.
- Mobile: panel becomes a bottom sheet (Blueprint 19) below 768px when options > 8; trigger stays `h-10` minimum with 16px text.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER a raw `<select>` → ALWAYS this listbox (lint raw-select rule fires unconditionally, including vanilla HTML).
- NEVER a div-soup dropdown without roles → ALWAYS the full ARIA contract.
- NEVER a panel clipped by a parent `overflow-hidden` → ALWAYS portal/fixed positioning with flip logic.
- NEVER mouse-only operation → ALWAYS the complete keyboard engine.
- NEVER type-ahead that loses the buffer on each keypress → ALWAYS the 500ms buffered search.
- Verified by: lint-ui raw-select rule; verify.mjs dialog/overlay smoke (open, Escape close, no overflow) applied to select demos.
- NEVER a listbox panel wider than its trigger by default → ALWAYS trigger-width panels unless a documented wide variant is needed.
- NEVER options that commit on hover → ALWAYS hover highlights, click or Enter commits.
- Cross-references: form usage in Blueprint 18, dialog stacking in 19, mobile sheet behavior in 28, pipeline usage in 31.
- Delivery check: open the select inside a dialog inside a scrollable card; the panel must portal out and flip correctly near the viewport bottom.
- Delivery check: type-ahead with 'fr' must land on Frankfurt (or the matching option) within the 500ms buffer window.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
