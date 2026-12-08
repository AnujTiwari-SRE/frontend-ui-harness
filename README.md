# Frontend UI Harness — production-grade UI/UX engineering harness

Great AI-generated UI is not a secret prompt. It is a harness that removes every bad decision a model can make: semantic tokens instead of taste, pre-built primitives instead of hand-rolled widgets, deterministic lint hooks instead of hope, and a browser verification loop instead of one-shot generation. This kit is that harness, upgraded to production grade.

## The 4 layers
1. **Token Layer** — `core/tokens.css` (+ `tokens.json`, `tailwind-v4-theme.css`): complete semantic system (surfaces, typography, accents, status, structure, spacing, radius, elevation), light + dark, full OKLCH values mapped 1:1 into Tailwind v4 via `@theme inline`.
2. **Policy Layer** — `core/AGENTS.md` (~130 lines, strict, rules at top AND bottom) + `core/DESIGN.md` (typography scale, 4/8 rhythm, surface layering, density modes, 390/768/1440 rules, anti-slop list, 4 Bad-vs-Good pairs). Deep heuristics live in on-demand `skills/`, not in base context.
3. **Pattern Layer** — `core/components-manifest.md` (exact imports, variants, prop contracts) + runnable starters with 5 Golden components each: AppShell, MetricCard, DataTable, FormDialog, StateViews.
4. **Verification Layer** — `scripts/lint-ui.sh` (raw palette/hex/inline-svg/placeholder/empty-catch + typecheck), Claude Code `PostToolUse` hook (`configs/claude-settings.json`), Playwright MCP (`configs/mcp.json`), and `verification/verify.mjs` (console/page errors, HTTP >= 400, overflow, basic a11y, screenshots at 1440x900 + 390x844, light + dark).

## Stacks
- **Complete runnable starters:** `01-html-css-js` (zero build), `02-react-vite-tailwind-shadcn` (the reference baseline), `03-nextjs` (App Router, Server/Client boundaries, hydration-safe theme)
- **Lightweight adapters (same token contract):** 04 Vue/Nuxt, 05 Svelte/SvelteKit, 06 Angular, 07 Astro, 08 Remix/Solid/Qwik, 09 React Native/Expo, 10 Bootstrap/MUI/AntD/Chakra

## Scaffold a project
```bash
./scripts/new-project.sh --stack react  --dir ./my-app --name my-app
./scripts/new-project.sh --stack nextjs --dir ./my-app --name my-app
./scripts/new-project.sh --stack html   --dir ./my-site
```
The scaffolder copies the starter, injects core tokens/DESIGN/AGENTS, symlinks `CLAUDE.md -> AGENTS.md`, installs skills into `.agents/skills/` + `.claude/skills/`, writes `.claude/settings.json` + `.mcp.json`, copies lint + verification, runs `bun install` (JS stacks) and finishes with a green `lint-ui.sh` run.

## Workflow for every task
Architect blueprint (<=20 lines, `core/prompts/architect-prompt.md`) -> Scoped build (2-4 files, `builder-prompt.md`) -> `bash scripts/lint-ui.sh` -> `node verification/verify.mjs --url <dev-url>` -> Review audit (`review-prompt.md`). See START-HERE.md for the 3 agent setups.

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
> Component contract note: the lightweight adapter stacks 04-10 inherit the same 46-component contract via `core/components-manifest.md` - when a stack is promoted to a full starter, it ships the identical 46 `components/ui/` files and 13 golden patterns as stacks 02, 03 and 11.

## v5 additions — colour harmony, surface ladder, spatial discipline
- **OKLCH 4-tier surface ladder** (background < surface < card, elevated; border / border-strong steps) with a cool-slate undertone, a cobalt-indigo primary, and **subtle status tokens** (`--success-subtle/-border`, `--warning-*`, `--destructive-*`, `--info-*`, `--primary-*`) — status is a tint + border, never a solid flood.
- **DESIGN.md hard contracts:** the 90/8/2 colour budget, mandatory spacing floors (page `p-4 sm:p-6 lg:p-8`, cards `p-5` min, gaps `gap-4` min), and workspace rules (full-width PageHeader, pinned composers, hover-revealed row actions) with 3 new Bad vs. Good pairs.
- **4 new Golden components** in stacks 02/03/11 (+ vanilla CSS equivalents in 01): `PageHeader`, `SplitWorkspace`, `AlertSurface`, `ActivityTimeline` — 11 core Golden components, documented in `core/components-manifest.md`.
- **lint-ui** (bash + PowerShell) now fails on raw `<select>` when the Select primitive exists, solid `bg-warning/destructive/success` fills on containers, and `p-0..p-3` on Cards.
- **verify.mjs** now audits card padding, sibling card gaps, bottom-composer clipping and oversized neon backgrounds (HSL-measured) into `verify-report.json`, and measures WCAG contrast through a canvas so OKLCH colours are read correctly.

---

## Install for your agent

One core, every agent. `core/AGENTS.md` is the canonical rule file; every file below is a generated copy, a short-form pointer, or an optional config that points back to `core/`. Nothing duplicates the tokens or design rules. Hooks and MCP are optional extras - the core works from plain Markdown alone, and every prompt works pasted into a plain chat box.

Scaffold a new project (Mac/Linux, then Windows PowerShell):

```bash
./scripts/new-project.sh --stack react --dir ./my-app --name my-app --agent auto
```
```powershell
.\scripts\new-project.ps1 -Stack react -Dir .\my-app -Name my-app -Agent auto
```

Or install the adapters into an existing project:

```bash
./scripts/install-kit.sh --dir ./my-app --agent cursor
```
```powershell
.\scripts\install-kit.ps1 -Dir .\my-app -Agent cursor
```

`--agent` / `-Agent` accepts: `auto` (detect from the environment, default), `muse`, `claude`, `codex`, `gemini`, `cursor`, `windsurf`, `vscode`, `zed`, `chat`, `all`.

| Agent | Mac command | Windows command | How it discovers the kit |
|---|---|---|---|
| Muse (muse.ai) | `./scripts/install-kit.sh --dir ./my-app --agent muse` | `.\scripts\install-kit.ps1 -Dir .\my-app -Agent muse` | Skills copied to ~/workspace/custom-skills/ plus .agents/skills/ in the project; AGENTS.md at the project root |
| Claude Code | `./scripts/new-project.sh --stack react --dir ./my-app --agent claude` | `.\scripts\new-project.ps1 -Stack react -Dir .\my-app -Agent claude` | CLAUDE.md (copy of AGENTS.md), .claude/skills/, optional .claude/settings.json hooks + .mcp.json (Playwright MCP) |
| Codex CLI | `./scripts/install-kit.sh --dir ./my-app --agent codex` | `.\scripts\install-kit.ps1 -Dir .\my-app -Agent codex` | AGENTS.md natively, .codex/skills/, .codex/config.toml with a manual lint gate instruction (no blocking hook in stable Codex) |
| Gemini CLI | `./scripts/install-kit.sh --dir ./my-app --agent gemini` | `.\scripts\install-kit.ps1 -Dir .\my-app -Agent gemini` | GEMINI.md (copy of AGENTS.md), .gemini/settings.json with hook if supported, otherwise the manual gate instruction inside it |
| Cursor | `./scripts/install-kit.sh --dir ./my-app --agent cursor` | `.\scripts\install-kit.ps1 -Dir .\my-app -Agent cursor` | .cursor/rules/harness.mdc (alwaysApply), .cursor/skills/, .cursor/mcp.json (Playwright only) |
| Windsurf | `./scripts/install-kit.sh --dir ./my-app --agent windsurf` | `.\scripts\install-kit.ps1 -Dir .\my-app -Agent windsurf` | .windsurfrules (short-form rules + pointers to core/) |
| VS Code + Copilot | `./scripts/install-kit.sh --dir ./my-app --agent vscode` | `.\scripts\install-kit.ps1 -Dir .\my-app -Agent vscode` | .vscode/muse-instructions.md, .vscode/mcp.json (Playwright only) |
| Zed | `./scripts/install-kit.sh --dir ./my-app --agent zed` | `.\scripts\install-kit.ps1 -Dir .\my-app -Agent zed` | Zed reads AGENTS.md natively; .zed/rules.md carries the same short form |
| ChatGPT web / Claude.ai web / Gemini web / Copilot web | No install - see below | No install - see below | Upload 6 files as Project Knowledge (below); prompts paste into a plain chat box |

### Browser chat AIs (ChatGPT, Claude.ai, Gemini, Copilot on the web)

No files are installed. Create a Project and upload these 6 files as Project Knowledge:

1. `core/AGENTS.md`
2. `core/DESIGN.md`
3. `core/tokens.css`
4. `core/components-manifest.md`
5. `core/prompts/architect-prompt.md`
6. `core/prompts/builder-prompt.md`

Then paste the Architect prompt first, and the Builder prompt per surface. Verification is manual in a browser chat: ask for the lint rules to be self-checked against the code it produced, and run `scripts/lint-ui.sh` / `scripts/lint-ui.ps1` yourself after downloading the result.

### Get the kit: ZIP or Git clone (no npm publish needed)

Mac/Linux:

```bash
# ZIP: download frontend-ui-harness.zip, then:
unzip frontend-ui-harness.zip && cd frontend-ui-harness
# or Git:
git clone https://gitlab.com/ciago-technologies-group/frontend-ui-harness.git
cd frontend-ui-harness
./scripts/new-project.sh --stack react --dir ./my-app --agent auto
```

Windows PowerShell:

```powershell
# ZIP: download frontend-ui-harness.zip, then:
Expand-Archive frontend-ui-harness.zip -DestinationPath .
cd frontend-ui-harness
# or Git:
git clone https://gitlab.com/ciago-technologies-group/frontend-ui-harness.git
cd frontend-ui-harness
.\scripts\new-project.ps1 -Stack react -Dir .\my-app -Agent auto
```

Mirrors: GitLab `ciago-technologies-group/frontend-ui-harness` (public) and Bitbucket `anujtiwari-sre/frontend-ui-harness` (Ciago Technologies project).

### Windows notes

Every `.sh` script has a PowerShell twin with the same name, flags, and exit codes: `lint-ui.ps1` (0 pass, 1 violations, 2 with `-Blocking`), `new-project.ps1`, `install-kit.ps1`, `stop-gate.ps1`, plus `lint-ui.bat` for tools that only run .bat files. Entry files on Windows are always copies, never symlinks (symlinks need admin rights). If PowerShell blocks scripts, run once: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

## License

Licensed under the Apache License, Version 2.0 — see [LICENSE](LICENSE). Copyright 2026 Anuj Kumar Tiwari (Ciago Technologies).
