# Palette scoring — AI palette decision (v20.6.1, workstream A)

Status: implemented in `scripts/roll-brief.mjs`,
`scripts/lib/palette-scoring.mjs` (new shared scorer),
`scripts/enhance-brief.mjs` (validator, palette-scoped hunks) and
`scripts/check-palettes.mjs` (scoring gates). No version bump / publish
here — integration owns README/CHANGELOG/skills/AGENTS wording and the
brief theme schema. This note is the exact schema + model record for
that integration.

## What changed

Before: character-filtered uniform draw (preset ~50% / bespoke ~50%),
one palette, no comparison, no recorded reason beyond a free-text
rationale. After: the roll **generates ≥6 candidates** (default 8),
**scores every candidate deterministically**, picks the best (seeded
tie-break among measured equals), and records candidates + scores +
runner-ups in `palette_decision`. The brief author (AI) writes the
rationale; the validator recomputes scores and rejects generic
rationale, tampered scores, low-score choices and unjustified non-top
choices. Character remains the hard constraint around generation
(v20.6): candidates are generated only inside it, so fit and
magenta-on-serious gates are unchanged. Loudness never ranks by
itself — chroma is scored against the character floor/cap sweet band,
so cobalt-gallery can win for expressive/playful/kids/watch and
nocturne-amber for calm/editorial/luxury/story, and neither is ever a
candidate for serious characters that exclude it.

## Candidate generation (roll-brief.mjs)

- Default 8 candidates (`--candidates 6..12`): preset-derived systems
  (3 at default 8, stratified by polarity allocation, minority polarity
  gets ≥2 preset slots when allocation allows) + bespoke rich systems
  (seed-hue rejection-sampled inside character preferred−avoid,
  chroma in [floor, cap], harmony + neutral templates + rich
  combinations from the registry; each bespoke slot keeps the better
  of 2 seeded parameter draws at the drawn hue).
- Both polarities are compared: polarity allocation follows the
  character/business lean (kids dark stays rare), and every candidate
  carries full light **and** dark role systems
  (primary/secondary/accent/background/surface/foreground +
  foregrounds/muted), neutral temperature, harmony template/offset.
  Derivation is the single apply-brief derivation
  (`expandPalette` / `deriveBespoke`), so candidate roles are what
  apply-brief will write.
- Typography is bundled per candidate: a pairing drawn (seeded) from
  the effective voice pool, industry-fitting first. The chosen
  candidate's pairing becomes the brief `typography_pairing` — palette
  + typography are one decision, scored together.
- Context inputs: `--audience`, `--mood`, `--content`, `--locality`,
  `--brand-colours "#hex,#hex"` (seeds a brand-derived candidate),
  `--explicit-colour "#hex" --reason "..."` (explicit user colour is
  chosen by recorded override, whatever the ranking), `--user-present`
  / `--present-3` (emits `colour_choice` roll-3-options: chosen +
  2 runner-ups for presentation; user pick recorded as
  `chosen_by: "user"`). Recent builds from diversity memory feed
  anti-repetition (recent presets excluded from the pool, distance
  scored).
- Choice: top score wins; candidates within **2.0 points** of the top
  are measured equals and the pick among them is seeded and recorded
  (`tie_break {epsilon, eligible, seed}`). This is the variety
  mechanism — never a palette worse than the epsilon.
- Roll output keeps every v20.6 field (palette, hue, polarity,
  bespoke_params, primary/accent/background, palette_resolved,
  palette_fit, fontPairing, character) and adds `palette_decision`
  (+ `colour_choice` when user-present). Seed→palette mapping changes
  vs v20.6.0 (scored choice replaces uniform draw); same seed +
  context still reproduces the same candidate set and choice.
- `--override` and `--preserve` emit `palette_decision` with
  `mode: "override" | "preservation"`, no candidates, recorded reason.

## Scoring model (scripts/lib/palette-scoring.mjs)

Subscores 0–100, weighted (brand_fit renormalised out when no brand
colours; effective weights recorded in the decision):

| Subscore | Weight | Measures |
|---|---:|---|
| character_fit | 22 | judgePalette fit (avoid/outside/cap/dull penalties), chroma sweet band in [floor, cap], hue-band centrality, polarity lean, business hue families |
| audience_mood | 12 | deterministic keyword rules → temperature / chroma target / polarity preference (unknown words neutral) |
| content_locality | 7 | keyword hue affinities (coastal, desert, forest, nordic, mediterranean, food, spa, tech, sport…) for primary/accent |
| brand_fit | 9 | hue/chroma agreement with brand/logo colours (primary dominates, accent can carry a supporting colour) |
| harmony | 12 | primary–accent offset quality (analogous/split/complementary sweet ranges, muddy 75–112° penalised), neutral-temperature coherence, surface ladder |
| contrast_aa | 11 | fg/bg, muted/bg, primary-fg/primary, accent-fg/accent, primary/bg in both polarities; AA failure caps the subscore |
| accent_discipline | 7 | accent chroma vs character cap, accent-vs-primary shout, loudness vs accent-area budget |
| anti_repetition | 5 | distance from recent palettes (same id ≈ 0) and recent pairing |
| pair_quality | 7 | dark+light as one system: bg lightness sanity, hue identity + chroma retention across polarities, contrast both ways |
| typography_fit | 8 | pairing voice rank for the character, industry fit, serif/grotesk vs palette temperature, Geist only on devtools |

Chosen-score floor: **68** (`PALETTE_SCORE_FLOOR`). Calibration:
fitting preset×character matrix minimum 69.5; dull-grey-on-calm 65.4,
magenta-on-calm 54.9, banana-ultraviolet-on-luxury 52.6 (all below
floor, gated in check-palettes).

## Brief schema additions (additive, backward compatible)

```jsonc
"palette_decision": {
  "version": 1,
  "mode": "scored-candidates | explicit-user-colour | override | preservation",
  "seed": 7,
  "context": { "character": "calm-professional", "surface": "dashboard",
    "business_theme": null, "hue_families": null, "avoid_families": null,
    "light_lean": null, "audience": null, "mood": null, "content": null,
    "locality": null, "brand_colours": ["#0b7285"],
    "recent": [{ "palette": "midnight-teal", "hue": 190, "pairing_id": "archivo-inter" }] },
  "weights": { "character_fit": 24.2, "...": "..." },   // effective, sums to 100
  "candidates": [{
    "id": "glacier-teal", "kind": "preset | bespoke | brand-derived | explicit",
    "palette": "glacier-teal", "hue": 195, "polarity": "light",
    "roles": { "light": { "primary": "oklch(...)", "primary_foreground": "...",
        "secondary": "...", "accent": "...", "accent_foreground": "...",
        "background": "...", "surface": "...", "foreground": "...",
        "muted_foreground": "..." },
      "dark": { "...": "same keys" } },
    "neutral": { "template": "cool-slate", "temperature": "cool", "hue": 250 },
    "harmony": { "template": "analogous", "offset": 35 },
    "combination": null,
    "bespoke_params": { "...": "bespoke only, as v20.6" },
    "typography": { "pairing_id": "sora-manrope", "display": "Sora",
      "body": "Manrope", "mono": "...", "voices": ["..."],
      "industries": ["..."], "voice": "Swiss Precision" },
    "score": 88.2, "subscores": { "character_fit": 86.2, "...": 0 },
    "fit": "pass", "loudness": 44
  }],
  "chosen": "glacier-teal",
  "runner_ups": ["ivory-brass", "bespoke-55"],
  "margin": 0.4,                       // chosen − best runner-up (may be ≤0 under tie-break)
  "tie_break": { "epsilon": 2.0, "eligible": ["..."], "seed": 7 },  // when >1 eligible
  "selection_note": "...",             // tie-break / anti-repetition, when applicable
  "explicit_colour": "#7c3aed",        // explicit mode only
  "override": { "kind": "user-colour | user-override | ai-justified", "reason": "..." },
  "rationale": "<AI-authored, see rules>",       // roll emits null + rationale_status
  "rationale_status": "ai-author-required | authored | override-reason",
  "rationale_facts": { "chosen": "...", "runner_up": "...", "strongest_subscores": ["..."] },
  "typography": { "pairing_id": "sora-manrope", "voice": "Swiss Precision",
    "rationale": "<AI-authored>", "rationale_status": "ai-author-required" }
}
"colour_choice": {                     // extended, existing field
  "mode": "roll-3-options",
  "options": [{ "candidate_id": "...", "palette": "...", "score": 88.2,
                "polarity": "light", "hue_family": "cyan",
                "typography_pairing": "..." }],   // exactly 3
  "chosen": "<candidate_id>", "chosen_by": "ai-provisional | user"
}
```

Existing `palette_rationale` / `typography_rationale` remain accepted
as the rationale source when the decision fields are empty.
`brief_audit` gains `palette_decision {present, mode, candidates,
chosen, chosen_score, runner_ups, margin, floor, pass}` (added to the
audit-completeness field list).

## Validator rules (enhance-brief.mjs, palette-scoped)

- Absent `palette_decision` + classified character → warning
  `palette-decision-missing` (strict fails), same pattern as missing
  art_direction. Old briefs still validate non-strict.
- Present scored/explicit decision: ≥6 candidates; every score and
  subscore recomputes from recorded roles + context (±0.75 / ±1.6);
  recorded weights match the model; candidate pairing ids exist in
  the registry with matching metadata; context character matches the
  brief character; ≥2 runner-ups distinct from chosen.
- Chosen score < 68 → `palette-decision-low-score` error (explicit
  user colour exempt). Chosen fit-fail on a serious character → error.
- Choice must be top, or justified: recorded tie-break within 2.0,
  anti-repetition exclusion of every higher candidate, user roll-3
  pick, explicit user colour, or `override {kind, reason ≥20 chars}`.
  Otherwise `palette-decision-not-top`.
- Brief `palette` and `typography_pairing` must equal the chosen
  candidate's (one decision), unless justified override.
- Rationale (AI-authored): ≥160 chars, names chosen palette/hue
  family, binds to ≥2 subject tokens (character/audience/mood/
  content/locality/ledger), states a trade-off vs a named runner-up,
  covers the typography pairing; generic stock phrases and
  low-entropy filler rejected (`palette-decision-rationale`).
  Typography rationale ≥60 chars naming pairing/display/body.
- Roll-3 options must reference recorded candidates;
  `colour_choice.chosen` must match `palette_decision.chosen`.
- Banana-ultraviolet probe still fails (`palette-family-enum` +
  `palette-character-unknown`, unchanged).

## Measured before/after (same protocol)

Protocol: 36 contexts (9 surfaces + devtools-marketing + 15 business
themes + 11 characters) × seeds 1–12 = **432 rolls**, isolated empty
memory, roll-brief CLI. BEFORE captured from v20.6.0 code first;
BEFORE chosen palettes then scored with the new scorer in the
equivalent context (fair distribution comparison). AFTER = scored
choice. Parallel spawning only; rolls are deterministic.

| Metric | Before | After |
|---|---:|---:|
| Chosen score mean | 86.66 | **88.65** |
| Chosen score median | 87.4 | **88.7** |
| Chosen score min | 71.6 | **85.3** |
| Chosen below 80 | 20/432 | **0/432** |
| Character fit | 432/432 (100%) | **432/432 (100%)** |
| Magenta/rose on serious | 0/228 | **0/228** |
| Kids dark | 2/24 | 0/24 |
| Unique palettes chosen | 70 | **160** |
| Bespoke chosen | 284 | 305 |
| Dark chosen | 144 | 143 |
| cobalt-gallery chosen | 6 | 2 (in candidates 16; watch-context probe 2/24 chosen) |
| nocturne-amber chosen | 9 | **14** |
| Within-context duplicate rolls (empty memory) | 21/432 (4.9%) | 49/432 (11.3%) |

Repeat note: the empty-memory protocol measures seed variety, not
consecutive-build repetition. With diversity history chained
(24 sequential rolls × dashboard/editorial/salon, window 3):
**0 repeats within the previous 3, 0 immediate repeats** (72 rolls) —
recent presets are excluded from the candidate pool and distance is
scored. The seed-variety repeat rise is the cost of choosing the
measured best instead of uniform draw; tie-break among equals +
anti-repetition history are the mitigations. Cobalt bare-protocol
count fell (before wins were one seed artefact repeated across
contexts); cobalt score reach is gated (within tie epsilon of the top
fitting preset for expressive/playful/kids) and it wins in
watch-context rolls.

## Tests

- `node scripts/check-palettes.mjs` — PASS (incl. new scoring gates:
  fitting-preset floor, cobalt/nocturne tie-reach, dull/magenta/
  banana probes below floor; existing cobalt/nocturne eligibility
  assertions unchanged).
- `node --test scripts/palette-scoring.test.mjs` — 14 tests: scorer
  units, generation, determinism, explicit colour, brand, roll-3,
  watch/story reachability sample, kids dark.
- `node --test scripts/enhance-brief.test.mjs` — 41 tests incl. new
  negatives: missing decision, generic rationale, tampered score,
  low-score chosen, unjustified non-top vs justified override, user
  roll-3 pick; banana-ultraviolet still fails strict.

## Limitations

- Audience/mood/content scoring is deterministic keyword rules, not
  semantics; unmatched words are neutral and recorded via context.
  Locality only counts explicit content/locality words (no inferred
  stereotypes).
- Score compression at the top (~86–91) is real: subscores saturate
  for well-derived systems, hence the recorded tie-break instead of
  false precision. Floor 68 rejects bad choices; it does not rank
  good ones.
- Candidate typography pairing is assigned by seeded draw from the
  voice/industry pool; typography_fit then differentiates bundles.
  An author who wants a different pairing must re-roll or update the
  candidate + scores (validator recomputes; `--repair` still never
  touches palette/typography).
- Roll latency ~0.2–0.4s (8 candidate derivations + scoring).
- API validator mirror (Bandar deploy) does not yet know
  `palette_decision`; briefs carrying it are additive JSON, but the
  API-side judgePalette mirror should learn the decision checks
  before strict API validation is claimed.
