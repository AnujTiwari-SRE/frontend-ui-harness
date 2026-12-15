# Harness audit + ranked plan — v20.3.0 (2026-12-15)

Meta-grade internal audit of v20.2.0 + new sources. Scope guard:
design harness, not a Lovable clone; palette selection stays v18.

## Measured state (v20.3 tree)
- Catalogue 701 components / 26 families; framework flags honest:
  React 410, vanilla-route 141, Vue/Svelte/Astro 15 each (adapter
  proof set — the thinnest surface).
- Determinism: catalogue build is byte-identical, `--check` in CI;
  brief validation is pure JSON in/out; diversity history is the only
  stateful input and is windowed + recorded in the audit.
- Gates: lint (tokens/copy/SEO/elevation), check-palettes (AA),
  check-catalogue, component-plan import verification, enhance-brief
  strict, API mirror, blueprint mirror, references count.

## Strengths to keep
1. Evidence over claims: import verification, quota, concept
   anti-repeat, facts ledger — failures are machine-visible.
2. Licence discipline per component (route/attribution in catalogue).
3. Backward-compatible brief evolution: new fields warn, strict fails.

## Gaps found (ranked by quality-per-cost)
1. **Art direction was prompt text, not machinery** — fixed in v20.3
   (`art_direction` validator + lint tells + negative tests).
2. **Quota sources stale** vs catalogue growth — fixed v20.3, with
   licence-restricted sources (Canvas UI, Unlumen) explicitly
   excluded from quota credit.
3. **README prompts untested** — stale commands are a DX failure mode;
   fixed v20.3 with `scripts/readme-prompts.test.mjs` in CI asserting
   every copy-paste prompt invokes stack/concept/quota/gates/proof.
4. Vue/Svelte/Astro parity is proof-set only (15/701). Real ports are
   high cost, medium value until a user picks those stacks often.
   Deferred, recorded; catalogue flags stay honest.
5. Thin vanilla families (services/menu/product/before-after/logos/
   booking/sticky/map-hours/team/offer have 1 twin). Next release
   candidate: one more twin each, quota-lineage where possible.
6. 44 catalogue entries declare no interaction states — metadata
   quality pass candidate; not user-visible today.
7. No visual regression benchmark corpus. Screenshots exist per
   release but no fixed eval set with scored rubrics. Candidate:
   8-fixture eval (bad prompts + surfaces) run per release, scores
   recorded in CHANGELOG. Deferred: needs browser in CI.
8. Observability: brief_audit is rich but not aggregated. Candidate:
   opt-in local `audit-summary` over project briefs. Deferred.

## Rejected ideas (with reasons)
- More component sources wholesale: catalogue breadth is not the
  bottleneck; verified usage is. Curated subsets only.
- LLM-judge gate in CI: non-deterministic, cost, and the model must
  never certify its own work (kit law). Human-craft checklist stays.
- Palette character re-selection: user ruling v20.1, v18 roll stands.
- three.js dependency for ThreeUI patterns: canvas-lite originals
  meet the visual need inside the perf budget; heavy dep rejected.
- Hosting/editor/full-stack generation: out of scope permanently.

## Rollout / compatibility
Brief schema stays 1.0; `art_direction` missing = warning, strict
fails (same pattern as stack/concept). Catalogue ids are additive.
API brief-validate mirrors quota + art_direction. PS twins mirrored,
untested (no pwsh in build environment) — disclosed every release.
