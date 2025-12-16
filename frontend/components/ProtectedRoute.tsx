import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { router, Redirect } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { COLORS } from '@/utils/constants';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
  requireSubscription?: boolean;
  redirectTo?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireAdmin = false,
  requireSubscription = false,
  redirectTo = '/login',
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Checking authentication...</Text>
      </View>
    );
  }

  // Check if user is logged in
  if (!user) {
    return <Redirect href={redirectTo} />;
  }

  // Check admin requirement
  if (requireAdmin && !user.isAdmin) {
    return <Redirect href="/" />;
  }

  // Check subscription requirement
  if (requireSubscription && !user.isSubscribed && !user.isAdmin) {
    // You could redirect to subscription page
    // router.push('/subscription');
    // For now, show subscription required message
    return (
      <View style={styles.subscriptionRequired}>
        <Text style={styles.title}>Subscription Required</Text>
        <Text style={styles.message}>
          You need an active subscription to access this content
        </Text>
      </View>
    );
  }

  return <>{children}</>;
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.gray,
  },
  subscriptionRequired: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 12,
  },
  message: {
    fontSize: 16,
    color: COLORS.gray,
    textAlign: 'center',
    lineHeight: 24,
  },
});