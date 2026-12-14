# A11y Remediation Playbook (v19)

How to *fix* what the v18 hard a11y gate finds. The gate
(`verification/verify.mjs`, report section `a11y`) runs vendored axe-core
(WCAG A/AA hard-fail, best-practice warn, `incomplete` = manual check,
never a pass) plus the token-pair contrast matrix. This playbook turns a
report line — **rule id + selector** — into a fix recipe, and covers the
manual checks automation cannot settle.

Adapted from ChromeDevTools `a11y-debugging` skill (Apache-2.0,
https://github.com/ChromeDevTools/chrome-devtools-mcp) — its per-rule
debugging flow, accessibility-tree inspection, and keyboard/focus
traversal discipline, rewritten for the harness: fixes land in tokens and
manifest primitives, never per-element hacks, and **no MCP dependency is
required**. Where Chrome DevTools MCP is available it is an optional
accelerator (§8); every recipe here works with verify.mjs output + a
browser's built-in DevTools.

Golden rules, before any recipe:

- **Fix the primitive/token, not the instance.** The same rule firing on
  12 selectors is one bug in a component or token pair. Fix it there,
  re-run, watch all 12 clear.
- **Never soften the gate.** No axe rule disabling, no `aria-hidden` on
  focusable content to silence a finding, no contrast "close enough".
  WCAG A/AA failures are build defects (ui-verify).
- **Semantics first, ARIA last.** Native element > role > aria-*. Most
  recipes below are "use the manifest primitive / the real element".

---

## 1. Triage — from verify report to fix queue

1. Read `.verify-artifacts/verify-report.json` → `a11y`: axe violations
   (rule id, impact, node count, sample selectors), best-practice
   warnings, `incomplete` list, token-contrast pairs below floor.
2. Group by rule id. Order: critical/serious WCAG first, then moderate,
   then best-practice, then incomplete manual checks (§6).
3. For each rule, find its recipe in §2. Apply at the primitive/token
   level. Re-run verify for the touched routes only, then the full set
   before claiming done.
4. A selector you cannot find in source is usually a library component —
   fix via its props/composition, or replace with the manifest primitive;
   never patch rendered DOM.

## 2. Per-rule fix recipes (common axe rules)

### Names & labels
- **`button-name` / `link-name`** — icon-only control has no accessible
  name. Fix: `aria-label` naming the *action* ("Close dialog", not
  "icon"), or visible text. Lucide icon gets `aria-hidden`. In harness
  primitives this is a prop, not a wrapper div.
- **`image-alt`** — informative `img` needs `alt` describing function/
  content; decorative gets `alt=""` (empty, present). Never filename alt,
  never "image of…". Charts: text summary / `aria-label` + data table
  path (DESIGN.md data-viz standards).
- **`label` / `form-field-multiple-labels`** — every input has exactly
  one programmatic label: `<label htmlFor>` (stacked above control,
  verify geometric gate) or `aria-labelledby`. Placeholder is not a
  label. RHF + Zod forms use the Form primitive's label wiring.
- **`input-button-name`, `select-name`** — same as above; raw `<select>`
  is banned anyway — the Select primitive carries its name from its label.
- **`aria-input-field-name`, `aria-toggle-field-name`** — custom widget
  missing a name: you hand-rolled a primitive. Replace with the manifest
  component; if genuinely custom, name it and implement the full keyboard
  pattern (§4).

### Structure & landmarks
- **`landmark-one-main`, `landmark-unique`, `region`** — exactly one
  `<main>`; header/footer/nav landmarks present and unique (label repeat
  navs: `aria-label="Footer"`). Head contract (ui-seo) already requires
  this; a failure means shell composition drifted.
- **`heading-order`, `empty-heading`, `page-has-heading-one`** — one h1,
  levels descend without skipping for size (size comes from tokens, not
  heading level). Empty heading = delete it or give it text; never use
  headings as spacers.
- **`list`, `listitem`, `definition-list`** — list semantics from real
  `ul/ol/li`; a `div` grid of cards is not a list unless it is one —
  don't fake it, and don't break a real list with div children.
- **`table-*` (`td-headers-attr`, `th-has-data-cells`, `scope-attr-valid`)**
  — data tables use TanStack Table + real `th scope`; layout tables are
  banned. Sortable headers expose `aria-sort` via the primitive.

### Colour & contrast
- **`color-contrast`** — see §5. Short version: solve the token pair,
  never darken one element.
- **`link-in-text-block`** — links inside prose need a non-colour cue:
  underline (default in prose styles) — colour alone fails.

### ARIA correctness
- **`aria-allowed-attr`, `aria-required-attr`, `aria-valid-attr-value`,
  `aria-roles`** — invalid/role-incompatible ARIA, almost always from
  hand-rolled widgets or copied snippets. Fix by using the primitive
  (Radix-based manifest components ship correct ARIA) or removing the
  attribute; never guess a value to silence the rule.
- **`aria-hidden-focus`** — focusable element inside `aria-hidden`.
  Remove the hiding or make the subtree truly inert (`inert` attribute /
  primitive's modal behaviour). This rule firing on a closed drawer means
  the drawer isn't using ResponsiveDialog.
- **`aria-required-children` / `aria-required-parent`** — composite widget
  structure broken (tablist without tabs, menu items outside menu).
  Recompose with the primitive; the roles are a contract, not decoration.
- **`duplicate-id-aria`, `duplicate-id`** — ids referenced by
  `aria-labelledby/describedby` must be unique; use React `useId()` in
  primitives, never hard-coded ids in repeated components.
- **`focus-order-semantics`, `tabindex`** — positive `tabindex` is
  banned; DOM order is tab order. Fix order in markup/CSS grid placement,
  not tabindex values. `tabindex="-1"` only for programmatic focus targets
  (skip link target, dialog container via primitive).

### Media, motion, viewport
- **`video-caption`, `audio-caption`** — captions track or a transcript;
  decorative/ambient video is muted, `aria-hidden`, and pauses under
  reduced motion.
- **`meta-viewport`** — never `user-scalable=no` / `maximum-scale=1`;
  zoom is an accessibility feature. Fix in the head contract template.
- **`scrollable-region-focusable`** — a scrollable region keyboard users
  can't reach: `tabindex="0"` + `role="region"` + label on the scroller
  (code blocks, table wrappers), or remove the inner scroll.

### Best-practice warnings (warn ≠ ignore)
- **`landmark-banner-is-top-level`, `landmark-contentinfo-is-top-level`,
  `landmark-main-is-top-level`** — landmarks nested inside sections lose
  meaning; hoist to shell level.
- **`heading-order` (best-practice runs), `identical-links-same-purpose`,
  `skip-link`** — add the skip-to-content link in the shell (visible on
  focus); same text → same destination, or differentiate the name.

## 3. Accessibility-tree inspection

When a name/role finding doesn't match what you see, inspect what
assistive tech sees:

1. Browser DevTools → Elements → Accessibility pane (or
   `getComputedAccessibleNode` via CDP): check the node's **role, name,
   description, states**. The name computation order — `aria-labelledby`
   > `aria-label` > native label/content > `title` — explains most
   surprises (a stray `aria-label` overriding good visible text is the
   classic).
2. Full-page tree view (DevTools "Enable full-page accessibility tree"):
   walk it top-down. It should read like an outline of the page: banner →
   nav → main (h1, sections, controls with names) → contentinfo. Orphan
   generics, unnamed buttons, and heading gaps are visible here before
   axe names them.
3. Name-from-content traps: icon + visually-hidden text both present
   (double name), `aria-label` on a non-interactive div (ignored),
   placeholder-only inputs (name disappears on type).
4. Fix at the source the tree points to — usually the primitive's props —
   then re-inspect the same node. The tree, not the screenshot, is the
   evidence for name/role fixes.

## 4. Keyboard & focus traversal (manual, mandatory)

verify.mjs checks dialogs open/Escape and the Cmd+K palette; the full
walk is yours (ui-verify "Keyboard walk"). Protocol:

1. **Tab from the top.** Order follows visual/logical order; focus ring
   always visible (`focus-visible:ring-2 ring-ring` — one treatment,
   DESIGN.md). Any invisible-focus stop is a defect: find whether
   `outline-none` escaped the primitive or the element is focusable but
   visually hidden.
2. **Skip link** is the first stop on marketing/app shells and moves
   focus to `<main>`.
3. **Composite widgets:** menus/tabs/listbox follow the primitive's
   pattern (arrows move, Tab leaves, Escape closes + returns focus).
   If arrows don't work, it's hand-rolled — replace it.
4. **Modal trap:** open every dialog/drawer (ResponsiveDialog both
   shapes). Tab cycles inside only; Shift+Tab wraps; Escape closes;
   focus returns to the trigger; background is inert. A trap that leaks
   to the page behind is `aria-hidden-focus` waiting to fire.
5. **No keyboard traps** outside modals: every focusable region can be
   tabbed out of (embedded editors/charts included — Escape or a
   documented exit).
6. **Activation:** Enter and Space both work on buttons; links are
   Enter-only and are real `<a href>` (dead anchors hard-fail quality
   gate anyway). `div onClick` with a key handler is still a defect —
   use a button.
7. Record the walk in the report: routes walked, traps tested, defects
   found/fixed. "Keyboard checked" without the route list is not evidence.

## 5. Contrast remediation (incl. gradients)

Order of operations — token pair first, element never:

1. **Token-pair matrix failures** (report `a11y`, scope
   `token-contrast`): floors foreground/background ≥4.5,
   muted-foreground/background ≥4.5, primary-foreground/primary ≥4.5,
   ring/background ≥3.0, input/background ≥3.0 (border warns <1.5).
   Fix by solving lightness in `tokens.css` (`lib/color.mjs`
   `solveLightness` mechanics; `apply-brief.mjs` applies palettes,
   `check-palettes.mjs` gates). Light primaries take ink
   `--primary-foreground`, not white. Both themes, always.
2. **Rendered `color-contrast` failures** with a clean matrix mean text
   sits on a non-token surface: image, gradient, tinted well, chart
   area. Fixes, in preference order: move text onto a token surface;
   add a scrim/surface token behind the text; strengthen the tint pair
   (`*-subtle` + `*-border` with foreground text); only then adjust the
   text token (and re-check the matrix).
3. **Gradient text/backgrounds:** axe reports these as `incomplete`
   (it cannot sample a gradient). Manual rule: measure contrast against
   the **worst stop** the text crosses (lightest stop for light text,
   darkest for dark text) — if the worst stop fails 4.5 (3.0 for large
   text ≥24px/≥18.66px bold), the gradient fails. Fallback pattern:
   solid `--foreground` text on a token surface, gradient confined to
   decoration/borders; or a `background: var(--card)` fallback declared
   before the gradient so forced-colors/no-gradient rendering stays
   legible. Gradient headline text over a photo is two unknowns stacked —
   don't ship it.
4. **Status colours:** tint + border + icon + text label, never colour
   alone, never solid floods (90/8/2). A status that only differs by hue
   fails `use-of-color` thinking even when axe can't prove it.
5. **Focus ring contrast:** ring vs adjacent surface ≥3.0 in both
   themes; ring on `--primary` buttons needs the offset/double-ring
   treatment from the primitive, not a thinner ring.
6. APCA is advisory second opinion only (large text, dark pairs); WCAG
   2.x ratios are the gate.

## 6. `incomplete` — resolving manual checks

`incomplete` means axe couldn't decide — it is a work item, not a pass.
Common ones and their resolution:

- **`color-contrast` incomplete** (gradient/image/canvas behind text) →
  §5.3 worst-stop measurement; record the measured pair + ratio.
- **`aria-valid-attr-value` / landmark incomplete** → inspect the
  accessibility tree (§3); if the structure is correct, record why.
- **Canvas/chart content** → text summary + table alternative exists and
  is reachable; keyboard-reachable data points or the summary carries it.
- **Form error identification** → submit invalid data: errors are text,
  associated (`aria-describedby`), focus moves to the summary/first
  error, colour is not the only signal.
- **Timing/motion** → reduced-motion pass renders end states (verify
  gate); auto-advancing carousels pause on hover/focus and have controls.
- Each resolved incomplete gets one line in the report: rule, selector,
  how checked, result. Unresolved incompletes are reported as open —
  never silently dropped.

## 7. Tap targets & mobile ergonomics

verify.mjs gates ≥36px interactive targets and ≥16px input font on
mobile; the harness floor is stricter: controls ≥40px tall under 768px
(`h-10`, `md:h-9` desktop), `gap-2` minimum between adjacent targets,
safe-area padding on sticky bars (DESIGN.md). WCAG 2.5.8 (AA) floor is
24×24 CSS px with spacing exceptions — treat 24 as the legal floor, 40
as the harness standard. Fixes: grow the hit area (padding/min-height on
the primitive), not just the icon; inline text links in prose are exempt
from size but keep line-height ≥1.5 so lines don't crowd targets.
Icon-only buttons get the full control box, never a 16px glyph target.

## 8. Triangulation — verify.mjs + Lighthouse + Issues (optional MCP)

Three lenses, one truth — the gate:

- **verify.mjs `a11y`** is authoritative for pass/fail (vendored axe,
  fixed tags, both themes, token matrix).
- **Lighthouse accessibility** (DevTools or CLI) overlaps axe but adds
  its own audits (e.g. tap-target sizing, `aria-*` checks at page level).
  A Lighthouse-only failure is investigated like an incomplete (§6); a
  Lighthouse pass never overrides a verify failure.
- **DevTools Issues panel** surfaces browser-detected problems (contrast
  on rendered text incl. some gradient cases, label issues, quirks).
  Useful for the selector-level "why" behind an axe node.
- **Optional Chrome DevTools MCP** (`a11y-debugging` upstream): if the
  agent host has it, its accessibility-tree snapshot and keyboard
  traversal tools accelerate §3/§4. It is never required, never a gate,
  and its absence changes nothing about done-ness. No Stitch/Google
  account is involved in any path in this playbook.

Disagreement protocol: reproduce in the accessibility tree (§3) or by
keyboard (§4); the reproduced behaviour wins over any tool's summary.
Record the disagreement + resolution in the report.

## 9. Done criteria

- verify.mjs `a11y`: zero WCAG A/AA violations, token matrix at/above
  floors, best-practice warnings fixed or reasoned, every `incomplete`
  resolved or explicitly open (§6).
- Keyboard walk recorded (§4.7); modal traps tested both shapes.
- Fixes landed in primitives/tokens; re-run shows the rule cleared
  everywhere, not just at the sampled selector.
- Report states rule ids fixed, incompletes resolved, and anything left
  open — exactly, without softening.
