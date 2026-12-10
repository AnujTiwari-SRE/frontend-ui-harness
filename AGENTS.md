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

## Workflow — the 7 stages (in order, every UI task)
0. HYDRATE + MEMORY: ui-hydrate Context Packet
   first; read memory/ (taste-profile.json,
   generation-history.json, lessons.md) before
   designing. Syncing an existing site's inner
   pages? Homepage-Preservation Mode: / stays
   read-only; extract its exact tokens, glows,
   watermarks, borders.
1. DESIGNBRIEF (<=22 lines, before any code):
   commit 5 axes — Surface & persona; Layout
   archetype (L1-L8, diversity matrix); Rich
   colour architecture (20 curated palettes or
   bespoke seed-hue derivation; NO unrequested
   purple/violet); Typographic voice (7 voices);
   Motion tier 0/1/2 + hover signature + visual
   asset strategy. The (archetype, hueFamily,
   voice) tuple must differ from the last 3
   entries of memory/generation-history.json.
   Save it as design-brief.json too (verify
   reads it). Refactors also run the forensic
   audit (never trust axe 0 / Lighthouse 100).
2. DESIGN SYSTEM FIRST: all semantic tokens
   (incl. --accent, --glow, --gradient-hero,
   --shadow-elevated, --ease-expo) and component
   variants (hero, glass, editorial, magnetic,
   spotlight-card) land in the stylesheet /
   primitives before any page code. No bg-white,
   text-black, raw hex or ad-hoc inline style
   overrides in page components.
3. ASSETS: art-directed generation via
   references/visual-asset-and-imagery-pipeline
   + scripts/generate-visuals.mjs. Zero
   placeholders, zero gradient blobs; the
   truthfulness rules for real businesses are
   non-negotiable.
4. BUILD in dependency order: layout -> hover
   craft -> parallax/motion (GPU-only) ->
   sparse-data + 5-state resilience. Golden
   first; self-critique at 1440 + 375 before
   verifying, not after.
5. VERIFY: lint + verify.mjs at 1440x900 +
   375x812 — geometric gates, diversity check,
   reduced-motion pass. Report pass/fail
   explicitly, or the task is not finished.
6. LOG + LEARN: append the build signature with
   scripts/learn-from-feedback.mjs
   --record-build. On user feedback, git-diff
   hand edits, rejections, or QA failures, run
   the matching learn mode (external signals
   only — never self-praise; see
   references/self-improvement-protocol.md).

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
  prompt-architecture-guide.md (5-block prompt
  contract), layout-and-diversity-matrix.md
  (L1-L8, 20 palettes, seed-hue, 7 voices),
  motion-hover-and-parallax.md, visual-asset-
  and-imagery-pipeline.md, self-improvement-
  protocol.md, v0-vercel-components-and-
  craft.md (Geist toolkit, additive only).
  (Installers copy these to references/ at
  the project root.)
- memory/ — taste-profile.json, generation-
  history.json, lessons.md: self-improvement
  state (Stages 0 + 6); seeded only when absent.

## Blueprints (auto-routing, default-unless-overridden)
Before building any UI, load `core/blueprints/ROUTER.md`, then execute: `00-visual-craft-baseline.md` (always) + the 1 matching page blueprint (01–12) + 1–3 matching component blueprints (13–32) from `core/blueprints/` (mirrored in `skills/ui-builder/blueprints/`). State the selection (`Active Blueprints: 00 + …`) in the plan; an explicit user override replaces only the detail it names.

## Bottom priority (re-read before finishing)
Tokens only. Lucide only. Real copy. Errors
surface. Five states. 2-4 files. Lint + verify
pass, or the task is not finished.
