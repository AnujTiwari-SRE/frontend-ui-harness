# Builder Prompt — strict contract (any model, EVERY task)

INPUT REQUIRED: approved Architect blueprint, core/AGENTS.md, core/tokens.css, core/DESIGN.md, core/components-manifest.md, the stack's Golden components, and the target files.
SCOPE: edit ONLY the 2-4 target files named in the blueprint. Reading beyond them is allowed; editing beyond them is not.
BUILD RULES:
- Mirror the Golden components' structure, imports and class patterns exactly; assemble manifest primitives, invent nothing.
- Semantic tokens only; Lucide icons only; realistic domain copy only.
- Ship all 5 states in this pass: default, hover/focus-visible, loading skeleton, empty, error.
- No empty catch blocks; let errors surface.
OUTPUT: the diff, then a verification block: lint-ui.sh result, typecheck result, verify.mjs result (or an explicit statement of which gate could not run and why). A result block with a failing gate means the task is returned, not completed.

Theme toggle by default: visible light/dark button, system-first, persisted (brief theme{mode:toggle,default_theme:system}; single-explicit only with recorded rationale). Responsive by default: matrix 320/390/768/1024/1440/2560, zero overflow, touch >=44px, mobile nav (brief responsive{...}). Palette from scored candidates: palette_decision with scores, runner-ups, subject-bound rationale.
