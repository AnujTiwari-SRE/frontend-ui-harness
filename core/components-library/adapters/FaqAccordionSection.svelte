<!-- Adapter: sections/FaqAccordionSection.tsx -> Svelte 5. Instant toggle; no height animation (see ADAPTERS.md). -->
<script lang="ts">
  import { Plus } from "lucide-svelte";
  type FaqItem = { question: string; answer: string };
  let { heading, subcopy, items, allowMultiple = false, defaultOpenIndex, assumed = false }: { heading: string; subcopy?: string; items: FaqItem[]; allowMultiple?: boolean; defaultOpenIndex?: number; assumed?: boolean } = $props();
  const id = $props.id();
  let open = $state(new Set<number>(defaultOpenIndex === undefined ? [] : [defaultOpenIndex]));
  function toggle(i: number) { const next = allowMultiple ? new Set(open) : new Set<number>(); if (!open.has(i)) next.add(i); open = next; }
</script>
<section aria-labelledby={id} data-assumed={assumed ? "faq-content" : undefined} class="bg-background text-foreground">
  <div class="mx-auto w-full max-w-[var(--container-reading)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
    <h2 {id} class="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
    {#if subcopy}<p class="pt-3 leading-7 text-muted-foreground">{subcopy}</p>{/if}
    {#if assumed}<div class="pt-4"><span data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span></div>{/if}
    <div class="mt-8 divide-y divide-border border-y border-border">
      {#each items as item, i (item.question)}
        <div>
          <h3><button id="{id}-button-{i}" type="button" aria-expanded={open.has(i)} aria-controls="{id}-panel-{i}" onclick={() => toggle(i)} class="flex w-full items-center justify-between gap-4 py-5 text-left font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{item.question}<Plus size={18} aria-hidden="true" class="shrink-0 text-muted-foreground transition-transform duration-[var(--duration-normal)] motion-reduce:transition-none {open.has(i) ? 'rotate-45' : ''}" /></button></h3>
          {#if open.has(i)}<div id="{id}-panel-{i}" role="region" aria-labelledby="{id}-button-{i}" class="pb-6 pr-10 leading-7 text-muted-foreground">{item.answer}</div>{/if}
        </div>
      {/each}
    </div>
  </div>
</section>
