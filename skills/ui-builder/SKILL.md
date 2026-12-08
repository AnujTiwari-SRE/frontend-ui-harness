---
name: ui-builder
description: Component composition from Golden references with accessible states and strict semantic tokens. Use for EVERY UI build/edit task.
---

# UI Builder
1. Read core/AGENTS.md, tokens, DESIGN.md, manifest, and the stack's Golden components. Nothing else is needed.
2. Scope: 2-4 target files from the blueprint only.
3. Compose by mirroring the nearest Golden component: same imports, same class order (layout -> surface -> text), same spacing rhythm.
4. Every interactive element: hover, focus-visible ring (ring-ring), disabled where relevant. Every data view: Loading / Empty / Error from StateViews.
5. Forms: label + control + description/error linked by id/aria-describedby. Buttons name the action.
6. Icons: Lucide only, 16px in buttons, 20px standalone, stroke inherits currentColor via token text colour.
7. After editing: run the lint (Mac/Linux: bash scripts/lint-ui.sh - Windows: powershell -File scripts/lint-ui.ps1), fix every line it reports, then hand to ui-verify. Never annotate away a violation except a genuine sprite.

## v5 contracts (DESIGN.md)
- Colour budget 90/8/2: 90% neutral surfaces/text, 8% borders + subtle tints, 2% --primary (single CTA, active indicator, focus ring). Status UI = AlertSurface or bg-*-subtle + border-*-border; never solid status floods or decorative heading bars.
- Spacing floors: page p-4 sm:p-6 lg:p-8; sections space-y-6; cards p-5 (p-4 compact tiles); gaps gap-4 min (gap-6 two-column). Lint bans p-0..p-3 on Cards and raw <select> — use the Select primitive.
- Layout: PageHeader above every workspace; SplitWorkspace/AppShell for multi-column; composers pinned with data-sticky-composer; row actions hover-revealed except on warning/error items.
