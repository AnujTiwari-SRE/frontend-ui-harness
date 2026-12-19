import { Component } from "@angular/core"
import { SiteHeaderComponent } from "./site-header/site-header.component"

// App shell: header (with the default-law theme toggle) above every page.
@Component({
  selector: "app-root",
  standalone: true,
  imports: [SiteHeaderComponent],
  template: `
  <div class="min-h-dvh bg-background text-foreground">
    <app-site-header></app-site-header>
    <main class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 class="text-3xl font-semibold tracking-tight">Revenue operations</h1>
      <p class="mt-3 max-w-prose text-muted-foreground">Starter shell: the header carries the default-law theme toggle (system first load, persisted choice). Replace this main with the routed page.</p>
    </main>
  </div>`,
})
export class AppComponent {}
