<!-- Adapter: sections/PricingToggleSection.tsx -> Svelte 5. Sliding-pill motion dropped: selected pill is static (reduced-motion safe). Prices are caller-supplied strings. -->
<script lang="ts">
  import { Check } from "lucide-svelte";
  type Tier = { name: string; description?: string; monthlyPrice: string; annualPrice: string; monthlyNote?: string; annualNote?: string; features: string[]; cta: { label: string; href: string }; featured?: boolean; badge?: string };
  let { heading, subcopy, tiers, defaultPeriod = "monthly", annualSavingsLabel, footnote, assumed = false }: { heading: string; subcopy?: string; tiers: Tier[]; defaultPeriod?: "monthly" | "annual"; annualSavingsLabel?: string; footnote?: string; assumed?: boolean } = $props();
  const id = $props.id();
  let period = $state<"monthly" | "annual">(defaultPeriod);
</script>
<section aria-labelledby={id} data-assumed={assumed ? "pricing-content" : undefined} class="bg-background text-foreground">
  <div class="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
    <div class="mx-auto max-w-[var(--container-reading)] text-center">
      <h2 {id} class="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
      {#if subcopy}<p class="pt-3 text-base leading-7 text-muted-foreground">{subcopy}</p>{/if}
      {#if assumed}<div class="pt-4"><span data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span></div>{/if}
      <fieldset class="mt-8 inline-flex rounded-full border border-border bg-surface p-1">
        <legend class="sr-only">Billing period</legend>
        {#each ["monthly", "annual"] as p (p)}
          <label class="relative cursor-pointer">
            <input type="radio" name="{id}-period" value={p} bind:group={period} class="peer absolute inset-0 h-full w-full cursor-pointer opacity-0" />
            {#if period === p}<span aria-hidden="true" class="absolute inset-0 rounded-full bg-card shadow-sm"></span>{/if}
            <span class="relative z-10 block rounded-full px-4 py-2 text-sm font-medium capitalize peer-focus-visible:ring-2 peer-focus-visible:ring-ring {period === p ? 'text-foreground' : 'text-muted-foreground'}">{p}{#if p === "annual" && annualSavingsLabel}<span class="pl-2 text-xs font-semibold text-success">{annualSavingsLabel}</span>{/if}</span>
          </label>
        {/each}
      </fieldset>
    </div>
    <ul class="mt-12 grid gap-6 lg:grid-cols-3">
      {#each tiers as tier (tier.name)}
        <li class="flex flex-col rounded-[var(--radius-card)] border bg-card p-6 {tier.featured ? 'border-primary-border shadow-md' : 'border-border shadow-sm'}">
          <div class="flex items-center justify-between gap-3">
            <h3 class="text-base font-semibold">{tier.name}</h3>
            {#if tier.badge}<span class="rounded-full bg-primary-subtle px-2.5 py-1 text-xs font-semibold text-primary">{tier.badge}</span>{/if}
          </div>
          {#if tier.description}<p class="pt-2 text-sm leading-6 text-muted-foreground">{tier.description}</p>{/if}
          <p class="pt-6"><span class="text-4xl font-bold tracking-tight tabular-nums">{period === "monthly" ? tier.monthlyPrice : tier.annualPrice}</span><span class="pl-2 text-sm text-muted-foreground">{period === "monthly" ? tier.monthlyNote : tier.annualNote}</span></p>
          <ul class="flex-1 space-y-2.5 pt-6">
            {#each tier.features as f (f)}<li class="flex gap-2 text-sm leading-6"><Check size={16} aria-hidden="true" class="mt-1 shrink-0 text-success" />{f}</li>{/each}
          </ul>
          <a href={tier.cta.href} class="mt-8 inline-flex items-center justify-center rounded-[var(--radius-control)] px-5 py-3 text-sm font-semibold transition-opacity duration-[var(--duration-fast)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none {tier.featured ? 'bg-primary text-primary-foreground shadow-sm' : 'border border-border bg-card hover:border-border-strong'}">{tier.cta.label}</a>
        </li>
      {/each}
    </ul>
    {#if footnote}<p class="pt-8 text-center text-xs leading-5 text-muted-foreground">{footnote}</p>{/if}
  </div>
</section>
