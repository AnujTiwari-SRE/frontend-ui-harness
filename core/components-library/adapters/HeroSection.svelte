<!-- Adapter: sections/HeroCenteredStatement.tsx pattern -> Svelte 5 (HeroSection). Heading is a string; pass children snippet for rich heading markup. -->
<script lang="ts">
  import { ArrowRight } from "lucide-svelte";
  import type { Snippet } from "svelte";
  type Cta = { label: string; href: string };
  let { eyebrow, heading, subcopy, primaryCta, secondaryCta, footnote, assumed = false, children }: { eyebrow?: string; heading: string; subcopy?: string; primaryCta?: Cta; secondaryCta?: Cta; footnote?: string; assumed?: boolean; children?: Snippet } = $props();
  const id = $props.id();
</script>
<section aria-labelledby={id} data-assumed={assumed ? "hero-content" : undefined} class="bg-background text-foreground">
  <div class="mx-auto flex w-full max-w-[var(--container-reading)] flex-col items-center px-[var(--container-gutter)] py-[var(--space-section-xl)] text-center">
    {#if eyebrow}<p class="pb-5 text-xs font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>{/if}
    <h1 {id} class="font-[family-name:var(--font-display)] text-[length:var(--text-display)] font-bold leading-[1.05] tracking-tight">{#if children}{@render children()}{else}{heading}{/if}</h1>
    {#if subcopy}<p class="max-w-xl pt-6 text-lg leading-8 text-muted-foreground">{subcopy}</p>{/if}
    {#if assumed}<div class="pt-6"><span data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span></div>{/if}
    {#if primaryCta || secondaryCta}
      <div class="flex flex-wrap justify-center gap-3 pt-8">
        {#if primaryCta}<a href={primaryCta.href} class="group inline-flex items-center gap-2 rounded-[var(--radius-control)] bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity duration-[var(--duration-fast)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">{primaryCta.label}<ArrowRight size={16} aria-hidden="true" class="transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 motion-reduce:transition-none" /></a>{/if}
        {#if secondaryCta}<a href={secondaryCta.href} class="inline-flex items-center rounded-[var(--radius-control)] border border-border bg-card px-5 py-3 text-sm font-semibold transition-colors duration-[var(--duration-fast)] hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">{secondaryCta.label}</a>{/if}
      </div>
    {/if}
    {#if footnote}<p class="pt-4 text-xs text-muted-foreground">{footnote}</p>{/if}
  </div>
</section>
