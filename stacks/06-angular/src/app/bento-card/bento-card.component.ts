import { Component, Input } from "@angular/core"
// BentoCard (Angular v0 pattern): asymmetric bento cell with an interactive
// preview via <ng-content>. Pair with a BentoGrid container (md:grid-cols-6).
@Component({
  selector: "app-bento-card",
  standalone: true,
  template: `
  <article class="rounded-xl border border-border bg-card p-5 transition-[border-color] duration-150 hover:border-border-strong">
    <p class="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">{{ eyebrow }}</p>
    <h3 class="mt-2 text-sm font-semibold tracking-[-0.01em] leading-snug text-foreground">{{ title }}</h3>
    <p class="mt-1 text-sm leading-relaxed text-muted-foreground">{{ description }}</p>
    <div class="mt-4"><ng-content /></div>
  </article>`,
})
export class BentoCardComponent { @Input() eyebrow = ""; @Input() title = ""; @Input() description = "" }
