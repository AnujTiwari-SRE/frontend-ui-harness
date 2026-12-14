<!-- Adapter: sections/TestimonialWall.tsx pattern -> Vue 3 (TestimonialsWallSection). Avatar node becomes avatarInitials string. Real quotes only; sample content must pass assumed. -->
<script setup lang="ts">
import { useId } from "vue";
type Testimonial = { quote: string; author: string; role?: string; avatarInitials?: string; sourceHref?: string; sourceLabel?: string };
withDefaults(defineProps<{ heading: string; subcopy?: string; testimonials: Testimonial[]; assumed?: boolean }>(), { assumed: false });
const id = useId();
</script>
<template>
  <section :aria-labelledby="id" :data-assumed="assumed ? 'testimonials' : undefined" class="bg-background text-foreground">
    <div class="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
      <div class="max-w-[var(--container-reading)]">
        <h2 :id="id" class="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{{ heading }}</h2>
        <p v-if="subcopy" class="pt-3 text-base leading-7 text-muted-foreground">{{ subcopy }}</p>
        <div v-if="assumed" class="pt-4"><span data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span></div>
      </div>
      <ul class="mt-10 columns-1 gap-6 sm:columns-2 lg:columns-3">
        <li v-for="t in testimonials" :key="t.author + t.quote.slice(0, 24)" class="mb-6 break-inside-avoid">
          <figure class="rounded-[var(--radius-card)] border border-border bg-card p-6 shadow-sm">
            <blockquote class="text-base leading-7"><p>{{ t.quote }}</p></blockquote>
            <figcaption class="flex items-center gap-3 pt-5">
              <span v-if="t.avatarInitials" aria-hidden="true" class="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-semibold text-muted-foreground">{{ t.avatarInitials }}</span>
              <span class="min-w-0">
                <span class="block min-w-0 truncate text-sm font-semibold">{{ t.author }}</span>
                <span v-if="t.role" class="block min-w-0 truncate text-sm text-muted-foreground">{{ t.role }}</span>
                <a v-if="t.sourceHref" :href="t.sourceHref" class="rounded-sm text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{{ t.sourceLabel ?? 'Source' }}</a>
              </span>
            </figcaption>
          </figure>
        </li>
      </ul>
    </div>
  </section>
</template>
