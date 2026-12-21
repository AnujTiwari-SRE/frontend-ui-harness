import { Link } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function NotFoundScreen() {
  return (
    <SafeAreaView className="flex-1 items-center justify-center gap-3 bg-background p-6">
      <Text className="text-xl font-semibold text-foreground">Screen not found</Text>
      <Text className="text-center text-sm text-muted-foreground">
        This link does not match any screen in the app.
      </Text>
      <Link href="/" className="text-base font-medium text-primary">
        Back to home
      </Link>
      <View />
    </SafeAreaView>
  );
}
