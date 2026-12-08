<script setup lang="ts">
defineProps<{ eyebrow: string; title: string; description: string; span?: 2 | 3 | 4 | 6 }>()
// BentoCard + CommandTrigger (Vue/Nuxt v0 patterns): asymmetric bento cell
// with an interactive preview slot; CommandTrigger opens the ⌘K palette.
</script>
<template>
  <article :class="['rounded-xl border border-border bg-card p-5 transition-[border-color] duration-150 hover:border-border-strong', span === 4 ? 'md:col-span-4' : span === 2 ? 'md:col-span-2' : span === 6 ? 'md:col-span-6' : 'md:col-span-3']">
    <p class="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">{{ eyebrow }}</p>
    <h3 class="mt-2 text-sm font-semibold tracking-[-0.01em] leading-snug text-foreground">{{ title }}</h3>
    <p class="mt-1 text-sm leading-relaxed text-muted-foreground">{{ description }}</p>
    <div class="mt-4"><slot /></div>
  </article>
</template>
