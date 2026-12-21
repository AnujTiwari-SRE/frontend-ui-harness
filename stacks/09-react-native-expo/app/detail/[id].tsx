// Proof detail screen: route param, gesture card (Gesture Handler +
// Reanimated spring, reduced-motion safe), unknown-id error state.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle, useReducedMotion, useSharedValue, withSpring,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { proofItems } from '../../lib/data';

export default function DetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const offsetX = useSharedValue(0);
  const item = proofItems.find((entry) => entry.id === id);

  const pan = Gesture.Pan()
    .enabled(!reducedMotion)
    .onUpdate((event) => { offsetX.value = event.translationX; })
    .onEnd(() => { offsetX.value = withSpring(0); });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offsetX.value }],
  }));

  if (!item) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center gap-3 bg-background p-6">
        <Text className="text-base font-semibold text-foreground">Item not found</Text>
        <Text className="text-center text-sm text-muted-foreground">
          No sample item matches this link.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/')}
          className="min-h-[44px] justify-center rounded-lg bg-primary px-5 active:opacity-80"
        >
          <Text className="text-base font-medium text-primary-foreground">Back to list</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['bottom']}>
      <View className="gap-4 p-4">
        <Text className="text-sm font-medium text-muted-foreground">
          Sample content — replace before launch
        </Text>
        <GestureDetector gesture={pan}>
          <Animated.View
            style={cardStyle}
            className="gap-2 rounded-xl border border-border bg-card p-5"
          >
            <Text className="text-xl font-semibold text-card-foreground">{item.title}</Text>
            <Text className="text-base leading-6 text-muted-foreground">{item.detail}</Text>
            <Text className="text-sm text-muted-foreground">
              {reducedMotion ? 'Reduced motion is on, so dragging is disabled.' : 'Drag this card sideways; it springs back.'}
            </Text>
          </Animated.View>
        </GestureDetector>
      </View>
    </SafeAreaView>
  );
}
