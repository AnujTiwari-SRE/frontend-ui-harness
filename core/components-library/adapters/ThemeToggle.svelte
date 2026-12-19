<!-- Adapter: sections/ThemeToggle.tsx -> Svelte 5. Token classes only; requires the kit tokens.css + Tailwind semantic mapping, and the THEME_INIT_SCRIPT inline in <head> (app.html, pre-paint, no flash of wrong theme). Default-law toggle: system first load, persisted choice, aria-pressed. -->
<script lang="ts">
  import { onMount } from "svelte";
  import { Moon, Sun } from "lucide-svelte";
  let { showLabel = false }: { showLabel?: boolean } = $props();
  let dark = $state(false);
  function apply(next: boolean, persist: boolean) {
    dark = next;
    document.documentElement.classList.toggle("dark", next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    document.documentElement.style.colorScheme = next ? "dark" : "light";
    if (persist) { try { window.localStorage.setItem("theme", next ? "dark" : "light"); } catch { /* storage unavailable: session-only */ } }
  }
  onMount(() => {
    const root = document.documentElement;
    let stored: string | null = null;
    try { stored = window.localStorage.getItem("theme"); } catch { stored = null; }
    const initial = root.dataset.theme
      ? root.dataset.theme === "dark"
      : stored === "dark" || ((!stored || stored === "system") && window.matchMedia("(prefers-color-scheme: dark)").matches);
    apply(initial, false);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      let choice: string | null = null;
      try { choice = window.localStorage.getItem("theme"); } catch { choice = null; }
      if (!choice || choice === "system") apply(mq.matches, false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  });
</script>
<button type="button" data-theme-toggle data-component="adapters-theme-toggle-svelte" aria-pressed={dark}
  aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} onclick={() => apply(!dark, true)}
  class="inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-md px-2 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">
  {#if dark}<Sun size={16} aria-hidden="true" />{:else}<Moon size={16} aria-hidden="true" />{/if}
  {#if showLabel}<span>{dark ? "Light" : "Dark"}</span>{/if}
</button>
