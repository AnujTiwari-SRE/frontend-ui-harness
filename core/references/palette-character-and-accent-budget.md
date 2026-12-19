# Palette character constraint + accent budget (v20.6, shipped mechanism)

> **v20.6 (2026-12-19):** character is a CONSTRAINT/FILTER around the v18
> roll, not a ranking. 11 classes (calm-professional, clean-clinical,
> warm-local, expressive-portfolio, bold-game, editorial, commerce-trust,
> playful-consumer, luxury, kids-education, finance-trust) in
> `core/palette-characters.json` v2.0. Roll: classify character
> (explicit > business theme > surface+intent) → polarity draw
> (character darkChance; kids dark ≤10% draw) → uniform preset inside the
> eligible curated pool (26 presets, pool floor ≥6 per character) or
> bespoke hue REJECTION-SAMPLED inside preferred−avoid bands (no +60
> shift), chroma sampled in [floor, cap], harmony + neutral templates
> drawn per character, ~50/50 preset/bespoke (adaptive share only below
> pool floor, recorded). Loudness is diagnostic only — it never selects
> or ranks (cobalt-gallery stays reachable for expressive/playful/kids,
> never calm/clinical/finance/luxury; nocturne-amber reachable for
> calm/editorial/commerce/warm/luxury/finance — gate assertions in
> check-palettes). Validator fit is MEASURED from resolved colours;
> unknown character/palette/palette_family errors. Explicit user
> colours/preservation/--allow-loud override with a recorded reason.
> Colour as a real unspecified choice: roll-3-options recorded in
> brief.colour_choice. Acceptance (400-roll protocol, diagnosis seeds):
> fit 400/400, magenta/rose on devtool/dashboard/finance 0, kids dark
> 6/50. Roll and apply-brief share one derivation (bespoke_params).

---

Colour character is classified **before** colour is rolled. The evidence:
a LocalCI dashboard demo whose layout was loved and whose pink/magenta
palette was too loud for the product. The failure was not "pink" — it was
a vivid expressive palette on a calm professional surface. This reference
supersedes the rolled-back v19.1 taste guard (a chartreuse ban) with
character-based selection.

**Palette and typography are AI-decided in a rich colour space.** The
registries (`core/palette-characters.json`, the 26 curated palettes,
`core/font-pairings.json`) are **seeds and examples, not a ceiling**.
Bespoke seed-hue generation is first-class, and the agent may author its
own combination or pairing. The guardrails are the only hard law: AA
contrast on all role pairs, character chroma caps + accent-area budget,
semantic status distinction, dark/light both derived, anti-repetition,
and the user override (below).

## 1. Character classes

Machine registry: `core/palette-characters.json` (8 classes). Summary:

| Character | For | Preferred hues | Avoid | Chroma cap (primary/accent) | Richness floor | Accent budget |
|---|---|---|---|---|---|---|
| calm-professional | dashboard, ops, devtools, admin | 35–95, 110–255 | 255–360 | 0.14 / 0.12 | 0.09 | 4% |
| clean-clinical | clinic, care admin | 110–255 | 0–45, 295–360 | 0.13 / 0.13 | 0.09 | 3% |
| warm-local | salon, cafe, bakery, florist, restaurant | 10–95, 100–165 | 255–320 | 0.16 / 0.13 | 0.11 | 8% |
| expressive-portfolio | portfolio, identity sites | all | — | 0.20 / 0.18 | 0.14 | 14% |
| bold-game | games, esports, gym | all | — | 0.24 / 0.22 | 0.15 | 20% |
| editorial | blog, magazine, docs, law | 15–95, 150–265 | 295–355 | 0.15 / 0.12 | 0.09 | 5% |
| commerce-trust | shops, marketplace, real estate | 20–95, 130–265 | 295–355 | 0.15 / 0.13 | 0.10 | 6% |
| playful-consumer | consumer apps, playful landing | all | — | 0.19 / 0.17 | 0.13 | 12% |

Serious classes (calm-professional, clean-clinical, editorial,
commerce-trust) enforce avoid bands in the brief validator and in
`verification/verify.mjs` (loud-for-serious hard-fails → replan).

**Loud** for a character = primary chroma over cap, accent chroma over
cap, or a chromatic primary hue in the avoid bands (bespoke draws also
stay inside preferred). **Dull** = max(primary, accent) chroma below the
richness floor (neutral monochrome exempt — a calibrated domain accent
replaces `--primary` there; gamut-limited hues such as cyan, which cap
near chroma 0.10 at button lightness, are judged against what the sRGB
gamut allows). Within character, richness is **required**: deep ink +
brass, deep green + brass, ivory + ink + cobalt, charcoal + lime,
plum + cream, black/grey + neon red are all rich; an all-grey safe
default is a defect. Serious tools live between floor and cap: rich,
never loud, never dull.

Curated palette loudness and character fits in the registry are
**computed** from the matrix primary/accent OKLCH values
(`loudness = min(100, round((0.7·Cprimary + 0.3·Caccent) / 0.22 · 100))`;
fit = caps + richness floor + hue bands). `scripts/check-palettes.mjs`
recomputes and fails on drift.

## 2. Classification and the roll

`scripts/roll-brief.mjs`:

- `--character <id>` states it explicitly.
- Else inferred from `--business` first (clinic → clean-clinical,
  devtools-saas/repair-service → calm-professional, salon/tea-cafe/
  florist/restaurant/bakery → warm-local, gym → bold-game, law-firm →
  editorial, clothing-retail/real-estate → commerce-trust), then from
  `--surface` (dashboard/workspace/devtools → calm-professional,
  portfolio → expressive-portfolio, game → bold-game, editorial/blog →
  editorial, commerce → commerce-trust, local-business → warm-local).
  Landing alone is unclassified; no character/surface/business keeps
  legacy behaviour exactly, plus `character: null` in the output.
- The curated pool filters to character-fit palettes (widening with a
  recorded reason only if that would empty the pool — never deadlock).
- Bespoke hues draw only from preferred minus avoid (intersected with
  business-theme hue families; the purple ban still applies, and its
  +60 shift is remapped so it cannot land in a magenta avoid band).
  Bespoke primary chroma is capped per character (serious ≤ ~0.14, no
  magenta/pink loud hues for calm-professional) and floored by richness.
- Bespoke draws also pick a **rich combination** seed compatible with
  the character (`richCombinations` in the registry: ink-brass,
  deep-green-brass, ivory-ink-cobalt, charcoal-lime, plum-cream,
  black-neon-red, slate-cyan-signal, forest-cream-clay,
  terracotta-olive, midnight-champagne). A combination moves the
  background tint hue/chroma and accent hue/chroma relative to the seed
  hue, so generation produces combinations, not one-hue tints.
- Output adds `character {class, source, accentAreaBudgetPct, chromaCap,
  richnessFloor}` and, for bespoke, `combination {id, label}`.
- Seeded determinism: unrestricted legacy seeds are unchanged;
  surface/business rolls now draw from character-filtered pools, so a
  given seed's tuple may differ from pre-v20 surface rolls.

**Override law.** An explicit user colour always wins: `--override`
(with written reason) bypasses character filtering, and `--allow-loud`
lifts caps/bands for a roll. Both are recorded in the brief. A brief
with `allow_loud: true` is audited as an override, not a violation.

## 3. Role tokens and contrast

Every derivation (`scripts/apply-brief.mjs` `expandBlock` /
`deriveBespoke` / `expandPalette`) yields the full role set in both
polarities: background, surface, card, elevated, foreground (ink),
muted-foreground, primary + foreground + subtle/border, accent (hover
surface) + accent-foreground, accent-brand + accent-brand-foreground,
success/warning/destructive/info as **subtle-tint + border pairs**,
border/border-strong, input, ring, and `--chart-1..5`.

Status hues are semantic and fixed (success 155, warning 78, danger 27,
info 245) — they never follow the brand hue. The status colour itself
is solved to ≥ 4.6:1 as text on its own subtle tint; the solid-fill
foreground is whichever of white/deep ink contrasts more.

`scripts/check-palettes.mjs` gates, dark and light, curated + bespoke +
per-character bespoke sweeps at character caps + every rich
combination: ink/background ≥ 7, muted/background ≥ 4.5,
primary-foreground/primary ≥ 4.5, accent-foreground/accent ≥ 4.5,
accent-brand-foreground/accent-brand ≥ 4.5, status text on subtle
≥ 4.5, status-foreground/status ≥ 4.5, ring/background ≥ 3,
input/background ≥ 3, dark background L ≤ 0.165, loud caps and
richness floors. The starter `core/tokens.css` status lightnesses are
aligned to this derivation (v20 final integration): status text on its
subtle tint clears AA in both polarities, so the checker reports no
core-token warnings. The one remaining warning is the aggregate
non-adjacent chart-pair simulation note in §5 (documented minimum —
direct labels required, never colour-only meaning).

## 4. Accent-area budget

The 90/8/2 colour budget, per character: primary/accent-brand
background area as a share of the viewport (budget table in §1;
default 8% when unclassified). `verification/verify.mjs` samples the
DOM: bounding boxes of visible elements whose computed background
exactly matches the resolved `--primary`/`--accent-brand`, outermost
match only, clipped to the viewport, divided by viewport area. It is a
first-screen approximation — gradients, images and translucency are
not counted, and mobile stacking legitimately reads higher than
desktop. Over budget warns; over 2× budget fails (loud-everywhere →
replan). Spend accent on the one CTA, active indicator and focus rings
first; large accent fields belong to expressive/bold characters.

## 5. Chart palette and colourblind distinction

`--chart-1..5` derives from the primary hue at offsets
[0, 95, 240, 275, 145] with per-category lightness steps
(light [0.45, 0.75, 0.55, 0.75, 0.60], dark +0.15) and chroma capped
per character. Lightness steps are the colourblind mechanism: hue alone
collapses blue/violet and red/green under deuteranopia/protanopia.

Gate (`check-palettes.mjs`, Machado et al. 2009 severity-1.0 simulation
matrices on linear sRGB, distances in OKLab): pairwise distance
≥ 0.08 (fail below); **adjacent** categories under simulation ≥ 0.05
(fail below — adjacent series are compared side by side); non-adjacent
pairs under 0.05 warn and require direct labels, never colour-only
meaning. `verify.mjs` re-checks the rendered `--chart-*` pairwise
distance (≥ 0.08). The starter `core/tokens.css` chart set is the
derived set for its indigo primary (lightness-stepped OKLCH, replacing
the old hex blue/violet pair that collapsed to ~0.003–0.009 under
simulation); adjacent categories clear the simulation floor, while
some non-adjacent pairs across the 432 checked blocks still warn —
that aggregate warning is the documented minimum, and direct labels
are required regardless.

## 6. Typography character and long names

Pairings are seeds. Display + body must fit the character (instrument
panel for calm-professional, print serif for editorial, poster weights
for bold-game, large calm type for clean-clinical), with a clear
scale/rhythm. **Long-name safe is mechanical**: headings carrying long
business names (e.g. "Sri Venkateswara Multi-Speciality Dental &
Implant Centre") must wrap without overflow or clipping at 390px.
`verify.mjs` flags clipped long headings (≥ 40 chars) alongside its
existing clipping/orphan checks; the clinic fixture proves the case.

## 7. Proof manifest

When a character is stated, the brief records `palette_rationale` and
`typography_rationale` (why this combination/pairing fits the
character, long-name behaviour included). `scripts/enhance-brief.mjs`
audits them into `brief_audit` alongside `palette_character
{class, fit, accent_budget_pct, loud}` and `diversity_distance`
(measured score vs the previous build); missing rationale warns, so
`--strict` fails closed. A loud palette for a serious character is
rejected by the validator before code; wrong-character or
loud-everywhere rendering fails verify. Both mean replan, not ship.

Brief schema additions (optional, backward compatible): `character`
(id string or `{class, source, accentAreaBudgetPct, chromaCap,
richnessFloor, allowLoud}`), `combination {id, label}` or an
agent-authored combination object, `hue`/`seedHue`, `primary_chroma`,
`palette_rationale`, `typography_rationale`, `allow_loud`.

## 8. Provenance: v19.1 archive

Nothing was taken from `~/workspace/harness-v19.1-archive.zip`
wholesale. The only idea carried forward, generalised, is the
hue-band notion from the rolled-back taste guard: instead of banning
one hue family for everyone, each character declares preferred/avoid
bands plus chroma caps and a richness floor. No v19.1 code, files or
thresholds were restored.
