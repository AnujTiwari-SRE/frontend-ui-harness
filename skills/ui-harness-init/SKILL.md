---
name: ui-harness-init
description: Initialize, scaffold, retrofit or install the Frontend UI Harness into a new or existing project, or install its skills globally. Use when the user asks to set up, scaffold, bootstrap, add or install frontend-ui-harness, start a new UI project with the harness, retrofit an existing repo, or install the ui-* skills on macOS, Linux or Windows, in any agent (Claude Code, Codex CLI, Cursor, Gemini CLI, Muse, Windsurf, Zed).
---

# UI Harness Init

Set the project up ONCE so every later UI task runs under the harness. Detect the host OS first (macOS/Linux vs Windows) — every step below has both command forms. Never invent paths: all commands run from the harness kit root or the target project root as noted.

## 1. New project — scaffold a runnable starter
Stacks: `html`, `react`, `nextjs`, `tanstack-start`, `expo` (the runnable starters in `stacks/`; expo = stack 09 React Native/Expo Router). The brief's upfront stack picker (canonical `not-specified|html-css-js|react-tailwind|nextjs|vue|astro|svelte`) decides the target: `not-specified` and `react-tailwind` scaffold the React starter (not-specified records Express + Postgres in brief `constraints`, no backend built); `html-css-js` scaffolds `html`; `nextjs` scaffolds `nextjs`; `vue`/`astro`/`svelte` use the framework adapters/islands route in the target project (reference §8A); `expo` scaffolds stack 09 (catalogue ids = clean-room native ports in `components/native/`, web != native). The picked stack persists across regenerate — scaffolding never silently re-picks it.

- macOS/Linux: `bash scripts/new-project.sh --stack <stack> --dir <path> [--name <name>] [--agent <agent>]`
- Windows: `powershell -ExecutionPolicy Bypass -File scripts/new-project.ps1 -Stack <stack> -Dir <path> [-Name <name>] [-Agent <agent>]`
- `--agent` values: `auto|muse|claude|codex|gemini|cursor|windsurf|vscode|zed|chat|all` (default `auto` detects the current agent; `all` installs every adapter).
- The scaffolder copies the starter, `core/` contracts, `scripts/` (incl. v18: `lib/color.mjs`, `extract-brand.mjs`, `reroll.mjs`, `compare-variants.mjs`, `coherence.mjs`, `apply-brief.mjs`, `check-palettes.mjs`), `verification/` (incl. the vendored axe-core at `verification/vendor/axe.min.js` — the hard a11y gate, MPL-2.0, never edit it), `content-packs/` (the 5 Stage 0.5 packs from `core/content-packs/`), `references/` (18), the 3 core prompts plus ONLY the matching stack rulebook as `prompts/stack-rules.md` — never `core/prompts/PROMPTS.md` or the other 28 rulebooks.

## 2. Existing project — retrofit
Copy from the kit into the project root:
- Universal entry files: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.cursor/rules/harness.mdc`, `.windsurfrules`, `.vscode/muse-instructions.md`, `.zed/rules.md`
- Contracts: `core/DESIGN.md`, `core/tokens.css`, `core/components-manifest.md` (plus `core/tailwind-v4-theme.css` and `core/tokens.json` for Tailwind v4 / tooling)
- The SINGLE matching rulebook from `core/prompts/stacks/` for the project's stack (29 rulebooks; copy as `prompts/stack-rules.md`). Do NOT copy `PROMPTS.md`.
- Skills and gates: `.agents/skills/` and `.claude/skills/` (the whole `skills/` tree), `scripts/` (incl. `lib/color.mjs` + the v18 feature scripts), `verification/` (incl. `vendor/axe.min.js`), `references/` (18), `content-packs/` (5) — `install-kit` ships all of these into existing projects too; learned `memory/` state is never overwritten
- Then wire the starter's token file: the project's CSS entry imports `tokens.css` and the `@theme inline` mapping from `core/tailwind-v4-theme.css` (Tailwind v4) — tokens hold full OKLCH values, mappings are plain `var()`.

## 3. Global skill installation (user profile, all projects)
- macOS/Linux: `bash scripts/install-kit.sh --agent <agent>`
- Windows: `powershell -ExecutionPolicy Bypass -File scripts/install-kit.ps1 -Agent <agent>`
- This installs the 8 skills to the locations the agent reads (`.agents/skills/`, `.claude/skills/`, plus Muse's `~/workspace/custom-skills/` on macOS/Linux or `%USERPROFILE%\workspace\custom-skills\` on Windows) and the root entry files into the current project. It never fails on a missing agent folder. It also seeds `references/` (the 18 design references), `content-packs/` (5), `scripts/` (incl. v18 feature scripts + `lib/color.mjs`) and `verification/` (incl. vendored `vendor/axe.min.js`) and `memory/` (taste-profile.json, generation-history.json, lessons.md — the self-improvement state) into the project; `memory/` is seeded **only when absent**, because learned state belongs to the user and upgrades never overwrite it.
- **Global memory (v16):** the installer also seeds `~/.ui-harness/memory/` (the same seed files plus `diversity-state.json`) **only when absent** — this is the anti-repetition ledger shared by *every* project on the machine, read by `roll-brief.mjs`, `verify.mjs` and `learn-from-feedback.mjs` (resolution: `--memory-dir` > `$UI_HARNESS_MEMORY_DIR` > global dir > project `memory/` fallback). Never delete or reseed an existing global memory to "fix" diversity — its history is the mechanism.

## 4. Confirm before finishing
List the installed skill folders (`ui-harness-init`, `ui-hydrate`, `enhance-brief`, `ui-architect`, `ui-builder`, `ui-motion`, `ui-verify`, `ui-seo`) in the target location and run the lint once:
- macOS/Linux: `bash scripts/lint-ui.sh`
- Windows: `powershell -ExecutionPolicy Bypass -File scripts/lint-ui.ps1` (or `scripts\lint-ui.bat`)
Report the scaffold/install result and the lint output exactly. Then hand off: ui-hydrate -> enhance-brief (upfront stack pick + concept + component plan) -> ui-architect -> ui-builder -> ui-verify for the first real task.

## Blueprint library (v10)
- The kit ships a 39-file auto-routing blueprint library: `core/blueprints/ROUTER.md` + `00-visual-craft-baseline.md` … `37-…` (00 baseline, 01–12 page, 13–32 component, opt-in 34/35/37 inside the 1–3 cap, contracts 33/36 beside the cap), mirrored at `skills/ui-builder/blueprints/` (identical copies).
- Both installers copy the whole `skills/` tree recursively, so global installs and `new-project` scaffolds land all 39 files at `.agents/skills/ui-builder/blueprints/` and `.claude/skills/ui-builder/blueprints/` automatically. After installing, verify the count is 39 in each target; if a target has fewer, re-run the installer — never hand-copy a subset.
- Agents resolve blueprints at build time via the ROUTER (Baseline 00 always + 1 page + 1–3 components/opt-ins 34/35/37 · Contracts: 33, 36 beside the cap); no setup step is needed beyond installation.

## SEO layer (v11)
- The kit ships `ui-seo` among its eight skills (build-time head contract), and every starter now carries the full head: title, meta description, canonical, OG set, JSON-LD (WebSite + Organization), plus `robots.txt` (with a Sitemap line) and `sitemap.xml` in the static root.
- **Launch checklist (public pages):** the starters use the placeholder origin `https://your-domain.example/` (v18: reserved `.example` TLD; lint warns, verify hard-fails the old `example.com`) and a starter brand. Before a project ships, replace the title, description, canonical, `og:url`, JSON-LD URLs, sitemap origins and the robots.txt Sitemap line with the production brand and origin, and add every public route to `sitemap.xml`. No gate can know the real brand — this step is yours, and skipping it ships the placeholder.
