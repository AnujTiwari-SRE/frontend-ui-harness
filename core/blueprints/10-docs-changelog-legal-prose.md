# Blueprint 10: Documentation, Changelog & Legal Prose Shell

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "docs", "documentation", "changelog", "release notes", "blog post page", "privacy policy", "terms", "legal page", "help center article".
- One shell, three variants: Docs (3-column), Legal (ProseLayout), Changelog (date-railed list).
- Pairs with Baseline 00 (always), plus 14 (docs search palette), 23 (code snippets), 26 (theme).

## 2. Default Theme, Surface Ladder & Color Allocation
- Light Mode default for reading surfaces; dark inherits cleanly via the ladder. Canvas `--background`, side rails `--surface/40` zones separated by hairlines, code wells `--surface`.
- Active nav item: `text-primary font-medium bg-primary-subtle/60`; callouts use the tint pairs (Tip = info, Warning = warning) per Blueprint 21.
- Category pills on changelog entries use tint pairs (New = success, Improved = info, Fixed = neutral/warning by severity).

## 3. Typography, Hierarchy & Concentric Geometry
- Article H1: 30px display `font-semibold tracking-[-0.025em]`; lead paragraph `text-base text-muted-foreground`.
- Body copy: 16px `leading-[1.7] max-w-prose` — reading measure is capped at 65ch–72ch, always.
- In-article H2: `mt-10 mb-3 text-xl font-semibold border-b pb-2`; H3: `mt-6 mb-2 text-base font-semibold`. TOC items `text-xs` with the active one `text-primary`.
- Dates, versions, and "Last updated" are `tabular-nums`; version badges are mono pills.

## 4. Exact Layout Architecture & Spatial Rhythm
- Docs: `max-w-[90rem] mx-auto grid grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)_216px]` under a sticky SiteHeader with Cmd+K search.
- Left rail: sticky, `border-r py-6 px-4`, collapsible section tree. Center: `px-6 sm:px-10 py-10 max-w-3xl mx-auto w-full`. Right TOC: `hidden xl:block` sticky, `py-10 pr-6`, with a left hairline and an active-heading indicator bar.
- Legal: ProseLayout golden — eyebrow badge, H1, `tabular-nums` updated-date badge, sticky desktop TOC, `max-w-prose` column.
- Changelog: `md:grid-cols-[160px_minmax(0,1fr)]` rows — sticky date + semver badge left, categorized entries right.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Article header order: eyebrow category label → H1 → lead → meta row (updated date, reading time, copy-link button).
- Callouts: AlertSurface anatomy (Blueprint 21) with Tip/Warning variants inline in the prose flow.
- Code: CodePreviewCard (Blueprint 23) with tabbed variants (Bun | npm | pnpm) and CopyButton — never a bare `<pre>`.
- Tables inside prose: Blueprint 15 mini-table styling (surface header, hairline rows) inside an `overflow-x-auto` shell.
- Bottom: 2-column Prev/Next navigation cards (`rounded-xl border bg-card p-4`, direction micro-label + title).
- Changelog entry: semver pill + date, entry title 16px semibold, 1–2 line description, category pills row.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- TOC links smooth-scroll (disabled under reduced motion) and update the active heading via IntersectionObserver; heading anchor links appear on hover/focus.
- Cmd+K opens docs search (Blueprint 14) with page results grouped by section.
- Copy-link buttons swap to a Check for 1500ms; code copy follows Blueprint 23.
- Focus order respects the reading flow: header → nav → article → TOC; skip-to-content link is the first focusable element.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: a real article with at least 3 sections, one callout, one tabbed code block, and one table.
- Loading: article skeleton (title bar + paragraph blocks) at prose width; rails render immediately.
- Empty: a section with no pages shows an icon disc + "Nothing here yet" + "Back to overview" link card.
- Error: a missing page renders the branded NotFoundState (404) inside the docs shell, keeping nav and search usable.
- Mobile: rails collapse (left tree into a Sheet via a "Browse docs" button; TOC hidden), article goes full width with `px-4`, code blocks scroll internally.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER full-bleed 1200px prose lines → ALWAYS the 65ch–72ch measure.
- NEVER unstyled code blocks without copy → ALWAYS Blueprint 23 cards.
- NEVER images without radius + border framing → ALWAYS `rounded-xl border` media wells.
- NEVER a changelog as one undated blob → ALWAYS date rail + semver + category pills.
- NEVER legal pages without an updated date → ALWAYS the `tabular-nums` badge.
- Verified by: lint-ui PASS; verify.mjs contrast PASS in both themes, CLS ≤ 0.1 with the sticky rails.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
- Cross-check: every color in the built surface resolves to a ladder or tint token; every number renders in tabular figures.
- Cross-check: every overlay on the surface opens, closes with Escape, and restores focus to its trigger.
