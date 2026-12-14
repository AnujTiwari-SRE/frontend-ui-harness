# Framework adapters — proof set

Four representative section components, converted from their React
originals in `../sections/` to Vue 3, Svelte 5 and Astro. This is a
**proof of convertibility**, not a claim that the whole library exists
in every framework. `catalogue.json` marks `frameworks.vue/svelte/astro`
true only for these four originals and their adapter files.

| Component | React (original) | Vue | Svelte | Astro |
|---|---|---|---|---|
| AnnouncementBar | `../sections/AnnouncementBar.tsx` | `AnnouncementBar.vue` | `AnnouncementBar.svelte` | `AnnouncementBar.astro` |
| StatsBand | `../sections/StatsBand.tsx` | `StatsBand.vue` | `StatsBand.svelte` | `StatsBand.astro` |
| FaqAccordionSection | `../sections/FaqAccordionSection.tsx` | `FaqAccordionSection.vue` | `FaqAccordionSection.svelte` | `FaqAccordionSection.astro` |
| LegalGridFooter | `../sections/LegalGridFooter.tsx` | `LegalGridFooter.vue` | `LegalGridFooter.svelte` | `LegalGridFooter.astro` |

## Next.js

Next.js uses the React originals **directly** — there is no separate
Next adapter. Components with hooks/state (`useState`, `useEffect`,
motion) need `"use client"` at the top when used in the App Router;
pure presentational sections (footers, grids) can stay Server
Components. `catalogue.json` therefore marks `frameworks.next: true`
for every `.tsx` entry.

## Conversion rules (what was actually done)

1. **Tokens travel unchanged.** Semantic Tailwind classes
   (`bg-card`, `text-muted-foreground`, `border-border`,
   `ring-ring`, `bg-warning-subtle`, …) and CSS vars
   (`var(--container-content)`, `var(--duration-fast)`, …) are copied
   verbatim. Every adapter still requires the kit's `core/tokens.css`
   plus the Tailwind semantic mapping in the target project. No raw
   colour appears in any adapter.
2. **Props keep their names and types.** React prop types become
   `defineProps` (Vue), a typed `$props()` destructure (Svelte 5), or
   an `interface Props` in frontmatter (Astro). `assumed` and the
   visible `data-assumed-badge` survive every conversion — the honesty
   gate is framework-independent.
3. **State maps to the native primitive.** `useState` → `ref` (Vue) /
   `$state` (Svelte). Astro has no client state, so interactive
   adapters (announcement dismiss, FAQ toggle) use a small inline
   `<script>` with `data-` hooks instead of an island — zero framework
   JS shipped.
4. **Slots replace node props.** React `ReactNode` props (footer
   brand) become named slots (Vue/Astro) or snippets (Svelte).
5. **Icons stay Lucide.** `lucide-react` → `lucide-vue-next` (Vue) /
   `lucide-svelte` (Svelte). Astro proof files avoid icon fonts and
   inline SVG: install `@lucide/astro` in a real project and swap the
   labelled text controls for icon components.
6. **Accessibility attributes are copied, not re-derived.**
   `aria-expanded`/`aria-controls`, `role="region"`, labels,
   `focus-visible` rings and `motion-reduce:` classes are identical
   across all four versions.

## Honest limits

- **Motion is dropped in the proof set.** The React StatsBand counts
  up and the FAQ animates height via `motion/react`; adapters render
  final values / toggle instantly. That is reduced-motion-safe by
  construction, but it is not feature parity. A production adapter
  would use the target framework's motion library with the same
  duration/easing tokens.
- **Rich answers become strings.** The React FAQ accepts `ReactNode`
  answers; adapters type answers as `string`. Rich content needs
  slots/snippets per item.
- **Not build-verified in this checkpoint.** These files were written
  to each framework's documented syntax and reviewed, but no Vue /
  Svelte / Astro toolchain was run against them in the kit repo.
  Treat them as reference conversions to verify in your stack, and
  report breakage as a kit bug.
- **Only these four.** Everything else in the library is React
  (+ Next.js) and, per family, a vanilla HTML/CSS twin in
  `../vanilla/`. Converting another component follows the rules
  above; most presentational sections convert mechanically, while
  canvas/WebGL effects (particles, globes, shaders) need per-framework
  rewrites and are not promised.
