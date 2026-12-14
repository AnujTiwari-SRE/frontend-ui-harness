---
name: ui-verify
description: Deterministic lint + Playwright browser verification before declaring any UI task complete — cross-platform static gate plus rendered audits at 1440x900 and 390x844 in light and dark. Use BEFORE claiming any UI work is done, after ui-builder, in any agent on macOS, Linux or Windows.
---

# UI Verify

No UI task is complete until both gates pass or their failures are reported exactly. Never soften a failing gate.

## Step 1 — Static gate (lint + typecheck)
- macOS/Linux: `bash scripts/lint-ui.sh`
- Windows PowerShell: `powershell -ExecutionPolicy Bypass -File scripts/lint-ui.ps1` (or `scripts\lint-ui.bat` from CMD)
- Typecheck (JS stacks): `bun x tsc --noEmit` on every OS.
- The lint enforces: semantic tokens only (raw palette classes, raw hex/rgb/hsl, chart stroke/fill hex), Lucide-only icons (no inline SVG, no emoji in controls), no raw `<select>` when the Select primitive exists, no solid `bg-warning`/`bg-destructive`/`bg-success` fills on containers, no `transition-all`, no layout-property `@keyframes`, no `p-0..p-3` cramped card padding, no placeholder copy, no empty catch blocks. Fix every reported line — in the builder's files, or return it with file:line.
- Reviewer-checked (not lint-enforced): `tabular-nums` on metrics/timestamps, 90/8/2 budget, spacing floors — confirm them in the screenshots in Step 2.

## Step 2 — Browser gate (Playwright, all OSes)
Start the dev server, then: `node verification/verify.mjs --url http://localhost:<port> --routes /` plus every route the task touched. The 14.3 KB script checks, per route x viewport (1440x900 desktop, 390x844 mobile) x theme (light, dark):
- Console errors, page errors, HTTP >= 400 responses
- Horizontal overflow (the page itself never scrolls sideways)
- WCAG contrast of body text and the primary button, measured through a canvas so OKLCH token colours are read correctly
- Web font loading and theme-toggle persistence across reload; dialog opens from `[data-dialog-trigger]` and dismisses on Escape
- **Card padding >= 14px** and **sibling card gaps >= 8px** (cramped/touching cards fail)
- Sticky bottom composers (`[data-sticky-composer]`, bottom forms) never clipped below the fold
- Oversized high-saturation "neon" containers (saturation > 65%, lightness 35-70%, on large surfaces) — the solid-orange-block failure mode
- Recharts SVG actually renders at size (`[data-chart]`), in normal and reduced-motion modes
- Stuck-`opacity: 0` audit after scrolling (normal + `prefers-reduced-motion`): above-the-fold content is never left invisible
- Basic a11y: single h1, image alt text, accessible names on buttons
Results land in `.verify-artifacts/verify-report.json` (including `spatialChecks`) with full-page screenshots per combination. Inspect the screenshots yourself: overflow, clipped text, double borders, off-rhythm spacing, low contrast, centred app layouts.

## Fallback — Playwright not installed
If Playwright is missing, verify.mjs exits 0 with a warning, writes `status: "skipped_no_playwright"` to `.verify-artifacts/verify-report.json`, and prints `verification/visual-checklist.md`. That is NOT a pass: walk the checklist explicitly, item by item (or inspect the running app through Playwright MCP where available), and report which items were checked manually. A skipped browser gate must be stated in the final report.

## Keyboard walk
Tab through the main flow: focus is always visible, order is logical, dialogs trap focus and close on Escape, menus/tabs follow the primitives' built-in keyboard behaviour.

## Reporting
Report the lint output, the typecheck result, and the verify summary (routes x viewports x themes, failures count) exactly as they ran. Fix defects inside the task's files yourself; otherwise return them to ui-builder with file:line. Do not finish with a failing or skipped gate unreported.

## v7 craft audits (in verify.mjs)
verify-report.json now also carries `tapTargets`, `mobileInputFontSize` and `cls`. On mobile (390x844): every visible interactive control (buttons, links outside prose, inputs, selects, textareas, role=button) must be >= 36px in both dimensions, and every visible input/textarea/select must compute to >= 16px font-size (smaller triggers iOS focus-zoom). On every viewport: h1/h2/h3 and button labels may wrap to at most 3 lines and must never clip horizontally (excluding intentional ellipsis truncation), and total Cumulative Layout Shift — measured across load AND the theme toggle — must stay <= 0.1. Geometry-matched skeletons and the fluid type tokens exist to keep CLS at zero; a CLS failure means a skeleton, font or image is shifting the layout.

## v9 checks (in verify.mjs)
verify-report.json also carries `antiSlopCopy` and `commandPalette`. On `/`, rendered visible text is scanned for placeholder slop (`lorem ipsum`, `john doe`, `jane doe`, `acme inc`, `acme corp`, case-insensitive) — any hit fails. Where a `[data-command-trigger]` exists, the gate presses Ctrl+K, requires a visible dialog with no horizontal overflow, then requires Escape to close it. The lint gate enforces the same anti-slop rules statically (placeholder copy + `from-purple-*`/`via-purple-*`/`from-indigo-* to-cyan-*` gradient clichés) in both lint-ui.sh and lint-ui.ps1.

## v10 blueprint audit
- Before finishing, audit the built UI against Section 8 (Explicit Anti-Patterns & Verification Gate) of EVERY active blueprint from the plan's Active Blueprints line — one pass per blueprint, each anti-pattern checked against the rendered page or the source.
- verify.mjs now also enforces two Blueprint 00 gates on every route/theme: dark-canvas lightness (fail if body background L > 0.165 in dark mode) and heading hierarchy (fail if the largest visible h2 is no larger than body text). A failure in either is a build defect, not a warning.

## v11 SEO gates
- verify.mjs checks the rendered head on every route (report section `seo`): title 10–65 chars, meta description 50–170 chars, absolute https canonical, og:title + og:description present, exactly one visible h1, and a `<main>` landmark. lint-ui's `seo-*` rules gate the same contract statically for `index.html` projects and require robots.txt + sitemap.xml in the static root. The contract itself lives in the ui-seo skill; a failure here is a build defect, not a warning.

## v12 forensic audit & geometric QA gates
- **Forensic audit first (refactors):** automated scores never clear a surface on their own. Audit the rendered page on five axes — (1) eye-scan proximity (orphaned CTAs, split headline groups), (2) above-the-fold primary CTA, (3) fixed/sticky collisions, (4) worst-case sparse/empty data, (5) voice/jargon leakage — at 1440px and 375px before trusting any green metric. The protocol lives in `core/references/design-thinking-protocol.md`.
- **Geometric gates (verify.mjs, report section `geometric`):** zero broken media (every visible `<img>` has `naturalWidth > 0`); on marketing/client surfaces, a primary CTA visible in the initial viewport whenever the page has one (workspace shells — detected by a sidebar nav — keep their primary action with the work surface, so the check is recorded there, not failed); no visible `position: fixed` element intersecting any h1/h2 (top of page and scrolled); stacked labels (`labelRect.bottom <= controlRect.top + 2` for every non-checkbox/radio `label[for]`); on mobile, no header control taller than 48px; no visible placeholder/"no photos" void taller than 120px; a `prefers-reduced-motion` block present in the loaded stylesheets. Horizontal overflow was already gated by the spatial checks. axe is vendored since v18 (see the v18 section below — the old project-provided `axe-core` path is only a fallback).

## v13 diversity, media & reduced-motion gates
- **Diversity gate (verify.mjs, report section `diversity`):** when the project carries `design-brief.json`, verify compares its `(layoutArchetype, hueFamily, typographyVoice)` tuple against the last 3 entries of `memory/generation-history.json` — a repeat fails the run. `preservationMode: true` in the brief bypasses the check (recorded, not failed). No brief on disk → recorded as `diversity: no_brief`, not failed (pre-v13 projects stay green).
- **Media integrity:** every visible `<img>` must carry explicit `width`/`height` attributes or a CSS `aspect-ratio` (dimension-less media fails as `geometric img dimensions` — the CLS guard), on top of the v12 naturalWidth check.
- **Reduced-motion pass:** verify re-opens each route in a `prefers-reduced-motion: reduce` context and fails any visible heading/paragraph still stuck below full opacity (`reduced-motion stuck content`) — reveal animations must render their end state. lint-ui additionally bans `background-attachment: fixed`, layout-property transitions (`top/left/width/height` in a transition list), and unrequested purple/violet gradient utilities (`ai-purple-gradient`).
- **After a green run, close the loop (Stage 6):** `node scripts/learn-from-feedback.mjs --record-build ...` with the brief's signature; route any failures through `--from-qa` so recurring patterns accumulate toward hard-enforcement promotion.

## v16 sameness gate + auto-record (in verify.mjs)
- **Sameness gate (report section `sameness`, advisory — never fails the run):** on desktop/light, first route only, verify measures the build's *rendered* identity — dominant hues from computed styles (primary CTA background wins; h1 colour, header and body backgrounds as fallbacks; saturation < 0.18 ignored) bucketed into 12 hue families, plus a layout signature (per-section grid signatures joined, v15 method). It compares both against the last `diversityWindow` entries (default 3) of the **global** history (`~/.ui-harness/memory/`; `$UI_HARNESS_MEMORY_DIR` override; project `memory/` fallback). A colour-bucket or layout-signature repeat prints `WARN … sameness colour|layout: … (diversity gate)` and increments that axis's strike counter in `diversity-state.json`. The fix is axis-local: re-roll the struck axis with `scripts/roll-brief.mjs`, rebuild that axis, re-verify — never redo the whole build for a sameness warning.
- **Auto-record:** verify appends the verified build to the global generation history itself (brief tuple when `design-brief.json` exists, plus measured hues/signature/route/timestamp). Stage 6 no longer depends on the agent remembering `--record-build` (which still works, and mirrors into project memory).
- **Scrollbar gate (v17, advisory):** verify's `scrollbar` report section measures the rendered scrollbar in both themes (desktop pass): a probe element's offsetWidth-clientWidth plus the root's computed `scrollbar-width`/`scrollbar-color`, and the first real inner scroller when the page has one. The universal layer is 6px; anything above 10px warns (`scrollbar root:` / `scrollbar inner:`) — the fix is always the tokens.css layer, never a per-component override. Lint enforces the layer's presence (`scrollbar-rules`). Full contract: `core/references/shadcn-v0-bolt-component-kit.md`.
- **Promotion:** after a run that records strikes, check `learn-from-feedback.mjs --analyze-sameness` — at ≥ 2 strikes on one axis it prints `PROMOTION CANDIDATE` and auto-grows `diversityWindow` (+2, cap 7) with a distilled lesson. Full spec: `core/references/diversity-enforcement-and-sameness-gate.md`.

## v15 human-craft gate (mandatory, after the machine gates)
Machines prove compliance; this pass judges taste on the *rendered* page (checklist: `core/references/human-craft-and-unslop-gate.md`). Screenshot desktop 1440×900 + mobile 375×812 in both themes; write a ≤20-line forensic critique (copy / pacing / hierarchy); run the **unslop** pass (banned clichés, cadence symmetry, grounded CTAs and numbers, identical-grid monotony) and the **hallmark** pass (one focal anchor per viewport, varied section pacing, surface/glow restraint, optical type + measure, tactile hover with focus twins, zero template leftovers incl. stale product facts in mock UI). Fix findings, re-shoot, then Stage 6. Advisory automation: lint prints `WARN slop-lexical` lines and verify records a `slop` report section (rendered lexical hits + ≥3 consecutive same-signature sections) — warnings never fail a run, but each is fixed or recorded with a reason before the task is called done.

## v18 hard a11y gate, quality gates & design lint (in verify.mjs + lint-ui)
Report sections: `a11y`, `quality`, `designLint`. Hard vs warn is fixed — never soften a hard gate to get green; fix the markup/tokens or report the failure exactly.

**Hard a11y gate (report `a11y`, scope `axe`):** unmodified axe-core is vendored at `verification/vendor/axe.min.js` (version + SHA-256 in `verification/vendor/README.md`; MPL-2.0 header intact, zero npm installs) and injected with `page.addScriptTag({ path })`. It runs per route on desktop light, desktop dark and mobile light with tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa` plus `best-practice`. WCAG A/AA violations **hard-fail** (counted in failures, rule ids + node counts + sample selectors in the report); best-practice findings warn; `incomplete` results are reported as needing a manual check — never counted as passes. A missing vendor file is itself a hard failure (`missing_vendor`), not a skip. Project `node_modules/axe-core` is only a fallback if the vendor file is absent.

**Token-pair contrast matrix (report `a11y`, scope `token-contrast`):** computed once per run from the project's `tokens.css` (`./`, `src/`, `app/` or `core/`) in both themes via `scripts/lib/color.mjs`. Hard floors: foreground/background >= 4.5, muted-foreground/background >= 4.5, primary-foreground/primary >= 4.5, ring/background >= 3.0, input/background >= 3.0. Decorative border/background warns below 1.5. Fix by solving token lightness (`scripts/apply-brief.mjs` applies palettes mechanically; `scripts/check-palettes.mjs` gates the matrix + bespoke hues + core tokens). **APCA is advisory only** — a second opinion for large text and dark-mode pairs; WCAG 2.x ratios are the gate, because WCAG 3 has not adopted APCA.

**Quality gates (report `quality`, desktop + mobile light):**
- **Hard-fail:** dead in-page anchors (`href="#x"` with no matching element id) and an `example.com` canonical (starter placeholder origin shipped). Lint warns on the canonical statically (`honesty-canonical`) and counts bare `href="#"` links (`honesty-placeholder-link`).
- **Warn with fix hints:** bare `href="#"` placeholder links; empty regions/voids (tall visible blocks with almost no content); placeholder media — the icon-well pattern, a large tinted box holding only an icon where media belongs; unmarked proof stats — marketing numbers (%, x, counts, ratings) with no grounding. Ground a number by recording it in the brief facts ledger (`facts` in design-brief.json) or marking the element/ancestor `data-assumed`; otherwise remove or replace it.

**Design lint (report `designLint`, warn-only with fix hints):** rendered metrics against the craft contract (`core/references/craft-precision-and-elevation.md`): section padding and grid/flex gaps off the 4px spacing scale / section tiers; type-ratio sanity (h1/body 1.5–5, h2/body >= 1.15); more than 3 rendered font families; more than 28 distinct rendered colours (90/8/2 budget); density under 200 chars/1000px (void-y page); more than 3 icon sizes in controls (standardise size-4 / size-3.5). Metrics are recorded even when clean, so regressions are visible run over run.

**Lint additions (both twins):** `arbitrary-shadow` bans `shadow-[...]`, `shadow-2xl` and `shadow-inner` — shadows are elevation tokens (`shadow-xs/sm/md/lg/xl` = levels 0–4; a token-coloured ring shadow `shadow-[0_0_0_1px_var(--border)]` is the one exception); `raw-box-shadow` bans non-token `box-shadow` in CSS outside tokens.css; `honesty-canonical` + `honesty-placeholder-link` as above.

## v19 a11y remediation + reference-mode check
Fixing a11y findings: `core/references/a11y-remediation-playbook.md` — rule id + selector from the verify `a11y` report section -> fix recipe (names/labels, landmarks, ARIA, contrast incl. gradient worst-stop fallback, tap targets), accessibility-tree inspection, keyboard/focus traversal + modal-trap protocol, `incomplete` manual-check resolution, and verify/Lighthouse/Issues triangulation. Fix primitives/tokens, never instances; no MCP required (Chrome DevTools MCP optional accelerator only). Reference-mode builds additionally verify direction match against `reference-brief.json` (`scripts/reference-brief.mjs --check` exit 0, archetype/section/palette/voice as briefed, anti-copy audit clean) — sameness to the reference is never scored (`core/references/reference-mode-and-design-extraction.md` §6).
