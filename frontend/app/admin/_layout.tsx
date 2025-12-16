import { Stack } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

export default function AdminLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#FF0000" />
      </View>
    );
  }

  // If not admin, redirect to user tabs
  if (!user || !user.isAdmin) {
    return <Redirect href="/tabs/HomeScreen" />;
  }

  return (
    <Stack>
      <Stack.Screen 
        name="AdminScreen" 
        options={{ title: 'Dashboard', headerShown: true }}
      />
      <Stack.Screen 
        name="UploadVideoScreen" 
        options={{ title: 'Upload Video', headerShown: true }}
      />
      <Stack.Screen 
        name="VideoListScreen" 
        options={{ title: 'Manage Videos', headerShown: true }}
      />
      <Stack.Screen 
        name="AdminProfileScreen" 
        options={{ title: 'Admin Profile', headerShown: true }}
      />
    </Stack>
  );
}