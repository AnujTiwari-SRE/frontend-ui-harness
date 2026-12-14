<!-- Generated from core/AGENTS.md - the canonical source. Edit core/AGENTS.md, then re-run the installer to regenerate this file. -->
# UI Policy — NON-NEGOTIABLE

## Top priority (overrides everything else)
1. Tokens ONLY. No raw hex/rgb/hsl, no raw palette classes in
   components. Raw values live in tokens.css only. See DESIGN.md.
2. Icons: Lucide only. No inline svg, no emoji icons.
3. Real copy only. No lorem/filler/sample text presented as real:
   assumed content is ledgered (Stage 0.5) + badged data-assumed (v18).
4. Never swallow errors. No empty catch blocks.
5. Five states, first pass: default, hover/focus, loading skeleton,
   empty (with CTA), error (retry).
6. Surgical diffs: touch only the 2-4 files named by the Context
   Packet. See ui-hydrate skill.
7. Assemble manifest primitives. Never hand-roll dialog, menu,
   select, tabs, popover or toast.
8. Charts use var(--chart-1..5) only. Motion: skills/ui-motion —
   tokens, GPU props only.
9. Forms: React Hook Form + Zod. Grids: TanStack Table.
   No hand-rolled equivalents.
10. Colour budget 90/8/2 (DESIGN.md): 90% neutral, 8% subtle
    tints/borders, 2% --primary for the one CTA, active indicator,
    focus rings. Status = subtle tint + border pairs
    (AlertSurface), never solid status floods or decorative bars.
11. Craft precision (v18): spacing only on the
    4/8/12/16/24/32/48/64/80/96/128 scale; floors page
    p-4 sm:p-6 lg:p-8, sections space-y-6, cards p-5 min (p-4
    compact), gaps gap-4 min. Elevation 0-4 only
    (--elevation-*/shadow-xs-xl; resting card = 1, hover +1 level
    OR border-strong, never both; 3-4 = drawers/modals). Card
    anatomy per DESIGN.md (one separation mode, one hover
    behaviour per card type). shadow-[]/shadow-2xl/inner banned.
12. v0 patterns: shells expose a Cmd+K CommandPalette; overlays use
    ResponsiveDialog (Dialog desktop, bottom Drawer mobile); bento
    cards carry interactive previews, never text walls.
13. Layout: PageHeader (full-width, border-b) above every
    workspace; SplitWorkspace or AppShell for multi-column pages;
    composers pinned with data-sticky-composer. No raw <select> —
    the Select primitive only.
14. Head contract (v11): title (10-65 chars), description (50-170),
    absolute canonical, OG set + JSON-LD, one h1, main landmark;
    robots.txt + sitemap.xml in the static root. lint seo-* +
    verify enforce. Starters ship https://your-domain.example/
    (lint warns); example.com canonical HARD-FAILS verify (v18).

## Workflow — the 7 stages (in order, every UI task)
0. HYDRATE + MEMORY: ui-hydrate Context Packet first; read the
   GLOBAL memory (~/.ui-harness/memory; project memory/ fallback)
   before designing. Homepage-Preservation Mode (syncing an
   existing site): / stays read-only; extract its exact tokens,
   glows, watermarks, borders.
0.5. PROMPT REPAIR (v18, before the brief): score the prompt
   (surface/audience/primary action/offer/trust/content
   facts/brand: known/inferable/missing), silently expand it from
   the surface class + core/content-packs/ (5 packs), ask <=3
   choice questions ONLY where the answer changes IA/offer/trust
   (preselected default; skip = default), record every unsupplied
   fact in design-brief.json assumed[] (facts ledger known/inferred
   alongside). A vague prompt never stops the build and never
   licences invented proof as real. Detail: references/prompt-repair-and-content-packs.md.
   REFERENCE MODE (v19): user supplies a reference image/URL/code
   ("make my site using this reference, not exact copy") -> extract
   direction only (archetype, section order, palette re-derived
   contrast-solved, voice, density) into reference-brief.json
   (scripts/reference-brief.mjs validates; scripts/extract-design-md.mjs
   for code/URL); NEVER copy text/images/logos/trade dress; content
   is the user's business + ledger. Detail:
   references/reference-mode-and-design-extraction.md.
   REFERENCE MODE (v19): user supplies a reference image/URL/code
   ("make my site using this reference, not exact copy") -> extract
   direction only (archetype, section order, palette re-derived
   contrast-solved, voice, density) into reference-brief.json
   (scripts/reference-brief.mjs validates; scripts/extract-design-md.mjs
   for code/URL); NEVER copy text/images/logos/trade dress; content
   is the user's business + ledger. Detail:
   references/reference-mode-and-design-extraction.md.
1. DESIGNBRIEF (<=22 lines, before any code): ROLL, DON'T REACH
   (v16) — the (archetype, palette, voice) tuple is DRAWN by
   scripts/roll-brief.mjs --surface <class> (v18 surface pools:
   workspace/dashboard L8-only, Geist only on devtools, etc.;
   ~50% curated / ~50% bespoke seed-hue, primary contrast-solved
   >=4.55:1, use primary.light/dark verbatim), never hand-picked;
   excludes the last diversityWindow (default 3) global tuples.
   v19.1: workspace/dashboard rolls taste-ban ink-citron/
   olive-travertine + bespoke hues 90-130 (--allow-chartreuse
   lifts); L8 rolls also draw dashboardSkeleton (queue-table /
   timeline-rooms / kanban-board / calendar-strip /
   split-inspector), anti-repeated in the window. Stage 1 gate:
   scripts/roll-brief.mjs --check-brief design-brief.json must
   pass before building (tuple/skeleton repeat, missing skeleton,
   taste-ban). Record dashboardSkeleton in design-brief.json and
   history (--record-build --skeleton <id>; verify auto-records).
   Override only with a written reason in design-brief.json
   (source: "override"); Preservation Mode bypasses the roll;
   Reference Mode replaces the draw with the reference-brief
   direction (source: "reference", v19). A
   real brand instead: scripts/extract-brand.mjs (logo/URL/
   screenshot -> tokens; --brand kept, --primary solved
   separately). On request, or after 2 sameness strikes, present
   3 rendered variants first (scripts/compare-variants.mjs, one
   shared content.json) and let the user pick. Commit the other
   axes: Surface & persona; colour architecture from the rolled
   palette (NO unrequested purple/violet); Motion tier 0/1/2 +
   hover + assets. Save design-brief.json (incl. Stage 0.5
   record). Refactors also run the forensic audit.
2. DESIGN SYSTEM FIRST: all semantic tokens and component
   variants land in the stylesheet/primitives before any page
   code. No bg-white, text-black, raw hex, inline styles. Apply
   the brief mechanically: scripts/apply-brief.mjs (idempotent;
   neutrals derive from the primary hue — palette lands, never
   leftover starter indigo; scripts/check-palettes.mjs gates
   every palette). The universal scrollbar layer (tokens.css) and
   the unified library (59 shadcn primitives + v0/Bolt/Aceternity/
   Magic UI/Vengeance/Skiper/21st-snapshot suites + sections/
   footers + templates, core/components-library) are part
   of the system: reuse, never re-roll. Multi-page sites: one
   site.brief.json governs (scripts/coherence.mjs audits drift).
3. ASSETS: art-directed generation via
   references/visual-asset-and-imagery-pipeline +
   scripts/generate-visuals.mjs. Zero placeholders, zero gradient
   blobs; real-business truthfulness rules are non-negotiable.
4. BUILD in dependency order: layout -> hover craft ->
   parallax/motion (GPU-only) -> sparse-data + 5-state
   resilience. Content comes from the Stage 0.5 pack + ledger:
   assumed regions carry data-assumed="<ids>" plus ONE visible
   data-assumed-badge ("Sample content — replace before launch").
   Assemble from the library (primitives -> suite components ->
   page templates) before writing anything new. Golden first;
   self-critique at 1440 + 375 first. Change ONE axis of a built
   page only via scripts/reroll.mjs (token swap / section-variant
   swap; build.lock.json hashes prove the rest byte-stable) —
   never LLM-regenerate the page for one axis.
5. VERIFY + HUMAN-CRAFT GATE: lint + verify.mjs at 1440x900 +
   375x812 — geometric gates, diversity check, reduced-motion
   pass, v16 sameness gate (WARN — re-roll the struck axis only),
   v17 scrollbar probe (WARN), and v18: quality (dead anchors +
   example.com canonical HARD-FAIL; voids/icon-wells/unmarked
   proof stats warn), designLint (warn), HARD a11y gate (vendored
   axe-core; WCAG A/AA violations fail; token-pair contrast
   matrix; fix recipes: references/a11y-remediation-playbook.md). Multi-page: coherence.mjs audit must pass. Then the
   mandatory rendered review (references/human-craft-and-unslop-
   gate.md): screenshot both viewports, unslop + hallmark passes.
   Slop warnings fixed or recorded with a reason; the report
   discloses every assumed[] entry. No task is complete before
   this gate.
6. LOG + LEARN: verify AUTO-RECORDS every build to the global
   history (v16); --record-build remains for manual entries.
   Sameness strikes feed --analyze-sameness (window grows at >=2
   strikes per axis). On user feedback, hand edits, rejections or
   QA failures, run the matching learn mode — external signals only.

## Exact commands (Mac/Linux, then Windows)
- Lint: bash scripts/lint-ui.sh [file] · Windows: powershell -File scripts/lint-ui.ps1 [-Target <file>]
- Typecheck: bunx tsc --noEmit (Windows: bun x tsc --noEmit) · Dev: bun run dev · Build: bun run build
- Browser verify:    node verification/verify.mjs --url http://localhost:5173
- Palettes:          node scripts/check-palettes.mjs

## Pointers (read on demand, not by default)
- DESIGN.md (type/spacing/layout/anti-slop) · tokens.css (every
  token) · components-manifest.md (imports/props) · prompts/stack-rules.md.
- skills/ui-architect|ui-builder|ui-verify|ui-hydrate — deep
  guidance, on demand only.
- core/references/ (19) — design-thinking, layout/craft
  heuristics, prompt architecture, diversity matrix (L1-L8,
  palettes, voices), motion/hover/parallax, visual assets,
  self-improvement, v0/Geist toolkit, human-craft gate (Stage 5),
  sameness gate (Stages 1 + 5), shadcn-v0-bolt + aceternity-
  magicui kits (v17 library), prompt-repair + content packs
  (Stage 0.5), craft-precision + elevation, brand-extraction +
  coherence (v18), reference-mode + design extraction, a11y
  remediation playbook, footer/section archetypes, industry/
  typography/wordmark (v19). Installers copy to references/;
  core/content-packs/ (5) copy to content-packs/.
- ~/.ui-harness/memory/ — GLOBAL self-improvement state (taste,
  history, lessons, diversity state) shared by all projects
  (Stages 0 + 6); project memory/ fallback; seeded when absent.

## Blueprints (auto-routing, default-unless-overridden)
Before building any UI, load `core/blueprints/ROUTER.md`, then execute: `00-visual-craft-baseline.md` (always) + the 1 matching page blueprint (01–12) + 1–3 matching component blueprints (13–32) from `core/blueprints/` (mirrored in `skills/ui-builder/blueprints/`). State the selection (`Active Blueprints: 00 + …`) in the plan; an explicit user override replaces only the detail it names.

## Bottom priority (re-read before finishing)
Tokens only. Lucide only. Real copy (assumed = ledgered +
badged). Errors surface. Five states. 2-4 files. Lint + verify
pass, or the task is not finished.
