"use client"
import * as React from "react"

// ThemeProvider + useTheme: light | dark | system, persisted to localStorage
// ("theme"), synced to <html> (.dark class + data-theme) with a matchMedia
// listener for system mode. The zero-FOUC inline script in index.html applies
// the stored theme before first paint; this provider keeps it reactive.
export type Theme = "light" | "dark" | "system"
type ThemeContextValue = { theme: Theme; resolvedTheme: "light" | "dark"; setTheme: (t: Theme) => void; toggle: () => void }
const ThemeContext = React.createContext<ThemeContextValue>({ theme: "system", resolvedTheme: "light", setTheme: () => {}, toggle: () => {} })

function storedTheme(): Theme {
  try { const t = window.localStorage.getItem("theme"); return t === "light" || t === "dark" || t === "system" ? t : "system" } catch { return "system" }
}
function systemTheme(): "light" | "dark" { return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light" }

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = React.useState<Theme>(() => (typeof window === "undefined" ? "system" : storedTheme()))
  const [system, setSystem] = React.useState<"light" | "dark">(() => (typeof window === "undefined" ? "light" : systemTheme()))
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const onChange = () => setSystem(mq.matches ? "dark" : "light")
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])
  const resolvedTheme = theme === "system" ? system : theme
  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark")
    document.documentElement.dataset.theme = resolvedTheme
    document.documentElement.style.colorScheme = resolvedTheme
  }, [resolvedTheme])
  const setTheme = React.useCallback((t: Theme) => { setThemeState(t); try { window.localStorage.setItem("theme", t) } catch { /* storage unavailable (private mode): theme stays in memory for this session */ } }, [])
  const toggle = React.useCallback(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"), [resolvedTheme, setTheme])
  const value = React.useMemo(() => ({ theme, resolvedTheme, setTheme, toggle }), [theme, resolvedTheme, setTheme, toggle])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() { return React.useContext(ThemeContext) }
