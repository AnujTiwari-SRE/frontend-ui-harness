# Component catalogue — Frontend UI Harness v20.8.0

Machine index: `catalogue.json` (same folder). Regenerate both with
`node scripts/build-catalogue.mjs`; verify without writing with
`node scripts/build-catalogue.mjs --check`. The build is deterministic
(no timestamps) and fails if any library file is unindexed, any family
lacks a React or vanilla entry, or any id collides.

**1340 components** across **26 families**.
Excluded from the index: `adapters/ADAPTERS.md`, `catalogue.json`, `catalogue.md`, `twentyfirst/index.ts`.

## How to query

```bash
# every component in a family
jq '.components[] | select(.family=="pricing") | .path' core/components-library/catalogue.json
# everything usable in Vue today (honest flags — proof set only)
jq '.components[] | select(.frameworks.vue) | .path' core/components-library/catalogue.json
# clean-room entries and their attribution
jq '.components[] | select(.route=="clean-room") | {path, attribution}' core/components-library/catalogue.json
# family totals
jq '.totals.by_family' core/components-library/catalogue.json
```

Composition metadata (v20.6): every entry carries composition_family,
framing (none|hairline|tint-band|boxed|stage), box_load (0-3, static scan)
and shell (owns-section|bare) so briefs can budget boxes before code exists.

Micro-interaction metadata (v20.8.0 B2, default layer): every interactive
entry carries micro_interaction {spec, also?, evidence} referencing its
family spec in `core/micro-interactions.json` (press/hover/focus/state-change
timing, touch equivalent, reduced-motion fallback, Expo mapping). `evidence:
"transition"` means a transition/motion construct is detectable in the file;
`"none"` is a declared-contract-only entry — legacy ones are ratcheted in
`verification/catalogue-baseline.json`, new ones fail check-catalogue.
Coverage: 972 interactive of 1340,
929 with in-file evidence
(see totals.micro_interactions; law in docs/MICRO-INTERACTIONS.md).

Framework flags are per-component and honest: `next` is true for every
React entry (Next.js uses the React originals directly — add
`"use client"` for hook/motion components in the App Router);
`vue`/`svelte`/`astro` are true only for the four proof conversions
in `adapters/` (see `adapters/ADAPTERS.md`); `vanilla` is true for
vanilla files and React components with a named twin in `vanilla/`
(every family has at least one vanilla twin regardless).

Routes: `adapted` (MIT source, re-tokenised), `remix` (pattern
re-implementation), `clean-room` (original code, terms-restricted
source, no upstream material), `distilled-archetype` (own-words
pattern distillation), `original` (written for this kit). Licence and
attribution detail: `THIRD-PARTY-NOTICES.md` at the kit root.

## Counts by family

| Family | Total | React | Vanilla |
|---|---|---|---|
| hero | 52 | 32 | 17 |
| nav | 73 | 45 | 25 |
| marquee | 7 | 4 | 3 |
| stats | 57 | 32 | 22 |
| features | 207 | 127 | 79 |
| bento | 20 | 12 | 8 |
| services | 3 | 2 | 1 |
| menu | 42 | 21 | 21 |
| product | 8 | 6 | 2 |
| gallery | 111 | 67 | 41 |
| before-after | 3 | 2 | 1 |
| testimonials | 19 | 11 | 5 |
| logos | 11 | 8 | 3 |
| pricing | 21 | 12 | 6 |
| booking | 28 | 15 | 13 |
| faq | 25 | 13 | 9 |
| cta | 151 | 76 | 72 |
| footer | 18 | 11 | 4 |
| sticky | 4 | 2 | 2 |
| announcement | 21 | 10 | 8 |
| map-hours | 4 | 2 | 2 |
| team | 25 | 15 | 10 |
| timeline | 14 | 8 | 6 |
| comparison | 9 | 3 | 3 |
| offer | 12 | 6 | 6 |
| animation-transition | 395 | 280 | 115 |

## Counts by source

| Source | Count |
|---|---|
| aceternity | 50 |
| adapters | 33 |
| bolt | 9 |
| canvasui | 3 |
| magicui | 41 |
| micro-interactions | 12 |
| motion | 5 |
| scrolltide | 5 |
| sections | 33 |
| shadcn | 13 |
| skiper | 69 |
| smoothui | 129 |
| templates/aceternity | 3 |
| templates/magicui | 3 |
| templates/parallax | 1 |
| threeui | 111 |
| twentyfirst | 62 |
| unlumen | 3 |
| v0 | 8 |
| vanilla | 484 |
| vengeance | 89 |
| watermelon | 174 |

## Counts by route

| Route | Count |
|---|---|
| adapted | 934 |
| clean-room | 159 |
| distilled-archetype | 30 |
| original | 120 |
| remix | 97 |
