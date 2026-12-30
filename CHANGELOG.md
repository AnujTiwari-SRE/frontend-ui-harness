# Changelog

All notable changes to Frontend UI Harness. Versions follow semver and are
tagged identically on GitHub, GitLab, and Bitbucket. (Entries before v10
predate this file and are summarised from the release notes.)

## [Unreleased]
### CI — SonarQube (shared server, gated) + OWASP ZAP (report-only)
- SonarQube wiring points at the ONE shared Ciago SonarQube server
  (never a second server in CI): new
  `sonar-project.properties` (proposed key
  `ciago-frontend-ui-harness` — project/token not created yet, Anuj
  confirms), gated scanner jobs on GitHub (`continue-on-error`),
  GitLab (manual + `allow_failure`), and Bitbucket (manual custom
  pipeline). Shared server is loopback-only and the tunnel is
  pending Anuj, so hosted CI cannot reach it yet: until masked
  `SONAR_HOST_URL` + `SONAR_TOKEN` are set, Sonar jobs report
  UNKNOWN (never PASS). Report-only
  (`qualitygate.wait=false`); scanner failure fails the job.
- OWASP ZAP baseline DAST (unchanged targets) against the harness
  API / catalogue gallery started in CI, report-only with artifacts
  until a baseline exists; scan/infra errors fail. GitLab ZAP plan
  gains a report-only `exitStatus` job (`warnExitValue: 0`,
  `errorExitValue: 1`) so expected spider warnings (401 from
  authenticated endpoints) no longer exit 2.
- Images/actions pinned by digest/SHA. See
  `docs/CI-SECURITY-SCANS.md`. CI-only change, no version bump.

## [20.8.1] — 2026-12-28
### Security — deep adversarial audit fixes (0 Critical, 18 High)
- 8-angle audit (exec, path/symlink, secrets, SSRF, auth,
  injection/DoS, dependencies, trust boundaries) + Round-2 attack
  on the fixes; 2 further High found in Round 2, both fixed.
  59 files. No real secrets found in 2,899 files scanned
  (pattern scan; git history UNKNOWN).
- Fixed: lint executing target-project tsc / checker substitution;
  verify importing target Playwright/axe; installer/scaffold
  symlink overwrite (+ missing security lib shipped); scaffold
  name injection + auto `bun install`; MCP `@latest` pinned;
  reroll path escape/hook planting; generate-visuals traversal,
  SVG injection, ambient-key auto-spend, key-in-URL, credential
  leak on redirect; brief font/token HTML/CSS injection;
  extract-brand SSRF + `--no-sandbox`; API SSRF classifier/
  rebinding/body cap, verify quadratic DoS, fail-open config,
  empty/forged/secret brief validation, child-spawn DoS;
  component-plan textual evidence + quota self-labelling;
  AI_RULES digest forgery; catalogue licence relabel allowlist;
  memory-poisoning provenance/caps/framing. Mediums: suppressions,
  scan evasion, traversal/PNG bomb, .gitignore, env allowlists,
  tmp perms, CI permissions/timeout, CDN pins, API headers.
- Behaviour breaks (labelled, not hidden): lint no default
  typecheck (opt-in trusted-only); verify needs kit-root
  Playwright; installer/scaffold refuse symlinked parents;
  scaffold names strict, no auto-install (`--install` uses
  `--ignore-scripts`); paid visuals need `--provider --cost-ack`;
  Chromium sandbox on by default; extract-brand localhost needs
  `--allow-private`; AI_RULES format fenced (regenerate); API
  health shape/key rotation/brief validation/logo port stricter;
  unreadable catalogue FAILs; micro `none` needs a reason.
- Proof: script tests 144/144 → 183/183, API 35/35 → 57/57;
  sabotage checks FAIL when fixes broken, pass restored.
- Honest limits: dependency audit **UNKNOWN** — no lockfiles
  exist to audit; PowerShell twins mirrored, **UNTESTED**;
  lockfiles, SHA/digest pinning, API key scopes, component-plan
  reachability fakes remain open and labelled.

## [20.8.0] — 2026-12-21
### Added — parallax layer planning (Blueprint 39), micro-interaction default layer, Expo starter
- **Blueprint 39** (opt-in, inside the 1–3 cap): transparent
  depth-layer parallax scenes committed in the brief as
  `parallax_plan` (1–6 scenes; z-scene/z-mid/z-near transparent
  planes, depth caps, text-safe zones with AA contrast floors in
  both themes, fallback poster, reduced-motion settled state,
  small-screen behaviour). Validator `scripts/lib/parallax-plan.mjs`
  mirrored in the API; pixel QA `scripts/check-parallax-layers.mjs`
  (+ tests, negatives included). Asset routes: zero-spend
  SVG/canvas default, paid generation opt-in only
  (docs/PARALLAX-LAYER-PIPELINE.md). Catalogue +2 (parallax scene
  template + vanilla twin). Blueprint library now 40 numbered
  (00–39) + ROUTER.
- **Micro-interactions default layer (law 14h):** 12 signature
  components (squash-stretch toggle, origin-aware menu,
  shared-element tabs, accordion spring, drag-dismiss sheet, toast
  slide, magnetic press button, ripple press, hold-to-confirm,
  number morph, staggered reveal list, page-transition veil),
  React + vanilla twins, catalogue +24. Registry
  `core/micro-interactions.json`: 18 family specs (timing/easing/
  spring tokens, touch equivalent, reduced-motion fallback, Expo
  Reanimated/haptics mapping). All 972 interactive catalogue
  entries carry `micro_interaction.spec` (100% spec coverage);
  43 legacy entries with no detectable motion evidence warn on a
  shrink-only ratchet baseline — new gaps hard-fail
  (docs/MICRO-INTERACTIONS.md, examples/micro-interactions/).
- **Stack 09 upgraded in place to a real Expo starter:** Expo
  SDK 58, React Native 0.88, Expo Router ~58.1.1, NativeWind 4.2.7
  token classes, theme toggle by default (system-first, persisted),
  safe areas, 5 states, Reanimated + Gesture Handler, catalogue
  mapping + device matrix. `tsc --noEmit` and Metro export pass;
  on-device behaviour is built-not-run. Caveat: NativeWind 4.2.7's
  guide claims SDK 57, not yet SDK 58 (starter README).
- Catalogue: **1,340 components / 26 families**, kit_version
  20.8.0; starter library mirror re-synced (micro-interactions +
  parallax template + catalogue copy).
- Excluded by decision: a third reference reel (Expensify bounties)
  is not UI/harness material and ships nothing here — no bounty
  docs, no money claims.

## [20.7.0] — 2026-12-20
### Added — devtool operations board (Blueprint 38 + law 14f)
- Audit gap: the kit routed every dashboard to Blueprint 01
  (metrics SaaS); data-dense developer-tool boards (CI pipelines,
  code-review findings, runner fleets, queues, logs) had no
  archetype, so they fell back to plain table boards.
- **Blueprint 38** (page slot, routes ahead of 01 for devtool
  boards): status-is-the-material — one status language (one
  colour+glyph+label per state across tables/DAG/badges/
  timeline/insights), brand colour rationed to identity moments,
  unique motif per section, DAG as canvas (matrix fan-out,
  manual-gate and quarantined-failure badges on nodes), log-well
  evidence rules, findings as headline surface, dense-data rules
  (denominators, names-only secrets, labelled sample data).
- **Law 14f** in core/AGENTS.md (+ generated mirrors), ROUTER row.
- Standing laws unchanged: theme button, responsiveness matrix,
  AI palette scoring, import-not-marker, source-mix, anti-repeat.

## [20.6.1] — 2026-12-19
### Added — AI palette scoring, theme button default, responsiveness default
- **Palette decision:** roll generates 8 scored palette+typography
  candidates inside the character constraint (weights in
  docs/palette-scoring.md), top wins with 2.0 seeded tie-break;
  `palette_decision` in the brief; validator recomputes scores
  (floor 68, generic rationale / tampered scores / unjustified
  non-top fail); API mirror parity. 432 rolls: mean 86.66→88.65,
  below-80 20→0, fit 100%, unique 70→160.
- **Theme button default law (AGENTS 14d):** visible toggle every
  build, system-first, persisted, pre-paint, accessible, AA both
  themes; brief `theme{mode,default_theme,rationale}`,
  `single-explicit`+rationale the only opt-out. Catalogue
  sections-theme-toggle + vanilla twin + adapters (1,314/26),
  starters wired, check-contracts theme-* + lint + verify
  `report.themeToggle` probe (flip/persist/keyboard).
- **Responsiveness default law (AGENTS 14e, docs/RESPONSIVE-LAW.md):**
  matrix 320/390/768/1024/1440/2560, zero overflow, ≥44px touch,
  mobile nav, no hover-only, motion guards, scroll-or-stack data;
  brief `responsive{...}` absent fails --strict;
  `scripts/check-responsive.mjs` (17 rules) wired into lint
  (sh + ps1 mirror, ps1 untested on Windows), verify
  `report.responsive` matrix. Starter violations fixed (mobile
  nav disclosures, table wrappers, catalogue touch/hover/fixed-width).

## [20.6.0] — 2026-12-19
### Fixed — design + colour (diagnosis-led)
- **Colour character constraint:** 11 character classes (added luxury,
  kids-education, finance-trust) filter the v18 roll — uniform inside the
  eligible set, ~50/50 preset/bespoke, loudness diagnostic only. Hue
  rejection-sampling replaces the +60 purple shift; chroma sampled in
  character [floor, cap]; harmony/neutral templates; pool floor ≥6
  (26 curated presets, +6 new); 15 business themes. Validator/API fit is
  MEASURED (banana-ultraviolet probe fails); roll/apply share one
  derivation; explicit colour/preservation override recorded;
  roll-3-options recorded in brief.colour_choice. 400-roll protocol:
  fit 400/400 (was 201/400), magenta/rose serious 0, kids dark 6/50.
  Watch cobalt + story nocturne reachability are gate assertions.
- **Composition axis:** brief.composition {mode, product_object,
  section_map framing/family/align/width/type/padding}; marketing ≥50%
  frameless/hairline, boxed ≤1/3, card-grid+bento ≤1, no consecutive
  identical rhythm, workspace exempt. Catalogue gains generated
  box_load/framing/shell metadata; validator predicted box budget;
  verify rendered box budget from computed styles; lint page aggregates
  (sh+ps). Type floors: hero ≥56px@1440 (--text-display-xl/lg), H2
  ≥32px ≥2 sizes. Blueprint 00 scoped to app physics + marketing
  composition section, DESIGN type scale reconciled, Blueprint 03
  frameless/product-stage routes first-class (numbering kept, mirror synced).
- **Enhance-brief lock-in removed:** component-less frameless sections
  lawful; shadcn only for genuinely interactive families (no kbd-as-FAQ);
  content packs are menus (bento optional); theme-null strict-passes when
  character classified; subject-token binding + cross-build art_direction
  hash diversity; generic/low-entropy seeded briefs fail strict.
  Family/source caps: watermelon+smoothui ≤40%, family ≤2 (hero/cta ≤1),
  bespoke frameless excluded from quota denominator.
- Catalogue version stamp 20.6.0 (1,309 components, 26 families).

## [20.5.0] — 2026-12-16
### Added
- **Blueprints 33–37 (39-file library, 38 numbered 00–37):** opt-in
  inside the 1–3 cap, trigger-gated — 34 GSAP/Motion choreography,
  35 real R3F 3D, 37 spline/distilled scene; contracts beside the cap
  (never displacing a component slot, Section 8 audited) — 33
  editor/agent hygiene, 36 generated AI_RULES digest. Router cap
  restated everywhere as 13–32 plus opt-in 34/35/37 · Contracts: 33, 36;
  installers assert 39 blueprint files.
- **Brief schema (additive, schema_version stays 1.0):**
  `motion_choreography {engine, ownership, pin_budget, reduced_motion}`
  (34), `scene_3d {route: r3f|spline|distilled|none, fallback, poster,
  budget_kb}` (35/37), `contracts {editor_hygiene: true,
  ai_rules_digest: <hex>|"pending"}` (33/36). Missing warns (strict
  fails) only when the blueprint trigger is present (declared id or
  intent keywords); present-but-invalid always errors. Mirrored in the
  API validator with the same codes; audits record all three fields.
- **API routing:** 34/35/37 intent routes (narrow keywords; plain
  animation stays Blueprint 27), component slots capped at 3
  (explicit matches claim slots before page-row defaults), contracts
  returned in a separate `contracts` field.
- **Contracts machinery:** `scripts/check-contracts.mjs` +
  `scripts/emit-ai-rules.mjs` with PowerShell wrappers, added to all
  four installer/scaffolder copy lists; `check-contracts.test.mjs`
  appended to the CI test list on GitHub/GitLab/Bitbucket.
- **ui-motion merge:** one GPU allowlist across engines, single-engine
  ownership, LazyMotion discipline, no pinning below 1024px,
  matchMedia auto-revert, canvas/scene split with poster + budget.
- **Licence notices:** GSAP + Spline runtime proprietary, never
  vendored; Motion/R3F/drei MIT; Triplex multi-licence; Theatre core
  Apache-2.0 / studio AGPL-3.0 dev-only; Onlook Apache-2.0.
### Changed
- Catalogue version stamp 20.5.0 (regenerated; count unchanged
  1,309 / 26 families; stack-02 copy synced).

## [20.4.0] — 2026-12-15
### Added
- **Full Watermelon + SmoothUI inventory (snapshot 2026-12-15,
  primary-source git trees):** Watermelon 849 inventoried — 173 built
  (169 new), 553 variant-of, 123 duplicate-of, 0 omitted;
  SmoothUI 268 inventoried — 124 built (all new), 52 variant-of,
  92 duplicate-of, 0 omitted. Complete audit checklists in
  docs/WATERMELON-CHECKLIST.md + docs/SMOOTHUI-CHECKLIST.md.
  Catalogue 701 -> 1,309 / 26 families, React + vanilla twins.
- **11 ThreeUI scenes made original:** TempleNight, KoiStudies,
  JapaneseTower, Landscape, Bookshelf, Bestsellers, Sketchbook,
  EngravedCertificate, CompleteShelf, SketchbookLanding and
  SylvaLivingWorld as fictional-subject templates (clean-room route,
  inspiration only, no copied code/imagery/copy).
### Changed
- **ThreeUI refined (100/100 pairs, catalogue version 1.1.0):**
  audit found 7 archetypes behind 100 names and cursor effects that
  never read the pointer; now cursor 4 individually pointer-driven,
  20 canvas draw modes, visibility pause + single-rAF + DPR caps,
  real dock/tilt/orbit/newsletter behaviours. Archetypes 7 -> 45.
- Fixed unclosed reduced-motion brace in v20.3 vanilla twins.

## [20.3.0] — 2026-12-15
### Added
- **Curated licence-checked sources (31 React + 31 vanilla twins;
  catalogue 449 -> 701):** Watermelon UI 5, Motion core 5 (Motion+
  omitted), Scrolltide MIT patterns 5 (library builds omitted),
  ThreeUI Community 100 canvas-lite incl. cursor effects (Pro omitted, no three.js dep; full checklist docs/THREEUI-CHECKLIST.md),
  Smooth UI 5 — all MIT adapted, token-only, reduced-motion safe.
  Canvas UI 3 + Unlumen 3 are original distilled generic patterns
  only: Canvas UI Commons Clause bans ports/redistribution and
  Unlumen's licence page bans kit redistribution (stricter route);
  neither counts toward the source-mix quota.
- **Source-mix quota** extended to watermelon/motion/scrolltide/
  threeui/smoothui (validator, checker, API mirror consistent).
- **Art direction machinery:** `brief.art_direction` (rationale,
  anti-default cluster + declaration, one orchestrated moment placed
  in section_order with reduced-motion fallback, type/layout intent)
  machine-checked in enhance-brief validator + API mirror; generic
  rationale / unplaced moment / missing fallback fail; missing field
  fails --strict. Distilled own-words from frontend-design
  (Apache-2.0) + ai-design-skills (MIT).
- **Impeccable/unslop lint tells (advisory):** eyebrow overuse,
  gradient-text repeats, decorative numbered markers (sh + PS twin).

## [20.2.0] — 2026-12-14
### Added
- **Stack picker law:** `brief.stack` is exactly the picker —
  `not-specified` (default Express + React + Tailwind + Postgres;
  backend recorded in brief constraints, harness targets the React
  front end, no backend built) | `html-css-js` | `react-tailwind` |
  `nextjs` | `vue` | `astro` | `svelte`. Chosen upfront, persists
  across regenerate/concept re-rolls. Component-rich builds default
  to the React starter with real catalogue imports.
- **Import verification:** planned catalogue ids must be actual
  imports (React/Next/Vue/Svelte/Astro islands) or verified vanilla
  twin inclusion (HTML/CSS/JS) — marker-only claims FAIL in
  `check-component-plan.mjs` and verify. Next.js interactive imports
  in server files warn for `'use client'`.
- **Source-mix quota:** >=40% of coverable planned components from
  Vengeance/Skiper/21st (or vanilla ports with that lineage) + >=1
  shadcn primitive when interactive families are planned;
  exceptions only via reasoned `source_mix_exceptions`, audited.
- **Concept/motif axis:** `brief.concept {id,metaphor,scene}`,
  `core/concepts.json` seed registry, anti-repeat per project in
  the diversity window (FAIL) / recent builds (WARN), name-priming
  warning, "make again" = fresh concept roll, never edit-in-place
  motif inheritance.
- **Real vanilla ports:** 10 new lineage ports (vanilla 30 -> 40);
  prioritised families now >=2 twins. Catalogue 421 -> 449
  (adapters 12 -> 30: 10 components x Vue/Svelte/Astro).
- **Visual catalogue gallery:** `examples/catalogue-gallery/`
  searchable/filterable by family/source/picker-stack/route, live
  vanilla previews, copy-id picking workflow. Astro React-island
  proof included.
- API brief-validate mirrors stack/concept/source-mix audit.

## [20.1.0] — 2026-12-14
### Changed
- **Palette selection rolled back to v18 behaviour** (user ruling):
  curated presets (20) + bespoke seed-hue ~50/50, surface pools,
  purple-band shift, anti-repetition. v20 character-class selection
  (bands, chroma caps, richness floors, rich combinations, loud/dull
  gates in roll/enhance-brief/verify/API) removed as a mechanism;
  `core/palette-characters.json` remains seed guidance only.
  `--character`/`--allow-loud` accepted and ignored. Contrast AA
  gates kept (check-palettes 90 blocks); verify accent-area budget
  fixed at 8% (warn) / 16% (fail). Rendered 3-variant palette
  choice stays on-request only, never default.
### Added
- **Component-plan verification:** brief `component_plan` ids must
  appear as `data-component="<catalogue-id>"` markers in built
  markup. `scripts/check-component-plan.mjs` (static) +
  verify.mjs rendered gate share `scripts/lib/component-plan.mjs`:
  missing planned = FAIL, extra = WARN, overlap vs recent builds
  >0.5 WARN / >0.8 FAIL. History records built component ids
  (verify auto-record; `learn-from-feedback --components`).
  Static builds use catalogue vanilla twins, not hand-rolled copies.
- **No-skipped-gates pipeline law** in core/AGENTS.md + skills:
  every build incl. demos runs enhance-brief validate --strict ->
  lint -> check-component-plan and/or verify before claiming done;
  verify report + brief_audit recorded.

## [20.0.0] — 2026-12-14
### Added
- Component catalogue: `core/components-library/catalogue.json` +
  `catalogue.md` — 421 components / 26 families (shadcn 13, v0 8,
  Bolt 9, Aceternity 50, Magic UI 41, Skiper 69, 21st 62, Vengeance
  89, sections 32, templates 6, vanilla 30, adapters 12), each with
  family, path, frameworks, source, licence, attribution and route
  (adapted 102 / clean-room 131 / remix 97 / original 73 /
  distilled-archetype 18). New suites: Skiper, 21st, Vengeance,
  sections, vanilla twins, framework adapters. Notices in
  `THIRD-PARTY-NOTICES.md`.
- `scripts/build-catalogue.mjs` (deterministic index builder,
  `--check` asserts currency) and `scripts/check-catalogue.mjs`
  (quality gate; PASS, 0 baselined warnings). Both wired into all
  three CIs alongside the palette gate.
- `enhance-brief` skill (eighth) + `scripts/enhance-brief.mjs`
  validator/auditor (`validate|audit [--strict] [--repair]`):
  facts-ledger honesty, anti-slop lexicon, catalogue-id validity,
  palette-role tokens, diversity baton — invented facts and repeats
  fail closed. 17 tests (`scripts/enhance-brief.test.mjs`, in CI),
  including symlinked-path invocation (main-guard realpath fix).
- Business themes + font registry: `core/business-themes.json`
  (12 themes) wired into `roll-brief.mjs --business <id>`;
  `core/font-pairings.json` (21 pairings) drawn inside the rolled
  voice. v18 roll unchanged without `--business`.
- Palette character: `core/palette-characters.json` (8 classes —
  calm-professional, clean-clinical, warm-local,
  expressive-portfolio, bold-game, editorial, commerce-trust,
  playful-consumer) with hue preferred/avoid bands, chroma caps,
  richness floors and accent-area budgets (3–20%); serious classes
  (calm-professional, clean-clinical, editorial, commerce-trust)
  reject loud avoid-band palettes in `enhance-brief.mjs` and
  `verify.mjs` (explicit user colour / `allow_loud` overrides).
  Palette + typography are AI-decided in a rich colour space —
  registries/curated palettes are seeds, bespoke seed-hue generation
  with rich combinations (ink-brass, deep-green-brass,
  ivory-ink-cobalt, charcoal-lime, plum-cream, black-neon-red, …)
  is first-class, guardrails only (AA role pairs, caps + budget,
  semantic status, dark/light, anti-repetition). `roll-brief.mjs
  --character <id>` (else inferred from `--business`/`--surface`);
  seeded proof: 0 loud / 0 dull serious rolls. Proof manifest:
  stated character requires `palette_rationale` +
  `typography_rationale` (audited with `palette_character` +
  `diversity_distance`; `--strict` fails without). Chart
  distinction: `--chart-1..5` lightness-stepped categorical tokens,
  gated under deuteranopia/protanopia simulation in
  `check-palettes.mjs` (432 theme blocks; adjacent < 0.05 OKLab
  fails, non-adjacent warns — direct labels required).
- API 0.2.0: `GET /v1/catalogue`, `GET /v1/catalogue/{id}`,
  `GET /v1/themes` (now incl. palette-character summary),
  `POST /v1/brief/validate` (character/palette_rationale accepted,
  serious avoid-band rejection mirrored; API tests in CI);
  API and CLI brief validators agree on pass/reject.
- References 16–18: `enhance-brief-and-brief-audit.md`,
  `industry-typography-and-wordmark.md`,
  `palette-character-and-accent-budget.md` (18 total; CI asserts 18).
- `examples/catalogue-fixtures/` — 16 acceptance brief/audit pairs
  (8 catalogue + 8 palette-character), all strict-pass (rendered
  sites/screenshots stay out of the kit).
### Changed
- React starter library synced from core (367 React-suite files +
  `catalogue.json` copy + README at `src/components/library/`);
  vanilla twins removed from the React starter (core-only, with
  adapters and shadcn gap-fills — documented in the folder README).
  Next.js/TanStack starters never carried the library; unchanged.
- Core/starter status tokens aligned to the apply-brief derivation:
  light status text on subtle tint now clears AA 4.5:1 (warning was
  2.58:1, success 4.35, destructive 4.15, info 4.39);
  `--chart-1..5` replaced the hex blue/violet set with
  lightness-stepped categorical OKLCH tokens. Synced into all four
  starter `tokens.css` copies, `core/tokens.json` and the
  `core/themes/` presets; `check-palettes.mjs` core-token warnings
  clear (one aggregate non-adjacent chart-simulation warning
  remains — documented minimum).
- core/AGENTS.md registers the catalogue, enhance-brief and business
  themes (root AGENTS/CLAUDE/GEMINI regenerated); skills README,
  START-HERE, components-manifest and the 4 editor adapters synced.
- Scaffolders/installers ship `enhance-brief.mjs`,
  `build-catalogue.mjs`, `check-catalogue.mjs` and the registries
  (`core/business-themes.json`, `core/font-pairings.json`,
  `core/palette-characters.json`,
  `core/components-library/catalogue.json`) into target projects;
  skills copy wholesale (enhance-brief included). PowerShell twins
  mirrored, untested — no pwsh in the build VM.

## [18.0.0] — 2026-12-10
### Added
- Stage 0.5 prompt repair (ui-hydrate/ui-architect): score the
  prompt, silently expand it from the surface class, ask ≤3 choice
  questions only where IA/offer/trust changes, facts ledger in
  `design-brief.json` (`assumed: [{id, field, value, source,
  category, rendered, replaceWith}]`). Assumed regions carry
  `data-assumed="<ids>"` + one visible `data-assumed-badge`
  ("Sample content — replace before launch").
- `core/content-packs/` — 5 packs (local-business-shop,
  commerce-catalog, saas-landing, dashboard-workspace, portfolio);
  shipped to scaffolds/installs at `content-packs/`.
- Craft precision: exact spacing scale, elevation 0–4, card anatomy
  (`core/DESIGN.md`, tokens, `craft-precision-and-elevation.md`);
  lint shadow bans (`shadow-[]`/`shadow-2xl`/`shadow-inner`) +
  honesty warnings (.sh/.ps1).
- Feature scripts (zero-install Node; Chromium over raw CDP):
  `scripts/lib/color.mjs`, `extract-brand.mjs` (logo/URL/screenshot
  → tokens), `reroll.mjs` (one-axis token/section swap +
  `build.lock.json` hash proof), `compare-variants.mjs` (3 rendered
  directions, one `content.json`), `coherence.mjs` (`site.brief.json`
  DTCG subset, drift audit, styleguide), `apply-brief.mjs`
  (idempotent brief application), `check-palettes.mjs` (90 theme
  blocks, wired into all three CIs).
- Hard a11y gate in verify.mjs: vendored axe-core 4.10.2
  (`verification/vendor/axe.min.js`, MPL-2.0), WCAG A/AA violations
  fail; token-pair contrast matrix via `scripts/lib/color.mjs`.
  New verify sections: `quality` (dead anchors + example.com
  canonical hard-fail; voids/icon-wells/unmarked proof stats warn),
  `designLint` (warn).
- References 13–15: `prompt-repair-and-content-packs.md`,
  `craft-precision-and-elevation.md`,
  `brand-extraction-and-coherence.md` (15 total; CI asserts 15).
### Changed
- `roll-brief.mjs --surface <class>`: surface-constrained pools
  (workspace/dashboard L8-only, Geist only on devtools, …);
  bespoke primary contrast-solved ≥4.55:1 in both modes (the old
  fixed `oklch(0.7 0.13 H)` measured ~2.4–2.6:1 against white);
  diversity matrix updated to match.
- All curated palettes contrast-fixed; core `tailwind-v4-theme.css`
  mappings synced with the starters (shadow-xs/xl, font-display,
  section spacing, containers, accent-brand).
- Neutral React starter: demo quarantined behind
  `VITE_HARNESS_DEMO=1` / `?demo`; AppShell defaults point at real
  targets only (no dead `#overview`/`#settings` anchors);
  ChartContainer forwards `aria-label` (axe role-img-alt) in all
  three JS starters.
- Starter canonical/OG/sitemap origin is now the reserved
  placeholder `https://your-domain.example/` (lint
  `honesty-canonical` warns; verify hard-fails `example.com`).
- core/AGENTS.md registers Stage 0.5, craft contracts and the five
  features (153 lines; root AGENTS/CLAUDE/GEMINI regenerated);
  ui-builder/ui-harness-init/skills README + 4 editor adapters
  synced; scaffolders/installers ship the new scripts, vendored
  axe and content packs (PowerShell mirrored, untested — no pwsh
  in the build VM). Learned memory is never overwritten.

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
