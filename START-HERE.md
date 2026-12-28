# Start Here — 3 setups, pick yours

## A) Claude Code (CLI) — Hooks + Skills + Playwright MCP (full harness)
1. Scaffold: `./scripts/new-project.sh --stack react --dir ./my-app --name my-app` (or nextjs/html). The brief's upfront stack picker (v20.2) decides the target — Not specified and React + Tailwind scaffold this React starter (stack 02); the chosen `stack` + `stack_reason` are committed in the brief and persist across regenerate. This already writes `.claude/settings.json` (PostToolUse hook runs `bash scripts/lint-ui.sh` after every Edit/Write), `.mcp.json` (Playwright MCP), and skills into `.claude/skills/`.
2. In the project, run `claude`. First turn: paste `core/prompts/architect-prompt.md` + your product brief. Approve the <=20-line blueprint.
3. Every following turn: `core/prompts/builder-prompt.md` with the task + 2-4 target files. Bad edits bounce back automatically via the hook; finish each task with the ui-verify skill.

## B) Other CLI agents (Codex, Cursor, Aider, etc.)
1. Scaffold the same way — `AGENTS.md` lands in the project root and `CLAUDE.md` symlinks to it.
2. Architect turn first (same prompt), then Builder turns scoped to 2-4 files.
3. No hook? Run the gates manually after every edit batch: `bash scripts/lint-ui.sh` then, with the dev server up, `node verification/verify.mjs --url http://localhost:5173 --routes /,<touched routes>`. Never accept a "done" without both outputs.

## C) claude.ai Web Projects (no filesystem tools)
1. Create a Project. Upload these files to Project Knowledge: `core/AGENTS.md`, `core/DESIGN.md`, `core/tokens.css`, `core/components-manifest.md`, the 3 prompts in `core/prompts/`, and your stack's 5 Golden components (from `stacks/02-.../src/components/golden/` or the matching stack).
2. Paste `core/AGENTS.md` into the Project's custom instructions.
3. Turn flow: Turn 1 = Architect prompt + brief (blueprint only). Turn 2+ = Builder prompt per task, pasting back ONLY the target files. Final turn = Review prompt with the produced code. Web chat cannot run lint/verify — download the result into a scaffolded project (setup B) and run both gates before shipping.

## The non-negotiables (all setups)
Tokens only · Lucide only · Real copy only · Errors surface · 5 states on pass 1 · Surgical diffs · Lint, then browser-verify.

## Visual edits (click-to-source, dev only)

Both JS starters ship `react-grab` as a devDependency, loaded ONLY in development (React: `import.meta.env.DEV` dynamic import in `src/main.tsx`; Next.js: `components/DevGrab.tsx` gated on `NODE_ENV === "development"`). Production builds tree-shake it out entirely.

The loop:
1. Start the dev server (`bun run dev`), open the app, hold **Ctrl+C** (Windows/Linux) or **⌘C** (macOS) and click any rendered element. react-grab copies a `<selected_element>` block with the exact file, line and component.
2. Paste that block straight into Claude Code / your CLI agent with one sentence ("make this heading one step smaller"). The agent now has element-scoped context and makes a surgical ~5-line diff instead of re-reading the page.
Optional direct bridge: `bunx @react-grab/cli` connects the browser selection directly to a running agent session.

## v4 additions
- **4 runnable starters:** 01 HTML/CSS/JS, 02 React+Vite, 03 Next.js, and **11 TanStack Start** (`./scripts/new-project.sh --stack tanstack-start --dir ./my-app`) — file-based routing, loader/createServerFn patterns, hydration-safe theme.
- **Motion & motion graphics:** `skills/ui-motion/SKILL.md` (CSS -> Motion -> GSAP -> Lottie/Rive -> Remotion -> R3F decision matrix), motion tokens (--duration-*/--ease-*) with automatic reduced-motion collapse, and Golden MotionPrimitives in every JS starter.
- **Charts/forms/grids:** token-themed Recharts ChartCard (var(--chart-1..5)), RHF+Zod FormDialog, TanStack Table DataTable (sort/search/facet/paginate).
- **29 stack & domain rulebooks** in `core/prompts/stacks/` (01-29), including 23 TanStack Start, 24 Motion Graphics, 25 Three.js/R3F, 26 Charts, 27 Mantine, 28 DaisyUI, 29 Base UI. The scaffolder copies only the one matching rulebook as `prompts/stack-rules.md`.
- verify.mjs now also audits chart rendering and stuck-opacity motion failures (normal + reduced motion), recorded in verify-report.json.

## v20.8.1 — security release
- 0 Critical, 18 High fixed (audit + Round-2). Breaks: lint no default typecheck; scaffold strict names, no auto-install; paid visuals need `--provider --cost-ack`; sandbox default on; `--allow-private` for localhost brand extraction. Dependency audit UNKNOWN (no lockfiles); PowerShell twins untested.

## v20.8.0 — parallax, micro-interactions, Expo
- **Blueprint 39 (parallax layer planning):** opt-in inside the cap;
  brief `parallax_plan` (transparent z-scene/z-mid/z-near planes,
  text-safe zones, poster + reduced-motion + small-screen states)
  validated strict, pixel QA via `scripts/check-parallax-layers.mjs`;
  default asset route zero-spend SVG/canvas.
- **Micro-interaction default layer (law 14h):** every interactive
  element ships press/hover/focus/state feedback from
  `core/micro-interactions.json` (18 family specs); absence needs a
  recorded reason. 12 signature components + vanilla twins.
- **Expo starter (stack 09):** `--stack expo` scaffolds a real
  SDK 58 Expo Router app (NativeWind tokens, theme toggle, safe
  areas, 5 states); device behaviour built-not-run.
- Catalogue: **1,340 components / 26 families**; blueprints:
  **40 numbered (00–39) + ROUTER**.

## v20.2 — stack law, import verification, source-mix, concept axis
- **Stack picker (chosen upfront, persists on regenerate):** Not specified (default Express + React + Tailwind + Postgres — backend recorded in brief constraints, harness targets React front end, no backend built), HTML/CSS/JS, React + Tailwind, Next.js, Vue, Astro, Svelte. Canonical brief values: `stack` = `not-specified|html-css-js|react-tailwind|nextjs|vue|astro|svelte` (legacy aliases normalised) + `stack_reason`. Changing stack is an explicit brief change; concept re-rolls never switch it. Not specified / React + Tailwind build on stack 02 with real catalogue imports (not-specified: Express + Postgres recorded in brief `constraints`, no backend built). HTML/CSS/JS uses the vanilla twins (genuine ports); Vue/Svelte the framework adapters; Astro adapters + React islands. Per-stack route + checker evidence: `core/references/enhance-brief-and-brief-audit.md` §8A.
- **Import verification:** planned catalogue ids must be actual imports (framework stacks) or included twins with behaviour wired (html-css-js). A `data-component` marker alone FAILS; markers are still required.
- **Source-mix quota:** >=40% of planned ids from vengeance/skiper/twentyfirst (or vanilla lineage thereof), >=1 shadcn primitive when interactive families are planned. Exceptions only via `source_mix_exceptions[{rule,reason}]` in the brief — audited, never silent.
- **Concept/motif axis:** the brief commits `concept{id,metaphor,scene}`; `core/concepts.json` seeds are not a ceiling. Same-project concept repeat in the recent window FAILS, recent other-project repeat WARNs. "Make again" = fresh concept roll, never inherited motif. A product-name metaphor is one candidate, not the default.
- **Gallery:** pick components by looking in `examples/catalogue-gallery/`, then record the ids in the brief's component plan (quota/route/import gates still apply).
- No-skipped-gates law and v18 palette selection unchanged.

## v20.1 — palette rollback + enforcement
Palette selection is back to the v18 roll (curated presets + bespoke
seed-hue; character registry is seed guidance only). Component-plan
law: planned catalogue components carry `data-component` markers,
gated by `scripts/check-component-plan.mjs` + verify (missing FAIL,
overlap >0.5 WARN / >0.8 FAIL); static builds use vanilla twins.
No skipped gates on any build, demos included.

## v20 additions
- **Component catalogue:** `core/components-library/catalogue.json` indexes 421 components / 26 families (shadcn, v0, Bolt, Aceternity, Magic UI, Skiper, 21st, Vengeance, sections, templates, vanilla twins, adapters) with source/licence/route per item; gates: `node scripts/build-catalogue.mjs --check`, `node scripts/check-catalogue.mjs`.
- **enhance-brief skill (the eighth):** after Stage 0.5 prompt repair, author the brief and run `node scripts/enhance-brief.mjs validate <brief.json> --strict` — invented facts, slop copy, unknown catalogue ids and same-as-last-build repeats fail closed.
- **Business themes + font pairings:** `node scripts/roll-brief.mjs --business salon` (12 themes in `core/business-themes.json`; 21 pairings in `core/font-pairings.json`).
- **Palette character (v20, selection rolled back in v20.1 — registry is seed guidance only):** colour character was classified before colour rolls (`core/palette-characters.json`, 8 classes; chroma caps + richness floors + accent-area budgets; serious classes reject loud avoid-band palettes — explicit user colour / `allow_loud` overrides). `node scripts/roll-brief.mjs --character calm-professional` (else inferred from `--business`/`--surface`); stated character requires `palette_rationale` + `typography_rationale` in the brief (proof manifest, `--strict`).
- **API 0.2.0:** `GET /v1/catalogue`, `GET /v1/catalogue/{id}`, `GET /v1/themes` (incl. palette-character summary), `POST /v1/brief/validate` join the existing `/v1` surface (see `api/API.md`).
- References: 18 in `core/references/`.

> Using an agent other than Claude Code - Cursor, Codex, Gemini, VS Code, Windsurf, Zed, Muse, or a browser chat? See **Install for your agent** in README.md. The same core works everywhere; only the adapter file changes.
