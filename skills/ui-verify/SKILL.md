---
name: ui-verify
description: Deterministic + visual verification: lint-ui.sh, typecheck, Playwright verify.mjs at 1440x900 and 390x844 in light and dark. Use BEFORE claiming any UI task complete.
---

# UI Verify
1. Lint — Mac/Linux: bash scripts/lint-ui.sh — Windows: powershell -File scripts/lint-ui.ps1 — must exit 0. Report its exact output.
2. Typecheck: bunx tsc --noEmit (JS stacks) — must exit 0.
3. Start the dev server, then: node verification/verify.mjs --url http://localhost:<port> --routes /, plus every route the task touched.
4. Inspect .verify-artifacts/ screenshots: desktop+mobile, light+dark. Look for overflow, clipped text, double borders, off-rhythm spacing, low contrast, centred app layouts.
5. Keyboard walk: Tab through the main flow; focus must always be visible; dialog must close on Escape.
6. Fix defects yourself if they are inside the task's files; otherwise return them to Builder with file:line. Do not finish with a failing gate unreported.

## v5 rendered audits (in verify.mjs)
verify-report.json now also carries spatialChecks per route/viewport/theme: card padding floor (14px), sibling card gaps (8px), sticky-composer clipping, and oversized neon backgrounds (saturation > 65% at 35-70% lightness on large containers fail). Contrast is measured through a canvas because tokens are OKLCH. A PASS requires spatialChecks with zero issues, not just no console errors.
