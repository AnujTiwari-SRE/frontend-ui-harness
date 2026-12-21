// Visible light/dark toggle (default law). Native evidence contract:
// testID="theme-toggle", accessibilityLabel naming the NEXT state,
// accessibilityState.selected = dark is active, Lucide Sun/Moon.
import { Moon, Sun } from 'lucide-react-native';
import { Pressable } from 'react-native';
import { useTheme } from '../lib/theme';

export function ThemeToggle() {
  const { resolved, tokens, toggle } = useTheme();
  const dark = resolved === 'dark';
  return (
    <Pressable
      testID="theme-toggle"
      accessibilityRole="button"
      accessibilityLabel={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      accessibilityState={{ selected: dark }}
      onPress={toggle}
      className="h-11 w-11 items-center justify-center rounded-full border border-border bg-card active:bg-accent"
    >
      {dark
        ? <Sun size={20} color={tokens.foreground} />
        : <Moon size={20} color={tokens.foreground} />}
    </Pressable>
  );
}
