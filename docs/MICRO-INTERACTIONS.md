# Micro-interactions — the default layer (v20.8.0, workstream B2)

User direction: *"more micro interaction across all thing mostly."* So
micro-interactions are not a component you add when a page feels dead. They
are a **default layer**: every interactive element ships with press, hover,
focus and state-change feedback from its family spec, a touch equivalent
that never depends on hover, and a reduced-motion fallback. Absence needs a
recorded reason (`lint-ui-allow-micro` / `data-micro-interaction="none"` with
the reason beside it), never silence.

## The registry — `core/micro-interactions.json`

One spec per interactive family (18): `button`, `toggle-switch`, `menu`,
`tabs`, `accordion`, `dialog-sheet`, `toast`, `input`, `card-press`, `nav`,
`table-row`, `slider`, `checkbox-radio`, `tooltip`, `pagination`, `list`,
`value-change`, `page-transition`.

Each family declares, for **press / hover / focus / state_change**: the
effect in plain words, a duration token (`--duration-instant` 75ms /
`fast` 150 / `normal` 250 / `slow` 450 / `cinematic` 800 — values checked
against the token), an easing token (`--ease-out`, `--ease-in-out`,
`--ease-snappy`, `--ease-spring`), an optional named spring
(`press` 500/30, `snappy` 500/34, `toggle` 420/22, `gentle` 320/26,
`sheet` 300/28, `menu` 380/30 — stiffness/damping, mass 1), and the animated
properties. Plus per family: **touch** equivalent, **reduced_motion**
fallback, **owner** engine, and the **Expo mapping**
(`expo.reanimated` / `expo.haptics` / `expo.gesture` — Reanimated
`withSpring`/`withTiming` config, `expo-haptics` style, gesture handler) so
the same spec drives web and React Native/Expo builds.

Reference builds for the signature specs live in
`core/components-library/micro-interactions/` (squash-stretch toggle,
origin-aware menu, shared-element tabs, accordion spring, drag-dismiss
sheet, toast slide, magnetic press button, ripple press, hold-to-confirm,
number morph, staggered reveal list, page-transition veil) with vanilla
twins.

## Perf budget (non-negotiable)

- **Movement is `transform`/`opacity` only.** `clip-path`, `filter`, and
  paint colours (`color`, `background-color`, `border-color`) are allowed
  for state tints/reveals. Layout properties (`width`, `height`, `top`,
  `left`, margins, padding, font-size, letter-spacing) and
  `transition-all` are banned — the registry validator rejects them.
- Micro-feedback ≤ 250ms; overlays ≤ 250ms in, exits ~20% faster; page
  transitions ≤ 450ms total; entrance stagger 30ms/item capped at 350ms.
- One engine owns each element per property (CSS: hover/focus/state;
  Motion: React mount/layout/gesture; GSAP: scroll — Blueprint 34).
- No infinite decorative loops in app shells; pause off-screen; blur
  filters only on overlays ≤ 180ms.
- Motion never blocks input and never gates content: above-the-fold
  renders visible, entrance is an enhancement.

## Catalogue metadata + enforcement tiers

`scripts/build-catalogue.mjs` stamps every interactive entry with
`micro_interaction: {spec, also?, evidence}` via
`scripts/lib/micro-interactions.mjs` (name → ARIA/content → family hint →
button; `also` records other families demonstrably present). `evidence` is
honest and narrow: `"transition"` = a transition/motion construct is
detectable in the file; `"none"` = the spec is the declared contract but
the file shows no implementation yet.

`scripts/check-catalogue.mjs` enforces, tiered so CI stays green while the
gap is real and shrinking:

| Case | Result |
|---|---|
| Registry malformed (missing family/phase/touch/reduced/Expo, bad token, layout property) | **FAIL** |
| `micro-interactions` source/lineage entry without spec or evidence | **FAIL** |
| Interactive entry with no spec reference, or reference ≠ classifier (stale catalogue) | **FAIL** |
| **New** interactive entry with `evidence: "none"` (not in baseline) | **FAIL** |
| **Legacy** interactive entry with `evidence: "none"` (in `verification/catalogue-baseline.json` → `microInteraction`) | **WARN** (ratchet) |
| Baselined entry fixed but baseline line left behind | **WARN** baseline-stale — delete the line |

Measured at introduction (catalogue 1,340): **972 interactive entries
(72.5%) all carry a spec reference; 929 (95.6% of interactive) show
in-file transition evidence; 43 legacy entries are ratcheted warnings.**
The 43 are mostly adapters/sections whose motion lives in a sibling file,
direct-manipulation sliders, and canvas pieces — each fix is: apply the
family spec (or stamp `data-micro-interaction="<spec>"` when a shared
stylesheet/primitive carries it), rebuild the catalogue, delete the
baseline line. The count must only shrink; never add a baseline entry to
make a new violation pass.

## Lint

- `scripts/lint-ui.sh` / `lint-ui.ps1`: file-level advisory `WARN
  micro-interaction:` when an interactive file shows no
  transition/motion/spec evidence anywhere (opt-out
  `lint-ui-allow-micro`).
- `node scripts/check-micro-interactions.mjs [--strict] <dir>`: tag-level
  scan of raw interactive elements (`<button>`, `<a>`, inputs,
  `role=button/tab/switch/...`, `onClick`/`cursor-pointer` elements)
  whose own attributes carry no transition / `active:` press feedback /
  motion props / `data-micro-interaction` reference. Primitive components
  (`<Button>`, `<Tabs>`) are not flagged — their spec lives inside.
  Default is warn-and-pass; `--strict` gates a project build. Measured
  when introduced: 25 tag warnings across the 33 catalogue sections, 0 in
  `micro-interactions/` itself — the layer is real, the tail is legacy.

## Applying it in a build

1. Classify each interactive element to a family (the catalogue entry's
   `micro_interaction.spec` already does this for library components).
2. Implement press/hover/focus/state-change from the spec verbatim —
   tokens, not hand-tuned durations. Hover only under
   `@media (hover: hover) and (pointer: fine)`; the touch equivalent is
   the press feedback, always.
3. Reduced motion: token durations collapse globally (`core/tokens.css`);
   JS engines snap to final state (`MotionConfig reducedMotion="user"`,
   `useReducedMotion`, GSAP matchMedia). Direct manipulation (drag,
   slider, hold-to-confirm) stays — it is input, not decoration.
4. Expo/React Native: use the family's `expo` mapping — same spring
   numbers in Reanimated, haptics only where the spec says (selection on
   commit, impact on primary press, notification on toast kind; never
   per-pixel, never for tooltips/values).
5. Verify: lint + `check-micro-interactions` on the build, reduced-motion
   pass, keyboard-only pass. A control with no feedback is a bug of the
   same class as a missing focus ring.

Proof data for the gallery Space: `examples/micro-interactions/proof-gallery.json`
(before/after per family + coverage numbers).
