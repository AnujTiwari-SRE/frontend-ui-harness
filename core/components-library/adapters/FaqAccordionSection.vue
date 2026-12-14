<!-- Adapter: sections/FaqAccordionSection.tsx -> Vue 3. Height animation omitted; toggle is instant + reduced-motion safe. -->
<script setup lang="ts">
import { ref, useId } from "vue";
import { Plus } from "lucide-vue-next";
type FaqItem = { question: string; answer: string };
const props = withDefaults(defineProps<{ heading: string; subcopy?: string; items: FaqItem[]; allowMultiple?: boolean; defaultOpenIndex?: number; assumed?: boolean }>(), { allowMultiple: false, assumed: false });
const id = useId();
const open = ref(new Set<number>(props.defaultOpenIndex === undefined ? [] : [props.defaultOpenIndex]));
function toggle(i: number) { const next = props.allowMultiple ? new Set(open.value) : new Set<number>(); if (!open.value.has(i)) next.add(i); open.value = next; }
</script>
<template>
  <section :aria-labelledby="id" :data-assumed="assumed ? 'faq-content' : undefined" class="bg-background text-foreground">
    <div class="mx-auto w-full max-w-[var(--container-reading)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
      <h2 :id="id" class="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{{ heading }}</h2>
      <p v-if="subcopy" class="pt-3 leading-7 text-muted-foreground">{{ subcopy }}</p>
      <div v-if="assumed" class="pt-4"><span data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span></div>
      <div class="mt-8 divide-y divide-border border-y border-border">
        <div v-for="(item, i) in items" :key="item.question">
          <h3><button :id="`${id}-button-${i}`" type="button" :aria-expanded="open.has(i)" :aria-controls="`${id}-panel-${i}`" @click="toggle(i)" class="flex w-full items-center justify-between gap-4 py-5 text-left font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{{ item.question }}<Plus :size="18" aria-hidden="true" :class="['shrink-0 text-muted-foreground transition-transform duration-[var(--duration-normal)] motion-reduce:transition-none', open.has(i) && 'rotate-45']" /></button></h3>
          <div v-if="open.has(i)" :id="`${id}-panel-${i}`" role="region" :aria-labelledby="`${id}-button-${i}`" class="pb-6 pr-10 leading-7 text-muted-foreground">{{ item.answer }}</div>
        </div>
      </div>
    </div>
  </section>
</template>
