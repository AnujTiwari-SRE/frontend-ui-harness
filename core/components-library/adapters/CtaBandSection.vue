<!-- Adapter: sections/CtaBand.tsx pattern -> Vue 3 (CtaBandSection). Heading is a string; default slot overrides for rich markup. -->
<script setup lang="ts">
import { computed, useId } from "vue";
import { ArrowRight } from "lucide-vue-next";
type Cta = { label: string; href: string };
const props = withDefaults(defineProps<{ heading: string; subcopy?: string; primaryCta: Cta; secondaryCta?: Cta; footnote?: string; variant?: "primary" | "surface" | "card"; assumed?: boolean }>(), { variant: "primary", assumed: false });
const id = useId();
const band = computed(() => props.variant === "primary" ? "border-y border-primary-border bg-primary-subtle" : props.variant === "surface" ? "border-y border-border bg-surface" : "bg-background");
const inner = computed(() => props.variant === "card" ? "rounded-[var(--radius-card)] border border-border bg-card px-6 py-12 shadow-sm sm:px-12" : "py-[var(--space-section-md)]");
</script>
<template>
  <section :aria-labelledby="id" :data-assumed="assumed ? 'cta-content' : undefined" :class="['text-foreground', band]">
    <div :class="['mx-auto flex w-full max-w-[var(--container-content)] flex-col items-center px-[var(--container-gutter)] text-center', inner]">
      <h2 :id="id" class="max-w-2xl font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight leading-tight"><slot>{{ heading }}</slot></h2>
      <p v-if="subcopy" class="max-w-xl pt-4 text-base leading-7 text-muted-foreground">{{ subcopy }}</p>
      <div v-if="assumed" class="pt-4"><span data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span></div>
      <div class="flex flex-wrap justify-center gap-3 pt-8">
        <a :href="primaryCta.href" class="group inline-flex items-center gap-2 rounded-[var(--radius-control)] bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity duration-[var(--duration-fast)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">{{ primaryCta.label }}<ArrowRight :size="16" aria-hidden="true" class="transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 motion-reduce:transition-none" /></a>
        <a v-if="secondaryCta" :href="secondaryCta.href" class="inline-flex items-center rounded-[var(--radius-control)] border border-border bg-card px-5 py-3 text-sm font-semibold transition-colors duration-[var(--duration-fast)] hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">{{ secondaryCta.label }}</a>
      </div>
      <p v-if="footnote" class="pt-4 text-xs text-muted-foreground">{{ footnote }}</p>
    </div>
  </section>
</template>
