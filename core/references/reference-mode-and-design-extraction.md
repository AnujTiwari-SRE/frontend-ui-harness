# Reference Mode & Design Extraction (v19)

The headline request: **"Make a website for my business using this
reference — not an exact copy."** The user supplies a screenshot, an image,
a URL, or a codebase they like the look of, plus (often barely) their own
business. Reference mode turns that into a harness build that borrows the
reference's *structure and direction* and is original in everything that
makes it someone else's site.

Three rules govern the whole mode, in this order:

1. **Direction, not duplication.** Borrow archetype, section cadence,
   density/rhythm, palette family, type voice, shape feel, motion feel.
   Never copy text, images, logos, brand marks, or trade dress (the
   distinctive overall look that identifies a brand).
2. **Content is the user's business, full stop.** Copy, offer, prices,
   proof come from the user + Stage 0.5 facts ledger + honesty gate
   (`prompt-repair-and-content-packs.md` §2/§4). The reference supplies
   *zero* content facts. A reference's testimonial wall is a section role
   ("proof"), never testimonials.
3. **Everything borrowed is recorded.** `reference-brief.json` carries a
   borrowed-structure list and an original record; the build report
   discloses both. Unrecorded borrowing is how "inspired by" drifts into
   "copied".

Standalone by design: no Stitch MCP server, no Google account, no external
service. The extraction concept is adapted from
google-labs-code/stitch-skills `extract-design-md` (Apache-2.0); the
implementation (`scripts/extract-design-md.mjs`) is harness-native.

---

## 1. Intake — which path

| User supplied | Path | Tool |
|---|---|---|
| Screenshot / image / photo of a site | **Image path** (§3) — agent vision analysis | `extract-brand.mjs --image` for palette; vision for structure |
| URL of a live site | **URL path** (§2) — design-signal extraction | `extract-design-md.mjs --url`, then `extract-brand.mjs --url` if palette needs the computed-style census |
| Local project / repo / theme folder | **Code path** (§2) | `extract-design-md.mjs --dir` |
| "Like <famous site>" with nothing attached | Ask for a screenshot/URL (one question, counts inside the ≤3 Stage 0.5 budget) or proceed from the named site's *general* archetype only — never from memory of its exact design | — |

Reference mode **replaces the roll's archetype/palette/voice draw** with
reference-derived direction, recorded as `source: "reference"` in
`design-brief.json` (same honesty rule as `--override --reason`: the reason
is the reference, named in `reference-brief.json`). It does **not** replace
Stage 0.5: surface classification, audience, offer, primary action, trust,
facts ledger and the ≤3 questions all still run — the reference answers
"what should it feel like", never "what is this business". Homepage-
Preservation Mode is different and unchanged: that is the user's *own*
site, frozen exactly. Reference mode is someone else's direction, rebuilt
original — if the reference turns out to be the user's own site, switch to
Preservation Mode and say so.

## 2. Code/URL path — `scripts/extract-design-md.mjs`

```bash
node scripts/extract-design-md.mjs --dir <project-dir> [--out <dir>] [--max-files 400]
node scripts/extract-design-md.mjs --url <https://…>   [--out <dir>]
# exit: 0 ok · 2 usage/missing input · 3 URL fetch failed (nothing written)
#       4 no design signals (draft written with UNKNOWNs)
```

Node stdlib only; local mode needs no network. It scans CSS/SCSS/HTML/
TSX/JSX/TS/JS/Vue/Svelte + token/theme JSON (skipping `node_modules`,
build output, lockfiles; 400-file / 2 MB-per-file caps) or, for a URL, the
page plus up to 8 same-origin stylesheets (cross-origin/blocked CSS is
reported as a gap, never silently treated as "no styles"). It extracts
design **signals only** — colour values, font families, radii, spacing
values, custom-property names — and writes:

- **`DESIGN.draft.md`** — harness-format draft (colour direction,
  typography direction, shape/spacing hints, explicit UNKNOWNs, anti-copy
  record). A draft to review and fold into the project `DESIGN.md`
  "Project choices" + `tokens.css`, never a file to ship as-is.
- **`tokens-direction.json`** (`harness.tokens-direction/1`) — the same
  direction machine-readably: primary direction in OKLCH with
  contrast-solved light/dark candidates, chromatic/neutral signals,
  fonts, radii, spacing hints, each with **provenance** (source files)
  and **confidence** (`high` = named token or ≥8 occurrences, `medium`
  ≥3, `low` otherwise), plus `unknowns[]`.

Derivation rules (shared with `extract-brand.mjs`, one colour core in
`scripts/lib/color.mjs`): near-identical colours merge at ΔE < 0.02;
neutrals (chroma < 0.03) are background/text hints, never the primary; a
named `--primary`/`--brand`/`--accent` token outranks frequency; otherwise
primary is ranked `share^0.5 × chroma × lightness-usability`. The borrowed
hue/chroma family is kept, **lightness is re-solved** so `--primary`
carries its foreground at ≥4.55:1 in both modes — the palette is
re-derived through tokens, never lifted raw into components (tokens-only
law still applies; raw values live in `tokens.css` only).

What it deliberately does **not** extract: layout archetype, section
order, density, motion — code signals can't prove those. They are
UNKNOWN in the output and get classified by vision (screenshot of the
reference) or Stage 0.5. Filling an UNKNOWN by invention is a defect.

For a live URL where the palette matters most, `extract-brand.mjs --url`
(computed-style census in Chromium, area×role weighted) remains the
stronger palette tool; `extract-design-md.mjs` is the broader, browser-free
direction pass. Use both when in doubt; record which solved the palette.

## 3. Image path — vision analysis into `reference-brief.json`

Scaffold and validate with the script (exit 0 valid · 1 invalid, every
problem field-named · 2 usage/I/O):

```bash
node scripts/reference-brief.mjs --init reference-brief.json   # refuses overwrite
node scripts/reference-brief.mjs --check reference-brief.json
```

The agent looks at the image and fills the brief. Analyse in this order —
structure before surface, because surface is where copying happens:

1. **Archetype (L1–L8)** — map the reference's skeleton to
   `layout-and-diversity-matrix.md`: L1 editorial masthead + stage ·
   L2 monumental centred display · L3 full-bleed 50/50 split ·
   L4 sticky identity rail + ledger · L5 asymmetric bento ·
   L6 Swiss poster/hairline index · L7 dark-to-light banding ·
   L8 dense SaaS workspace. Record `primary`, `rationale` (structure
   terms), `confidence`. If it sits between two, pick the closer and note
   the runner-up in the rationale; do not invent an L9.
2. **Section order** — roles in order (`hero`, `proof`, `offer`,
   `process`, `pricing`, `faq`, `closing-cta`, `footer`…), never the
   reference's headings. Sections the user's business can't honestly fill
   (e.g. logo wall with no clients) are dropped or replaced with
   non-fabricated proof (prompt-repair §4.3) — the cadence bends to the
   content, not the reverse.
3. **Palette direction** — hue family + mood in words, then machinery:
   `extract-brand.mjs --image <screenshot>` quantises the actual pixels
   (OKLab, neutrals split, `--brand` raw vs `--primary` contrast-solved).
   `palette.contrastSolved` may be set `true` only after that solve (or
   `extract-design-md.mjs` / a roll); the validator refuses `false` —
   an unsolved lifted palette never reaches the build.
4. **Typography voice** — direction mapped to a harness voice (serif
   display + humanist sans → Warm Craft Serif, etc.), not a claim about
   the reference's exact font. Max 2 families + mono.
5. **Density & rhythm** — comfortable/compact/editorial-airy/dense-app
   plus the rhythm in words (airy bands, hairline ledger, tight grid).
   Re-expressed on the harness spacing scale and section tiers; the
   reference's pixel values are never copied.
6. **Card & footer shape** — radius/separation feel and footer shape
   (columns, colophon, oversized wordmark), re-expressed in harness card
   anatomy (one separation mode, one hover behaviour, concentric radii).
7. **Motion feel** — still/subtle/expressive/kinetic → Motion Tier 0/1/2
   (ui-motion). A static screenshot cannot prove motion: default to
   subtle/Tier 1 and list motion in `unknowns[]` unless the user said.
8. **Borrowed vs original record** — both lists, concrete. Borrowed:
   structure-level items only. Original: copy, imagery, logo, prices,
   proof, composition details that differ.
9. **Unknowns** — everything the reference couldn't show: mobile layout,
   dark mode, interaction states, below-the-fold order. UNKNOWN, never
   guessed; Stage 0.5 defaults + content pack fill them, ledgered.

### `reference-brief.json` schema (`harness.reference-brief/1`)

Required (validator-enforced): `schema`; `source {kind: image|url|code,
description}`; `userBusiness {offer, audience, primaryAction}` (Stage 0.5
axes; an `assumed[]` id is acceptable where unsupplied); `surface` (the 8
surface classes); `archetype {primary: L1–L8, rationale, confidence?}`;
`sectionOrder[]` (roles); `palette {direction, seedOklch?, contrastSolved:
true, solvedVia}`; `typography.voice`; `densityRhythm {density, rhythm}`;
`shapes {cards, footer}`; `motion {feel, tier: 0|1|2}`;
`borrowedStructure[]` and `originalRecord[]` (both non-empty, no TODOs);
`antiCopy {copiedText, copiedImages, copiedLogoOrBrandMarks,
copiedTradeDress — all false — notes}`; `unknowns[]`. TODO placeholders
fail validation on purpose: a scaffold is not a brief.

## 4. Anti-copy guardrails (hard)

- **No copied text** — headlines, body, microcopy, prices, testimonials.
  Even "just the tagline, it's perfect" is refused and rewritten for the
  user's business; say why in one line, offer the rewrite.
- **No copied images/logos/brand marks** — including cropping the
  reference screenshot into the build, tracing its logo, or reusing its
  icon set/illustration style as identity. Imagery follows the visual
  asset pipeline for the user's own business.
- **No trade dress** — if archetype + palette + type + composition all
  match a recognisable brand, change at least two axes deliberately
  (different archetype variant, shifted hue family, different voice) and
  record the changes in `antiCopy.notes`. The test: a visitor should say
  "same kind of site", never "that's <brand>".
- **Palette re-derived, contrast-solved** through tokens (§2/§3.3).
  Purple band rule unchanged: kept only if it is genuinely the direction
  the user asked for, noted; never invented.
- **Content honesty unchanged** — reference proof sections do not licence
  invented proof. Assumed content is ledgered + badged; invented
  testimonials/stats/prices as real are banned exactly as in Stage 0.5.
- If the user explicitly asks for an exact copy of a third party's site:
  decline the copying, offer reference mode instead ("same structure and
  feel, your business, original throughout"). If it's the user's own
  site, that's Preservation Mode — exact is correct there.

## 5. Workflow — wired into the stages

0. **Hydrate + memory** as usual. Note reference mode in the Context
   Packet (`Reference: image|url|code — <one line>`).
0.5. **Prompt repair** as usual, with the reference as an input: it can
   mark *brand/personality* `inferable`, never content facts. The ≤3
   questions still target IA/offer/trust gaps the reference can't answer
   ("walk-in, online, or both?"), never skin the reference already shows.
1. **Brief:** build `reference-brief.json` (§3; code/URL path first runs
   `extract-design-md.mjs` and folds its direction in), validate it
   (`reference-brief.mjs --check` must exit 0), then write
   `design-brief.json` with `source: "reference"`, the archetype/palette/
   voice from the reference brief, and the Stage 0.5 ledger. No roll —
   but the sameness/diversity history still records the build, and a
   reference that repeats the last builds' tuple is flagged in the report.
2. **Design system:** tokens from the solved palette (`apply-brief.mjs`
   mechanics / `extract-brand.mjs` fragment), voice, radius trio — before
   page code, as always.
3–4. **Assets + build:** user's business content only; sections in the
   brief's order, bent to honest content; assumed regions badged.
5. **Verify:** all normal gates, plus §6 below.
6. **Log + learn:** record the tuple; note reference mode + source kind in
   the history entry so sameness analysis can see it.

## 6. Verification — direction match, not sameness

**Sameness to the reference is not the goal and is never scored.** Do not
pixel-diff, do not overlay, do not iterate toward likeness. Verify:

- `reference-brief.mjs --check` exits 0 and the built page matches the
  brief's *direction*: archetype skeleton recognisable, section roles in
  order (or deviations recorded), palette family present with solved
  contrast, voice/density/shape/motion feel as briefed. One screenshot
  pass at 1440 + 375 against the brief — not against the reference image
  side-by-side.
- Anti-copy audit: no reference text/images/logo anywhere in the build
  (grep the reference's distinctive strings if known; check assets are
  the user's/generated), `antiCopy` record still true, trade-dress test
  (§4) passed.
- All standard gates: lint, verify.mjs (geometric, quality, hard a11y,
  designLint), honesty gate (badges + ledger cross-reference), human-
  craft gate. A reference with poor contrast or tiny tap targets is
  direction for feel, never an excuse to inherit its failures — gates
  win over the reference, every time.
- Report discloses: reference source kind, borrowed list, original list,
  assumed content, and any axis deliberately changed for trade dress.

## 7. Failure modes

| Failure | Handling |
|---|---|
| Reference URL is a login wall / paywall | `extract-design-md.mjs` flags likely login pages; signals are the sign-in screen, not the product. Say so, ask for a screenshot of the real surface (counts in the ≤3), or proceed on archetype-only direction with the gap in `unknowns[]`. Never ask for credentials. |
| URL fetch fails (blocked, DNS, HTTP error) | Script exits 3, writes nothing. Report honestly; fall back to image path (user screenshot) or `--dir` on a checkout. Never invent extracted values. |
| Trademark-heavy reference (famous brand, distinctive trade dress) | §4 trade-dress rule: change ≥2 axes, record it, tell the user plainly. Exact-copy requests declined with the reference-mode offer. |
| Low-res / cropped / partial screenshot | Analyse what's legible; everything else goes in `unknowns[]` with `confidence: low` where relevant. Ask for a better shot only if archetype itself is unreadable (one of the ≤3). |
| Reference contradicts the surface (e.g. dense L8 dashboard look for a bakery) | Surface fit wins: keep the feel axes that transfer (palette family, voice, shape), map structure to a surface-legal archetype, record the adaptation. Reference mode never overrides surface pools' *fit* logic, only the draw. |
| Reference is the user's own site | Switch to Homepage-Preservation Mode; exact tokens are correct there. |
| No signals extracted (exit 4) | Draft's UNKNOWNs stand. Roll a palette / pick voice via Stage 0.5 defaults; do not present the empty extraction as a design. |
| User supplied reference but no business facts | Normal Stage 0.5: expand from content pack, ledger + badge assumptions, disclose. The reference does not fill the facts gap. |

## 8. Worked example — screenshot + "make website for my bakery like this"

1. **Stage 0.5:** surface local-business (inferable), offer inferable
   (bakery), audience/primary action/trust/content missing. One question:
   "Walk-in, pre-orders, or both? Default: both, visit-first." Skipped →
   default ledgered.
2. **Vision:** split hero + hairline ledger sections + big colophon
   footer → L3 with L4 cadence below the fold; pick L3, note runner-up.
   Warm cream + terracotta; serif display; airy rhythm; soft-radius
   border-only cards; motion unknown → subtle/Tier 1.
3. **Palette machinery:** `extract-brand.mjs --image ref.png` → terracotta
   family, `--primary` contrast-solved both modes; `contrastSolved: true`,
   `solvedVia` recorded. Brief validates (exit 0).
4. **Build:** bakery's own (assumed, badged) menu/prices/hours from the
   local-business pack; proof section = process + craft specifics, not
   the reference's review wall. Borrowed: split hero, ledger cadence,
   colophon footer shape. Original: name, copy, menu, imagery, palette
   derivation.
5. **Verify + report:** gates green; direction match checked against the
   brief; report lists borrowed/original/assumed and the one skipped
   question default.
