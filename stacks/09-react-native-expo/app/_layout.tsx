import '../global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { vars } from 'nativewind';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeToggle } from '../components/ThemeToggle';
import { ThemeProvider, useTheme } from '../lib/theme';

function RootNavigator() {
  const { resolved, tokens, vars: themeVars } = useTheme();
  return (
    <View className="flex-1 bg-background" style={vars(themeVars)}>
      <StatusBar style={resolved === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: tokens.background },
          headerTintColor: tokens.foreground,
          headerTitleStyle: { color: tokens.foreground },
          contentStyle: { backgroundColor: tokens.background },
          headerRight: () => <ThemeToggle />,
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Harness Expo proof' }} />
        <Stack.Screen name="detail/[id]" options={{ title: 'Detail' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <RootNavigator />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
