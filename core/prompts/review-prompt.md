# Review Prompt — structured pass/fail audit (no opinions, only checks)

For each check answer PASS or FAIL with file:line evidence:
1. TOKENS: any raw hex/rgb/hsl value or raw Tailwind palette class in a component/page? (tokens.css and theme files exempt)
2. ICONS: any hand-written inline svg icon or emoji icon? Any icon-only button without an accessible name?
3. COPY: any placeholder/filler copy? Any button labelled Submit/Click here/OK?
4. STATES: default, hover/focus-visible, loading, empty, error — all present for each new view?
5. A11Y: one h1, labelled form controls, focus visible, dialog Escape/focus behaviour, alt text present.
6. LAYOUT: overflow at 390 / 768 / 1440? Double borders? Heavy shadows? Off-rhythm spacing?
7. SCOPE: files edited beyond the blueprint's touch list?
8. GATES: lint-ui.sh output attached? verify.mjs summary attached (console, HTTP, overflow, a11y, both themes, both viewports)?
VERDICT: SHIP only if every check is PASS. Otherwise list fixes in priority order and return to Builder.
