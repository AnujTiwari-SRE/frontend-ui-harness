// Proof home screen: list + loading / empty / error states (5-state pass,
// native form: default, pressed, loading skeleton, empty with CTA, error
// with retry). Sample rows are labelled; the state switcher exists so every
// state can be checked on device without a backend.
import { Link, useRouter } from 'expo-router';
import { Settings } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GoldenCard } from '../components/GoldenCard';
import { proofItems, type ProofItem } from '../lib/data';
import { useTheme } from '../lib/theme';

type LoadState = 'loading' | 'ready' | 'empty' | 'error';

function SkeletonCard() {
  return (
    <View className="gap-2 rounded-xl border border-border bg-card p-5">
      <View className="h-4 w-2/3 rounded bg-muted" />
      <View className="h-3 w-full rounded bg-muted" />
      <View className="h-5 w-24 rounded-full bg-muted" />
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { tokens } = useTheme();
  const [state, setState] = useState<LoadState>('loading');

  const load = useCallback(() => {
    setState('loading');
    const timer = setTimeout(() => setState('ready'), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(load, [load]);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['bottom']}>
      <View className="flex-row items-center justify-between px-4 pt-4">
        <Text className="text-sm font-medium text-muted-foreground">
          Sample content — replace before launch
        </Text>
        <Link href="/settings" asChild>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open settings"
            className="h-11 w-11 items-center justify-center rounded-full border border-border bg-card active:bg-accent"
          >
            <Settings size={20} color={tokens.foreground} />
          </Pressable>
        </Link>
      </View>

      {state === 'loading' && (
        <View className="gap-4 p-4" accessibilityLabel="Loading">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      )}

      {state === 'error' && (
        <View className="flex-1 items-center justify-center gap-3 p-6">
          <Text className="text-base font-semibold text-foreground">Could not load items</Text>
          <Text className="text-center text-sm text-muted-foreground">
            The request failed. Check the connection and try again.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={load}
            className="min-h-[44px] justify-center rounded-lg bg-primary px-5 active:opacity-80"
          >
            <Text className="text-base font-medium text-primary-foreground">Retry</Text>
          </Pressable>
        </View>
      )}

      {state === 'empty' && (
        <View className="flex-1 items-center justify-center gap-3 p-6">
          <Text className="text-base font-semibold text-foreground">Nothing here yet</Text>
          <Text className="text-center text-sm text-muted-foreground">
            Items you add will appear in this list.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={load}
            className="min-h-[44px] justify-center rounded-lg bg-primary px-5 active:opacity-80"
          >
            <Text className="text-base font-medium text-primary-foreground">Load sample items</Text>
          </Pressable>
        </View>
      )}

      {state === 'ready' && (
        <FlatList<ProofItem>
          data={proofItems}
          keyExtractor={(item) => item.id}
          contentContainerClassName="gap-4 p-4"
          renderItem={({ item }) => (
            <GoldenCard
              title={item.title}
              subtitle={item.subtitle}
              status={item.status}
              statusLabel={item.statusLabel}
              onPress={() => router.push(`/detail/${item.id}`)}
            />
          )}
        />
      )}

      <View className="flex-row gap-2 border-t border-border bg-surface px-4 py-3">
        {(['ready', 'empty', 'error'] as const).map((next) => (
          <Pressable
            key={next}
            accessibilityRole="button"
            accessibilityState={{ selected: state === next }}
            onPress={() => setState(next)}
            className="min-h-[44px] flex-1 items-center justify-center rounded-lg border border-border bg-card active:bg-accent"
          >
            <Text className="text-sm font-medium capitalize text-foreground">{next}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}
