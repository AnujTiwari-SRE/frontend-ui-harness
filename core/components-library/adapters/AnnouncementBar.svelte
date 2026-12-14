<!-- Adapter: sections/AnnouncementBar.tsx -> Svelte 5. Token classes only; requires kit tokens.css + Tailwind semantic mapping. Icons: lucide-svelte. -->
<script lang="ts">
  import { ArrowRight, X } from "lucide-svelte";
  type Props = { message: string; action?: { label: string; href: string }; tone?: "primary" | "subtle" | "warning"; dismissible?: boolean; assumed?: boolean; ondismiss?: () => void };
  let { message, action, tone = "primary", dismissible = true, assumed = false, ondismiss }: Props = $props();
  let visible = $state(true);
  const tones = { primary: "bg-primary text-primary-foreground", subtle: "border-b border-border bg-surface text-foreground", warning: "border-b border-warning-border bg-warning-subtle text-foreground" } as const;
</script>
{#if visible}
  <div role="region" aria-label="Announcement" data-assumed={assumed ? "announcement" : undefined} class="px-4 py-2 {tones[tone]}">
    <div class="mx-auto flex max-w-[var(--container-content)] items-center justify-center gap-3 text-center text-sm">
      <p class="min-w-0">{message}</p>
      {#if action}<a href={action.href} class="inline-flex shrink-0 items-center gap-1 rounded-sm font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{action.label}<ArrowRight size={14} aria-hidden="true" /></a>{/if}
      {#if dismissible}<button type="button" aria-label="Dismiss announcement" onclick={() => { visible = false; ondismiss?.(); }} class="shrink-0 rounded-md p-1 transition-opacity duration-[var(--duration-fast)] hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"><X size={16} aria-hidden="true" /></button>{/if}
    </div>
  </div>
{/if}
