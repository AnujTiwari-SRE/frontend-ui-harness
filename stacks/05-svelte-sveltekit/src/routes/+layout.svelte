<script lang="ts">
  import { onMount } from "svelte";
  import SiteHeader from "$lib/components/SiteHeader.svelte";
  import { initTheme } from "$lib/theme.svelte";
  // Copy core/tokens.css into the project and import it here (README).
  let { children } = $props();
  onMount(initTheme);
</script>

<div class="min-h-dvh bg-background text-foreground">
  <SiteHeader />
  <main class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    {@render children()}
  </main>
</div>
