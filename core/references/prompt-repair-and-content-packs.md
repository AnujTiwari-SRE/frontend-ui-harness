# Prompt Repair & Content Packs (v18)

The kit's core promise: **very good design even from a bad prompt.** The v17
bad-prompt audit ("make website for my shop" / "dashboard" / "landing page
for my app its very good pls make modern") showed the failure precisely: all
three builds passed lint/verify, and all three were generic invented
businesses with fabricated prices, ratings and stats. The kit defaulted the
*skin* completely and the *substance* not at all — it repaired the skin,
never the brief.

This reference is the fix. It defines **Stage 0.5 — Prompt Repair** (between
Stage 0 memory hydration and Stage 1 classification), the **facts ledger**,
the **honesty gate** that resolves the grounding contradiction, the
**content packs** (`core/content-packs/`), and the **surface-constrained
roll pools** (`scripts/roll-brief.mjs --surface`).

> Registration note: `core/AGENTS.md` stage registration and the
> lint/verify enforcement of §4 are wiring-phase work. The skills
> (ui-hydrate, ui-architect) already carry the Stage 0.5 instructions; this
> file is the canonical detail they point at.

---

## 1. Stage 0.5 — Prompt Repair (mandatory, before Stage 1)

A vague prompt is not a stop condition and not a licence to invent a
business. It is an underspecified brief, and repairing it is the system's
job. Four steps, in order:

### 1.1 Score completeness against the brief axes

Score each axis `known` (stated or in project files/memory), `inferable`
(one obvious reading), or `missing`:

| Axis | Question it answers |
|---|---|
| Surface | What kind of thing is this? (landing / workspace / commerce / local-business / portfolio / devtools / editorial / dashboard) |
| Audience | Who is it for, concretely? |
| Primary action | The one thing a visitor/user should do |
| Offer | What is being sold/provided, in what units? |
| Trust | Why should anyone believe it? What proof exists? |
| Content facts | Names, prices, items, numbers, contact details actually supplied |
| Brand | Name, colours, type, personality words actually supplied |

The score is recorded in `design-brief.json` as `promptScore`
(`{ "surface": "known", "audience": "missing", ... }`). It is diagnostic,
never a gate: a prompt with every axis missing still builds — it just
builds from recorded assumptions (§2) instead of silent invention.

### 1.2 Silently expand into a full brief

Classify domain + surface, then expand — without asking — everything that
is reversible or has a strong domain default:

- **Audience** from the domain (a bakery's audience is neighbours within
  walking distance, not "food lovers everywhere").
- **Primary action** from the surface class (local-business → call / visit /
  order; SaaS landing → start trial; workspace → complete the core task).
- **Trust signals** that don't require fabrication (§4.3): process,
  mechanism, guarantees-to-confirm, specifics of craft.
- **Section list** from the matching content pack (§3) — a recipe, not a
  blank page.
- **Personality** as 2–3 named adjectives that constrain voice/palette
  (e.g. "warm, unhurried, neighbourhood" — which is also why the roll is
  surface-constrained, §5).

Expansion writes the brief *before* code. Build against the brief, verify
against the brief. Every expanded fact that is not `known` enters the facts
ledger (§2).

### 1.3 Ask ≤3 choice-based questions — only where the answer changes IA, offer, or trust

Ask **only** when all three hold: (a) the axis is `missing`, (b) different
answers produce a materially different information architecture, offer, or
trust strategy, and (c) no domain default is clearly right. Never ask about
reversible skin decisions (palette, radius, exact section order) — the roll
and the defaults own those; beginners pick better than they describe, and
every question taxes the build.

Format rules, all mandatory:

- **Choice-based:** 2–4 named options, never an open "what do you want?".
- **Preselected default:** one option is marked as the default ("I'll go
  with X unless you say otherwise").
- **Skip = default:** skipping, "you choose", or no answer proceeds with the
  default and records it as an assumption. Skipping is a first-class path,
  not a failure.
- **≤3 total**, asked together in one message, never drip-fed.
- In autonomous/non-interactive runs, ask nothing: take every default,
  record every assumption, disclose in the report (§2.2).

Examples of ask-worthy: "Is this shop for walk-in customers, online orders,
or both? (default: both, visit-first)"; "Should the dashboard's home be a
task queue or an overview? (default: task queue)". Examples of never-ask:
colour scheme, font, "modern or classic?", section order.

### 1.4 Classify the surface for the roll

Stage 0.5 ends by naming the **surface class** (§5) and the content pack
(§3). ui-architect then rolls with `roll-brief.mjs --surface <class>` —
never an unconstrained roll for a classified surface, and never a
hand-picked tuple. Homepage-Preservation Mode still bypasses the roll
(`--preserve`) exactly as before.

---

## 2. The facts ledger

### 2.1 Schema (in `design-brief.json`)

```jsonc
{
  "surface": "local-business",            // surface class, §5
  "contentPack": "local-business-shop",   // core/content-packs/<name>.md
  "audience": "Neighbours within walking distance; weekend families",
  "primaryAction": "Call to order / visit",
  "sections": ["hero", "menu-highlights", "story", "visit", "faq"],
  "personality": ["warm", "unhurried", "neighbourhood"],
  "promptScore": { "surface": "inferable", "audience": "missing",
                   "primaryAction": "missing", "offer": "inferable",
                   "trust": "missing", "contentFacts": "missing",
                   "brand": "missing" },
  "factsLedger": {
    "known":    ["User runs a shop (prompt: \"make website for my shop\")"],
    "inferred": ["Audience is local walk-in customers (domain default)"]
  },
  "assumed": [
    { "id": "a1", "field": "business.name", "value": "Sample Bakery",
      "source": "content-pack:local-business-shop", "category": "identity",
      "rendered": true, "replaceWith": "the real shop name" },
    { "id": "a2", "field": "menu.prices", "value": "8 items, ₹40–₹320",
      "source": "content-pack:local-business-shop", "category": "price",
      "rendered": true, "replaceWith": "the real menu and prices" }
  ],
  "questions": [
    { "axis": "primaryAction", "asked": true, "answer": "skipped",
      "defaultTaken": "visit-first, call to order" }
  ]
  // ...plus the existing roll fields (layoutArchetype, palette, ...)
}
```

Rules:

- `assumed[]` holds **every** fact the build presents that the user did not
  supply: names, prices, items, numbers, hours, contact details, people.
  If it renders and it isn't `known`, it is in `assumed[]`. No exceptions
  for "obviously placeholder" content — obviousness is not machine-checkable.
- `id` is short and stable within the build (`a1`, `a2`, …). It is the join
  key for the DOM marker (§4.2).
- `category` ∈ `identity | offer | price | stat | testimonial | logo |
  award | rating | contact | hours | person | other`. The honesty gate
  treats the proof categories specially (§4.1).
- `source` says where the assumption came from: a content pack, a domain
  default, or a skipped question's default.
- `replaceWith` tells the user exactly what real input retires the
  assumption. This is what makes the handoff actionable.

### 2.2 Disclosure in the build report

Every build report ends with an **Assumed content** section listing each
`assumed[]` entry in plain language ("Prices are sample data — send the real
menu and I'll swap it in"), plus any skipped-question defaults. A build
that assumed nothing says so in one line. Disclosure is part of done, not a
courtesy: the audit failure was not that content was invented, it was that
invention was silent and indistinguishable from fact.

---

## 3. Content packs (`core/content-packs/`)

Design had complete defaults; content had none, so the model filled the
vacuum with the statistical centre (invented business, fake stats, three
icon cards). Content packs are the content-side defaults: per surface
class, a section recipe, copy patterns, realistic sample-data *shapes*
(fields + value ranges + length stress), and proof that needs no
fabrication.

| Pack | Surface class(es) | File |
|---|---|---|
| Local business / shop | `local-business` | `core/content-packs/local-business-shop.md` |
| SaaS landing | `landing` | `core/content-packs/saas-landing.md` |
| Dashboard / workspace | `dashboard`, `workspace` | `core/content-packs/dashboard-workspace.md` |
| Portfolio | `portfolio` | `core/content-packs/portfolio.md` |
| Commerce catalog | `commerce` | `core/content-packs/commerce-catalog.md` |

(`devtools` uses the SaaS-landing pack with its devtools notes;
`editorial` uses the portfolio pack's long-form sections. Dedicated packs
can be added without changing this contract.)

Pack rules:

- Sample data is **shaped like real data** (long names, uneven lengths,
  mixed states, plausible ranges) so layout problems surface now — but it
  is *labelled* sample (§4.2), never dressed as fact.
- Copy patterns are **frames with slots** ("[Outcome] for [audience],
  without [pain]"), filled from the brief — not finished generic copy to
  paste. A pack sentence that could ship unchanged for any business is a
  bug in the pack.
- Every pack states its **never-invent list** for that domain.

---

## 4. The honesty gate — resolving the grounding contradiction

The old rules contradicted themselves: grounding said "real copy, nothing
fabricated" while blueprint anatomy demanded proof stats, 9+ products with
ratings, metric callouts. From a bad prompt the agent *had* to fabricate or
go bland, and fabrication won. Resolution, now explicit:

### 4.1 The rule

- **Assumed/sample content is allowed** when it is (a) recorded in the
  facts ledger (`assumed[]`) **and** (b) badged in the rendered UI (§4.2).
- **Invented proof presented as real is banned.** Testimonials, client
  logos, awards, statistics, ratings/review counts, prices, and contact
  details/hours must never render as if they were facts about a real
  business. They may render only as badged sample content (§4.2), or the
  section is omitted / replaced with non-fabricated proof (§4.3).
- Known facts from the user render unbadged. Inferred framing (audience,
  section order, personality) needs no badge — it is design judgment, and
  it is in the ledger.
- Removing the badge is the user's launch action, done when real content
  replaces the sample — the agent removes badge + ledger entry together,
  never the badge alone.

### 4.2 The marker convention (exact, machine-checkable)

This is the contract the lint/verify gates enforce. It is deliberately
boring:

1. **Region marker:** the outermost element rendering assumed content
   carries `data-assumed="<ids>"` where `<ids>` is a space-separated list
   of `assumed[].id` values from `design-brief.json`
   (e.g. `data-assumed="a2 a3"`). One marker per section/region, not per
   item — a menu grid is one region; each product card is not.
2. **Visible badge:** inside that region (or as its immediate preceding
   sibling) there is exactly one element carrying `data-assumed-badge`
   whose visible text is **`Sample content — replace before launch`**
   (short form `Sample` is allowed only where space forces it, e.g. a
   table caption or card corner; the full text must still be the
   element's `aria-label` or `title`). The badge is styled with semantic
   tokens (muted/subtle surface, never `--primary`), small, and impossible
   to mistake for content.
3. **Ledger cross-reference:** every id in any `data-assumed` attribute
   exists in `design-brief.json` `assumed[]`; every `assumed[]` entry with
   `"rendered": true` appears in at least one `data-assumed` attribute.
   Orphans in either direction fail the gate.
4. **Proof-category scan:** rendered testimonials, logo walls, stat
   figures, star ratings/review counts, prices, phone/email/address, and
   opening hours that appear **outside** a `[data-assumed]` region are
   presumed real and must be traceable to `factsLedger.known`; otherwise
   the gate fails. (Heuristic patterns for the scan are the gates
   builder's implementation choice; the *contract* is this paragraph.)
5. The attribute is framework-neutral HTML. In React it is written
   `data-assumed="a2"` / `data-assumed-badge` as-is. It ships to production
   only while the content is still sample — which is the point: an
   unbadged launch with sample prices is the failure this prevents.

Worked example:

```html
<section data-assumed="a2 a3" aria-label="Menu highlights">
  <p data-assumed-badge class="...">Sample content — replace before launch</p>
  <!-- menu items with sample prices -->
</section>
```

### 4.3 Proof without fabrication

When real proof doesn't exist yet, prove with things that are true by
construction:

- **Mechanism demo:** show the thing working (live preview, interactive
  widget, before/after of the process) instead of claiming outcomes.
- **Process:** how it works, step by step, with specifics — specifics read
  as credibility without inventing results.
- **Guarantees framed as placeholders:** "Free first consultation" /
  "No-fix-no-fee" style commitments the user can confirm or delete —
  recorded in `assumed[]` as `category: "offer"`, badged until confirmed.
- **Craft specifics:** materials, tools, constraints, timelines the domain
  pack supplies as *typical* — badged if presented as this business's facts.
- **Empty proof slot:** an honest "Reviews coming soon" / omitted section
  beats a fake five-star wall every time.

---

## 5. Surface-constrained roll pools

`scripts/roll-brief.mjs --surface <class>` narrows the draw to tuples that
fit the surface. Variety **within** fit is the point: the exclusion window,
`--variants`, `--seed`, `--override --reason`, and `--preserve` behave
exactly as before; only the pools change. No `--surface` = pre-v18
unrestricted pools (back-compat for unclassified work).

| Class | Archetypes | Voices | Palette polarity | Notes |
|---|---|---|---|---|
| `workspace` | L8 | Swiss Precision, Industrial Technical, Approachable Consumer | both | Tier-0-compatible only; L8 is the only workspace archetype |
| `dashboard` | L8 | Swiss Precision, Industrial Technical, Approachable Consumer | both | Same discipline as workspace |
| `landing` | L1, L2, L5 | all except Geist Precision | both | Masthead+stage / monumental / bento family |
| `commerce` | L1, L3, L5 | Warm Craft Serif, Approachable Consumer, Editorial Magazine, Expressive Modern | light-leaning¹ | Warm human register; no Geist, no spec-sheet voices |
| `local-business` | L1, L3, L4 | Warm Craft Serif, Approachable Consumer, Editorial Magazine | light-leaning¹ | L4 identity rail is the local workhorse |
| `portfolio` | L2, L3, L4, L6 | Editorial Magazine, Expressive Modern, Warm Craft Serif, Swiss Precision | both | Identity-led |
| `devtools` | L1, L5, L6, L8 | Geist Precision, Swiss Precision, Industrial Technical | dark-leaning² | The **only** Geist surface (voice + geist palettes) |
| `editorial` | L1, L4, L6 | Editorial Magazine, Warm Craft Serif, Swiss Precision | light-leaning¹ | Print register |

¹ Curated pool restricted to light palettes; bespoke polarity 75% light.
² Bespoke polarity 65% dark; curated pool unrestricted.
Geist palettes (`geist-void`, `geist-porcelain`) are banned outside
`devtools`, matching the voice rule: Geist is a developer/technical-SaaS
register chosen deliberately, never a bakery default. Aliases (`shop`,
`store`, `marketing`, `homepage`, `dev-tools`, `technical-saas`, `blog`,
`docs`, `restaurant`, `profile`, …) resolve to the canonical class; the
output records the canonical name in `surface`.

**Bespoke primary (v18):** bespoke rolls emit a `primary` block with
lightness solved per hue so `--primary` carries the white
`--primary-foreground` at ≥4.5:1 in both modes (the old fixed dark
`oklch(0.7 0.13 H)` measured ~2.4–2.6:1 — a button-contrast failure).
Use the emitted `primary.light` / `primary.dark` verbatim. This supersedes
the fixed-lightness line in the matrix's seed-hue derivation (matrix
updated to match in v18 wiring).

---

## 6. Worked example — "make website for my shop"

1. **Score:** surface inferable (local-business or commerce — ambiguous),
   everything else missing.
2. **Questions (1 of ≤3):** "Walk-in customers, online orders, or both?
   Default: both, visit-first." Skipped → default recorded.
3. **Expand:** audience = neighbours; primary action = call/visit; sections
   from `local-business-shop` pack; personality warm/unhurried/neighbourhood.
4. **Roll:** `--surface local-business` → L4 + warm palette + Warm Craft
   Serif (say). Geist and L2-monumental were never in the pool.
5. **Build:** sample name/menu/prices/hours from the pack, each region
   `data-assumed` + badged, each fact in `assumed[]` with `replaceWith`.
6. **Report:** design summary + "Assumed content" list naming exactly what
   to send to make it real.

The result looks designed *and* is honest about what it doesn't know. That
combination — not either half alone — is the v18 bar.

---

## 7. Intake & copy discipline (v19 — ai-design-skills Part A, adapted)

> Attribution: adapted from elayadesign/ai-design-skills (MIT) — its
> intake/copy discipline ("Part A" in the v19 merge plan). Rewritten into
> Stage 0.5 terms; nothing here overrides the facts ledger or honesty
> gate — it makes the *known/inferred* content sharper, never more
> invented.

Stage 0.5 expansion (§1.2) gains four intake questions the agent answers
from the prompt/pack/defaults before writing copy — recorded in the brief
alongside audience/primaryAction, asked of the user only if they pass the
§1.3 test (changes IA/offer/trust, no clear default, inside the ≤3):

1. **Offer in one sentence.** What exactly, for whom, in what unit, at
   what commitment ("sourdough loaves, walk-in, ₹-priced per loaf" — price
   itself still ledgered if unsupplied). If the offer can't be said in
   one sentence, the hero can't either; narrow it, don't blur it.
2. **Audience's current alternative.** What they do today instead
   (the shop across the road, a spreadsheet, nothing). Copy positions
   against the alternative, not against competitors in general.
3. **Top objections.** The 2–3 reasons this audience hesitates (price,
   trust, effort, switching cost). Each objection gets a section or a
   line that answers it — placed *before* the ask it blocks, not in a
   footer FAQ nobody reaches.
4. **Proof placement.** What proof exists (known) or can be shown without
   fabrication (§4.3), and where it sits relative to the primary action:
   proof adjacent to the claim it supports and again near the closing
   CTA; never one proof wall dumped mid-page. Assumed proof stays
   badged wherever it sits.

Copy rules that follow from the intake (apply to pack frames when filling
slots; a violation is a copy defect, same class as placeholder slop):

- **One offer, one action per surface.** One primary action (the 2%
  `--primary` moment); secondary actions are visibly secondary. A hero
  asking for trial + demo + newsletter + call has no primary action.
- **Specific beats superlative.** Concrete nouns, units, timeframes,
  constraints ("baked at 5am, sold by noon") over "best quality, amazing
  experience". Every adjective must be earnable from the ledger:
  known → keep, inferred framing → keep, assumed fact → badge or cut.
- **Headline = outcome + audience or mechanism**, from the pack frame,
  filled with this business's specifics. A headline that fits any
  business in the category unchanged is a bug (same rule as pack copy,
  §3).
- **Objection copy is plain.** Name the hesitation and answer it in the
  user's words ("No subscription — pay per loaf"), never marketing
  deflection. Guarantees framed as placeholders stay `assumed[]`
  `category: "offer"` until confirmed (§4.3).
- **CTA labels name the action + object** ("Call to order", "Start
  free trial") — never "Submit"/"Click here"/"Learn more" as the primary.
- **Numbers obey the honesty gate** exactly as before: grounded in
  `factsLedger.known` or badged sample. Specificity never licences
  inventing a number to sound specific.

**Deliberately omitted — ai-design-skills Part B (visual-system rules).**
That source's fixed visual prescriptions (its own palette/type/layout
system) were **not** merged: they conflict with the harness's core
diversity machinery — surface-constrained roll pools (§5), L1–L8
archetypes, 7 typographic voices, OKLCH token system, 90/8/2 budget and
the sameness gate. One fixed visual system would reintroduce exactly the
same-look-every-time failure v16–v18 were built to kill. Where Part B and
the kit agree (hierarchy, restraint, consistency), the kit already says
it in `core/DESIGN.md` + craft-precision reference, which remain
canonical. Intake/copy discipline (Part A) is system-agnostic, so it
merged; visual rules did not.

## 8. Prompt enhancement structure (v19 — enhance-prompt, adapted)

> Attribution: adapted from google-labs-code/stitch-skills
> `enhance-prompt` (Apache-2.0) — its keyword/context-injection structure
> for turning a vague UI prompt into a complete one. Standalone and
> harness-optimised: no Stitch MCP, no Google account; the output feeds
> Stage 0.5/Stage 1 instead of an external generator.

Enhancement is what §1.2 silent expansion *produces*: before the brief is
written, the raw prompt is rewritten internally into a structured brief
prompt with these slots, in this order. Missing slots are filled from
surface class + content pack + roll/reference direction; every filled
slot that asserts a fact enters the facts ledger (§2) — enhancement
structures the prompt, it never launders invention into fact.

```
SURFACE: <surface class> · <page/route> · <viewport priority>
AUDIENCE + OFFER: <who> · <one-sentence offer> · <current alternative>
PRIMARY ACTION: <the one action> (secondary: <…>)
SECTIONS: <ordered section roles from pack / reference brief>
CONTENT: known: <…> · assumed (ledgered+badged): <…> · never-invent: <pack list>
DIRECTION: archetype <L1-L8> · palette <rolled/reference, contrast-solved>
           · voice <…> · density <…> · motion tier <0|1|2>
KEYWORDS: <3-6 concrete domain nouns/verbs from the business — the copy
           and imagery must use these, not category generics>
CONSTRAINTS: tokens only · Lucide only · 5 states · honesty gate ·
             <surface-specific: e.g. L8-only workspace, no Geist off devtools>
NOT THIS: <explicit exclusions — purple/violet unless asked, copied
           reference content, fabricated proof, …>
```

Rules:

- **Keyword injection is domain truth, not decoration.** Keywords come
  from the user's words and the pack's domain vocabulary ("sourdough,
  levain, walk-in, pre-order") and are then *required* in headlines,
  section copy and asset direction. Generic keywords ("modern, sleek,
  innovative") are banned — they are how every build converges.
- **Context injection is the ledger, verbatim.** Known facts are injected
  as constraints ("prices: user-supplied, use exactly"), assumed facts as
  labelled sample ("menu: sample, badged, replaceWith real menu"). The
  builder never has to guess which is which.
- **Direction slots are filled by machinery, not taste**: roll
  (`roll-brief.mjs --surface`) or reference mode
  (`reference-mode-and-design-extraction.md`), recorded with `source`.
  Enhancement never hand-picks a tuple.
- The enhanced prompt is an internal artefact: save it in
  `design-brief.json` as `enhancedPrompt` (string) so verify/report can
  show what was actually built against, and disclose assumed slots in the
  report (§2.2). The user is shown the plain-language summary, not the
  slot dump, unless they ask.
- Reference mode composes: `DIRECTION` comes from `reference-brief.json`,
  `CONTENT` from the user's business — the two never swap sources.
