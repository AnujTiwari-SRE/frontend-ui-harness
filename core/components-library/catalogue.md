# Component catalogue — Frontend UI Harness v20.0.0

Machine index: `catalogue.json` (same folder). Regenerate both with
`node scripts/build-catalogue.mjs`; verify without writing with
`node scripts/build-catalogue.mjs --check`. The build is deterministic
(no timestamps) and fails if any library file is unindexed, any family
lacks a React or vanilla entry, or any id collides.

**449 components** across **26 families**.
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
| hero | 22 | 17 | 2 |
| nav | 26 | 23 | 3 |
| marquee | 5 | 3 | 2 |
| stats | 15 | 11 | 1 |
| features | 53 | 50 | 2 |
| bento | 10 | 7 | 3 |
| services | 3 | 2 | 1 |
| menu | 2 | 1 | 1 |
| product | 6 | 5 | 1 |
| gallery | 33 | 28 | 2 |
| before-after | 3 | 2 | 1 |
| testimonials | 13 | 8 | 2 |
| logos | 7 | 6 | 1 |
| pricing | 13 | 8 | 2 |
| booking | 4 | 3 | 1 |
| faq | 11 | 6 | 2 |
| cta | 11 | 6 | 2 |
| footer | 14 | 9 | 2 |
| sticky | 2 | 1 | 1 |
| announcement | 7 | 3 | 1 |
| map-hours | 2 | 1 | 1 |
| team | 7 | 6 | 1 |
| timeline | 4 | 3 | 1 |
| comparison | 7 | 2 | 2 |
| offer | 2 | 1 | 1 |
| animation-transition | 167 | 166 | 1 |

## Counts by source

| Source | Count |
|---|---|
| aceternity | 50 |
| adapters | 30 |
| bolt | 9 |
| magicui | 41 |
| sections | 32 |
| shadcn | 13 |
| skiper | 69 |
| templates/aceternity | 3 |
| templates/magicui | 3 |
| twentyfirst | 62 |
| v0 | 8 |
| vanilla | 40 |
| vengeance | 89 |

## Counts by route

| Route | Count |
|---|---|
| adapted | 106 |
| clean-room | 137 |
| distilled-archetype | 18 |
| original | 91 |
| remix | 97 |
