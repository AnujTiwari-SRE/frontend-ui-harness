# Contributing to Frontend UI Harness

Thanks for helping improve the kit. This repo is a *system*, not a pile of
files — most rejections come from breaking one of the invariants below, not
from the change itself being wrong.

## Repo layout (single source of truth)

- `core/` — the canonical rules: `AGENTS.md` (workflow + policy), `DESIGN.md`,
  `tokens.css` / `tokens.json`, `components-manifest.md`, `blueprints/`,
  `references/`, `prompts/`, `themes/`. **Edit here first.**
- `stacks/` — runnable starters (01 HTML, 02 React+Vite, 03 Next.js,
  11 TanStack Start) and lightweight adapters (04–10). **Never renumber a
  stack** — TanStack Start is 11 on purpose.
- `skills/` — the seven agent skills. `skills/ui-builder/blueprints/` is a
  **mirror** of `core/blueprints/`; the two must stay byte-identical.
- `scripts/` — installers and linters. Every `.sh` has a `.ps1` twin with the
  same name, flags, and exit codes. Change one, change both.
- `verification/verify.mjs` — the browser QA gates.
- Root `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` are **generated** from
  `core/AGENTS.md` (header comment + core content). Never edit them directly.

## Non-negotiables

- Semantic tokens only — no raw hex/rgb/hsl or raw Tailwind palette classes
  in UI code (`lint-ui` enforces this).
- No raw `<select>` in UI markup; use the kit's accessible listbox pattern
  (opt-out marker `lint-ui-allow-native-select`, for genuine edge cases only).
- Icons are Lucide only; numbers use `tabular-nums`; truncated text sits in a
  `min-w-0` container.
- Every surface ships five states: loading, empty, error, success, disabled.
- Copy is real and grounded — no invented testimonials, stats, or ratings.
- No Mac-only steps; hooks and MCP are optional; everything must work from a
  plain chat box.

## Before you open a PR

Run the gates locally — CI runs the same commands and must be green:

```bash
# Lint every runnable starter (exit 1 = violations)
for s in 01-html-css-js 02-react-vite-tailwind-shadcn 03-nextjs 11-tanstack-start; do
  bash scripts/lint-ui.sh "stacks/$s"
done

# Blueprint mirror must be identical
diff -r core/blueprints skills/ui-builder/blueprints

# Browser gates on a scaffold (needs a dev/preview server)
node verification/verify.mjs --url http://localhost:5173 --routes /
```

If you touched `verify.mjs`, also run `node --check verification/verify.mjs`.
If you touched a starter, scaffold a fresh project with
`scripts/new-project.sh` (or the installers) and confirm the change lands
there — starters and scaffolds must not drift apart.

## Pull requests

- `main` is protected: no force-push, no deletion, CI must pass.
- One topic per PR; describe what changed and which gate output proves it.
- Version bumps follow semver and are tagged identically on all three
  mirrors (GitHub, GitLab, Bitbucket): `v<major>.<minor>.<patch>`.
- Add a `CHANGELOG.md` entry for anything a kit user would notice.

## Licence

By contributing you agree your work is licensed under the repo's
Apache-2.0 licence (see `LICENSE`).
