<!-- Generated from core/AGENTS.md - the canonical source. Edit core/AGENTS.md, then re-run the installer to regenerate this file. -->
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
    = subtle tint + border pairs (AlertSurface),
    never solid status floods or decorative bars.
11. Spacing floors: page p-4 sm:p-6 lg:p-8, sections
    space-y-6, cards p-5 min (p-4 compact), gaps
    gap-4 min. No p-1/p-2/p-3 on cards.
12. v0 patterns: shells expose a Cmd+K CommandPalette;
    overlays use ResponsiveDialog (Dialog desktop,
    bottom Drawer mobile); bento cards carry
    interactive previews, never text walls.
13. Layout: PageHeader (full-width, border-b) above
    every workspace; SplitWorkspace or AppShell for
    multi-column pages; composers pinned with
    data-sticky-composer. No raw <select> — the
    Select primitive only.
14. Head contract (v11): every shipped page carries
    a title (10-65 chars), description (50-170),
    absolute canonical, OG set + JSON-LD, one h1
    and a main landmark; robots.txt + sitemap.xml
    in the static root. lint seo-* + verify enforce.

## Workflow — the 7 stages (in order, every UI task)
0. HYDRATE + MEMORY: ui-hydrate Context Packet
   first; read the GLOBAL memory (~/.ui-harness/
   memory; project memory/ is the fallback) before
   designing. Homepage-Preservation Mode (syncing
   an existing site): / stays read-only; extract
   its exact tokens, glows, watermarks, borders.
1. DESIGNBRIEF (<=22 lines, before any code):
   ROLL, DON'T REACH (v16): the (archetype,
   palette, voice) tuple is DRAWN by scripts/
   roll-brief.mjs (~50% curated / ~50% bespoke
   seed-hue — the matrix is a generator, not a
   ceiling), never hand-picked; the roll excludes
   the last diversityWindow (default 3) global
   tuples. Override only with a written reason
   in design-brief.json (source: "override");
   Preservation Mode bypasses the roll. On
   request, or after 2 sameness strikes, present
   3 rolled variants first (--variants 3) and
   let the user pick. Commit the other axes:
   Surface & persona; colour architecture from
   the rolled palette (NO unrequested purple/
   violet); Motion tier 0/1/2 + hover + assets.
   Save design-brief.json. Refactors also run
   the forensic audit.
2. DESIGN SYSTEM FIRST: all semantic tokens
   and component variants land in the stylesheet
   / primitives before any page code. No
   bg-white, text-black, raw hex, inline styles.
   The universal scrollbar layer (tokens.css)
   and the unified library (59 shadcn primitives
   + v0 / Bolt / Aceternity / Magic UI suites +
   templates, core/components-library) are part
   of the system: reuse, never re-roll.
3. ASSETS: art-directed generation via
   references/visual-asset-and-imagery-pipeline
   + scripts/generate-visuals.mjs. Zero
   placeholders, zero gradient blobs; real-
   business truthfulness rules are non-negotiable.
4. BUILD in dependency order: layout -> hover
   craft -> parallax/motion (GPU-only) ->
   sparse-data + 5-state resilience. Assemble
   from the library (primitives -> suite
   components -> page templates) before writing
   anything new. Golden first; self-critique
   at 1440 + 375 first.
5. VERIFY + HUMAN-CRAFT GATE: lint + verify.mjs
   at 1440x900 + 375x812 — geometric gates,
   diversity check, reduced-motion pass, and
   the v16 sameness gate (rendered identity vs
   global history; WARN — re-roll the struck
   axis only) + the v17 scrollbar probe (thin
   token scrollbar, both themes; WARN). Then
   the mandatory rendered review (references/
   human-craft-and-unslop-gate.md): screenshot
   both viewports, run the unslop pass (copy +
   structural clichés) and the hallmark pass
   (anchor, pacing, restraint, optical type,
   tactile hover, zero leftovers). Slop warnings
   are fixed or recorded with a reason. No task
   is complete before this gate.
6. LOG + LEARN: verify AUTO-RECORDS every build
   to the global history (v16); --record-build
   remains for manual entries. Sameness strikes
   feed --analyze-sameness (window grows at >=2
   strikes per axis). On user feedback, hand
   edits, rejections or QA failures, run the
   matching learn mode — external signals only.

## Exact commands (Mac/Linux, then Windows)
- Lint one project:  bash scripts/lint-ui.sh
  Windows:           powershell -File scripts/lint-ui.ps1
- Lint one file:     bash scripts/lint-ui.sh <file>
  Windows:           powershell -File scripts/lint-ui.ps1 -Target <file>
- Typecheck:         bunx tsc --noEmit   (Windows: bun x tsc --noEmit)
- Dev (react/next):  bun run dev
- Build:             bun run build
- Browser verify:    node verification/verify.mjs --url http://localhost:5173

## Pointers (read on demand, not by default)
- DESIGN.md — type, spacing, layout, anti-slop.
- tokens.css — every semantic token that exists.
- components-manifest.md — imports + props.
- prompts/stack-rules.md — this stack's rules.
- skills/ui-architect|ui-builder|ui-verify|
  ui-hydrate — deep guidance, on demand only.
- core/references/ (12) — design-thinking,
  layout/craft heuristics, prompt architecture,
  diversity matrix (L1-L8, palettes, voices),
  motion/hover/parallax, visual assets, self-
  improvement, v0/Geist toolkit, human-craft
  gate (Stage 5), sameness gate (Stages 1 + 5),
  shadcn-v0-bolt + aceternity-magicui kits
  (v17 library). Installers copy to references/.
- ~/.ui-harness/memory/ — GLOBAL self-improve-
  ment state (taste, history, lessons, diversity
  state) shared by all projects (Stages 0 + 6);
  project memory/ fallback; seeded when absent.

## Blueprints (auto-routing, default-unless-overridden)
Before building any UI, load `core/blueprints/ROUTER.md`, then execute: `00-visual-craft-baseline.md` (always) + the 1 matching page blueprint (01–12) + 1–3 matching component blueprints (13–32) from `core/blueprints/` (mirrored in `skills/ui-builder/blueprints/`). State the selection (`Active Blueprints: 00 + …`) in the plan; an explicit user override replaces only the detail it names.

## Bottom priority (re-read before finishing)
Tokens only. Lucide only. Real copy. Errors
surface. Five states. 2-4 files. Lint + verify
pass, or the task is not finished.
