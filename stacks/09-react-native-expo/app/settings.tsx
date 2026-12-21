// Proof settings screen: theme preference (system / light / dark) with the
// header toggle still reachable; selection is persisted by ThemeProvider.
import { Check } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, type ThemePreference } from '../lib/theme';

const options: { value: ThemePreference; label: string; hint: string }[] = [
  { value: 'system', label: 'System', hint: 'Follow the device appearance' },
  { value: 'light', label: 'Light', hint: 'Always use the light tokens' },
  { value: 'dark', label: 'Dark', hint: 'Always use the dark tokens' },
];

export default function SettingsScreen() {
  const { preference, resolved, tokens, setPreference } = useTheme();
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['bottom']}>
      <View className="gap-4 p-4">
        <Text className="text-base font-semibold text-foreground">Appearance</Text>
        <Text className="text-sm text-muted-foreground">
          Currently showing the {resolved} theme. The header toggle flips
          light/dark directly; choosing System here hands control back to the device.
        </Text>
        <View className="overflow-hidden rounded-xl border border-border bg-card">
          {options.map((option, index) => {
            const selected = preference === option.value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${option.label} theme`}
                onPress={() => setPreference(option.value)}
                className={`min-h-[44px] flex-row items-center gap-3 p-5 active:bg-accent ${
                  index > 0 ? 'border-t border-border' : ''
                }`}
              >
                <View className="min-w-0 flex-1 gap-0.5">
                  <Text className="text-base font-medium text-card-foreground">{option.label}</Text>
                  <Text className="text-sm text-muted-foreground">{option.hint}</Text>
                </View>
                {selected && <Check size={20} color={tokens.primary} />}
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}
