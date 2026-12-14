<!-- Adapter: sections/AnnouncementBar.tsx -> Vue 3 SFC. Token classes only; requires the kit tokens.css + Tailwind semantic mapping. -->
<script setup lang="ts">
import { ref } from "vue";
import { ArrowRight, X } from "lucide-vue-next";
const props = withDefaults(defineProps<{ message: string; action?: { label: string; href: string }; tone?: "primary" | "subtle" | "warning"; dismissible?: boolean; assumed?: boolean }>(), { tone: "primary", dismissible: true, assumed: false });
const emit = defineEmits<{ dismiss: [] }>();
const visible = ref(true);
const tones = { primary: "bg-primary text-primary-foreground", subtle: "border-b border-border bg-surface text-foreground", warning: "border-b border-warning-border bg-warning-subtle text-foreground" } as const;
function dismiss() { visible.value = false; emit("dismiss"); }
</script>
<template>
  <div v-if="visible" role="region" aria-label="Announcement" :data-assumed="assumed ? 'announcement' : undefined" :class="['px-4 py-2', tones[props.tone]]">
    <div class="mx-auto flex max-w-[var(--container-content)] items-center justify-center gap-3 text-center text-sm">
      <p class="min-w-0">{{ message }}</p>
      <a v-if="action" :href="action.href" class="inline-flex shrink-0 items-center gap-1 rounded-sm font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{{ action.label }}<ArrowRight :size="14" aria-hidden="true" /></a>
      <button v-if="dismissible" type="button" aria-label="Dismiss announcement" @click="dismiss" class="shrink-0 rounded-md p-1 transition-opacity duration-[var(--duration-fast)] hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"><X :size="16" aria-hidden="true" /></button>
    </div>
  </div>
</template>
