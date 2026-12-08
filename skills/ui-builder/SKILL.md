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
