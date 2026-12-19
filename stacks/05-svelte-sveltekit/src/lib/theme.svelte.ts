// Theme state (default law): light/dark toggle in every shell/header,
// system preference on first load, explicit choice persisted to
// localStorage ("theme"), .dark class + data-theme synced on <html>.
// Pair with the pre-paint inline script in src/app.html <head> so there
// is no flash of the wrong theme; initTheme() adopts the applied theme.
let dark = $state(false)
let initialised = false

function apply(next: boolean, persist: boolean) {
  dark = next
  document.documentElement.classList.toggle("dark", next)
  document.documentElement.dataset.theme = next ? "dark" : "light"
  document.documentElement.style.colorScheme = next ? "dark" : "light"
  if (persist) {
    try { window.localStorage.setItem("theme", next ? "dark" : "light") } catch { /* storage unavailable: session-only */ }
  }
}

export function initTheme() {
  if (initialised || typeof window === "undefined") return
  initialised = true
  const root = document.documentElement
  let stored: string | null = null
  try { stored = window.localStorage.getItem("theme") } catch { stored = null }
  const initial = root.dataset.theme
    ? root.dataset.theme === "dark"
    : stored === "dark" || ((!stored || stored === "system") && window.matchMedia("(prefers-color-scheme: dark)").matches)
  apply(initial, false)
  const mq = window.matchMedia("(prefers-color-scheme: dark)")
  mq.addEventListener("change", () => {
    let choice: string | null = null
    try { choice = window.localStorage.getItem("theme") } catch { choice = null }
    if (!choice || choice === "system") apply(mq.matches, false)
  })
}

export const theme = {
  get dark() { return dark },
  toggle: () => apply(!dark, true),
}
