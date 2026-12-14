<!-- Adapter: sections/CtaBand.tsx pattern -> Svelte 5 (CtaBandSection). Heading is a string; children snippet overrides for rich markup. -->
<script lang="ts">
  import { ArrowRight } from "lucide-svelte";
  import type { Snippet } from "svelte";
  type Cta = { label: string; href: string };
  let { heading, subcopy, primaryCta, secondaryCta, footnote, variant = "primary", assumed = false, children }: { heading: string; subcopy?: string; primaryCta: Cta; secondaryCta?: Cta; footnote?: string; variant?: "primary" | "surface" | "card"; assumed?: boolean; children?: Snippet } = $props();
  const id = $props.id();
  const band = $derived(variant === "primary" ? "border-y border-primary-border bg-primary-subtle" : variant === "surface" ? "border-y border-border bg-surface" : "bg-background");
  const inner = $derived(variant === "card" ? "rounded-[var(--radius-card)] border border-border bg-card px-6 py-12 shadow-sm sm:px-12" : "py-[var(--space-section-md)]");
</script>
<section aria-labelledby={id} data-assumed={assumed ? "cta-content" : undefined} class="text-foreground {band}">
  <div class="mx-auto flex w-full max-w-[var(--container-content)] flex-col items-center px-[var(--container-gutter)] text-center {inner}">
    <h2 {id} class="max-w-2xl font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight leading-tight">{#if children}{@render children()}{else}{heading}{/if}</h2>
    {#if subcopy}<p class="max-w-xl pt-4 text-base leading-7 text-muted-foreground">{subcopy}</p>{/if}
    {#if assumed}<div class="pt-4"><span data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span></div>{/if}
    <div class="flex flex-wrap justify-center gap-3 pt-8">
      <a href={primaryCta.href} class="group inline-flex items-center gap-2 rounded-[var(--radius-control)] bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity duration-[var(--duration-fast)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">{primaryCta.label}<ArrowRight size={16} aria-hidden="true" class="transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 motion-reduce:transition-none" /></a>
      {#if secondaryCta}<a href={secondaryCta.href} class="inline-flex items-center rounded-[var(--radius-control)] border border-border bg-card px-5 py-3 text-sm font-semibold transition-colors duration-[var(--duration-fast)] hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">{secondaryCta.label}</a>{/if}
    </div>
    {#if footnote}<p class="pt-4 text-xs text-muted-foreground">{footnote}</p>{/if}
  </div>
</section>
