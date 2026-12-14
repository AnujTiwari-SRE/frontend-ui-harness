<!-- Adapter: sections/LegalGridFooter.tsx -> Vue 3. Brand is a slot (React original: ReactNode prop). -->
<script setup lang="ts">
type FooterLink = { label: string; href: string };
type FooterColumn = { heading: string; links: FooterLink[] };
withDefaults(defineProps<{ description?: string; columns?: FooterColumn[]; legalLinks?: FooterLink[]; entityLine?: string; copyright?: string; assumed?: boolean }>(), { columns: () => [], legalLinks: () => [], assumed: false });
const linkCls = "rounded-sm text-[13px] leading-5 text-muted-foreground transition-colors duration-[var(--duration-fast)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none";
</script>
<template>
  <footer :data-assumed="assumed ? 'footer-content' : undefined" class="border-t border-border bg-background text-foreground">
    <div class="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-12">
      <div class="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]">
        <div class="space-y-3">
          <div class="text-base font-semibold"><slot name="brand" /></div>
          <p v-if="description" class="max-w-xs text-[13px] leading-5 text-muted-foreground">{{ description }}</p>
          <span v-if="assumed" data-assumed-badge class="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span>
        </div>
        <nav v-for="col in columns" :key="col.heading" :aria-label="col.heading">
          <h2 class="pb-3 text-xs font-semibold uppercase tracking-widest">{{ col.heading }}</h2>
          <ul class="space-y-1"><li v-for="l in col.links" :key="l.href + l.label"><a :class="[linkCls, 'inline-block py-0.5']" :href="l.href">{{ l.label }}</a></li></ul>
        </nav>
      </div>
      <div class="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
        <div class="space-y-1">
          <p v-if="copyright" class="text-xs text-muted-foreground">{{ copyright }}</p>
          <p v-if="entityLine" class="text-xs text-muted-foreground">{{ entityLine }}</p>
        </div>
        <nav v-if="legalLinks.length" aria-label="Legal"><ul class="flex flex-wrap gap-4"><li v-for="l in legalLinks" :key="l.href"><a :class="[linkCls, 'text-xs']" :href="l.href">{{ l.label }}</a></li></ul></nav>
      </div>
    </div>
  </footer>
</template>
