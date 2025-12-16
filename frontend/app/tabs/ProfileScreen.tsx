import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { AuthContext } from '@/contexts/AuthContext';
import { subscriptionService } from '../../services/subscription';
import { COLORS } from '../../utils/constants';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

// ✅ useAuth হুক define
const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [subscriptionStatus, setSubscriptionStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  useEffect(() => {
    loadSubscriptionStatus();
  }, []);

  const loadSubscriptionStatus = async () => {
    try {
      const response = await subscriptionService.checkStatus();
      setSubscriptionStatus(response.data);
    } catch (error) {
      console.error('Error loading subscription:', error);
    }
  };

  const handleSubscribe = async () => {
    Alert.alert(
      'Subscribe Now',
      'Get unlimited access to all videos for $9.99/month',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Subscribe',
          onPress: async () => {
            setLoading(true);
            try {
              await subscriptionService.subscribe();
              Alert.alert('Success', 'Subscription activated successfully!');
              loadSubscriptionStatus();
            } catch (error: any) {
              Alert.alert('Error', error.response?.data?.message || 'Subscription failed');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    console.log('👤 [ProfileScreen] Logout button pressed');
    
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { 
          text: 'Cancel', 
          style: 'cancel',
          onPress: () => console.log('🚫 Logout cancelled')
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            console.log('✅ User confirmed logout');
            
            try {
              setLogoutLoading(true);
              
              // Call logout
              console.log('📞 Calling logout function...');
              const result = await logout();
              console.log('📞 Logout result:', result);
              
              // Navigate to login
              console.log('🧭 Navigating to /auth/login');
              router.replace('/auth/login');
              
            } catch (error: any) {
              console.error('❌ Error during logout process:', error.message);
              
              // Even if error, navigate to login
              Alert.alert(
                'Notice',
                'Logged out from app.',
                [
                  { 
                    text: 'OK',
                    onPress: () => {
                      console.log('🧭 Force navigating to login');
                      router.replace('/auth/login');
                    }
                  }
                ]
              );
            } finally {
              setLogoutLoading(false);
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  // ✅ UPDATED: Show simple phone number without formatting
  const formatPhoneNumber = (phone?: string) => {
    if (!phone) return 'N/A';
    
    // Remove all non-digits and show as is
    const cleaned = phone.replace(/\D/g, '');
    return cleaned || phone;
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
            {/* ✅ UPDATED: Show simple phone number */}
            <Text style={styles.userPhone}>{user?.phoneNumber ? user.phoneNumber.replace(/\D/g, '') : 'No phone number'}</Text>
            <View style={styles.badgeContainer}>
              {user?.isAdmin && (
                <View style={[styles.badge, styles.adminBadge]}>
                  <Ionicons name="shield-checkmark" size={12} color="#fff" />
                  <Text style={styles.badgeText}>Admin</Text>
                </View>
              )}
              {subscriptionStatus?.isSubscribed && !subscriptionStatus?.isExpired && (
                <View style={[styles.badge, styles.premiumBadge]}>
                  <Ionicons name="star" size={12} color="#fff" />
                  <Text style={styles.badgeText}>Premium</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Information</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Username</Text>
            <Text style={styles.infoValue}>{user?.username || 'N/A'}</Text>
          </View>
          {/* ✅ UPDATED: Show simple phone number */}
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phone Number</Text>
            <Text style={styles.infoValue}>{user?.phoneNumber ? user.phoneNumber.replace(/\D/g, '') : 'N/A'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Member Since</Text>
            <Text style={styles.infoValue}>{formatDate(user?.createdAt)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Subscription</Text>
        <View style={styles.subscriptionCard}>
          {subscriptionStatus?.isSubscribed && !subscriptionStatus?.isExpired ? (
            <>
              <View style={styles.subscriptionActive}>
                <Ionicons name="checkmark-circle" size={48} color={COLORS.success} />
                <Text style={styles.subscriptionTitle}>Active Subscription</Text>
                <Text style={styles.subscriptionExpiry}>
                  Expires: {formatDate(subscriptionStatus.subscriptionExpires)}
                </Text>
                <Text style={styles.daysRemaining}>
                  {subscriptionStatus.daysRemaining} days remaining
                </Text>
              </View>
            </>
          ) : (
            <>
              <View style={styles.subscriptionInactive}>
                <Ionicons name="lock-closed" size={48} color={COLORS.gray} />
                <Text style={styles.subscriptionTitle}>Free Account</Text>
                <Text style={styles.subscriptionDescription}>
                  Upgrade to premium for unlimited access to all videos
                </Text>
                <TouchableOpacity
                  style={styles.subscribeButton}
                  onPress={handleSubscribe}
                  disabled={loading}
                >
                  <Ionicons name="sparkles" size={20} color="#fff" />
                  <Text style={styles.subscribeButtonText}>
                    {loading ? 'Processing...' : 'Upgrade to Premium'}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </View>

      {user?.isAdmin && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Admin Panel</Text>
          <TouchableOpacity
            style={styles.adminButton}
            onPress={() => router.push('/admin')}
          >
            <Ionicons name="settings" size={20} color={COLORS.primary} />
            <Text style={styles.adminButtonText}>Go to Admin Dashboard</Text>
            <Ionicons name="arrow-forward" size={20} color={COLORS.gray} />
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Actions</Text>
        <TouchableOpacity 
          style={[styles.actionButton, logoutLoading && styles.actionButtonDisabled]} 
          onPress={handleLogout}
          disabled={logoutLoading}
        >
          {logoutLoading ? (
            <Ionicons name="refresh" size={20} color={COLORS.danger} />
          ) : (
            <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
          )}
          <Text style={[styles.actionButtonText, { color: COLORS.danger }]}>
            {logoutLoading ? 'Logging out...' : 'Logout'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: COLORS.primary,
    padding: 24,
    paddingTop: 48,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  avatarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  userPhone: { // ✅ UPDATED: Changed from userEmail to userPhone
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 8,
  },
  badgeContainer: {
    flexDirection: 'row',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  adminBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  premiumBadge: {
    backgroundColor: 'rgba(255, 215, 0, 0.2)',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 4,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 12,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  infoLabel: {
    fontSize: 14,
    color: COLORS.gray,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.dark,
  },
  subscriptionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  subscriptionActive: {
    alignItems: 'center',
  },
  subscriptionInactive: {
    alignItems: 'center',
  },
  subscriptionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginTop: 16,
    marginBottom: 8,
  },
  subscriptionExpiry: {
    fontSize: 14,
    color: COLORS.gray,
    marginBottom: 4,
  },
  daysRemaining: {
    fontSize: 16,
    color: COLORS.success,
    fontWeight: 'bold',
  },
  subscriptionDescription: {
    fontSize: 14,
    color: COLORS.gray,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  subscribeButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  subscribeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  adminButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  adminButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.dark,
    marginLeft: 12,
  },
  actionButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  actionButtonDisabled: {
    opacity: 0.6,
  },
  actionButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 12,
  },
});