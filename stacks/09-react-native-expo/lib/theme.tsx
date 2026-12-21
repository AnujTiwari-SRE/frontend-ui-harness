// Theme law, native form (v20.6.1 default): visible light/dark toggle,
// system preference first, explicit choice persisted (AsyncStorage key
// "theme"), paired light+dark semantic tokens. There is no DOM, so no
// pre-paint script / .dark class — the token vars swap as one pair and
// NativeWind's colour scheme is kept in sync for dark: variants.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colorScheme } from 'nativewind';
import {
  createContext, useCallback, useContext, useEffect, useMemo, useState,
  type ReactNode,
} from 'react';
import { Appearance, useColorScheme } from 'react-native';
import { tokenVars, tokensByTheme, type ThemeName, type Tokens } from './tokens';

export type ThemePreference = 'system' | ThemeName;
const STORAGE_KEY = 'theme';

interface ThemeState {
  /** What the user picked: follow the OS, or an explicit theme. */
  preference: ThemePreference;
  /** The theme actually rendered right now. */
  resolved: ThemeName;
  tokens: Tokens;
  /** CSS variables for NativeWind vars() on the root view. */
  vars: Record<string, string>;
  setPreference: (next: ThemePreference) => void;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeState | null>(null);

function isPreference(value: string | null): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  // Restore the explicit choice; until it loads, system preference rules.
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (!cancelled && isPreference(stored)) setPreferenceState(stored);
      })
      .catch((error) => {
        console.error('theme: could not read persisted preference', error);
      });
    return () => { cancelled = true; };
  }, []);

  const resolved: ThemeName =
    preference === 'system'
      ? (systemScheme ?? Appearance.getColorScheme() ?? 'light')
      : preference;

  useEffect(() => {
    colorScheme.set(resolved);
  }, [resolved]);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch((error) => {
      console.error('theme: could not persist preference', error);
    });
  }, []);

  const toggle = useCallback(() => {
    setPreference(resolved === 'dark' ? 'light' : 'dark');
  }, [resolved, setPreference]);

  const value = useMemo<ThemeState>(() => ({
    preference,
    resolved,
    tokens: tokensByTheme[resolved],
    vars: tokenVars(resolved),
    setPreference,
    toggle,
  }), [preference, resolved, setPreference, toggle]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeState {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
