<script lang="ts">
  // ProseLayout (Svelte reference): eyebrow, fluid H1, tabular-nums updated
  // date, max-w-prose reading column. Compose with SiteHeader/SiteFooter.
  export let eyebrow: string; export let title: string; export let updated: string;
</script>
<main class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
  <p class="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">{eyebrow}</p>
  <h1 class="mt-4 text-[length:var(--text-h1)] font-semibold tracking-[-0.02em] leading-[1.15] text-foreground">{title}</h1>
  <p class="mt-2 text-sm text-muted-foreground">Last updated <span class="tabular-nums">{updated}</span></p>
  <div class="mt-8 max-w-prose space-y-4 text-base leading-[1.65] text-foreground"><slot /></div>
</main>
