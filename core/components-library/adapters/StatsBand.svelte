<!-- Adapter: sections/StatsBand.tsx -> Svelte 5. Final values render immediately; count-up is a React-original enhancement (see ADAPTERS.md). -->
<script lang="ts">
  type Stat = { value?: number; display?: string; prefix?: string; suffix?: string; label: string; source?: string };
  let { heading, stats, assumed = false }: { heading?: string; stats: Stat[]; assumed?: boolean } = $props();
  const final = (s: Stat) => s.display ?? `${s.prefix ?? ""}${(s.value ?? 0).toLocaleString()}${s.suffix ?? ""}`;
</script>
<section aria-label={heading ?? "Key figures"} data-assumed={assumed ? "stats" : undefined} class="border-y border-border bg-surface text-foreground">
  <div class="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-12">
    {#if heading}<h2 class="pb-8 text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground">{heading}</h2>{/if}
    {#if assumed}<div class="pb-8 text-center"><span data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span></div>{/if}
    <dl class="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
      {#each stats as stat (stat.label)}
        <div class="text-center">
          <dd class="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight tabular-nums">{final(stat)}</dd>
          <dt class="pt-2 text-sm font-medium text-muted-foreground">{stat.label}</dt>
          {#if stat.source}<dd class="pt-1 text-xs text-muted-foreground">{stat.source}</dd>{/if}
        </div>
      {/each}
    </dl>
  </div>
</section>
