<script lang="ts">
  import { Moon, Sun } from "lucide-svelte";
  import { theme } from "$lib/theme.svelte";
  // SiteHeader (Svelte/SvelteKit reference): sticky public top bar wired to
  // tokens.css. BrandMark is a token-coloured tile + wordmark (theme-safe).
  const nav = [{ label: "Product", href: "#product", active: true }, { label: "Pricing", href: "#pricing" }, { label: "Customers", href: "#customers" }];
</script>
<header class="sticky top-0 z-40 h-16 border-b border-border bg-background/85 backdrop-blur">
  <div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
    <a href="/" class="inline-flex items-center gap-2" aria-label="RevenueDesk home"><span class="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground font-semibold" aria-hidden="true">R</span><span class="text-base font-semibold text-foreground">RevenueDesk</span></a>
    <nav class="hidden items-center gap-6 text-sm md:flex" aria-label="Product">{#each nav as n}<a href={n.href} aria-current={n.active ? "page" : undefined} class={n.active ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground"}>{n.label}</a>{/each}</nav>
    <details class="md:hidden" data-mobile-nav><summary class="inline-flex min-h-11 cursor-pointer list-none items-center rounded-md px-3 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Menu">Menu</summary><nav class="absolute inset-x-0 top-16 flex flex-col gap-1 border-b border-border bg-background p-4" aria-label="Product mobile">{#each nav as n}<a href={n.href} class="inline-flex min-h-11 items-center rounded-md px-3 text-sm text-foreground hover:bg-accent">{n.label}</a>{/each}</nav></details>
      <div class="flex items-center gap-2"><button type="button" class="inline-flex h-10 min-w-10 items-center justify-center rounded-md px-2 text-foreground transition-colors duration-[var(--duration-fast)] hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none" data-theme-toggle aria-pressed={theme.dark} aria-label={theme.dark ? "Switch to light theme" : "Switch to dark theme"} onclick={() => theme.toggle()}>{#if theme.dark}<Sun size={16} aria-hidden="true" />{:else}<Moon size={16} aria-hidden="true" />{/if}</button><a href="#signin" class="text-sm text-muted-foreground hover:text-foreground">Sign in</a><a href="#start" class="text-sm font-medium text-primary">Start free</a></div>
  </div>
</header>
