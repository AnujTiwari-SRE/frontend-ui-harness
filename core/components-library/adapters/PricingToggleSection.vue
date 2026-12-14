<!-- Adapter: sections/PricingToggleSection.tsx -> Vue 3. Sliding-pill motion dropped: selected pill is static (reduced-motion safe by construction). Prices are caller-supplied strings. -->
<script setup lang="ts">
import { ref, useId } from "vue";
import { Check } from "lucide-vue-next";
type Tier = { name: string; description?: string; monthlyPrice: string; annualPrice: string; monthlyNote?: string; annualNote?: string; features: string[]; cta: { label: string; href: string }; featured?: boolean; badge?: string };
const props = withDefaults(defineProps<{ heading: string; subcopy?: string; tiers: Tier[]; defaultPeriod?: "monthly" | "annual"; annualSavingsLabel?: string; footnote?: string; assumed?: boolean }>(), { defaultPeriod: "monthly", assumed: false });
const id = useId();
const period = ref<"monthly" | "annual">(props.defaultPeriod);
</script>
<template>
  <section :aria-labelledby="id" :data-assumed="assumed ? 'pricing-content' : undefined" class="bg-background text-foreground">
    <div class="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
      <div class="mx-auto max-w-[var(--container-reading)] text-center">
        <h2 :id="id" class="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{{ heading }}</h2>
        <p v-if="subcopy" class="pt-3 text-base leading-7 text-muted-foreground">{{ subcopy }}</p>
        <div v-if="assumed" class="pt-4"><span data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span></div>
        <fieldset class="mt-8 inline-flex rounded-full border border-border bg-surface p-1">
          <legend class="sr-only">Billing period</legend>
          <label v-for="p in (['monthly', 'annual'] as const)" :key="p" class="relative cursor-pointer">
            <input v-model="period" type="radio" :name="`${id}-period`" :value="p" class="peer absolute inset-0 h-full w-full cursor-pointer opacity-0" />
            <span v-if="period === p" aria-hidden="true" class="absolute inset-0 rounded-full bg-card shadow-sm" />
            <span :class="['relative z-10 block rounded-full px-4 py-2 text-sm font-medium capitalize peer-focus-visible:ring-2 peer-focus-visible:ring-ring', period === p ? 'text-foreground' : 'text-muted-foreground']">{{ p }}<span v-if="p === 'annual' && annualSavingsLabel" class="pl-2 text-xs font-semibold text-success">{{ annualSavingsLabel }}</span></span>
          </label>
        </fieldset>
      </div>
      <ul class="mt-12 grid gap-6 lg:grid-cols-3">
        <li v-for="tier in tiers" :key="tier.name" :class="['flex flex-col rounded-[var(--radius-card)] border bg-card p-6', tier.featured ? 'border-primary-border shadow-md' : 'border-border shadow-sm']">
          <div class="flex items-center justify-between gap-3">
            <h3 class="text-base font-semibold">{{ tier.name }}</h3>
            <span v-if="tier.badge" class="rounded-full bg-primary-subtle px-2.5 py-1 text-xs font-semibold text-primary">{{ tier.badge }}</span>
          </div>
          <p v-if="tier.description" class="pt-2 text-sm leading-6 text-muted-foreground">{{ tier.description }}</p>
          <p class="pt-6"><span class="text-4xl font-bold tracking-tight tabular-nums">{{ period === 'monthly' ? tier.monthlyPrice : tier.annualPrice }}</span><span class="pl-2 text-sm text-muted-foreground">{{ period === 'monthly' ? tier.monthlyNote : tier.annualNote }}</span></p>
          <ul class="flex-1 space-y-2.5 pt-6">
            <li v-for="f in tier.features" :key="f" class="flex gap-2 text-sm leading-6"><Check :size="16" aria-hidden="true" class="mt-1 shrink-0 text-success" />{{ f }}</li>
          </ul>
          <a :href="tier.cta.href" :class="['mt-8 inline-flex items-center justify-center rounded-[var(--radius-control)] px-5 py-3 text-sm font-semibold transition-opacity duration-[var(--duration-fast)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none', tier.featured ? 'bg-primary text-primary-foreground shadow-sm' : 'border border-border bg-card hover:border-border-strong']">{{ tier.cta.label }}</a>
        </li>
      </ul>
      <p v-if="footnote" class="pt-8 text-center text-xs leading-5 text-muted-foreground">{{ footnote }}</p>
    </div>
  </section>
</template>
