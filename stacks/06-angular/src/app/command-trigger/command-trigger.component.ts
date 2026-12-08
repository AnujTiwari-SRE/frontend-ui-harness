import { Component } from "@angular/core"
// CommandTrigger (Angular): visible Ctrl+K search button; the palette dialog
// is mounted once in the shell and opened by Cmd+K / Ctrl+K.
@Component({
  selector: "app-command-trigger",
  standalone: true,
  template: `
  <button type="button" data-command-trigger aria-label="Open command palette" class="inline-flex h-10 w-full items-center justify-between gap-2 rounded-md border border-border bg-card px-3 text-sm text-muted-foreground md:h-9 md:w-56">
    <span>Search...</span>
    <span class="flex items-center gap-1"><kbd class="inline-flex h-5 items-center rounded border border-border bg-surface px-1.5 font-mono text-[11px] font-medium tabular-nums text-muted-foreground">Ctrl</kbd><kbd class="inline-flex h-5 items-center rounded border border-border bg-surface px-1.5 font-mono text-[11px] font-medium tabular-nums text-muted-foreground">K</kbd></span>
  </button>`,
})
export class CommandTriggerComponent {}
