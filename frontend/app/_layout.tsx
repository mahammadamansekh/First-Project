import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/contexts/AuthContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }}>
          {/* Auth screens - for login/register */}
          <Stack.Screen name="(auth)" />
          
          {/* User tabs - for regular users */}
          <Stack.Screen name="(tabs)" />
          
          {/* Admin stack - only accessible if user.isAdmin = true */}
          <Stack.Screen name="admin" />
          
          {/* Video player screen */}
          <Stack.Screen name="video/[id]" />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}