// GoldenCard — the native Golden component for stack 09. Copy this pattern:
// semantic token classes only, 44pt+ touch target, pressed state, status as
// subtle tint + border (never a solid status flood), Reanimated entering
// animation that respects reduced motion.
import { ChevronRight } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { useTheme } from '../lib/theme';

export type CardStatus = 'success' | 'warning' | 'destructive' | 'info';

const statusClasses: Record<CardStatus, { box: string; text: string }> = {
  success: { box: 'bg-success-subtle border-success-border', text: 'text-success' },
  warning: { box: 'bg-warning-subtle border-warning-border', text: 'text-warning' },
  destructive: { box: 'bg-destructive-subtle border-destructive-border', text: 'text-destructive' },
  info: { box: 'bg-info-subtle border-info-border', text: 'text-info' },
};

export interface GoldenCardProps {
  title: string;
  subtitle: string;
  status: CardStatus;
  statusLabel: string;
  onPress: () => void;
}

export function GoldenCard({ title, subtitle, status, statusLabel, onPress }: GoldenCardProps) {
  const { tokens } = useTheme();
  const reducedMotion = useReducedMotion();
  const badge = statusClasses[status];
  return (
    <Animated.View entering={reducedMotion ? undefined : FadeInDown.duration(250)}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${statusLabel}`}
        onPress={onPress}
        className="min-h-[44px] flex-row items-center gap-3 rounded-xl border border-border bg-card p-5 active:bg-accent"
      >
        <View className="min-w-0 flex-1 gap-1">
          <Text numberOfLines={1} className="text-base font-semibold text-card-foreground">
            {title}
          </Text>
          <Text numberOfLines={2} className="text-sm text-muted-foreground">
            {subtitle}
          </Text>
          <View className={`mt-1 self-start rounded-full border px-2 py-0.5 ${badge.box}`}>
            <Text className={`text-xs font-medium ${badge.text}`}>{statusLabel}</Text>
          </View>
        </View>
        <ChevronRight size={20} color={tokens.mutedForeground} />
      </Pressable>
    </Animated.View>
  );
}
