import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { ActivityIndicator, View } from 'react-native';

export default function Index() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#FF0000" />
      </View>
    );
  }

  if (!user) {
    // ✅ CORRECT: Use (auth) group path
    return <Redirect href="/auth/login" />;
  }

  // Check if user is admin
  if (user.isAdmin) {
    // ✅ CORRECT: Redirect to admin stack (default screen)
    return <Redirect href="/admin/AdminScreen" />;
  }

  // Regular user
  // ✅ CORRECT: Redirect to tabs stack (default screen)
  return <Redirect href="/tabs/HomeScreen" />;
}