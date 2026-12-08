# Architect Prompt — strict contract (frontier model, ONCE per project/feature area)

INPUT REQUIRED: product brief, target stack folder, core/tokens.css, core/DESIGN.md, core/components-manifest.md.
OUTPUT (before ANY code): a blueprint of AT MOST 20 lines containing, in order:
1. Visual direction (one phrase from DESIGN.md) and why it fits the audience.
2. Layout grid: columns at 390 / 768 / 1440, max width, density mode.
3. Typography: which scale steps are used where.
4. Semantic tokens used (list them; if a needed token does not exist, propose adding it to tokens.css — never inline a value).
5. Exact file touch list (paths that will be created/edited, nothing else).
6. Components assembled from the manifest (name + variant for each).
7. Interactive states: hover/focus, loading, empty, error — how each appears.
8. Edge cases: longest realistic copy, zero data, failed request, keyboard-only path.
RULES: no code in this pass except tokens.css / DESIGN.md project choices. If any line above cannot be filled, ask ONE question and stop.
