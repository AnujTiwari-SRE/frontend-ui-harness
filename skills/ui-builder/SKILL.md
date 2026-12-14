---
name: ui-builder
description: Surgical, accessible, token-locked UI assembly from the harness's 60 primitives, 17 Golden components and the v17 unified library (v0 / Bolt / Aceternity / Magic UI suites + templates) — React/Vite, Next.js, TanStack Start and vanilla HTML/CSS/JS. Use for EVERY UI build or edit task (pages, components, forms, tables, charts, dashboards) after ui-hydrate, in any agent on macOS, Linux or Windows.
---

# UI Builder

Read the Context Packet (from ui-hydrate), `core/AGENTS.md`, `core/DESIGN.md`, `core/components-manifest.md`, and the Golden components the packet names. Nothing else is needed. Scope: the packet's 2-4 files only.

## Assemble, never hand-roll
- Compose from the **60 `components/ui/*` primitives**, the **17 `components/golden/*` components** and the **unified library** (`components/library/{v0,bolt,aceternity,magicui,templates}` — contracts in `core/references/shadcn-v0-bolt-component-kit.md` + `aceternity-magicui-kit.md`). Assembly order: primitives -> suite components -> page templates -> new code only for what none of them cover. Mirror the nearest Golden: same imports, same class order (layout -> surface -> text), same spacing rhythm.
- In React/Next/TanStack, NEVER use raw `<select>`, `<input>`, `<button>` or `<dialog>` where the primitives exist — use `Select`, `Input`, `Button`, `Dialog`, `AlertDialog`, `Sheet`, `Drawer`. (Vanilla stack 01: use the `components.css` classes — `.btn`, `.input`, `.select`, `.dialog`, `.drawer`.)
- Validated forms: the `Form` primitive pattern (react-hook-form + zod, `FormDialog` Golden). Sortable/filterable grids: `DataTable` (@tanstack/react-table). Data viz: `ChartCard` / `ChartContainer` (recharts) with `var(--chart-1..5)` only.
- Callouts and warnings: `AlertSurface` (`bg-*-subtle border-*-border` + 3px accent) — NEVER flood a card, row or panel with solid `bg-warning`, `bg-destructive` or `bg-success`.
- Operational / inspector views: `PageHeader` (full-width, `border-b`, above everything) + `SplitWorkspace` (scrollable primary pane, full-height inspector rail, sticky bottom composer with `data-sticky-composer`) + `ActivityTimeline` (left-gutter `tabular-nums` timestamps, hover-revealed row actions — always visible on warning/error rows).

## Tokens & colour discipline
- Semantic tokens only: no raw hex/rgb/hsl/oklch, no raw palette classes, in any file except `tokens.css`. Follow the 90/8/2 budget (DESIGN.md): `--primary` is for the one CTA, active indicators and focus rings.
- Icons: Lucide only (16px in buttons, 20px standalone), no inline SVG, no emoji icons. Real copy only — no lorem, placeholder names or sample text. Errors surface; never an empty catch block.

## Complete 5-state pass (first pass, every interactive surface)
Default · hover / focus-visible (visible `ring-ring` focus) · loading (`Skeleton` / `StateViews.Loading`) · empty (`StateViews.Empty` with an action) · error (`StateViews.Error` with retry). Use realistic domain data in every state. Forms: label + control + description/error linked by id / `aria-describedby`; buttons name the action.

## Visual edit targeting (dev only)
The JS starters ship dev-only react-grab: on localhost, hold Ctrl+C (Windows/Linux) or Cmd+C / ⌘C (macOS) and click a rendered element to copy its exact component file + line, then paste it into the task for a surgical ~5-line diff instead of a page rewrite. Never ship it in production builds (the starters gate it behind DEV / NODE_ENV).

## After editing — hand to ui-verify with the gates already run
- Lint — macOS/Linux: `bash scripts/lint-ui.sh` · Windows: `powershell -ExecutionPolicy Bypass -File scripts/lint-ui.ps1` (or `scripts\lint-ui.bat`). Fix every line it reports; never annotate away a violation except a genuine sprite.
- Typecheck (JS stacks): `bun x tsc --noEmit` (macOS/Linux) / `bun x tsc --noEmit` (Windows — same command).

## v7 craft execution (lint-enforced where marked)
- Typography: use the DESIGN.md optical scale (fluid `--text-display/h1/h2` tokens, inverse tracking/leading, micro-labels at 11px uppercase 0.06em). Pair every `truncate`/`line-clamp-*` with `min-w-0` (lint). No `font-bold`/`font-extrabold` in ui/golden except LandingPage hero (lint).
- Responsiveness: `min-h-dvh`/`h-dvh` only (lint bans `h-screen`/`min-h-screen`); sticky bottom bars/drawers add `pb-[max(1rem,env(safe-area-inset-bottom))]`; toolbars `flex flex-wrap items-center gap-2`; tables in `overflow-x-auto` with `hidden md:table-cell` secondary columns; adaptive cards reflow via `@container` + `@sm:`/`@md:`.
- Ergonomics: form controls `text-base md:text-sm` (lint bans `text-xs` on Input/Textarea/SelectTrigger); mobile controls `h-10` (`md:h-9`) with `gap-2` separation.
- Micro-craft: concentric corners (rounded-xl shell at p-1.5/p-2 -> rounded-lg inner); icons `size-4 stroke-[1.75]` with text-sm, `size-3.5` with text-xs; buttons/cards `transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.99]` + `focus-visible:ring-2 focus-visible:ring-ring`; empty states ship the icon-disc + copy + single CTA trio; skeletons mirror the loaded geometry exactly (no layout shift).

## v9 Lovable + v0 assembly
- Compose BOTH systems from the Goldens: public chrome (SiteHeader, SiteFooter, ProseLayout, HoldingState, FileDropzone, HeroIllustration, BrandMark) and v0 workspace kit (CommandPalette + CommandTrigger in every shell, ResponsiveDialog for modal forms/inspectors, FilterBar above tables, BentoGrid + CodePreviewCard for proof sections, PromptComposer for AI surfaces, CopyButton on every ID/token/URL/code block, Kbd for shortcut hints, InlineEditableText for rename-in-place).
- Anti-slop copy is lint law: realistic domain names, numbers and microcopy; action verbs on buttons (Create workspace, Export CSV, Run verification); no Lorem ipsum / John Doe / Jane Doe / Acme, no emoji in headings/buttons/badges, no from-purple-*/to-cyan-* gradients.
- Theme presets (core/themes/vercel-mono.css, linear-indigo.css) apply via apply-theme — components never change when the preset does.

## v10 blueprint execution (auto-routing library)
- Before writing code, read the selected blueprint files from `skills/ui-builder/blueprints/` (installed copy) or `core/blueprints/` (kit copy): always `00-visual-craft-baseline.md`, plus the page blueprint (01–12) and component blueprints (13–32) named in the architect plan's Active Blueprints line.
- Implement all 8 sections of every active blueprint verbatim — tokens, layout, anatomy, keyboard/ARIA, 5 states, anti-patterns — unless the user explicitly overrides a named detail. An override replaces only that detail.
- Raw `<select>` never ships (Blueprint 13); dark surfaces use the recalibrated ladder (Blueprint 00); if the built UI disagrees with a blueprint, the blueprint wins and the disagreement is reported, not silently kept.

## v12 build order & self-critique (Stages 4–5)
- **Dependency order, always:** (1) semantic tokens (`:root` + presets) → (2) global resets & ergonomics (`box-sizing`, `100dvh`, `:focus-visible`, `tabular-nums`, reduced-motion) → (3) macro shells & grid proportions → (4) micro-components & form primitives (stacked labels, 44px targets, 16px mobile inputs) → (5) interactive states, sparse/empty fallbacks, mobile safe-area chrome. Never write layout CSS before the tokens it resolves to exist.
- **Sparse data is built, not patched:** implement the plan's Axis-C conditionals as written (`photos.length === 0` → no gallery + Quick-Facts card; `items.length === 1` → feature card; weak ratings → no callout). See `core/references/layout-and-craft-heuristics.md`.
- **Adversarial self-critique before ui-verify:** re-read your own output as the harshest reviewer at 1440px and 375px — header CTA wrapping? fixed element touching a heading? an empty void where data was thin? a leaked internal phrase? any `transition-all`, raw hex, or solid status flood? Fix in this pass; ui-verify is the proof, not the first look.

## v13 design-system-first, assets & tactile build (Stages 2–4)
- **Stage 2 — system before pages:** the DesignBrief's full token set lands first, including the extended tokens `--accent`, `--glow`, `--gradient-hero`, `--shadow-elevated`, `--ease-expo`, plus the bespoke component variants the brief names (`hero`, `glass`, `editorial`, `magnetic`, `spotlight-card`) as primitives/variants — never as one-off page styles. No `bg-white`, `text-black`, raw hex, or inline ad-hoc overrides in page components, ever.
- **Stage 3 — real assets, zero placeholders:** write `visual-manifest.json` for every image the design needs and run `node scripts/generate-visuals.mjs` (provider chain via env keys; blueprint/monoline SVGs generate natively; no key → manifest mode, assets recorded as pending). Follow `core/references/visual-asset-and-imagery-pipeline.md`: explicit dimensions on every `<img>`, deliberate `object-position`, hairline ring, `fetchpriority="high"` on the LCP hero only. Blurry gradient circles and generic blobs are defects. For real unverified businesses, generated photos never pose as the business (truthfulness rules).
- **Stage 4 — tactile order:** layout → hover craft → parallax/motion → resilience. Assemble from the library first (Stage 4 of core/AGENTS.md): a page template or suite component that fits is customised via its props/tokens, never re-implemented in the page. Hover signatures come from `core/references/motion-hover-and-parallax.md` (pointer-tracked spotlight, tactile buttons, media-frame zoom, ledger rows, magnetic pill) — GPU properties only, `@media (hover: hover) and (pointer: fine)` for pointer effects, focus-within parity for every hover affordance. Parallax (Tier 2 only) uses the shared rAF + lerp (0.085) engine with IntersectionObserver gating and mobile damping; at most ONE pinned storytelling stage per page; workspaces are Tier 0. Sparse/5-state resilience is built last in the order but never skipped.

## v18 content honesty, craft precision & axis law (Stages 0.5, 2, 4)
- **Content packs + badging:** build content from the Stage 0.5 pack (`core/content-packs/`, installed at `content-packs/` — local-business-shop, commerce-catalog, saas-landing, dashboard-workspace, portfolio) and the facts ledger in `design-brief.json`. Every assumed region carries `data-assumed="<ids>"` (ids from `assumed[]`) and the page shows ONE visible `data-assumed-badge` ("Sample content — replace before launch"). Invented testimonials, logos, stats, ratings, prices or contact details presented as real are banned — badge them or cut them. Detail: `core/references/prompt-repair-and-content-packs.md`.
- **Card anatomy + elevation:** spacing only on the 4/8/12/16/24/32/48/64/80/96/128 scale. Elevation 0–4 (`--elevation-*` / `shadow-xs`–`shadow-xl`): resting card = level 1, hover moves an interactive card exactly one level (1→2) OR swaps border to `--border-strong` — never both, never a scale/lift on static cards; levels 3–4 are drawers/modals only. One separation mode per card (border+elevation-1 default; border-only/elevation-0 in dense regions; tint-only wells nested in a card; primary-subtle+primary-border for the single highlighted card) — never border+tint+shadow together. Detail: `core/references/craft-precision-and-elevation.md`.
- **Palette lands mechanically:** apply the brief with `node scripts/apply-brief.mjs` (idempotent — a second run is a no-op diff; neutrals derive from the primary hue, so no leftover starter indigo). Bespoke primaries are contrast-solved by the roll (≥4.55:1) — use `primary.light`/`primary.dark` verbatim. `node scripts/check-palettes.mjs` gates all palettes (90 blocks, AA role matrix).
- **Palette (v20.1 rollback):** selection is the v18 roll (curated presets + bespoke seed-hue); there is no character-class gate. Spend `--primary`/`--accent-brand` background area inside the 90/8/2 budget (warn over 8% of viewport, fail over 2x) — one CTA, active indicator, focus rings first. Status stays semantic subtle-tint + border; charts use the lightness-stepped `--chart-1..5` with direct labels, never colour-only meaning.
- **Reroll law:** changing ONE axis of a built page goes through `node scripts/reroll.mjs --project <dir> --axis palette|type|radius|density|layout` (token swap or section-variant swap; `build.lock.json` hashes prove everything else byte-stable). Never LLM-regenerate the page for one axis. Brand-led builds start from `scripts/extract-brand.mjs`; multi-page sites obey `site.brief.json` (`scripts/coherence.mjs` audits drift). Detail: `core/references/brand-extraction-and-coherence.md`.

## Component-plan law (v20.1)
- The brief's `component_plan` maps sections to catalogue ids. Every planned component you assemble carries `data-component="<catalogue-id>"` on its section/component root element — React, vanilla twin, or any stack. No marker = the component does not count as built.
- Static HTML builds use the catalogue **vanilla twins** (`core/components-library/vanilla/`, metadata in `catalogue.json`) instead of hand-rolling equivalents of catalogue components.
- Before handing to ui-verify, run the gates yourself: `node scripts/enhance-brief.mjs validate <brief> --strict`, lint, and `node scripts/check-component-plan.mjs <built-html-or-dir>` (missing planned marker FAILs, extra markers WARN, overlap vs recent builds >0.5 WARN / >0.8 FAIL). No skipped gates, demos included.
