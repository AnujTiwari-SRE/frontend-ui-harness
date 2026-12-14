<!-- Adapter: sections/GalleryGrid.tsx pattern -> Vue 3 (GalleryGridSection). Media node becomes src/alt props; no src renders an empty token surface (no placeholder imagery ships). -->
<script setup lang="ts">
import { useId } from "vue";
type GalleryItem = { caption: string; src?: string; alt?: string; href?: string; wide?: boolean };
withDefaults(defineProps<{ heading: string; subcopy?: string; items: GalleryItem[]; assumed?: boolean }>(), { assumed: false });
const id = useId();
</script>
<template>
  <section :aria-labelledby="id" :data-assumed="assumed ? 'gallery' : undefined" class="bg-background text-foreground">
    <div class="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
      <h2 :id="id" class="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{{ heading }}</h2>
      <p v-if="subcopy" class="max-w-2xl pt-3 leading-7 text-muted-foreground">{{ subcopy }}</p>
      <div v-if="assumed" class="pt-4"><span data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span></div>
      <p v-if="items.length === 0" class="mt-8 text-muted-foreground">Photos will appear here once supplied.</p>
      <ul v-else class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="item in items" :key="item.caption" :class="item.wide && 'sm:col-span-2'">
          <component :is="item.href ? 'a' : 'div'" :href="item.href" :class="item.href && 'block rounded-[var(--radius-card)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'">
            <figure class="overflow-hidden rounded-[var(--radius-card)] border border-border bg-card">
              <div :class="['bg-surface', item.wide ? 'aspect-[16/9]' : 'aspect-[4/3]']">
                <img v-if="item.src" :src="item.src" :alt="item.alt ?? ''" loading="lazy" class="h-full w-full object-cover" />
              </div>
              <figcaption class="p-4 text-sm text-muted-foreground">{{ item.caption }}</figcaption>
            </figure>
          </component>
        </li>
      </ul>
    </div>
  </section>
</template>
