<!-- Adapter: sections/HeroCenteredStatement.tsx pattern -> Vue 3 (HeroSection). Heading is a string here (React original accepts nodes); use the default slot for rich heading markup. -->
<script setup lang="ts">
import { useId } from "vue";
import { ArrowRight } from "lucide-vue-next";
type Cta = { label: string; href: string };
withDefaults(defineProps<{ eyebrow?: string; heading: string; subcopy?: string; primaryCta?: Cta; secondaryCta?: Cta; footnote?: string; assumed?: boolean }>(), { assumed: false });
const id = useId();
</script>
<template>
  <section :aria-labelledby="id" :data-assumed="assumed ? 'hero-content' : undefined" class="bg-background text-foreground">
    <div class="mx-auto flex w-full max-w-[var(--container-reading)] flex-col items-center px-[var(--container-gutter)] py-[var(--space-section-xl)] text-center">
      <p v-if="eyebrow" class="pb-5 text-xs font-semibold uppercase tracking-widest text-primary">{{ eyebrow }}</p>
      <h1 :id="id" class="font-[family-name:var(--font-display)] text-[length:var(--text-display)] font-bold leading-[1.05] tracking-tight"><slot>{{ heading }}</slot></h1>
      <p v-if="subcopy" class="max-w-xl pt-6 text-lg leading-8 text-muted-foreground">{{ subcopy }}</p>
      <div v-if="assumed" class="pt-6"><span data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span></div>
      <div v-if="primaryCta || secondaryCta" class="flex flex-wrap justify-center gap-3 pt-8">
        <a v-if="primaryCta" :href="primaryCta.href" class="group inline-flex items-center gap-2 rounded-[var(--radius-control)] bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity duration-[var(--duration-fast)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">{{ primaryCta.label }}<ArrowRight :size="16" aria-hidden="true" class="transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 motion-reduce:transition-none" /></a>
        <a v-if="secondaryCta" :href="secondaryCta.href" class="inline-flex items-center rounded-[var(--radius-control)] border border-border bg-card px-5 py-3 text-sm font-semibold transition-colors duration-[var(--duration-fast)] hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">{{ secondaryCta.label }}</a>
      </div>
      <p v-if="footnote" class="pt-4 text-xs text-muted-foreground">{{ footnote }}</p>
    </div>
  </section>
</template>
