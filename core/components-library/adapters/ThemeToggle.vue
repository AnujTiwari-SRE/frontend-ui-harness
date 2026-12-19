<!-- Adapter: sections/ThemeToggle.tsx -> Vue 3 SFC. Token classes only; requires the kit tokens.css + Tailwind semantic mapping, and the THEME_INIT_SCRIPT inline in <head> (pre-paint, no flash of wrong theme). Default-law toggle: system first load, persisted choice, aria-pressed. -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { Moon, Sun } from "lucide-vue-next";
const props = withDefaults(defineProps<{ showLabel?: boolean }>(), { showLabel: false });
const dark = ref(false);
let mq: MediaQueryList | null = null;
function apply(next: boolean, persist: boolean) {
  dark.value = next;
  document.documentElement.classList.toggle("dark", next);
  document.documentElement.dataset.theme = next ? "dark" : "light";
  document.documentElement.style.colorScheme = next ? "dark" : "light";
  if (persist) { try { window.localStorage.setItem("theme", next ? "dark" : "light"); } catch { /* storage unavailable: session-only */ } }
}
function onSystemChange() {
  let choice: string | null = null;
  try { choice = window.localStorage.getItem("theme"); } catch { choice = null; }
  if (mq && (!choice || choice === "system")) apply(mq.matches, false);
}
onMounted(() => {
  const root = document.documentElement;
  let stored: string | null = null;
  try { stored = window.localStorage.getItem("theme"); } catch { stored = null; }
  const initial = root.dataset.theme
    ? root.dataset.theme === "dark"
    : stored === "dark" || ((!stored || stored === "system") && window.matchMedia("(prefers-color-scheme: dark)").matches);
  apply(initial, false);
  mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", onSystemChange);
});
onBeforeUnmount(() => mq?.removeEventListener("change", onSystemChange));
</script>
<template>
  <button type="button" data-theme-toggle data-component="adapters-theme-toggle-vue" :aria-pressed="dark"
    :aria-label="dark ? 'Switch to light theme' : 'Switch to dark theme'" @click="apply(!dark, true)"
    class="inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-md px-2 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">
    <Sun v-if="dark" :size="16" aria-hidden="true" /><Moon v-else :size="16" aria-hidden="true" />
    <span v-if="props.showLabel">{{ dark ? "Light" : "Dark" }}</span>
  </button>
</template>
