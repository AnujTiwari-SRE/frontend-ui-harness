# Blueprint 32: Existing UI Glow-Up & Anti-Slop Refactor Audit

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "redesign", "fix this UI", "polish", "make it look better", "glow-up", "refactor the frontend", "this page looks bad" — applied to an EXISTING screen (a file, a route, a screenshot-described page).
- The refactor preserves 100% of existing state, APIs, handlers, routes, and content meaning. Only presentation, structure, and component anatomy change.
- Pairs with Baseline 00 (always), the page blueprint matching the screen's archetype, plus 25 (states) and 26 (theme) as needed. Load order: 00 → archetype page blueprint → this audit.

## 2. Default Theme, Surface Ladder & Color Allocation
- Pass 1 target values are exact: dark canvas L > 0.15 → `oklch(0.125 0.012 255)`; dark borders L > 0.30 → `oklch(0.265 0.015 255)` (strong 0.34); light ladder per Baseline 00.
- Add the dark specular card edge: `inset 0 1px 0 0 oklch(1 0 0 / 0.06)` in the card shadow.
- Every solid status flood found in the audit converts to its tint pair + 3px accent bar (Blueprint 21); decorative heading bars are deleted, not recolored.

## 3. Typography, Hierarchy & Concentric Geometry
- Pass 2: replace generic system-ui/Arial stacks with the Baseline font roles (Plus Jakarta Sans / Geist display, Inter body with cv02–cv11, JetBrains Mono data).
- Flat 14px section headings promote to 16px–18px `font-semibold tracking-[-0.015em]`; card titles settle at 15px; body stays 14px so the hierarchy gap is visible.
- Add `tabular-nums` to every metric, count, timestamp, and price; pair every `truncate` with `min-w-0`; fix broken concentric pairs (inner radius = outer radius − padding step).

## 4. Exact Layout Architecture & Spatial Rhythm
- Enforce the spacing floors without moving content meaning: page padding → `p-4 sm:p-6 lg:p-8`; section rhythm → `space-y-6`; card padding → ≥ `p-5` (compact `p-4`); grid gaps → ≥ `gap-4`.
- Kill dead quadrants: split workspaces extend rails flush to the viewport (`h-[calc(100dvh-3.5rem)]` + independent pane scroll); sticky composers become `shrink-0` siblings, never scroll-region children.
- Tables gain the `overflow-x-auto` shell; toolbars gain `flex-wrap gap-2`; the page must show zero horizontal overflow at 390px and 1440px.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Pass 3 — Native control elimination: every raw `<select>` becomes a Blueprint 13 listbox with full ARIA + keyboard; native date inputs become Blueprint 29; bare icon buttons gain `aria-label`s; div-buttons become buttons.
- Pass 4 — Density & glanceability: insert a 4-tile `tabular-nums` summary strip (Blueprint 24 compact variant) above dense feeds/tables; add a FilterBar (Blueprint 15) where a long list had none.
- Pass 5 — Structured feed parsing: single-line event/log dumps become Blueprint 17 2-line cards (badge + summary / mono chip + CopyButton + disclosure).
- Pass 6 — Presence upgrade: text name lists become Blueprint 30 avatar rows (dot + ring + role pills).
- Pass 7 — Workflow upgrade: flat button panels become Blueprint 31/18 steppers with locked/active/passed states and audit lines.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- The refactor adds the contracts the old UI lacked: visible `focus-visible` rings everywhere, hover/focus parity for revealed actions, Escape closes overlays with focus restore, `Cmd+K` where a shell exists.
- Motion normalizes to the Blueprint 27 allowlist: remove `transition-all` and layout-property animations; add `active:scale-[0.99]` press feedback; respect reduced motion.
- No handler changes: every onClick/onSubmit keeps its exact behavior; only wrappers, classes, and component swaps are allowed.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Pass 8 — States audit: every region gets its missing states built: geometry-matched skeletons (CLS < 0.05), 3-part empty states, tinted error + Retry (Blueprint 25).
- Mobile audit: `min-h-dvh` swap, 16px inputs, ≥ 40px targets, safe-area padding on bottom bars, composer clipping = 0, overflow = 0 at 390×844.
- The audit is reported state-by-state per region (a short table in the delivery message), not as a blanket "polished".

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER change behavior, data flow, or copy meaning during a polish pass → ALWAYS presentation-only diffs, reviewed hunk by hunk.
- NEVER declare done after a visual pass alone → ALWAYS run lint-ui + verify.mjs and report both.
- NEVER leave a native `<select>` "because it works" → ALWAYS Blueprint 13 (lint raw-select rule fires unconditionally).
- NEVER keep chalky surfaces "for brand reasons" without an explicit user override → ALWAYS the calibrated ladder.
- NEVER introduce new colors/fonts ad hoc → ALWAYS tokens and the Baseline roles.
- Verified by: lint-ui PASS on the touched stack; verify.mjs full pass (contrast, overflow, CLS, dark-canvas L ≤ 0.165, h2 hierarchy, composer clipping) on the refactored route in both themes.
- NEVER auditing only the happy path → ALWAYS include the ugliest state (long names, zero data, error) in the before/after check.
- NEVER more than one 8-pass audit per delivery → ALWAYS finish all 8 passes, then verify once, completely.
- Cross-references: every pass maps to a blueprint — surfaces 00/26, type 00, controls 13/29, density 24/15, feeds 17, presence 30, workflow 31/18, states 25/28.
- Delivery check: diff review must show zero changes to handlers, API calls, and data attributes used by tests.
- Delivery check: before/after screenshots at 1440 and 390 in both themes accompany the delivery note.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
- Cross-check: every color in the built surface resolves to a ladder or tint token; every number renders in tabular figures.
- Cross-check: every overlay on the surface opens, closes with Escape, and restores focus to its trigger.
- NEVER a polish pass that renames routes or ids used by bookmarks and tests → ALWAYS keep anchors, routes, and data attributes stable.
