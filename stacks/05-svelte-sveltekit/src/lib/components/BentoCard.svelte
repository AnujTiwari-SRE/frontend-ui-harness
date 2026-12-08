<script lang="ts">
  // BentoCard (Svelte v0 pattern): asymmetric bento cell, interactive slot.
  export let eyebrow: string; export let title: string; export let description: string; export let span: 2 | 3 | 4 | 6 = 3;
  const spans = { 2: "md:col-span-2", 3: "md:col-span-3", 4: "md:col-span-4", 6: "md:col-span-6" } as const;
</script>
<article class="rounded-xl border border-border bg-card p-5 transition-[border-color] duration-150 hover:border-border-strong {spans[span]}">
  <p class="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">{eyebrow}</p>
  <h3 class="mt-2 text-sm font-semibold tracking-[-0.01em] leading-snug text-foreground">{title}</h3>
  <p class="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
  <div class="mt-4"><slot /></div>
</article>
