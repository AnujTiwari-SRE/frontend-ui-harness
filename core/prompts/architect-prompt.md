# Architect Prompt — strict contract (frontier model, ONCE per project/feature area)

INPUT REQUIRED: product brief, target stack folder, core/tokens.css, core/DESIGN.md, core/components-manifest.md.
STAGE 0.5 — PROMPT REPAIR (v18, before the blueprint; detail: core/references/prompt-repair-and-content-packs.md): if the brief is vague, do not stop and do not invent a business. Score completeness against the brief axes (surface, audience, primary action, offer, trust, content facts, brand); silently expand domain + surface class into audience, primary action, trust signals, section list (core/content-packs/), personality; ask at most 3 choice-based questions ONLY where the answer changes IA/offer/trust, each with a preselected default and skip = default; record every unsupplied fact in design-brief.json as assumed: [...] (facts ledger) — assumed content renders badged (data-assumed region + data-assumed-badge), invented testimonials/logos/stats/ratings/prices/contact details presented as real are banned, and the build report discloses all assumptions. Roll the tuple with scripts/roll-brief.mjs --surface <class>.
OUTPUT (before ANY code): a blueprint of AT MOST 20 lines containing, in order:
1. Visual direction (one phrase from DESIGN.md) and why it fits the audience.
2. Layout grid: columns at 390 / 768 / 1440, max width, density mode.
3. Typography: which scale steps are used where.
4. Semantic tokens used (list them; if a needed token does not exist, propose adding it to tokens.css — never inline a value).
5. Exact file touch list (paths that will be created/edited, nothing else).
6. Components assembled from the manifest (name + variant for each).
7. Interactive states: hover/focus, loading, empty, error — how each appears.
8. Edge cases: longest realistic copy, zero data, failed request, keyboard-only path.
RULES: no code in this pass except tokens.css / DESIGN.md project choices. If any line above cannot be filled from the prompt, fill it from the Stage 0.5 repaired brief (domain defaults + content pack) and record the assumption in the facts ledger — a missing fact is a ledger entry, never a stop condition. Ask a question only under the Stage 0.5 rule (answer changes IA/offer/trust; choice-based; preselected default; skip = default; at most 3, asked together), then proceed with the answers or the defaults.

Theme toggle by default: visible light/dark button, system-first, persisted (brief theme{mode:toggle,default_theme:system}; single-explicit only with recorded rationale). Responsive by default: matrix 320/390/768/1024/1440/2560, zero overflow, touch >=44px, mobile nav (brief responsive{...}). Palette from scored candidates: palette_decision with scores, runner-ups, subject-bound rationale.
