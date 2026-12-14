<!-- Adapter: sections/LegalGridFooter.tsx -> Svelte 5. Brand via snippet children. -->
<script lang="ts">
  import type { Snippet } from "svelte";
  type FooterLink = { label: string; href: string };
  type FooterColumn = { heading: string; links: FooterLink[] };
  let { description, columns = [], legalLinks = [], entityLine, copyright, assumed = false, brand }: { description?: string; columns?: FooterColumn[]; legalLinks?: FooterLink[]; entityLine?: string; copyright?: string; assumed?: boolean; brand?: Snippet } = $props();
  const linkCls = "rounded-sm text-[13px] leading-5 text-muted-foreground transition-colors duration-[var(--duration-fast)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none";
</script>
<footer data-assumed={assumed ? "footer-content" : undefined} class="border-t border-border bg-background text-foreground">
  <div class="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-12">
    <div class="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]">
      <div class="space-y-3">
        <div class="text-base font-semibold">{#if brand}{@render brand()}{/if}</div>
        {#if description}<p class="max-w-xs text-[13px] leading-5 text-muted-foreground">{description}</p>{/if}
        {#if assumed}<span data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium">Sample content — replace before launch</span>{/if}
      </div>
      {#each columns as col (col.heading)}
        <nav aria-label={col.heading}>
          <h2 class="pb-3 text-xs font-semibold uppercase tracking-widest">{col.heading}</h2>
          <ul class="space-y-1">{#each col.links as l (l.href + l.label)}<li><a class="{linkCls} inline-block py-0.5" href={l.href}>{l.label}</a></li>{/each}</ul>
        </nav>
      {/each}
    </div>
    <div class="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
      <div class="space-y-1">
        {#if copyright}<p class="text-xs text-muted-foreground">{copyright}</p>{/if}
        {#if entityLine}<p class="text-xs text-muted-foreground">{entityLine}</p>{/if}
      </div>
      {#if legalLinks.length}<nav aria-label="Legal"><ul class="flex flex-wrap gap-4">{#each legalLinks as l (l.href)}<li><a class="{linkCls} text-xs" href={l.href}>{l.label}</a></li>{/each}</ul></nav>{/if}
    </div>
  </div>
</footer>
