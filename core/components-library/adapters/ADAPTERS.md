# Framework adapters — quota set

Ten representative section components, converted from their React
originals/patterns in `../sections/` to Vue 3, Svelte 5 and Astro
(30 adapter files). This is a **quota set proving convertibility across
the quota families** (announcement, stats, faq, footer, hero, pricing,
cta, testimonials, gallery, comparison) — not a claim that the whole
library exists in every framework. `catalogue.json` marks
`frameworks.vue/svelte/astro` true only for these ten components and
their adapter files. Browse coverage visually in
`examples/catalogue-gallery/` (filter by picker stack).

## Coverage (honest, per component × framework)

| Component | Family | React original / pattern | Vue | Svelte | Astro (native) |
|---|---|---|---|---|---|
| AnnouncementBar | announcement | `../sections/AnnouncementBar.tsx` | `AnnouncementBar.vue` | `AnnouncementBar.svelte` | `AnnouncementBar.astro` |
| StatsBand | stats | `../sections/StatsBand.tsx` | `StatsBand.vue` | `StatsBand.svelte` | `StatsBand.astro` |
| FaqAccordionSection | faq | `../sections/FaqAccordionSection.tsx` | `FaqAccordionSection.vue` | `FaqAccordionSection.svelte` | `FaqAccordionSection.astro` |
| LegalGridFooter | footer | `../sections/LegalGridFooter.tsx` | `LegalGridFooter.vue` | `LegalGridFooter.svelte` | `LegalGridFooter.astro` |
| HeroSection | hero | `../sections/HeroCenteredStatement.tsx` pattern | `HeroSection.vue` | `HeroSection.svelte` | `HeroSection.astro` |
| PricingToggleSection | pricing | `../sections/PricingToggleSection.tsx` | `PricingToggleSection.vue` | `PricingToggleSection.svelte` | `PricingToggleSection.astro` |
| CtaBandSection | cta | `../sections/CtaBand.tsx` pattern | `CtaBandSection.vue` | `CtaBandSection.svelte` | `CtaBandSection.astro` |
| TestimonialsWallSection | testimonials | `../sections/TestimonialWall.tsx` pattern | `TestimonialsWallSection.vue` | `TestimonialsWallSection.svelte` | `TestimonialsWallSection.astro` |
| GalleryGridSection | gallery | `../sections/GalleryGrid.tsx` pattern | `GalleryGridSection.vue` | `GalleryGridSection.svelte` | `GalleryGridSection.astro` |
| ComparisonTableSection | comparison | `../sections/ComparisonTable.tsx` pattern | `ComparisonTableSection.vue` | `ComparisonTableSection.svelte` | `ComparisonTableSection.astro` |

Everything outside this table is React (+ Next.js) and, per family, a
vanilla HTML/CSS/JS twin in `../vanilla/` — unless you use the Astro
React-island route below.

## Per-stack routes (picker stacks)

Every picker framework is supported, but by different routes — this is
the honest availability per stack:

| Picker stack | Route | Availability |
|---|---|---|
| HTML/CSS/JS | Vanilla ports in `../vanilla/` (one twin per family) | Family-level twins, live-previewed in the catalogue gallery; not 1:1 with every React component |
| React+Tailwind | Real imports of the `.tsx` originals | The full library. **This is also the picker default when no stack is specified** |
| Next.js | Real imports of the React originals (no separate adapter) | Full library; see Next.js note below |
| Vue | Native ports in this folder (`.vue`) | Quota set only: the 10 components above |
| Svelte | Native ports in this folder (`.svelte`, Svelte 5 runes) | Quota set only: the 10 components above |
| Astro | **Two routes**: native `.astro` ports (quota set, this folder) **and** React islands embedding any React catalogue component | Native = 10 components; islands = the full React library (see below) |

## Astro: React-island route + native components

Astro is the one stack that can reach the whole library without a port,
because it can hydrate React components as islands:

```astro
---
import PricingToggleSection from "../components-library/sections/PricingToggleSection.tsx";
import StatsBand from "../components-library/adapters/StatsBand.astro";
---
<!-- Native .astro adapter: server-rendered, zero JS -->
<StatsBand heading="Key figures" stats={[...]} />
<!-- React catalogue component as an island -->
<PricingToggleSection client:load heading="Pricing" tiers={[...]} />
```

- Host project needs `npx astro add react` (`@astrojs/react` +
  react/react-dom), `core/tokens.css` imported once, and the Tailwind
  semantic mapping so token classes resolve in both routes. React
  catalogue components may also import kit helpers (`lib/utils` `cn`,
  `motion`, `lucide-react`) — keep those installed/aliased.
- Directive choice: `client:load` for interactive above-the-fold,
  `client:visible` below the fold, `client:idle` for low priority.
  Static React sections need **no directive** — Astro server-renders
  them with zero JS shipped.
- Prefer the native `.astro` adapter when one exists (zero framework
  JS; interactive ones use a small inline `<script>` with `data-`
  hooks); use islands for everything outside the quota set.
- Proof file: `examples/catalogue-gallery/astro-island-proof.astro`
  shows both routes on one page. **It is not toolchain-build-verified**
  — no Astro toolchain was run against it in the kit repo; treat it as
  a reference to verify in your stack (import paths assume the kit
  layout; adjust to your project).

## Next.js

Next.js uses the React originals **directly** — there is no separate
Next adapter. Components with hooks/state (`useState`, `useEffect`,
motion) need `"use client"` at the top when used in the App Router;
pure presentational sections (footers, grids) can stay Server
Components. `catalogue.json` therefore marks `frameworks.next: true`
for every `.tsx` entry.

## Standalone importability

Adapter files have **no missing local dependencies**: each imports only
its framework (`vue`, `svelte` types) and the Lucide equivalent
(`lucide-vue-next` / `lucide-svelte`) where it uses icons. Astro
adapters import nothing and use text glyphs instead of an icon package
(install `@lucide/astro` in a real project if you want icon
components). Every adapter still requires the kit's `core/tokens.css`
plus the Tailwind semantic mapping in the target project — semantic
classes (`bg-card`, `text-muted-foreground`, `ring-ring`, …) and CSS
vars (`var(--container-content)`, `var(--duration-fast)`, …) travel
unchanged, and no raw colour appears in any adapter.

## Conversion rules (what was actually done)

1. **Tokens travel unchanged** (see above).
2. **Props keep their names and types.** React prop types become
   `defineProps` (Vue), a typed `$props()` destructure (Svelte 5), or
   an `interface Props` in frontmatter (Astro). `assumed` and the
   visible `data-assumed-badge` survive every conversion — the honesty
   gate is framework-independent.
3. **State maps to the native primitive.** `useState` → `ref` (Vue) /
   `$state` (Svelte). Astro has no client state, so interactive
   adapters (announcement dismiss, FAQ toggle, pricing period) use a
   small inline `<script>` with `data-` hooks instead of an island —
   zero framework JS shipped. The Astro pricing adapter
   server-renders both periods and toggles visibility.
4. **Slots replace node props.** React `ReactNode` props become slots
   (Vue/Astro) or snippets (Svelte) where the node is structural
   (hero/CTA heading, footer brand); where it is data, it becomes a
   string/primitive prop (FAQ answers, testimonial `avatarInitials`,
   gallery `src`/`alt`, pricing `footnote`).
5. **Icons stay Lucide** (see standalone note above).
6. **Accessibility attributes are copied, not re-derived.**
   `aria-expanded`/`aria-controls`, `role="region"`, labels,
   `focus-visible` rings, `motion-reduce:` classes and the 390px
   behaviours (single-column grids, comparison table scrolling inside
   a labelled focusable region) are identical across all versions.

## Honest limits

- **Motion is dropped in the quota set.** The React StatsBand counts
  up, the FAQ animates height and the pricing pill slides via
  `motion/react`; adapters render final values / toggle instantly.
  That is reduced-motion-safe by construction, but it is not feature
  parity. A production adapter would use the target framework's
  motion library with the same duration/easing tokens.
- **Rich content becomes strings** in the places listed in rule 4.
  Rich per-item content needs slots/snippets per item.
- **Not build-verified in this checkpoint.** These files (and the
  Astro island proof) were written to each framework's documented
  syntax and reviewed, but no Vue / Svelte / Astro toolchain was run
  against them in the kit repo. Treat them as reference conversions to
  verify in your stack, and report breakage as a kit bug.
- **Only these ten.** Converting another component follows the rules
  above; most presentational sections convert mechanically, while
  canvas/WebGL effects (particles, globes, shaders) need per-framework
  rewrites and are not promised. For Astro, the island route covers
  the rest of the library today.

## ThemeToggle adapters (v20.6.1)
The theme toggle ships per framework: React `sections-theme-toggle`,
vanilla twin, and Vue/Svelte/Astro adapters with identical contract —
`data-theme-toggle`, binary light/dark, system-first, persisted
choice, pre-paint script, aria-pressed + next-state aria-label,
keyboard-native, ≥44px, reachable at 320/390. Astro uses the adapter
for the static header (no island needed for the toggle itself).
Brief `theme{mode,default_theme,rationale}` governs opt-out.
