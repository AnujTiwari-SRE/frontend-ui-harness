# Diversity Enforcement & the Sameness Gate (v16)

Why this exists: through v15 the harness *advised* diversity (a matrix, an
anti-repetition law, a per-project history) but the model still wrote its
own DesignBrief — and models reach for their favourite tuple every time:
same archetype, same blue-ish family, same voice. Advice lost to habit.
v16 makes diversity **mechanical**: the tuple is rolled, the history is
global, the finished page is *measured* against that history, and the
measurement feeds the self-improvement loop without waiting for the user
to complain. Researched against Lovable, v0, Wix (Shuffle), and Replit
(variant canvas) — December 2026.

## 1. The roll law (Stage 1)

- The brief's `(layoutArchetype, palette/hueFamily, typographyVoice)`
  tuple comes from `node scripts/roll-brief.mjs`. The model does not
  choose it; the script draws it.
- **Pool & weighting:** ~50% of draws pick uniformly from the 20 curated
  matrix palettes; ~50% draw a bespoke hue (uniform 0–360) run through
  the seed-hue derivation. Archetype is uniform over L1–L8, voice uniform
  over the 7 voices. Bespoke hues in the purple/violet band (255–295)
  are shifted out unless `--allow-purple` (the matrix purple ban).
- **Exclusion:** a draw whose tuple matches any of the last
  `diversityWindow` history entries is rejected and re-drawn (500 tries,
  then a deterministic scan). The window defaults to 3 and can grow
  (§5). Hue families are 12 buckets of 30°: red, orange, amber,
  chartreuse, green, emerald, cyan, azure, blue, violet, magenta, rose
  (plus `neutral` for monochrome primaries like the Geist pair).
- **Determinism:** `--seed <n>` reproduces a roll exactly (tests, briefs
  quoted in reviews). Unseeded rolls print their seed.
- **Variants:** `--variants 3` returns 3 mutually distinct tuples, none
  in the exclusion window — the cheap Replit-canvas move: present 3
  one-line directions, user picks, then the full brief is written.
- **Override:** a human or model may override the roll only with a
  written reason: `--override --reason "..."` records
  `source: "override"` + `overrideReason` in `design-brief.json`. A roll
  records `source: "roll"`. Silent re-picking is the failure mode this
  law exists to kill.
- **Preservation bypass:** Homepage-Preservation Mode skips the roll
  entirely (`--preserve` exits 0 with a preservation notice). A frozen
  homepage dictates its tuple; diversity law never redesigns it.

## 2. Vast choice (the palette generator)

The 20 matrix palettes are named presets, not the ceiling. The seed-hue
derivation in `layout-and-diversity-matrix.md` is a generator: any hue
yields the full neutral ladder, primary, accent and contrast checks for
both polarities. Effective space: **8 archetypes × unlimited hues × 7
voices**. A brand hue is derived, never approximated by the nearest
preset.

## 3. Global generation history

- One ledger for every project on the machine:
  `~/.ui-harness/memory/` holding `generation-history.json` (cap 25),
  `taste-profile.json`, `lessons.md`, and `diversity-state.json`
  (`diversityWindow`, per-axis `samenessStrikes`).
- **Resolution order** (roll-brief, verify, learn-from-feedback):
  `--memory-dir` flag → `$UI_HARNESS_MEMORY_DIR` →
  `~/.ui-harness/memory` when present → project `./memory`.
- **Fallback:** plain-chat users with no install keep working — when no
  global directory exists, scripts use the project's `memory/` exactly
  as v13–v15 did.
- Installers seed the global directory **only when absent**; learned
  state is never overwritten by an upgrade.
- `learn-from-feedback.mjs --record-build` writes to the global history
  and mirrors into project `memory/` when run inside a project.

## 4. The sameness gate (Stage 5, in verify.mjs)

Sibling of the v15 slop gate: **advisory WARNs, never failures**, report
section `sameness`. On desktop/light, first route only, verify measures
the build's *actual rendered identity*:

- **Colour:** computed styles of the primary CTA background, the h1
  colour, the header background and the body background are converted
  through a canvas to HSL; samples with saturation < 0.18 are ignored
  (neutrals carry no family). The CTA hue wins as primary; heading, then
  first chromatic sample, are fallbacks. The primary hue is bucketed
  into the 12 families of §1.
- **Layout:** per-section grid signatures (the v15 monotony method:
  first qualifying grid per visible section → `"<cols> cols x <cards>
  cards"`) joined in order, plus the section count.
- **Comparison:** against the last `diversityWindow` global entries.
  Primary-hue bucket match → `WARN … sameness colour: … (diversity
  gate)`; layout-signature match → `WARN … sameness layout: …
  (diversity gate)`. The fix is axis-local: re-roll only the struck
  axis and rebuild that axis (Wix's two-level regenerate).
- **Auto-record:** at the end of the measurement, verify appends the
  current build to the global history itself — tuple fields from
  `design-brief.json` when present, plus measured hues, primary bucket,
  layout signature, route and timestamp. Stage 6 recording no longer
  depends on the agent remembering. A failed history write never fails
  the verify run.
- **Strikes:** each struck axis increments its counter in
  `diversity-state.json`.

**Threshold honesty:** bucket equality + exact signature equality are
first-guess thresholds — deliberately strict on colour (a shared bucket
across the window is exactly the "same colour again" complaint) and
literal on layout. Expect them to be tuned by the promotion loop, not
by taste.

## 5. The strike → window-growth loop (auto-improvement)

The learning loop is now fed by the gate, not only by user feedback:

1. verify measures → strike recorded (automatic).
2. `learn-from-feedback.mjs --analyze-sameness`: any axis at ≥ 2
   strikes prints `PROMOTION CANDIDATE`, **auto-grows
   `diversityWindow` by +2 (3 → 5 → 7, cap 7)**, resets that axis's
   strikes, and distils a lesson into the global `lessons.md`
   (Verification group, source `verifier-failure`).
3. The wider window immediately tightens both the roll exclusion and
   the sameness comparison for every later build.

At the cap, further recurrences print the promotion candidate without
growing — the next step there is a human-visible deterministic rule
change, per the self-improvement protocol's no-silent-promotion rule.

## 6. What the gate never does

- Never fails a verify run (warnings only, like the slop gate).
- Never redesigns a preserved homepage.
- Never overrides an explicit user request — an override with a written
  reason outranks the roll, and a user-named repeat outranks the law.

## v19.1 — taste guard, skeleton axis, brief-stage gate

Real-build evidence (2026-12-14): three dashboards, one skeleton,
ink-citron rolled on a workspace. Fixes, all mechanical:

- **Taste guard:** workspace/dashboard pools ban ink-citron +
  olive-travertine; bespoke workspace hues exclude 90–130
  (`--allow-chartreuse` lifts, written override wins, other surfaces
  unaffected). Gates check correctness; this checks taste.
- **Skeleton axis:** L8 rolls draw `dashboardSkeleton` (queue-table /
  timeline-rooms / kanban-board / calendar-strip / split-inspector),
  anti-repeated in the diversity window (exclusion capped at the 4
  most recent skeletons). Recorded in `design-brief.json`, global
  history (`--record-build --skeleton`, verify auto-record).
- **Brief-stage gate:** `roll-brief.mjs --check-brief
  design-brief.json` at Stage 1 — exit 1 on tuple/skeleton repeat,
  missing L8 skeleton, or taste-ban violation. Sameness no longer
  depends on verify running.
