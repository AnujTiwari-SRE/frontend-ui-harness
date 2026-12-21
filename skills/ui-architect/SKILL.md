---
name: ui-architect
description: Produce a <=20-line visual and structural blueprint before writing UI code — archetype mapping, light/dark default mode, 90/8/2 colour budget, surface ladder, typography and spacing plan. Use BEFORE ui-builder for any new page, surface, dashboard, landing page or layout, in any agent on macOS, Linux or Windows.
---

# UI Architect

Read `core/tokens.css`, `core/DESIGN.md`, `core/components-manifest.md`. Produce the <= 20-line blueprint (format: `core/prompts/architect-prompt.md`). This pass touches no feature code; it fills DESIGN.md's project choices and the `--primary` value once per project.

## Stage 0.5 — Prompt Repair comes first (v18)
If ui-hydrate did not already run it, run Stage 0.5 yourself before architecting (canonical detail: `core/references/prompt-repair-and-content-packs.md`): score the prompt against the brief axes (surface, audience, primary action, offer, trust, content facts, brand); silently expand domain + surface class → audience, primary action, trust signals, section list (from `core/content-packs/`), personality; ask ≤3 choice-based questions ONLY where the answer changes IA/offer/trust, each with a preselected default and skip = default; record every unsupplied fact in `design-brief.json` `assumed: [...]` (facts ledger) for badging + report disclosure. A vague prompt never stops the build and never licences invented proof presented as real. The blueprint's Axis A is written from the repaired brief, not from the raw prompt.

**Enhance-brief consumption (v20, stack/concept law v20.2):** when a validated `enhance-brief.json` exists (`skills/enhance-brief/SKILL.md`; schema + audit in `core/references/enhance-brief-and-brief-audit.md`), it is the blueprint's committed input — stack (picker: Not specified (default Express + React + Tailwind + Postgres — backend recorded in brief constraints, harness targets React front end, no backend built), HTML/CSS/JS, React + Tailwind, Next.js, Vue, Astro, Svelte; canonical `not-specified|html-css-js|react-tailwind|nextjs|vue|astro|svelte|expo` + `stack_reason`, chosen upfront, persists across regenerate/concept re-rolls), concept/motif (`concept{id,metaphor,scene}`), archetype seed, palette roles (token names), typography pairing, catalogue component plan (source-mix quota met or exceptions declared), section order, copy voice and the facts ledger are already decided and machine-checked (`scripts/enhance-brief.mjs validate --strict` passed, `brief_audit` pasted in). The architect plans states, deltas and the NOT-this list against it — including how the concept scene is rendered and which per-stack route each planned component takes (imports / adapters / islands / vanilla twins, reference §8A); it does not re-roll the tuple, re-pick components, or switch the stack. Any deviation goes back through the brief (edit + re-validate, `fallback_reason` recorded if a fallback was taken), never a silent swap in the blueprint.

## 1. Archetype-first mapping
Match the task to the closest existing pattern before inventing structure:
- Pages: `LandingPage`, `AuthFlow`, `DashboardPage`, `ListDetailPage`, `SettingsPage`, `OnboardingWizard` (the 6 Golden Page Archetypes).
- Shells: `AppShell` for nav-led apps; `PageHeader` + `SplitWorkspace` for operational workspaces with an inspector rail and pinned composer.
- Compose from the 17 Goldens and 60 `ui/*` primitives; a blueprint that names a hand-rolled dialog, table, form or chart is wrong.
- **Template routing (v17):** when a brief matches a library page template (agency landing, product launch, studio portfolio, dev-tools landing, mobile app, open-source showcase in `core/components-library/templates/`), the plan names the template and the suite components it composes; the architect then plans only the deltas (copy, data, palette) instead of a from-scratch layout. Kinetic/atmospheric items (Aceternity/Magic UI) are Tier 1-2 marketing-surface tools — never plan them into Tier 0 workspaces.

## 2. Default mode (intentional, not accidental)
- **Light mode default:** SaaS, productivity, commerce, healthcare, editorial.
- **Dark mode default:** developer tools, observability / incident consoles, media apps — or whenever the user explicitly asks.
- Both modes ship regardless (tokens define both); the choice is which one the design is tuned and screenshotted in first.

## 3. Colour budget — 90 / 8 / 2 (hard contract, DESIGN.md)
- 90% neutral: the 4-tier surface ladder `--background` -> `--surface` -> `--card` -> `--elevated`, plus `--foreground` / `--muted-foreground` text.
- 8% structure & subtle status: `--border`, `--border-strong`, and tinted status surfaces `bg-*-subtle border-*-border`.
- 2% saturated `--primary`: the single primary CTA per view, active tab/nav indicator, focus rings. Nothing else.
- Status is `AlertSurface` or a subtle tint — never solid `bg-warning`/`bg-destructive` floods, never decorative coloured bars on headings.

## 4. Micro-typography & spatial plan
- Headings: display tier of the DESIGN.md scale, tight tracking, one h1 per page. Micro-labels: tracked uppercase small text. Mono only for code, IDs and numbers.
- `tabular-nums` on ALL metrics, timestamps and table numbers — digits never jitter.
- Spacing floors: page `p-4 sm:p-6 lg:p-8`; sections `space-y-6`; cards `p-5` (panels `p-6`, compact tiles `p-4` minimum); gaps `gap-4` minimum, `gap-6` for primary two-column layouts; forms `space-y-4` fields / `space-y-2` label-to-control.
- Prefer asymmetric, content-led grids (a wide primary column + a narrow rail, offset heroes) over uniform card grids; reject bento grids, centred app layouts and icon-feature rows unless the brief is marketing and DESIGN.md allows it.
- Hierarchy by size and weight, not boxes and shadows: state what the user sees first, second, third.

## Blueprint output (<= 20 lines)
Active Blueprints: 00 + <page 01–12> + <components 13–32 plus opt-in 34/35/37/39, 1–3 total, trigger-gated> · Contracts: 33, 36 (beside the cap, never displacing a component slot; selected via `core/blueprints/ROUTER.md` — mandatory first line of every plan; the Default-Unless-Overridden Law applies) · stack (canonical picker value) · concept (id/metaphor/scene) · archetype · shell · mode · primary CTA (the one 2% moment) · surface ladder per region · type steps · spacing plan · components reused (exact catalogue ids + per-stack route) · states required · explicit NOT-this list.

## The 3-axis blueprint (v12 — mandatory structure inside the 20 lines)
Every plan states the surface class and all three axes explicitly (`core/references/design-thinking-protocol.md`):
- **Surface:** marketing/conversion, authenticated workspace, or end-customer site — classified before anything else (Stage 1). Personas and copy voices never mix on one surface.
- **Axis A — Concept:** user goal, the one primary CTA (+ secondary), domain section sequence, specialized form fields, Schema.org `@type`.
- **Axis B — Aesthetic preset:** one named preset — OKLCH undertone matched to the brand hue, display/body/mono pairing, concentric radius trio, intentional light/dark polarity.
- **Axis C — Data density:** exact adaptation rules for rich / sparse (1 item) / empty (0 items, 0 photos) data per `core/references/layout-and-craft-heuristics.md`, plus the 5-state plan.
For refactors, the plan also opens with the Stage-2 forensic audit result: the five failure axes (proximity, above-fold CTA, fixed collisions, worst-data behaviour, voice leakage) marked pass/fail against the existing UI — automated scores alone never clear a surface.

## The DesignBrief (v13 — the plan IS the brief, <= 22 lines, 5 axes)
The blueprint above is emitted as a **DesignBrief** committing to five decoupled axes, sourced from `core/references/layout-and-diversity-matrix.md`:
1. **Surface & buyer persona** — Marketing Showcase / SaaS Workspace / End-Customer Local Site.
2. **Layout archetype** — exactly one of L1–L8. Workspaces are always L8. The 7/5 split (inside L5) may not be picked twice in a row.
3. **Colour architecture** — v18 roll inside the v20.6 character constraint (11 classes incl. luxury/kids-education/finance-trust; 26 curated presets + bespoke ~50/50, uniform inside eligible, loudness diagnostic only, measured validator fit). State character, rolled palette/hue, polarity, accent budget. Explicit user colours/preservation override with recorded reason; unspecified real colour choice = roll-3-options recorded in brief.colour_choice. Commit composition{mode,product_object,section_map} (marketing ≥50% frameless/hairline, boxed ≤1/3).
4. **Typographic voice** — one of the 7 voices; max 2 families + mono accent.
**Registered addition (v14):** the Geist pair (`geist-void` / `geist-porcelain`) and the Geist Precision voice are first-class options in the matrix — matched to developer tools, AI/infrastructure products, technical SaaS, and editorial-technical showcases. They are options to *choose deliberately in the brief*, never silent defaults; the full craft system is `core/references/v0-vercel-components-and-craft.md`.
5. **Motion, hover & assets** — Motion Tier 0/1/2 (declare opt-in 34 choreography / 35 R3F / 37 spline-distilled scene / 39 parallax layer planning here when triggered, with the brief's `motion_choreography`/`scene_3d`/`contracts`/`parallax_plan` fields committed; no trigger = none of 34/35/37/39 loads. Blueprint 39 scenes are planned in `parallax_plan` (z-scene/z-mid/z-near planes, text-safe zones, zero-spend asset route by default, paid BYOK only with recorded cost ack) before any asset exists), the hover signature (spotlight / magnetic pill / media-frame / ledger), and the asset plan (manifest kinds: photo / cutout / which illustration style / none-with-reason).
**Anti-repetition law (v16 — ROLL, DON'T REACH):** you do not pick the tuple. Run `node scripts/roll-brief.mjs --surface <class>` (kit `scripts/`, or the project's copy; class from Stage 0.5 — **v18 surface-constrained pools**: workspace/dashboard roll L8 + Tier-0 voices only, commerce/local-business roll warm light-leaning voices with no Geist, Geist Precision exists only on `devtools`, landing rolls the L1/L2/L5 family; variety within fit, pools table in `core/references/prompt-repair-and-content-packs.md` §5) and take the tuple it draws — ~50% curated palette / ~50% bespoke seed-hue, archetype and voice uniform — from the **global** history's exclusion window (`diversityWindow`, default 3; `~/.ui-harness/memory/`, project `memory/` fallback). Hand-picking is the failure mode: left alone, you will choose your favourite tuple again. **Override** is allowed only with a written reason: roll with `--override --reason "..."` and record `source: "override"` + `overrideReason` in the brief; a normal roll records `source: "roll"`. An explicit user-requested repeat also outranks the roll (record the reason the same way). **Homepage-Preservation Mode bypasses the roll** (`--preserve`) — a frozen homepage dictates the tokens, and the brief says so.
**Concept/motif axis (v20.2):** alongside the tuple, commit `concept{id,metaphor,scene}` — drawn from `core/concepts.json` seeds or authored bespoke (seeds are not a ceiling; `scene` is the concrete rendered scene). Same-project concept repeat inside the recent-build window FAILS validation, recent other-project repeat WARNs. Name-priming warning: a product-name metaphor (CoveStack -> mountains) is one candidate, never the default. "Make again" = fresh concept roll on the persisted stack, never edit-in-place inheritance of the previous motif. Shortlist components by looking in `examples/catalogue-gallery/` against the concept scene, under the source-mix quota (>=40% vengeance/skiper/twentyfirst/watermelon/motion/scrolltide/threeui/smoothui or vanilla lineage; >=1 shadcn primitive when interactive families planned; exceptions declared in the brief, audited).
**Variant briefs (v16):** on request — or after 2 sameness strikes from the verify gate — run `roll-brief.mjs --variants 3`, present the 3 rolled tuples as one-line design directions (archetype + palette/hue + voice, one clause each), and let the user pick before the full brief is written. Never present variants you invented instead of rolled ones.
**Machine-readable copy:** also write `design-brief.json` at the project root — `{ "surface", "layoutArchetype", "palette", "hueFamily", "typographyVoice", "motionTier", "assetMode", "preservationMode", "source" }` (plus `hue`/`seedHue`/`primary` for bespoke rolls — use the roll's contrast-solved `primary.light`/`primary.dark` verbatim for `--primary`, never the old fixed `oklch(0.7 0.13 H)` dark value; `overrideReason` for overrides) — verify.mjs's diversity + sameness gates read it, and verify auto-records the build to the global history at Stage 5. **v18:** the same file carries the Stage 0.5 record — `contentPack`, `audience`, `primaryAction`, `sections`, `personality`, `promptScore`, `factsLedger: {known, inferred}`, `assumed: [{id, field, value, source, category, rendered, replaceWith}]`, `questions` — and the build report discloses every `assumed[]` entry. Sample content renders inside `data-assumed="<ids>"` regions with a `data-assumed-badge` ("Sample content — replace before launch"); the honesty gate cross-references DOM markers against this ledger.

## v7 craft planning (DESIGN.md: Optical Typography / Fluid Responsiveness / High-Craft)
- Set type from the fluid tokens: display `text-[length:var(--text-display)] tracking-[-0.03em] leading-[1.08]`, H1 `--text-h1` / -0.02em / 1.15, H2 `--text-h2` / -0.015em / 1.25, card titles `text-sm font-semibold tracking-[-0.01em]`; micro-labels `text-[11px] uppercase tracking-[0.06em]`. Weights: medium/semibold only — bold is hero-marketing only.
- Plan responsiveness in dvh and containers, not vh and breakpoints alone: shells `min-h-dvh`, sticky mobile bars get safe-area padding, workspace panes are `@container` with `@sm:`/`@md:` reflow inside adaptive cards; page bands use `var(--space-section)`.
- Specify the craft details in the blueprint: concentric radii (xl shell -> lg inner), icon sizes per text size, the empty-state trio (icon disc + title/description + one CTA) and geometry-matched skeletons for every loading state.

## v9 Lovable + v0 combined system (DESIGN.md: v0 Precision & Anti-Slop Rules)
- Two design languages, one token system: Lovable patterns (theme presets from `core/themes/` — vercel-mono, linear-indigo, geist-void, geist-porcelain (v14); SiteHeader/SiteFooter, ProseLayout, HoldingState, FileDropzone, HeroIllustration) for public/product surfaces, v0 patterns (BentoGrid with interactive previews, CommandPalette, ResponsiveDialog, FilterBar, CopyButton, CodePreviewCard, PromptComposer) for workspace density and marketing proof. Pick per surface; never mix palettes — presets swap tokens, not components.
- Blueprint must name: the ⌘K trigger location, which overlays are ResponsiveDialog, the bento proof for marketing sections, and the anti-slop copy check (domain names/metrics only — no Doe/Acme/Lorem, no purple-cyan gradients).

## v20.6.1 laws — palette decision, theme button, responsiveness
- **Palette:** never hand-pick. Roll generates 8 scored candidates inside
  the character constraint; brief commits `palette_decision{candidates,
  scores, chosen, runner_ups, rationale}` (subject-bound rationale,
  trade-off vs a runner-up, typography covered). Validator recomputes
  scores; floor 68; generic rationale fails (docs/palette-scoring.md).
- **Theme button DEFAULT:** visible light/dark toggle in shell/header on
  every build, system-first, persisted (`localStorage "theme"`),
  pre-paint script, `.dark`+`data-theme` synced, aria-pressed +
  aria-label naming next state, keyboard-native, AA both themes.
  Brief `theme{mode:"toggle",default_theme:"system",rationale}`; only
  opt-out is `single-explicit` with recorded rationale. Missing/dead
  toggle = bug (check-contracts theme-*, lint, verify probe).
- **Responsiveness DEFAULT:** matrix 320/390/768/1024/1440/2560, zero
  horizontal overflow, fluid clamp type/spacing, mobile nav pattern,
  touch ≥44px, no hover-only content, parallax/pinning reduced-or-off
  on small/touch + reduced-motion, fluid media + aspect-ratio, tables
  scroll-or-stack, toggle reachable at 320/390. Brief
  `responsive{breakpoints_checked,nav_pattern,touch_targets>=44,
  motion_small_screen,data_rule,rationale}` — absent fails --strict.
  Gates: `node scripts/check-responsive.mjs <dir>` (lint delegates) +
  verify `report.responsive` matrix (docs/RESPONSIVE-LAW.md).
