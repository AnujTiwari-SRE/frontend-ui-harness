<!-- Adapter: sections/ComparisonTable.tsx pattern -> Svelte 5 (ComparisonTableSection). Real table semantics; scrolls horizontally at 390px in a labelled, focusable region. -->
<script lang="ts">
  import { Check, Minus, X } from "lucide-svelte";
  type ComparisonValue = boolean | string;
type ComparisonRow = { label: string; values: ComparisonValue[]; note?: string };
  let { heading, subcopy, columns, rows, highlightColumn, caption, assumed = false }: { heading: string; subcopy?: string; columns: string[]; rows: ComparisonRow[]; highlightColumn?: number; caption?: string; assumed?: boolean } = $props();
  const id = $props.id();
</script>
{#snippet cell(value: ComparisonValue | undefined)}
  {#if value === true}<span class="inline-flex items-center gap-1 font-medium"><Check size={16} aria-hidden="true" class="text-success" /><span class="sr-only">Included</span></span>
  {else if value === false}<span class="inline-flex items-center gap-1 text-muted-foreground"><X size={16} aria-hidden="true" /><span class="sr-only">Not included</span></span>
  {else if value === "—" || value === "-" || value === undefined}<span class="inline-flex items-center text-muted-foreground"><Minus size={16} aria-hidden="true" /><span class="sr-only">Not applicable</span></span>
  {else}<span>{value}</span>{/if}
{/snippet}
<section aria-labelledby={id} data-assumed={assumed ? "comparison" : undefined} class="bg-background text-foreground">
  <div class="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
    <h2 {id} class="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
    {#if subcopy}<p class="max-w-2xl pt-3 leading-7 text-muted-foreground">{subcopy}</p>{/if}
    {#if assumed}<div class="pt-4"><span data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span></div>{/if}
    <div class="mt-10 overflow-x-auto rounded-[var(--radius-card)] border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" tabindex="0" role="region" aria-label="{heading} table, scrollable">
      <table class="w-full min-w-[36rem] border-collapse bg-card text-left text-sm">
        {#if caption}<caption class="px-5 pt-4 text-left text-sm text-muted-foreground">{caption}</caption>{/if}
        <thead>
          <tr class="border-b border-border">
            <th scope="col" class="px-5 py-4 font-semibold"><span class="sr-only">Feature</span></th>
            {#each columns as c, i (c)}<th scope="col" class="px-5 py-4 font-semibold {i === highlightColumn ? 'bg-primary-subtle' : ''}">{c}</th>{/each}
          </tr>
        </thead>
        <tbody>
          {#each rows as row (row.label)}
            <tr class="border-b border-border last:border-b-0">
              <th scope="row" class="px-5 py-4 font-medium">{row.label}{#if row.note}<span class="block pt-0.5 text-xs font-normal text-muted-foreground">{row.note}</span>{/if}</th>
              {#each columns as c, i (c)}<td class="px-5 py-4 {i === highlightColumn ? 'bg-primary-subtle' : ''}">{@render cell(row.values[i])}</td>{/each}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</section>
