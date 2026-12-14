<!-- Adapter: sections/GalleryGrid.tsx pattern -> Svelte 5 (GalleryGridSection). Media node becomes src/alt props; no src renders an empty token surface (no placeholder imagery ships). -->
<script lang="ts">
  type GalleryItem = { caption: string; src?: string; alt?: string; href?: string; wide?: boolean };
  let { heading, subcopy, items, assumed = false }: { heading: string; subcopy?: string; items: GalleryItem[]; assumed?: boolean } = $props();
  const id = $props.id();
</script>
{#snippet figure(item: GalleryItem)}
  <figure class="overflow-hidden rounded-[var(--radius-card)] border border-border bg-card">
    <div class="bg-surface {item.wide ? 'aspect-[16/9]' : 'aspect-[4/3]'}">
      {#if item.src}<img src={item.src} alt={item.alt ?? ""} loading="lazy" class="h-full w-full object-cover" />{/if}
    </div>
    <figcaption class="p-4 text-sm text-muted-foreground">{item.caption}</figcaption>
  </figure>
{/snippet}
<section aria-labelledby={id} data-assumed={assumed ? "gallery" : undefined} class="bg-background text-foreground">
  <div class="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
    <h2 {id} class="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
    {#if subcopy}<p class="max-w-2xl pt-3 leading-7 text-muted-foreground">{subcopy}</p>{/if}
    {#if assumed}<div class="pt-4"><span data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span></div>{/if}
    {#if items.length === 0}
      <p class="mt-8 text-muted-foreground">Photos will appear here once supplied.</p>
    {else}
      <ul class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {#each items as item (item.caption)}
          <li class={item.wide ? "sm:col-span-2" : undefined}>
            {#if item.href}<a href={item.href} class="block rounded-[var(--radius-card)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{@render figure(item)}</a>{else}{@render figure(item)}{/if}
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</section>
