# Changelog

All notable changes to Frontend UI Harness. Versions follow semver and are
tagged identically on GitHub, GitLab, and Bitbucket. (Entries before v10
predate this file and are summarised from the release notes.)

## [17.0.0] — 2026-12-10
### Added
- Universal thin rounded OKLCH scrollbar layer in `core/tokens.css` and
  every starter/theme stylesheet: `--scrollbar-*` tokens (6px, pill,
  color-mix of the active palette), webkit + Firefox rules, hidden arrow
  buttons, `overscroll-behavior: contain` on overlay surfaces.
- Complete shadcn/ui catalog in the React starter (59 primitives): gap
  fills button-group, combobox, data-table, date-picker, empty, field,
  input-group, item, kbd, spinner, toast + toaster + use-toast
  (hand-scaffolded in upstream style — the live registry now targets a
  Base UI architecture incompatible with the kit's Radix conventions).
- Additive `variant`/`density`/`radius` props on Button, Badge, Card,
  Input, Select, Tabs, Dialog, Sheet, Table, driven by `--radius-control`,
  `--radius-card`, `--surface-blur` tokens; defaults unchanged.
- `core/components-library/` — original token-driven re-implementations:
  v0 suite (8 files), Bolt suite (9), Aceternity suite (50, the complete
  signature remainder beyond shadcn), Magic UI suite (41, complete),
  6 page templates composed from the suites, 5 vanilla equivalents.
  Synced into the React starter at `src/components/library/`.
- References 11–12: `shadcn-v0-bolt-component-kit.md`,
  `aceternity-magicui-kit.md`; scrollbar section in
  `layout-and-craft-heuristics.md`.
### Changed
- Lint: `scrollbar-rules` target gate (root stylesheet must carry the
  layer) + the library/templates directories are scanned; CI lints
  `core` as a fifth target and asserts 12 references.
- Verify: advisory `scrollbar` report section measuring the rendered
  scrollbar (probe + inner scroller) in both themes.
- core/AGENTS.md Stages 2/4 register the scrollbar + unified library;
  ui-hydrate/ui-builder/ui-architect/ui-verify/ui-harness-init and the
  four editor adapters synced.

## [16.0.0] — 2026-12-10
### Added
- `scripts/roll-brief.mjs` — the roll law: the DesignBrief tuple is
  drawn (~50% curated palettes / ~50% bespoke seed-hue, purple band
  excluded), never hand-picked; mechanical exclusion of the last
  `diversityWindow` global-history tuples; `--seed` determinism,
  `--variants 3`, `--override` with a mandatory written reason, and a
  `--preserve` bypass for Homepage-Preservation Mode.
- Global generation history at `~/.ui-harness/memory/` (history,
  taste, lessons, new `diversity-state.json`), seeded by both
  installers only when absent; resolution `--memory-dir` >
  `$UI_HARNESS_MEMORY_DIR` > global > project `memory/` fallback.
  `--record-build` writes globally and mirrors into project memory.
- Sameness gate in `verification/verify.mjs` (report section
  `sameness`, advisory WARNs ending `(diversity gate)`): rendered
  dominant hues (12 families) + layout signature measured on the
  first route and compared against the global window; per-axis
  strikes in `diversity-state.json`; verify auto-records every build
  to the global history.
- `learn-from-feedback.mjs --analyze-sameness`: ≥2 strikes on one
  axis prints `PROMOTION CANDIDATE` and auto-grows `diversityWindow`
  +2 (cap 7), resetting the axis and distilling a lesson.
- `core/references/diversity-enforcement-and-sameness-gate.md`
  (10th reference); `memory/diversity-state.json` seed.
### Changed
- Diversity matrix: the 20 palettes are named presets, not the
  ceiling — the seed-hue derivation is the palette generator
  (8 archetypes × unlimited hues × 7 voices).
- `core/AGENTS.md` Stages 0/1/5/6 carry the roll law, the sameness
  gate, global memory, and auto-record (145 lines); ui-architect,
  ui-verify, ui-hydrate, ui-harness-init and the four editor
  adapters synced; scaffolders now ship `roll-brief.mjs` +
  `learn-from-feedback.mjs` in project `scripts/`.
- CI references assertion 9 → 10. No existing gate changed
  behaviour; the sameness gate is advisory by design.

## [15.0.0] — 2026-12-10
### Added
- Human-craft & de-slop gate: `core/references/human-craft-and-
  unslop-gate.md` (the `unslop` copy/structure pass + the `hallmark`
  rendered-hierarchy pass), wired as the mandatory second half of
  Stage 5 in `core/AGENTS.md`, the cross-agent entry files, and
  `ui-verify`. No UI task is complete before it.
- Advisory automation: lint `WARN slop-lexical` (both engines,
  opt-out `lint-ui-allow-slop`, never fails a run) and verify.mjs
  `slop` report section — rendered-text clichés + a monotony
  warning for ≥3 consecutive sections sharing a grid signature.
### Changed
- CI references assertion 8 → 9. No existing rule or gate changed
  behaviour; warnings are additive and advisory by design.

## [14.0.0] — 2026-12-10
### Added
- v0/Vercel + Geist toolkit, strictly additive: palettes `geist-void`
  and `geist-porcelain` (diversity-matrix palettes 19–20 and full
  `core/themes/` presets, apply-theme ready), the Geist Precision
  typographic voice (voice 7), and
  `core/references/v0-vercel-components-and-craft.md` — hairline
  crosshair grids, specular edge, border spotlights, translucent
  chrome, and specs for CodePreviewCard (with `--syntax-*` tokens),
  CommandPalette, SegmentedPill, `.lc-select`, CrosshairGrid /
  MetricSparkTile, and InteractivePreviewStage.
- Exemplar E (v0 + Vercel Technical Showcase) in
  `core/prompts/PROMPTS.md`.
### Changed
- Registries updated everywhere: diversity matrix (20 palettes, 7
  voices), `core/AGENTS.md` pointers and Stage-1 counts, ui-architect
  registration note, cross-agent entry files, apply-theme preset lists.
- CI references assertion 7 → 8. No existing preset, voice, rule, or
  gate changed; Homepage-Preservation Mode untouched.

## [13.0.0] — 2026-12-09
### Added
- 7-stage pipeline in `core/AGENTS.md`: memory hydration + Homepage-
  Preservation Mode (Stage 0), 5-axis DesignBrief with an anti-repetition
  law (Stage 1), design-system-first authoring (Stage 2), art-directed
  asset generation (Stage 3), tactile build order (Stage 4), verification
  (Stage 5), and log & learn (Stage 6).
- `core/references/layout-and-diversity-matrix.md`: 8 layout archetypes
  (L1–L8), 18 curated OKLCH palettes + bespoke seed-hue formula, 6
  typographic voices. Plus `motion-hover-and-parallax.md`,
  `visual-asset-and-imagery-pipeline.md`, and
  `self-improvement-protocol.md`.
- Self-improvement engine: `memory/` (taste-profile.json,
  generation-history.json capped at 25, lessons.md capped at 50) and
  `scripts/learn-from-feedback.mjs` (record-build, feedback,
  analyze-diff, from-qa with ≥2-recurrence promotion flags, prune).
  External signals only; installers seed memory only when absent.
- `scripts/generate-visuals.mjs`: manifest-driven provider chain
  (Gemini / OpenAI / Flux / local adapter / offline manifest mode) +
  native token-coloured blueprint/monoline SVGs.
- Gates: verify.mjs diversity check + image-dimension (CLS) check;
  lint rules `fixed-attachment`, `layout-transition`,
  `ai-purple-gradient` (both engines).
- Four diversity-exemplar master prompts in `core/prompts/PROMPTS.md`.
### Changed
- `ui-hydrate` packets carry Memory + Preservation lines; `ui-architect`
  emits the DesignBrief + `design-brief.json`; `ui-builder` builds
  Stages 2–4; `ui-verify` documents the new gates; Blueprint 00 bans
  repeated tuples and unrequested purple gradients.

## [12.0.0] — 2026-12-09
### Added
- 6-stage cognitive workflow in `core/AGENTS.md`: classify the surface →
  forensic audit → 3-axis architect blueprint → dependency-ordered build →
  adversarial self-critique → automated verification.
- Three design references in `core/references/`: design-thinking protocol
  (concept × preset decoupling, OKLCH undertone + 90/8/2 math, optical type,
  trust rules), layout-and-craft heuristics (7/5 hero, deterministic
  sparse-data fallbacks, fixed-element geometry, mobile ergonomics), and the
  prompt-architecture guide (5-block prompt contract).
- Geometric QA gates in `verify.mjs` (report section `geometric`): broken
  media, above-the-fold primary CTA on marketing/client surfaces,
  fixed-element × heading collisions, stacked form labels, mobile header
  control height, placeholder voids, reduced-motion presence; axe runs when
  a project provides `axe-core`.
- Installers copy `core/references/` into projects at `references/`.
- `CONTRIBUTING.md`, this changelog, and CI on all three platforms (lint
  across the four runnable starters + blueprint-mirror check). `main` is now
  protected on GitHub and Bitbucket (owner bypass); GitLab was already
  Maintainer-protected.
### Changed
- `ui-hydrate` packets carry a surface classification; `ui-architect` plans
  are structured as Concept × Aesthetic Preset × Data Density; `ui-builder`
  builds in dependency order with a self-critique pass; `ui-verify` documents
  the forensic audit (never trust axe 0 / Lighthouse 100 alone).
- Blueprint 00: worst-data pass and voice-leak bans.

## [11.0.0] — 2026-12-09
### Added
- Native build-time SEO layer: seventh skill `ui-seo` (head contract —
  title 10–65 chars, description 50–170, absolute canonical, OG set, JSON-LD
  by page type, robots.txt + sitemap.xml + llms.txt upkeep).
- `seo-*` rules in both lint engines and rendered `seo` gates in
  `verify.mjs` (lengths, canonical, OG, exactly one visible h1, `<main>`).
- All four starters carry the full head + discovery files.
- Repo topics on GitHub and GitLab; `claude-seo` documented as the
  post-launch companion (deliberately not vendored).

## [10.0.0] — 2026-12-09
### Added
- Blueprint library: 34 blueprints in `core/blueprints/` (mirrored into
  `skills/ui-builder/blueprints/`) with the ROUTER's
  Default-Unless-Overridden law — 00 always, one page blueprint (01–12),
  1–3 component blueprints (13–32).
- `craftHierarchy` verify gates (dark-canvas lightness, h2 > body size).
### Changed
- Dark token ladder recalibrated to the obsidian-slate scale
  (`--background: oklch(0.125 0.012 255)`) with a specular top edge on dark
  shadows, across core and all starters.
- Raw `<select>` banned unconditionally in UI markup (both lint engines);
  the vanilla starter's plan picker is now a custom ARIA listbox.

## [9.0.0]
- Lovable + v0 pattern pass: theme presets (vercel-mono, linear-indigo),
  CommandPalette and Bento among the 17 Golden components, anti-slop
  lint/verify rules.

## [8.0.0]
- All-stacks parity: ThemeProvider/useTheme, `components.json`, additional
  Goldens, public-chrome demo.

## [7.0.0]
- Craft rules: fluid type/space scales, optical base styles, tap-target and
  CLS audits in verify.

## [6.0.0]
- `ui-harness-init` skill; hydrate rewritten around the Context Packet.

## [5.0.0]
- Anti-slop rules, subtle status tints, 90/8/2 colour budget, spacing
  floors; PageHeader, SplitWorkspace, AlertSurface, ActivityTimeline
  Goldens.

## [4.1.0]
- 46 UI primitives; routes for dashboard, settings, landing, auth,
  customers, onboarding.

## [4.0.0]
- Lovable-export component contract.

## [1.0.0] – [3.0.0]
- Foundations: core rules (`AGENTS.md`, `DESIGN.md`), semantic OKLCH
  tokens, first starters, deterministic lint and browser verification.
