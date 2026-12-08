<script setup lang="ts">
import { Button } from "@/components/ui/button"
import { Search } from "lucide-vue-next"
// CommandTrigger (Vue/Nuxt): visible ⌘K search button; the palette itself is
// a CommandDialog mounted once in the shell, opened by Cmd+K / Ctrl+K.
</script>
<template>
  <Button variant="outline" data-command-trigger aria-label="Open command palette" class="h-10 w-full justify-between gap-2 text-muted-foreground md:h-9 md:w-56">
    <span class="flex items-center gap-2"><Search class="h-4 w-4" />Search...</span>
    <span class="flex items-center gap-1"><kbd class="inline-flex h-5 items-center rounded border border-border bg-surface px-1.5 font-mono text-[11px] font-medium tabular-nums text-muted-foreground">Ctrl</kbd><kbd class="inline-flex h-5 items-center rounded border border-border bg-surface px-1.5 font-mono text-[11px] font-medium tabular-nums text-muted-foreground">K</kbd></span>
  </Button>
</template>
