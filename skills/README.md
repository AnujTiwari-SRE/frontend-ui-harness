# UI Harness Skills

Five on-demand skills, one format every agent reads: a `SKILL.md` with `name` + `description` frontmatter and a plain-Markdown body. Paths are relative to the project root. Commands are shown for Mac/Linux (bash) and Windows (PowerShell) where they differ.

| Skill | What it does | When to use it |
|---|---|---|
| ui-hydrate | Two-stage context hydration - scopes a UI task to the exact 2-4 files, primitives and tokens before building | BEFORE ui-builder, on every UI task |
| ui-architect | Domain-aware UI architecture: typography, accent discipline, hierarchy, anti-slop layout selection | BEFORE building any new surface |
| ui-builder | Component composition from Golden references with accessible states and strict semantic tokens | For every UI build or edit task |
| ui-motion | Motion and motion-graphics discipline: CSS/View Transitions, Motion, GSAP, Lottie/Rive, Remotion, Three.js/R3F, token durations and reduced-motion rules | For any animation, transition, or motion-graphic work |
| ui-verify | Deterministic + visual verification: lint-ui, typecheck, Playwright verify.mjs at desktop/mobile in light/dark | BEFORE claiming any UI task complete |

How each agent discovers these:
- Muse (muse.ai): installed to ~/workspace/custom-skills/ (Mac) or %USERPROFILE%\workspace\custom-skills\ (Windows) by the installer.
- Claude Code: .claude/skills/ in the project.
- Codex CLI: .codex/skills/ (and .agents/skills/).
- Cursor: .cursor/skills/ (and .agents/skills/).
- Any other agent or a plain chat: read the SKILL.md file directly - the format is plain Markdown with frontmatter, no agent-specific syntax.
