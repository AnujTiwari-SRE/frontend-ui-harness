<!-- Adapter: sections/StatsBand.tsx -> Vue 3. Count-up omitted in adapter proof: final values render immediately (honest limit, see ADAPTERS.md). -->
<script setup lang="ts">
type Stat = { value?: number; display?: string; prefix?: string; suffix?: string; label: string; source?: string };
withDefaults(defineProps<{ heading?: string; stats: Stat[]; assumed?: boolean }>(), { assumed: false });
const final = (s: Stat) => s.display ?? `${s.prefix ?? ""}${(s.value ?? 0).toLocaleString()}${s.suffix ?? ""}`;
</script>
<template>
  <section :aria-label="heading ?? 'Key figures'" :data-assumed="assumed ? 'stats' : undefined" class="border-y border-border bg-surface text-foreground">
    <div class="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-12">
      <h2 v-if="heading" class="pb-8 text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground">{{ heading }}</h2>
      <div v-if="assumed" class="pb-8 text-center"><span data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span></div>
      <dl class="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
        <div v-for="stat in stats" :key="stat.label" class="text-center">
          <dd class="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight tabular-nums">{{ final(stat) }}</dd>
          <dt class="pt-2 text-sm font-medium text-muted-foreground">{{ stat.label }}</dt>
          <dd v-if="stat.source" class="pt-1 text-xs text-muted-foreground">{{ stat.source }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>
