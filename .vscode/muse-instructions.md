# UI Harness - non-negotiable rules (short form)

Canonical rules live in core/AGENTS.md - read it first. Design system: core/DESIGN.md. Tokens: core/tokens.css. Components: core/components-manifest.md. This file is only a pointer plus the 9 rules in short form; it never replaces the core files.

1. Tokens ONLY - no raw hex/rgb/hsl, no raw palette classes (bg-blue-500). Raw values live in core/tokens.css only.
2. Icons: Lucide only - no inline SVG, no emoji as icons.
3. Real copy only - no lorem ipsum, no sample or filler text.
4. Never swallow errors - no empty catch blocks.
5. Five states on the first pass: default, hover/focus, loading skeleton, empty (with CTA), error (with retry).
6. Surgical diffs - touch only the 2-4 files named by the Context Packet (see skills/ui-hydrate).
7. Assemble manifest primitives - never hand-roll dialog, menu, select, tabs, popover, or toast.
8. Charts use var(--chart-1..5) only. Motion uses token durations/easings and GPU properties only (transform, opacity, clip-path, filter).
9. Forms: React Hook Form + Zod. Data grids: TanStack Table. No hand-rolled equivalents.

Verify before claiming done - Mac/Linux: bash scripts/lint-ui.sh - Windows: powershell -File scripts/lint-ui.ps1 - both must exit 0, plus typecheck and browser verification (verification/verify.mjs).

Blueprints: before building any UI, load core/blueprints/ROUTER.md and execute the Baseline (00) + the matching page blueprint (01-12) + matching component blueprints (13-32) by default, unless the user explicitly overrides a detail.
Design thinking: classify the surface first (marketing / workspace / end-customer), then commit to a 3-axis blueprint (Concept x Aesthetic Preset x Data Density, <=20 lines) before coding — protocol, layout heuristics and the 5-block prompt contract live in core/references/. Lint + verify.mjs geometric gates must pass before any UI task is called done.

v13 pipeline: run the 7 stages in core/AGENTS.md — Stage 0 hydrates memory/ (taste profile, generation history, lessons; Homepage-Preservation Mode when syncing an existing site), Stage 1 commits a 5-axis DesignBrief (archetype L1-L8 x palette x typographic voice x motion tier x asset strategy; tuple must differ from the last 3 history entries; no unrequested purple/violet), assets are generated real (zero placeholders), and Stage 6 closes the loop with scripts/learn-from-feedback.mjs --record-build.

v14 additive toolkit: references/v0-vercel-components-and-craft.md registers the v0/Vercel craft system — geist-void / geist-porcelain palettes (also in core/themes/), the Geist Precision typographic voice, hairline crosshair grids, specular edges, CodePreviewCard / CommandPalette / SegmentedPill / .lc-select / MetricSparkTile / InteractivePreviewStage specs. These are selectable options for developer tools, AI/infra products and technical SaaS — never forced defaults; all existing presets, Homepage-Preservation Mode and gates are unchanged.

v15 human-craft gate (mandatory, Stage 5): after lint + verify pass, run the rendered review in core/references/human-craft-and-unslop-gate.md — screenshot both viewports, unslop pass (banned AI clichés, cadence, grounded CTAs/numbers, break identical card grids) + hallmark pass (one focal anchor, varied pacing, restraint, optical type, tactile hover, zero template leftovers). Lint WARN slop-lexical lines and verify.mjs slop warnings are fixed or recorded with a reason; no UI task is complete before this gate.


v16 diversity enforcement: the DesignBrief tuple is ROLLED, not chosen — scripts/roll-brief.mjs draws (archetype x palette x voice) from the matrix + bespoke seed-hues, excluding the last diversityWindow tuples of the GLOBAL history (~/.ui-harness/memory; project memory/ is the fallback). Overrides need a written reason in design-brief.json. verify.mjs adds the sameness gate (rendered hues + layout signature vs global history; WARN only, re-roll the struck axis) and auto-records every build; sameness strikes feed learn-from-feedback.mjs --analyze-sameness, which grows the window at >=2 strikes on one axis. Spec: core/references/diversity-enforcement-and-sameness-gate.md.

## v17 mandate — universal scrollbar + unified component library
Every project carries the universal thin (6px), pill-rounded OKLCH scrollbar from tokens.css on the root scroller and every scrollable container — never override it per component. Build from the unified library before writing new components: the 59 shadcn/ui primitives (all token-mapped, with variant/density/radius props) plus the v0, Bolt.new, Aceternity UI and Magic UI suites and page templates in core/components-library (contracts: references/shadcn-v0-bolt-component-kit.md, references/aceternity-magicui-kit.md). All library items are original token-driven re-implementations: OKLCH tokens only, GPU-only motion, reduced-motion fallbacks.

## v18 mandate — prompt repair, craft precision, hard gates
Stage 0.5 prompt repair runs before the brief on every build: score the prompt, silently expand it from the surface class + content-packs/ (5 packs), ask at most 3 choice questions (preselected defaults, skip = default), and ledger every unsupplied fact in design-brief.json assumed[] — assumed regions render with data-assumed="<ids>" plus one visible data-assumed-badge ("Sample content — replace before launch"); invented proof presented as real is banned. Craft precision: spacing only on the 4/8/12/16/24/32/48/64/80/96/128 scale, elevation 0-4 (resting card = 1, hover +1 level OR border-strong, never both), card anatomy per core/DESIGN.md; palettes land via scripts/apply-brief.mjs (idempotent) and are gated by scripts/check-palettes.mjs; bespoke primaries are contrast-solved >=4.55:1 by roll-brief --surface <class> (surface-constrained pools). Verify hard-fails dead anchors, example.com canonicals and WCAG A/AA axe violations (vendored verification/vendor/axe.min.js). One-axis changes go through scripts/reroll.mjs (build.lock.json hash proof), never a page regeneration; brand-led builds use scripts/extract-brand.mjs; rendered variant picks use scripts/compare-variants.mjs; multi-page sites obey site.brief.json via scripts/coherence.mjs. References: 15 in core/references/ (v18 adds prompt-repair-and-content-packs, craft-precision-and-elevation, brand-extraction-and-coherence).

v19: Reference Mode (user reference image/URL -> direction-only brief, never copy; references/reference-mode-and-design-extraction.md), unified library now includes Vengeance/Skiper/21st-snapshot suites + sections/footers (core/components-library), a11y fix recipes in references/a11y-remediation-playbook.md. 19 references.

v19.1: workspace/dashboard rolls taste-ban ink-citron/olive-travertine + bespoke hues 90-130; L8 rolls draw dashboardSkeleton (queue-table/timeline-rooms/kanban-board/calendar-strip/split-inspector) anti-repeated in the diversity window; Stage 1 gate: scripts/roll-brief.mjs --check-brief design-brief.json. Palette reroll re-derives all derived tokens, preserves polarity.
