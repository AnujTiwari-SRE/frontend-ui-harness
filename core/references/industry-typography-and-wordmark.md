# Industry, Typography & Wordmark (distilled)

Distilled and adapted from the ui-ux-pro-max basic skill (MIT licence;
attribution retained here) and re-expressed in this kit's vocabulary:
the reasoning patterns are kept, the datasets are not. In particular
its large palette dataset is **not** imported — palettes come from the
kit roll (`layout-and-diversity-matrix.md`, contrast-solved), and every
row below maps to a kit archetype (L1–L8), voice (7), and semantic
tokens. The machine-readable form of this reasoning is the catalogue:
`core/business-themes.json` (12 business themes — hue direction, voice
hints, density, component families) and `core/font-pairings.json` (21
open-licensed pairings mapped to the 7 voices), wired into
`scripts/roll-brief.mjs --business <id>`. Where this file and the roll
disagree, the roll wins; use this file to sanity-check a rolled tuple
against the industry, and override only with a written reason in
`design-brief.json`.

## 1. Industry → pattern / style / typography reasoning

The underlying reasoning: each industry has a dominant visitor anxiety,
and pattern, density, and type register should answer that anxiety
first. Trust-critical industries borrow institutional registers;
expressive industries may spend novelty; data industries must protect
legibility and tabular alignment above personality.

| Industry | Visitor anxiety | Pattern (kit) | Style register | Voice | Token notes |
|---|---|---|---|---|---|
| Fintech / banking | "Is my money safe?" | L8 app, L5 marketing | restrained, dense, tabular numerals | Swiss Precision / Industrial Technical | status = tint+border pairs; never solid status floods; `--primary` sparing |
| Healthcare | "Can I trust this with my body?" | L1/L5 | calm, spacious, large body text | Approachable Consumer / Editorial | success/info tints only; avoid alarm-red decoration (`--destructive` is for errors) |
| Legal / professional services | "Are they serious?" | L1/L6 | editorial, hairlines, numbered sections | Editorial Magazine | near-monochrome; accent as rule colour, not fill |
| SaaS (general) | "Will it save time / integrate?" | L5, hero stage | crisp product-led, proof early | Swiss Precision / Approachable | `--primary-subtle` bands for proof; one CTA colour |
| Devtool / infra | "Is it real, fast, mine to run?" | L8, L6 | mono metadata, terminal truth | Geist Precision (here only) / Industrial | dark scope acceptable; chart tokens for telemetry |
| E-commerce / retail | "Price, delivery, returns?" | L5/L3 | product-first, price-visible | Approachable Consumer | primary reserved for buy action; sale colour via warning/destructive tints, honestly |
| Local business / trades | "Near me? Available? Honest price?" | L4 | warm, concrete, phone-first | Warm Craft Serif / Approachable | warm palette families; big tap targets |
| Hospitality / food | "What does it feel like?" | L3 split, L7 banding | photographic, atmospheric | Warm Craft Serif / Editorial | atmosphere from imagery + `--glow`, text on flat tokens |
| Portfolio / studio | "Is their taste better than mine?" | L2/L4/L6 | typographic confidence, sparse | Expressive Modern / Editorial | near-monochrome + one accent; wordmark does the branding |
| Education | "Will I actually finish / pass?" | L5 | encouraging, structured, progress-visible | Approachable Consumer | success tint for progress; avoid gamified rainbow |
| Real estate | "Where, how much, what's hidden?" | L3/L5 | photographic + data-dense cards | Swiss Precision / Editorial | tabular prices; map/status colours from chart tokens |
| Beauty / fashion | "Does it flatter me?" | L2/L3 | editorial, oversized display, sparse UI | Editorial Magazine / Expressive | neutrals carry; primary almost absent |
| Fitness / sport | "Will it push me?" | L2/L7; F8 dark bold | high-contrast, condensed display | Expressive Modern / Industrial | dark scope + one energetic primary |
| Nonprofit / civic | "Where does money go?" | L1/L5 | transparent, report-like | Editorial / Approachable | info/success tints for impact data; sourced stats only |
| AI product | "Is it magic or vapour?" | L5/L8 | product-stage proof, restrained glow | Swiss / Geist (technical only) | no unrequested purple gradient (lint); glow = `--primary` at low alpha |

Adaptation flag: the source skill pairs industries with fixed palettes
and font stacks. Here those pairings are demoted to *register* guidance;
the actual palette is rolled/derived and contrast-solved inside the
business theme's hue direction, and fonts are drawn from
`core/font-pairings.json` inside the rolled voice (§3). A row above
never licences copying a named palette from any external dataset.

## 2. Chart-type guidance (summary)

Choose by the question, not by novelty. All series colours are
`var(--chart-1..5)`; axes/labels use `--muted-foreground`/`--border`.

| Question | Chart | Notes |
|---|---|---|
| Trend over time | line / area | area only for cumulative or volume; zero-baseline unless change is the story (then label the truncation) |
| Compare categories | horizontal bar | sort by value; vertical columns only for ≤7 short labels |
| Part of whole | stacked bar; donut only ≤4 slices | pie beyond 4 slices is unreadable; label values directly |
| Distribution | histogram / box | state bin width / quartile definition |
| Correlation | scatter | trend line only with stated fit; never imply causation in the caption |
| Funnel / conversion | stepped bars with % between steps | absolute counts beside percentages, always |
| KPI single number | stat tile + sparkline | source + period beside the number (`StatsBand` pattern) |
| Geographic | choropleth only with normalised rate | raw counts on maps mislead by population |

Rules: direct-label series instead of legends where space allows;
tabular numerals; tooltips keyboard-reachable; a data table or
`aria-describedby` summary for every chart; never 3D, never dual-axis
without a written reason, never rainbow categorical palettes.

## 3. Font pairing beyond the 7 voices

The registered pairings live in `core/font-pairings.json`: 21
display/body/mono triples, each mapped to one or more of the 7 voices
(`voicePairings`) and to the business themes it fits (`industries`),
all OFL-1.1 via Google Fonts with fallback stacks. `roll-brief.mjs`
draws the pairing inside the rolled voice — preferring pairings
registered for the `--business` industry — and records it in the brief
and history, so the same voice stops meaning the same fonts every
build. Add a pairing to the registry (with licence + fallbacks) rather
than inventing one in a brief.

The 7 voices are presets, not a ceiling. Pair by contrast of *role*,
harmony of *structure*:

- **One display personality, one workhorse.** Display face carries
  identity (headings, wordmark); body face carries reading. Two
  personalities fight; two workhorses bore.
- **Contrast axis:** serif display + sans body, or grotesque display +
  neutral sans body. Serif + serif and geometric + geometric both
  blur hierarchy (kit pairing rule).
- **Match x-height and aperture** roughly, or body text looks like a
  different product at small sizes. Check the pair at 14px and 64px.
- **Weight range is a feature:** variable fonts with opsz/optical
  sizing (Fraunces, Inter var) beat loading five static weights.
- **Mono is an accent** for data, labels, indices, timestamps — never
  paragraphs, never body copy "for style".
- **Numerals:** body/UI faces need tabular figures for prices, tables,
  timers; check `font-variant-numeric: tabular-nums` actually changes
  glyphs in the chosen face.
- **Script coverage first:** if the audience reads Devanagari, Arabic,
  CJK, etc., coverage decides the shortlist before aesthetics. A display
  face without the script means the wordmark and body split families.
- **Performance:** ≤2 families + mono, subset, `font-display: swap`,
  preload only the display weight used above the fold.

Open-licensed shortlist (SIL OFL unless noted; verify the licence file
in the repo you fetch from, every time):

| Role | Faces | Register |
|---|---|---|
| Display serif | Fraunces, Instrument Serif, Cormorant Garamond, Playfair Display, Newsreader | warm craft → editorial → fashion |
| Display grotesque | Space Grotesk, Bricolage Grotesque, Archivo (expanded widths), Syne | engineered → loud |
| Body sans | Inter, Manrope, DM Sans, Plus Jakarta Sans, IBM Plex Sans, Outfit, Public Sans | neutral → friendly → institutional |
| Mono | JetBrains Mono, IBM Plex Mono, Space Mono, Geist Mono | telemetry → spec-sheet → playful |
| Indic-capable body | Hind, Mukta, Noto Sans Devanagari, Baloo 2 (display) | pair Latin display with matching Devanagari body |

Faces under non-OFL terms (e.g. Fontshare-licensed display faces) are
deliberately not in the registry — check terms before shipping any
face, as with the wordmark workflow in §5.

## 4. Anti-patterns (industry/typography)

- Borrowing a trust register you have not earned (bank-like navy +
  serif for an unregulated money app) — register is a claim.
- Display face at body sizes, body face at display sizes; hierarchy by
  colour alone.
- Five families "for variety"; italic serif accent words in every
  heading (the current AI tell).
- Letterspaced uppercase paragraphs; centred body text beyond 2 lines.
- Chartjunk: 3D bars, exploded pies, gradient-filled areas with no
  cumulative meaning.
- Industry clichés applied unexamined: purple AI gradients, medical
  cross iconography, leaf-green "eco" washes without substance.

## 5. Wordmark-font selection (fontinlogo-style workflow, distilled)

Services in the fontinlogo family identify fonts from logo images.
Used well, that is a *research* step, not a licence and not proof.
Workflow:

1. **Identify candidates, label confidence.** Treat any match score as
   a lead, not a fact: similar grotesques are routinely confused, and
   many wordmarks are custom-lettered (no font exists). Record
   "identified / similar / custom, unknown" honestly in the brief.
2. **Check the licence before the look.** A matched commercial font
   (foundry EULA) may forbid logo use, web embedding, or modification
   without a specific licence tier. "Free download" sites are not a
   licence. If terms are unclear, the face is unusable — pick an
   open-licensed near-relative instead (§3 shortlist).
3. **Trademark trap:** using a font to set a wordmark is usually
   permitted by the font licence, but the *resulting mark* still needs
   trademark clearance; and copying a competitor's identified wordmark
   font + styling to look like them is passing-off territory. Identify
   to *differentiate* or to match your own existing brand — never to
   imitate another brand's identity.
4. **Set it like a wordmark, not a heading:** tune tracking (−0.02…
   −0.04em typical for grotesques), check at 16px favicon-adjacent size
   and at giant-footer size, test one-colour (token foreground) and
   reversed, and outline/freeze the final artwork so font updates
   cannot shift the logo.
5. **Ship open-licensed display faces only** in kit-built projects
   unless the client supplies their licensed font files + EULA. Record
   face, licence, and source URL in `design-brief.json`.

## 6. Catalogue registries (how this file is enforced)

- `core/business-themes.json` — 12 themes (salon, tea-cafe, florist,
  repair-service, restaurant, clothing-retail, clinic, gym, bakery,
  law-firm, real-estate, devtools-saas), each with surfaces, palette
  hue direction + avoid list + light/dark lean, voice hints, density,
  component families, imagery direction and copy register. A theme is
  a fit constraint on the roll, never a fixed design.
- `core/font-pairings.json` — the pairing registry described in §3.
- `scripts/roll-brief.mjs --business <id>` (aliases: tea, flower,
  repair, …) narrows archetype/voice/curated-palette pools and the
  bespoke hue range to the theme, infers the theme's primary surface
  when `--surface` is absent, draws the font pairing, and emits
  `businessTheme` + `themeDirection` + `fontPairing` into the brief.
  Anti-repetition excludes the legacy tuple and any recorded
  (palette, fontPairing) combo inside the diversity window.
- Record builds with `learn-from-feedback.mjs --record-build …
  --business <id> --font-pairing <id>` so the window can see them;
  pre-catalogue history entries without those fields remain valid.
