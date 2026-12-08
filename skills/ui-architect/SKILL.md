---
name: ui-architect
description: Domain-aware UI architecture: typography, colour accent discipline, hierarchy and anti-slop layout selection. Use BEFORE building any new surface.
---

# UI Architect
1. Read core/tokens.css, core/DESIGN.md, core/components-manifest.md.
2. Produce the <=20-line Architect blueprint (see core/prompts/architect-prompt.md).
3. Typography: pick scale steps deliberately — one h1, section h2s, card h3s. Mono only for code/IDs/numbers.
4. Colour: neutral tokens carry 95% of the surface. --primary is for the ONE primary action and active states. Status tokens only for real status. If everything is accented, nothing is.
5. Hierarchy: decide what the user sees first, second, third — size and weight create that order, not boxes and shadows.
6. Layout selection: lists for scan, tables for comparison, cards only for genuinely grouped metrics. Reject bento grids, centred app layouts and icon-feature rows unless the brief is marketing and DESIGN.md says so.
7. Fill DESIGN.md project choices and the --primary hue; touch no feature code in this pass.

## v5 planning contracts
Budget every surface 90/8/2 (neutral / subtle / primary) and name the single primary CTA. Plan the surface ladder explicitly (background -> surface -> card -> elevated) and the spacing floors (page p-4 sm:p-6 lg:p-8, cards p-5, gaps gap-4+). Multi-column workspaces start from PageHeader + SplitWorkspace; status moments are AlertSurface variants, never solid blocks.
