# UI Harness Skills

Seven on-demand skills, one format every agent reads: a `SKILL.md` with `name` + `description` frontmatter and a plain-Markdown body (the Open Agent Skills format). Paths are relative to the project root. Commands are shown for macOS/Linux (bash) and Windows (PowerShell / CMD) wherever they differ. No skill depends on one vendor's tool names or slash commands.

| Skill | What it does | When to use it |
|---|---|---|
| ui-harness-init | Scaffold a new harness project, retrofit an existing repo, or install the skills globally | Once per project (or once per machine for global install) |
| ui-hydrate | Read-only context scoping — a <= 25-line Context Packet naming the 2-4 files, primitives and tokens for a task | BEFORE ui-builder, on every UI task |
| ui-architect | <= 20-line blueprint: archetype mapping, light/dark default, 90/8/2 budget, surface ladder, type + spacing plan | BEFORE building any new surface |
| ui-builder | Surgical assembly from the 60 primitives + 17 Golden components + the unified library (v0 / Bolt / Aceternity / Magic UI suites + templates), 5 states on pass 1 | For every UI build or edit task |
| ui-motion | Motion decision matrix (CSS -> Motion -> GSAP -> Lottie/Rive -> Remotion -> R3F), GPU-only rules, reduced motion | For any animation or motion-graphic work |
| ui-verify | Cross-platform lint + typecheck, then Playwright verify.mjs (desktop/mobile x light/dark) with spatial + glare audits | BEFORE claiming any UI task complete |
| ui-seo | Build-time SEO: the head contract (title, description, canonical, OG, JSON-LD), one-h1 + landmark rules, robots.txt + sitemap.xml upkeep, pre-launch head checklist | When building or shipping any public page (landing, docs, catalogue) |

## How they chain
`ui-harness-init` (once) -> `ui-hydrate` (scope) -> `ui-architect` (blueprint, new surfaces only) -> `ui-builder` (assemble; pulls in `ui-motion` when the task animates) -> `ui-verify` (gates). Skipping hydrate or verify is how off-token, unverified UI happens.

The chain runs the 7-stage pipeline from `core/AGENTS.md` (hydrate + memory -> Stage 0.5 prompt repair -> DesignBrief -> design-system-first -> assets -> build -> verify -> log & learn). The 15 references in `core/references/` (installed into projects at `references/`) back it: design-thinking protocol, layout heuristics, the prompt contract, the diversity matrix (L1–L8 archetypes, 20 palettes, 7 typographic voices), motion/hover/parallax, the visual-asset pipeline, the self-improvement protocol, the additive v0/Vercel + Geist craft toolkit, the human-craft & de-slop gate (the mandatory rendered review that closes Stage 5), the diversity-enforcement & sameness gate (v16: the brief tuple is rolled by `scripts/roll-brief.mjs`, and verify measures each build against the global history), the two v17 library references (the shadcn/v0/Bolt component kit — including the universal thin rounded OKLCH scrollbar — and the Aceternity/Magic UI kit), and the three v18 references (prompt-repair + content packs, craft-precision + elevation, brand-extraction + coherence). v18 also ships 5 content packs (`core/content-packs/`, installed at `content-packs/`), 9 Node scripts in `scripts/` (`roll-brief`, `apply-brief`, `check-palettes`, `extract-brand`, `reroll`, `compare-variants`, `coherence`, `generate-visuals`, `learn-from-feedback` + `lib/color.mjs`), and the vendored axe-core hard a11y gate (`verification/vendor/axe.min.js`). The unified library itself lives in `core/components-library/` (shadcn gap fills, v0, bolt, aceternity, magicui, templates, vanilla) and ships inside the React starter at `src/components/library/`; every item is an original token-driven re-implementation (OKLCH tokens only, GPU-only motion, reduced-motion fallbacks). Memory is **global** since v16 (`~/.ui-harness/memory/` — taste profile, generation history, lessons, diversity state; project `memory/` is the fallback): read at Stage 0, written automatically by verify at Stage 5 and by `scripts/learn-from-feedback.mjs` — external signals only.

## How each agent invokes them
- **Claude Code** — skills in `.claude/skills/` are discovered automatically; invoke by name (e.g. `/ui-hydrate`) or let the descriptions trigger them. The context-hydrator subagent lives in `configs/agents/`.
- **Codex CLI** — skills in `.codex/skills/` and `.agents/skills/`; invoke by name in the prompt ("use ui-hydrate on this task").
- **Cursor** — skills in `.cursor/skills/` (and `.agents/skills/`); reference the skill by name, or paste the SKILL.md into the chat.
- **Gemini CLI** — entry file `GEMINI.md` points at `core/`; read the matching `skills/<name>/SKILL.md` when a task matches its description.
- **Muse (muse.ai)** — installed globally to `~/workspace/custom-skills/` (macOS/Linux) or `%USERPROFILE%\workspace\custom-skills\` (Windows) by `install-kit`; the skills trigger from their descriptions.
- **Windsurf / Zed / VS Code** — `.windsurfrules`, `.zed/rules.md` and `.vscode/muse-instructions.md` point at `core/`; open the matching SKILL.md and follow it — the bodies are plain Markdown with no agent-specific syntax.
- **Any other agent or a plain chat** — paste the SKILL.md; it is self-contained.

Install or refresh all six: macOS/Linux `bash scripts/install-kit.sh --agent <agent>` · Windows `powershell -ExecutionPolicy Bypass -File scripts/install-kit.ps1 -Agent <agent>`. Scaffold a new project with them included: `bash scripts/new-project.sh --stack <html|react|nextjs|tanstack-start> --dir <path>` · `powershell -ExecutionPolicy Bypass -File scripts/new-project.ps1 -Stack <stack> -Dir <path>`.

## Blueprint library (auto-routing, ships with ui-builder)

`core/blueprints/` holds 34 pre-built master-prompt blueprints — `ROUTER.md` plus `00-visual-craft-baseline.md` through `32-ui-redesign-polish-audit.md` — mirrored into `skills/ui-builder/blueprints/` so every install carries them. When a user asks for a UI without specifying design details, the agent automatically loads the Baseline (00), one page blueprint (01–12), and 1–3 component blueprints (13–32), implements all 8 sections of each, and audits against their Section 8 anti-patterns (see `ui-architect` for the mandatory Active Blueprints plan line, `ui-builder` for execution, `ui-verify` for the audit).
