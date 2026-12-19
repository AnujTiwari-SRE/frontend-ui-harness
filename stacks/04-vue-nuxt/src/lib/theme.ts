import { onBeforeUnmount, onMounted, ref } from "vue"

// Theme composable (default law): light/dark toggle in every shell/header,
// system preference on first load, explicit choice persisted to
// localStorage ("theme"), .dark class + data-theme synced on <html>.
// Pair with the pre-paint inline script in index.html <head> so there is
// no flash of the wrong theme; this composable adopts the applied theme.
// Nuxt: same composable in composables/, script via app.head in nuxt.config.
const dark = ref(false)
let mq: MediaQueryList | null = null
let listeners = 0

function apply(next: boolean, persist: boolean) {
  dark.value = next
  document.documentElement.classList.toggle("dark", next)
  document.documentElement.dataset.theme = next ? "dark" : "light"
  document.documentElement.style.colorScheme = next ? "dark" : "light"
  if (persist) {
    try { window.localStorage.setItem("theme", next ? "dark" : "light") } catch { /* storage unavailable: session-only */ }
  }
}
function onSystemChange() {
  let choice: string | null = null
  try { choice = window.localStorage.getItem("theme") } catch { choice = null }
  if (mq && (!choice || choice === "system")) apply(mq.matches, false)
}

export function useTheme() {
  onMounted(() => {
    const root = document.documentElement
    let stored: string | null = null
    try { stored = window.localStorage.getItem("theme") } catch { stored = null }
    const initial = root.dataset.theme
      ? root.dataset.theme === "dark"
      : stored === "dark" || ((!stored || stored === "system") && window.matchMedia("(prefers-color-scheme: dark)").matches)
    apply(initial, false)
    if (listeners++ === 0) {
      mq = window.matchMedia("(prefers-color-scheme: dark)")
      mq.addEventListener("change", onSystemChange)
    }
  })
  onBeforeUnmount(() => {
    if (--listeners === 0) mq?.removeEventListener("change", onSystemChange)
  })
  return { dark, toggle: () => apply(!dark.value, true) }
}
