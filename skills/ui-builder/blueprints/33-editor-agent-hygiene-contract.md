# Blueprint 33: Editor/Agent-Friendly Hygiene Contract

> **Contract slot (beside the router cap):** always-on hygiene for every build. 33 is NOT counted in the 1–3 component blueprints, never displaces a component slot, and its Section 8 is audited like every active blueprint. Plan line: `Active Blueprints: 00 + <page> + <components> · Contracts: 33, 36`.

## 1. Scope & Auto-Trigger Conditions
- Always-on: every screen, component, and refactor, on every stack. It is hygiene, not a design choice, so it needs no trigger phrase and no brief flag to apply.
- Editor-agnostic by design. Visual editors (Onlook and similar) are local-first, bring-your-own-agent tools that edit the repo directly; there is no source-tagging plugin to protect and no `data-oid`-style mechanism to preserve. This contract makes the code safe for a human, a visual editor, and the next agent turn — whoever edits next.
- React/Next/TanStack stacks get the full contract. HTML/Vue/Svelte/Astro stacks degrade explicitly: static classes, semantic wrappers, and token paths still apply; JSX-specific rules are noted as not-applicable in the build report, never silently skipped.
- Pairs with Baseline 00 (always) and Contract 36 (the generated digest that carries this contract into follow-up turns).

## 2. Default Theme, Surface Ladder & Color Allocation
- Tokens ONLY, per Baseline 00: no raw hex/rgb/hsl, no raw palette classes, no invented color names. Palette selection is the v18 behaviour (curated presets + bespoke seed-hue) and is untouched by this contract — hygiene never re-rolls or re-picks a palette.
- Token file paths are per starter, never invented: stack 02 = `src/tokens.css` + `src/index.css`; stack 03 = `app/tokens.css` + `app/globals.css`; stack 11 = verify the token path in the scaffold before writing; kit canonical = `core/tokens.css`. A path like `src/styles/globals.css` matches no starter and is banned.
- Dark mode is the `.dark` token remap in the same token file. An editor or agent changing a color changes the token value once, in both themes — never a one-off class on one element.

## 3. Typography, Hierarchy & Concentric Geometry
- Type comes from the brief's pairing + fluid tokens only; hygiene adds no fonts and no sizes.
- Semantic hierarchy is literal in the markup: one `h1` per page, section titles `h2`, card titles `h3` — an editor outline view and a screen reader must read the same structure.
- Geometry values (radius, spacing) are token/utility literals an editor can select and change; no computed pixel values buried in JS style objects.

## 4. Exact Layout Architecture & Spatial Rhythm
- Semantic section wrappers: page composition is `header` / `nav` / `main` / `section` / `footer` landmarks, each section a named component with a stable, human-readable name (`PricingSection`, not `Section2`).
- Edit boundary: page composition is editable by humans and visual editors; catalogue/library component internals are not. To change a catalogue component's look on one page, compose or wrap it — never fork-edit library source to fix a page.
- One component per file, named exports matching the file, props typed. Structure must be findable by filename search alone; no barrel-file-only components, no anonymous default-exported page sections.
- Markers survive edits: `data-component` on the section/component root, `data-assumed` + badge on assumed content, and facts-ledger status are part of the contract. A visual edit that strips a marker or badge is a regression, not a cleanup.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Static classes only: every Tailwind class string is a complete literal in source. `cn()` is allowed with complete literal strings and boolean conditions; variant maps hold full literal class strings per variant.
- Banned: dynamic interpolation that builds class names at runtime — `` `bg-${color}-500` ``, `` `p-${size}` ``, string concatenation of class fragments. Tailwind cannot see them, editors cannot select them, and the checker cannot verify them. Values that vary by data go through a literal variant map or a CSS variable set from a token.
- Inline `style` is for token-valued CSS variables only (e.g. `style={{ "--accent": "var(--chart-1)" }}`), never raw colors, spacing, or layout.
- Generated files are never hand-edited: catalogue JSON, generated `AI_RULES.md` (Contract 36), and generated agent rule copies are regenerated from their source. A hand edit to a generated file is drift by definition.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Interactive elements are real `button` / `a` / form controls with visible labels — never clickable `div`s an editor or keyboard cannot reach.
- Focus-visible rings come from `--ring`; hygiene never removes an outline for looks.
- Motion hooks stay declarative (classes, `data-*` state attributes) so an editor inspecting a resting page sees final states, not mid-animation inline styles. GSAP work follows Blueprint 34's revert law.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live/loading/empty/error/sparse states are separate named components or explicit branches an editor can preview — not one component with five hidden conditional mazes.
- Responsive behaviour is utility-literal (`sm:` / `md:` / `lg:` prefixes in source), so breakpoint edits are selectable; no JS width checks deciding layout.
- Tap targets ≥ 40px and safe-area padding are literal classes, auditable in source.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER dynamic Tailwind class interpolation → ALWAYS complete literal class strings or literal variant maps.
- NEVER editing catalogue/library internals to fix one page → ALWAYS compose/wrap at the page level.
- NEVER stripping `data-component` markers, `data-assumed` regions, or badges during a visual/agent edit → ALWAYS preserve and re-verify after any editor round-trip.
- NEVER an invented token path or raw color value → ALWAYS the starter's real token file and token names.
- NEVER hand-editing generated files → ALWAYS regenerate from source (brief, tokens, catalogue build).
- Verified by: lint-ui token rules; the v20.5 static checker where wired (dynamic-class rule). Where the checker is not yet wired in a given install, the Section 8 audit is manual and the build report must label it as such — never claim a gate ran that did not.
- Delivery check: rename nothing, move nothing — open the page file and confirm every section is findable by component name and every class string is a complete literal.
- Delivery check: switch the theme and repeat the primary flow; every rule in this contract must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; semantic wrappers must give a sane focus order with no mouse-exclusive action.
