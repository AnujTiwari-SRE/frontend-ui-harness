<!-- Adapter: sections/ComparisonTable.tsx pattern -> Vue 3 (ComparisonTableSection). Real table semantics; scrolls horizontally at 390px in a labelled, focusable region. -->
<script setup lang="ts">
import { useId } from "vue";
import { Check, Minus, X } from "lucide-vue-next";
type ComparisonValue = boolean | string;
type ComparisonRow = { label: string; values: ComparisonValue[]; note?: string };
withDefaults(defineProps<{ heading: string; subcopy?: string; columns: string[]; rows: ComparisonRow[]; highlightColumn?: number; caption?: string; assumed?: boolean }>(), { assumed: false });
const id = useId();
</script>
<template>
  <section :aria-labelledby="id" :data-assumed="assumed ? 'comparison' : undefined" class="bg-background text-foreground">
    <div class="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
      <h2 :id="id" class="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{{ heading }}</h2>
      <p v-if="subcopy" class="max-w-2xl pt-3 leading-7 text-muted-foreground">{{ subcopy }}</p>
      <div v-if="assumed" class="pt-4"><span data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span></div>
      <div class="mt-10 overflow-x-auto rounded-[var(--radius-card)] border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" tabindex="0" role="region" :aria-label="`${heading} table, scrollable`">
        <table class="w-full min-w-[36rem] border-collapse bg-card text-left text-sm">
          <caption v-if="caption" class="px-5 pt-4 text-left text-sm text-muted-foreground">{{ caption }}</caption>
          <thead>
            <tr class="border-b border-border">
              <th scope="col" class="px-5 py-4 font-semibold"><span class="sr-only">Feature</span></th>
              <th v-for="(c, i) in columns" :key="c" scope="col" :class="['px-5 py-4 font-semibold', i === highlightColumn && 'bg-primary-subtle']">{{ c }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.label" class="border-b border-border last:border-b-0">
              <th scope="row" class="px-5 py-4 font-medium">{{ row.label }}<span v-if="row.note" class="block pt-0.5 text-xs font-normal text-muted-foreground">{{ row.note }}</span></th>
              <td v-for="(c, i) in columns" :key="c" :class="['px-5 py-4', i === highlightColumn && 'bg-primary-subtle']">
                <span v-if="row.values[i] === true" class="inline-flex items-center gap-1 font-medium"><Check :size="16" aria-hidden="true" class="text-success" /><span class="sr-only">Included</span></span>
                <span v-else-if="row.values[i] === false" class="inline-flex items-center gap-1 text-muted-foreground"><X :size="16" aria-hidden="true" /><span class="sr-only">Not included</span></span>
                <span v-else-if="row.values[i] === '—' || row.values[i] === '-' || row.values[i] === undefined" class="inline-flex items-center text-muted-foreground"><Minus :size="16" aria-hidden="true" /><span class="sr-only">Not applicable</span></span>
                <span v-else>{{ row.values[i] }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>
