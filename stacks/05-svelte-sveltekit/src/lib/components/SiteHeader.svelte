<script lang="ts">
  // SiteHeader (Svelte/SvelteKit reference): sticky public top bar wired to
  // tokens.css. BrandMark is a token-coloured tile + wordmark (theme-safe).
  const nav = [{ label: "Product", href: "#product", active: true }, { label: "Pricing", href: "#pricing" }, { label: "Customers", href: "#customers" }];
</script>
<header class="sticky top-0 z-40 h-16 border-b border-border bg-background/85 backdrop-blur">
  <div class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
    <a href="/" class="inline-flex items-center gap-2" aria-label="RevenueDesk home"><span class="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground font-semibold" aria-hidden="true">R</span><span class="text-base font-semibold text-foreground">RevenueDesk</span></a>
    <nav class="hidden items-center gap-6 text-sm md:flex" aria-label="Product">{#each nav as n}<a href={n.href} aria-current={n.active ? "page" : undefined} class={n.active ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground"}>{n.label}</a>{/each}</nav>
    <div class="flex items-center gap-2"><button type="button" class="btn-ghost" aria-label="Toggle colour theme">Theme</button><a href="#signin" class="text-sm text-muted-foreground hover:text-foreground">Sign in</a><a href="#start" class="text-sm font-medium text-primary">Start free</a></div>
  </div>
</header>
