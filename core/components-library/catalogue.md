# Component catalogue — Frontend UI Harness v20.3.0

Machine index: `catalogue.json` (same folder). Regenerate both with
`node scripts/build-catalogue.mjs`; verify without writing with
`node scripts/build-catalogue.mjs --check`. The build is deterministic
(no timestamps) and fails if any library file is unindexed, any family
lacks a React or vanilla entry, or any id collides.

**701 components** across **26 families**.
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
| hero | 36 | 24 | 9 |
| nav | 30 | 25 | 5 |
| marquee | 7 | 4 | 3 |
| stats | 23 | 15 | 5 |
| features | 65 | 56 | 8 |
| bento | 14 | 9 | 5 |
| services | 3 | 2 | 1 |
| menu | 2 | 1 | 1 |
| product | 6 | 5 | 1 |
| gallery | 57 | 40 | 14 |
| before-after | 3 | 2 | 1 |
| testimonials | 13 | 8 | 2 |
| logos | 7 | 6 | 1 |
| pricing | 15 | 9 | 3 |
| booking | 4 | 3 | 1 |
| faq | 17 | 9 | 5 |
| cta | 59 | 30 | 26 |
| footer | 16 | 10 | 3 |
| sticky | 2 | 1 | 1 |
| announcement | 9 | 4 | 2 |
| map-hours | 2 | 1 | 1 |
| team | 7 | 6 | 1 |
| timeline | 6 | 4 | 2 |
| comparison | 7 | 2 | 2 |
| offer | 2 | 1 | 1 |
| animation-transition | 289 | 227 | 62 |

## Counts by source

| Source | Count |
|---|---|
| aceternity | 50 |
| adapters | 30 |
| bolt | 9 |
| canvasui | 3 |
| magicui | 41 |
| motion | 5 |
| scrolltide | 5 |
| sections | 32 |
| shadcn | 13 |
| skiper | 69 |
| smoothui | 5 |
| templates/aceternity | 3 |
| templates/magicui | 3 |
| threeui | 100 |
| twentyfirst | 62 |
| unlumen | 3 |
| v0 | 8 |
| vanilla | 166 |
| vengeance | 89 |
| watermelon | 5 |

## Counts by route

| Route | Count |
|---|---|
| adapted | 346 |
| clean-room | 137 |
| distilled-archetype | 30 |
| original | 91 |
| remix | 97 |
