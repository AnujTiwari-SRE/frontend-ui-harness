<!-- Generated from core/AGENTS.md - the canonical source. Edit core/AGENTS.md, then re-run scripts/install-kit.sh (Mac/Linux) or scripts/install-kit.ps1 (Windows) to regenerate this file. -->
# UI Policy — NON-NEGOTIABLE

## Top priority (overrides everything else)
1. Tokens ONLY. No raw hex/rgb/hsl, no raw palette
   classes in components. Raw values live in
   tokens.css only. See DESIGN.md.
2. Icons: Lucide only. No inline svg, no emoji icons.
3. Real copy only. No lorem, filler or sample text.
4. Never swallow errors. No empty catch blocks.
5. Five states, first pass: default, hover/focus,
   loading skeleton, empty (with CTA), error (retry).
6. Surgical diffs: touch only the 2-4 files named
   by the Context Packet. See ui-hydrate skill.
7. Assemble manifest primitives. Never hand-roll
   dialog, menu, select, tabs, popover or toast.
8. Charts use var(--chart-1..5) only. Motion:
   skills/ui-motion — tokens, GPU props only.
9. Forms: React Hook Form + Zod. Grids:
   TanStack Table. No hand-rolled equivalents.
10. Colour budget 90/8/2 (DESIGN.md): 90% neutral,
    8% subtle tints/borders, 2% --primary for the
    one CTA, active indicator, focus rings. Status
    = bg-*-subtle + border-*-border (AlertSurface),
    never solid bg-warning/destructive/success
    floods, never decorative bars on headings.
11. Spacing floors: page p-4 sm:p-6 lg:p-8, sections
    space-y-6, cards p-5 min (p-4 compact), gaps
    gap-4 min. No p-1/p-2/p-3 on cards.
12. v0 patterns: shells expose a Cmd+K CommandPalette
    (Kbd hints); overlays use ResponsiveDialog
    (Dialog desktop, bottom Drawer mobile); bento
    cards carry interactive previews, never text
    walls. Anti-slop copy is lint law (DESIGN.md).
13. Layout: PageHeader (full-width, border-b) above
    every workspace; SplitWorkspace or AppShell for
    multi-column pages; composers pinned with
    data-sticky-composer. No raw <select> — the
    Select primitive only.
14. Head contract (v11): every shipped page carries
    a title (10-65 chars), description (50-170),
    absolute canonical, OG set + JSON-LD, exactly
    one h1 and a main landmark; robots.txt +
    sitemap.xml live in the static root. lint seo-*
    rules + verify.mjs seo gates enforce it.
    See skills/ui-seo.

## Workflow — the 6 stages (in order, every UI task)
1. CLASSIFY the surface: marketing/conversion,
   authenticated workspace, or end-customer site.
   Never mix personas or copy voices on one surface.
2. FORENSIC AUDIT (refactors only): never trust
   axe 0 / Lighthouse 100 alone — check eye-scan
   proximity, above-fold CTA, fixed-element
   collisions, worst-case sparse data, voice leaks.
3. ARCHITECT the 3-axis blueprint (<=20 lines):
   Concept (goal, CTAs, section order, schema) x
   Aesthetic preset (OKLCH undertone, fonts, radii,
   polarity) x Data density (rich/sparse/empty
   rules + 5 states). Hydrate first (ui-hydrate,
   <=25-line Context Packet); see core/references/.
4. BUILD in dependency order: tokens -> global
   resets -> shells & grids -> primitives -> edge
   states & mobile chrome. Golden first.
5. SELF-CRITIQUE at 1440 + 375 against the
   anti-slop and geometric rules; fix before
   verifying, not after.
6. VERIFY: lint + verify.mjs (incl. geometric QA
   gates). Report pass/fail explicitly, or the
   task is not finished.

## Exact commands (Mac/Linux, then Windows)
- Lint one project:  bash scripts/lint-ui.sh
  Windows:           powershell -File scripts/lint-ui.ps1
- Lint one file:     bash scripts/lint-ui.sh <file>
  Windows:           powershell -File scripts/lint-ui.ps1 -Target <file>
- Typecheck:         bunx tsc --noEmit   (Windows: bun x tsc --noEmit)
- Dev (react/next):  bun run dev
- Build:             bun run build
- Browser verify:    node verification/verify.mjs
  --url http://localhost:5173 --routes /

## Pointers (read on demand, not by default)
- DESIGN.md — type, spacing, layout, anti-slop.
- tokens.css — every semantic token that exists.
- components-manifest.md — imports + props.
- prompts/stack-rules.md — this stack's rules.
- skills/ui-architect|ui-builder|ui-verify|
  ui-hydrate — deep guidance, on demand only.
- core/references/ — design-thinking-protocol.md
  (concept x preset, undertone math, trust rules),
  layout-and-craft-heuristics.md (sparse-data
  fallbacks, form/mobile ergonomics),
  prompt-architecture-guide.md (the 5-block prompt
  contract). Read for new surfaces and refactors.
  (Installers copy these to references/ at the
  project root.)

## Blueprints (auto-routing, default-unless-overridden)
Before building any UI, load `core/blueprints/ROUTER.md`, then execute: `00-visual-craft-baseline.md` (always) + the 1 matching page blueprint (01–12) + 1–3 matching component blueprints (13–32) from `core/blueprints/` (mirrored in `skills/ui-builder/blueprints/`). State the selection (`Active Blueprints: 00 + …`) in the plan; an explicit user override replaces only the detail it names.

## Bottom priority (re-read before finishing)
Tokens only. Lucide only. Real copy. Errors
surface. Five states. 2-4 files. Lint + verify
pass, or the task is not finished.
