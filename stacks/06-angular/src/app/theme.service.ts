import { Injectable, signal } from "@angular/core"

// Theme service (default law): light/dark toggle in every shell/header,
// system preference on first load, explicit choice persisted to
// localStorage ("theme"), .dark class + data-theme synced on <html>.
// Pair with the pre-paint inline script in src/index.html <head>:
//   <script>(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||((!t||t==="system")&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.dataset.theme=d?"dark":"light";document.documentElement.style.colorScheme=d?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}})();</script>
// so there is no flash of the wrong theme; init() adopts the applied theme.
@Injectable({ providedIn: "root" })
export class ThemeService {
  readonly dark = signal(false)
  private initialised = false

  init() {
    if (this.initialised || typeof window === "undefined") return
    this.initialised = true
    const root = document.documentElement
    let stored: string | null = null
    try { stored = window.localStorage.getItem("theme") } catch { stored = null }
    const initial = root.dataset.theme
      ? root.dataset.theme === "dark"
      : stored === "dark" || ((!stored || stored === "system") && window.matchMedia("(prefers-color-scheme: dark)").matches)
    this.apply(initial, false)
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    mq.addEventListener("change", () => {
      let choice: string | null = null
      try { choice = window.localStorage.getItem("theme") } catch { choice = null }
      if (!choice || choice === "system") this.apply(mq.matches, false)
    })
  }

  toggle() { this.apply(!this.dark(), true) }

  private apply(next: boolean, persist: boolean) {
    this.dark.set(next)
    document.documentElement.classList.toggle("dark", next)
    document.documentElement.dataset.theme = next ? "dark" : "light"
    document.documentElement.style.colorScheme = next ? "dark" : "light"
    if (persist) {
      try { window.localStorage.setItem("theme", next ? "dark" : "light") } catch { /* storage unavailable: session-only */ }
    }
  }
}
