// Original component (Frontend UI Harness v20.6.1, theme-button default law).
// Token-only; no third-party code. The visible light/dark toggle every
// harness build ships by default: system preference on first load, choice
// persisted to localStorage ("theme"), .dark class + data-theme kept in
// sync on <html>, accessible name + aria-pressed, Lucide Sun/Moon.
// Pair it with THEME_INIT_SCRIPT inline in <head> (before first paint) so
// there is no flash of the wrong theme; this component then adopts the
// already-applied theme instead of re-deciding it.
"use client";
import { useCallback, useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

/** Inline-in-<head> pre-paint script (canonical pattern, all stacks). */
export const THEME_INIT_SCRIPT =
  '(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||((!t||t==="system")&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.dataset.theme=d?"dark":"light";document.documentElement.style.colorScheme=d?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}})();';

export type ThemeToggleProps = { className?: string; showLabel?: boolean };

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

export function ThemeToggle({ className = "", showLabel = false }: ThemeToggleProps) {
  // Start from whatever the pre-paint script applied (SSR renders light;
  // the effect below syncs before the user can interact).
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const stored = (() => { try { return window.localStorage.getItem("theme"); } catch { return null; } })();
    const initial = root.dataset.theme
      ? root.dataset.theme === "dark"
      : stored === "dark" || ((!stored || stored === "system") && window.matchMedia("(prefers-color-scheme: dark)").matches);
    setDark(initial);
    applyTheme(initial);
    // Follow the OS while the user has made no explicit choice.
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      let choice: string | null = null;
      try { choice = window.localStorage.getItem("theme"); } catch { choice = null; }
      if (!choice || choice === "system") { setDark(mq.matches); applyTheme(mq.matches); }
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const toggle = useCallback(() => {
    setDark((prev) => {
      const next = !prev;
      applyTheme(next);
      try { window.localStorage.setItem("theme", next ? "dark" : "light"); } catch { /* storage unavailable: theme stays for this session */ }
      return next;
    });
  }, []);
  return (
    <button
      type="button"
      data-theme-toggle
      data-component="sections-theme-toggle"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className={`inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-md px-2 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none ${className}`}
    >
      {dark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
      {showLabel ? <span>{dark ? "Light" : "Dark"}</span> : null}
    </button>
  );
}
export default ThemeToggle;
