import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../utils/constants';
import { useAuth } from '../../hooks/useAuth';

// Mock admin stats
const MOCK_STATS = {
  totalUsers: 1542,
  totalVideos: 324,
  totalSubscribedUsers: 845,
  newUsersLast7Days: 128,
  totalViews: 1254300,
};

// Mock recent videos
const MOCK_RECENT_VIDEOS = [
  {
    id: '1',
    title: 'React Native Tutorial Part 1',
    views: 15400,
    uploadDate: '2024-01-20',
    status: 'published',
  },
  {
    id: '2',
    title: 'Advanced JavaScript Masterclass',
    views: 9800,
    uploadDate: '2024-01-19',
    status: 'published',
  },
  {
    id: '3',
    title: 'UI/UX Design Principles',
    views: 23400,
    uploadDate: '2024-01-18',
    status: 'published',
  },
  {
    id: '4',
    title: 'Machine Learning Basics',
    views: 5600,
    uploadDate: '2024-01-17',
    status: 'draft',
  },
  {
    id: '5',
    title: 'Mobile App Security',
    views: 3200,
    uploadDate: '2024-01-16',
    status: 'published',
  },
];

// Mock recent users
const MOCK_RECENT_USERS = [
  {
    id: '1',
    name: 'John Doe',
    phoneNumber: '0123456789',
    joinDate: '2024-01-20',
    isSubscribed: true,
  },
  {
    id: '2',
    name: 'Jane Smith',
    phoneNumber: '0123456789',
    joinDate: '2024-01-19',
    isSubscribed: false,
  },
  {
    id: '3',
    name: 'Alex Johnson',
    phoneNumber: '0123456789',
    joinDate: '2024-01-18',
    isSubscribed: true,
  },
  {
    id: '4',
    name: 'Sarah Wilson',
    phoneNumber: '0123456789',
    joinDate: '2024-01-17',
    isSubscribed: false,
  },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(MOCK_STATS);
  const [recentVideos, setRecentVideos] = useState(MOCK_RECENT_VIDEOS);
  const [recentUsers, setRecentUsers] = useState(MOCK_RECENT_USERS);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    // Simulate API refresh
    setTimeout(() => {
      setRefreshing(false);
      Alert.alert('Refreshed', 'Dashboard data has been updated');
    }, 1500);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return COLORS.success;
      case 'draft':
        return COLORS.warning;
      case 'processing':
        return COLORS.secondary;
      default:
        return COLORS.gray;
    }
  };

  const renderStatsCards = () => (
    <View style={styles.statsGrid}>
      <View style={styles.statCard}>
        <View style={[styles.statIcon, { backgroundColor: 'rgba(255, 107, 107, 0.1)' }]}>
          <Ionicons name="people" size={24} color={COLORS.primary} />
        </View>
        <Text style={styles.statNumber}>{formatNumber(stats.totalUsers)}</Text>
        <Text style={styles.statLabel}>Total Users</Text>
        <Text style={styles.statChange}>+{stats.newUsersLast7Days} this week</Text>
      </View>

      <View style={styles.statCard}>
        <View style={[styles.statIcon, { backgroundColor: 'rgba(78, 205, 196, 0.1)' }]}>
          <Ionicons name="film" size={24} color={COLORS.secondary} />
        </View>
        <Text style={styles.statNumber}>{formatNumber(stats.totalVideos)}</Text>
        <Text style={styles.statLabel}>Total Videos</Text>
        <Text style={styles.statChange}>15 uploaded today</Text>
      </View>

      <View style={styles.statCard}>
        <View style={[styles.statIcon, { backgroundColor: 'rgba(255, 212, 59, 0.1)' }]}>
          <Ionicons name="star" size={24} color={COLORS.warning} />
        </View>
        <Text style={styles.statNumber}>{formatNumber(stats.totalSubscribedUsers)}</Text>
        <Text style={styles.statLabel}>Subscribed Users</Text>
        <Text style={styles.statChange}>54.8% of total</Text>
      </View>

      <View style={styles.statCard}>
        <View style={[styles.statIcon, { backgroundColor: 'rgba(81, 207, 102, 0.1)' }]}>
          <Ionicons name="eye" size={24} color={COLORS.success} />
        </View>
        <Text style={styles.statNumber}>{formatNumber(stats.totalViews)}</Text>
        <Text style={styles.statLabel}>Total Views</Text>
        <Text style={styles.statChange}>+12K today</Text>
      </View>
    </View>
  );

  const renderQuickActions = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
      </View>
      <View style={styles.actionsGrid}>
        <TouchableOpacity 
          style={styles.actionCard}
          onPress={() => router.push('/admin/UploadVideoScreen')}
        >
          <View style={[styles.actionIcon, { backgroundColor: 'rgba(255, 107, 107, 0.1)' }]}>
            <Ionicons name="cloud-upload" size={28} color={COLORS.primary} />
          </View>
          <Text style={styles.actionTitle}>Upload Video</Text>
          <Text style={styles.actionDesc}>Add new content</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionCard}
          onPress={() => router.push('/admin/VideoListScreen')}
        >
          <View style={[styles.actionIcon, { backgroundColor: 'rgba(78, 205, 196, 0.1)' }]}>
            <Ionicons name="videocam" size={28} color={COLORS.secondary} />
          </View>
          <Text style={styles.actionTitle}>Manage Videos</Text>
          <Text style={styles.actionDesc}>Edit, delete videos</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionCard}
          onPress={() => router.push('/admin/AdminProfileScreen')}
        >
          <View style={[styles.actionIcon, { backgroundColor: 'rgba(255, 212, 59, 0.1)' }]}>
            <Ionicons name="people" size={28} color={COLORS.warning} />
          </View>
          <Text style={styles.actionTitle}>User Management</Text>
          <Text style={styles.actionDesc}>Manage users</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionCard}
          onPress={() => Alert.alert('Analytics', 'View detailed analytics')}
        >
          <View style={[styles.actionIcon, { backgroundColor: 'rgba(81, 207, 102, 0.1)' }]}>
            <Ionicons name="stats-chart" size={28} color={COLORS.success} />
          </View>
          <Text style={styles.actionTitle}>Analytics</Text>
          <Text style={styles.actionDesc}>View insights</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderRecentVideos = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Videos</Text>
        <TouchableOpacity onPress={() => router.push('/admin/VideoListScreen')}>
          <Text style={styles.seeAllText}>View All</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.tableContainer}>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderCell, { flex: 3 }]}>Title</Text>
          <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Views</Text>
          <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Date</Text>
          <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Status</Text>
          <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Actions</Text>
        </View>
        {recentVideos.map((video) => (
          <View key={video.id} style={styles.tableRow}>
            <Text style={[styles.tableCell, { flex: 3 }]} numberOfLines={1}>
              {video.title}
            </Text>
            <Text style={[styles.tableCell, { flex: 1 }]}>{formatNumber(video.views)}</Text>
            <Text style={[styles.tableCell, { flex: 1 }]}>{video.uploadDate}</Text>
            <View style={[styles.tableCell, { flex: 1 }]}>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(video.status) + '20' }]}>
                <Text style={[styles.statusText, { color: getStatusColor(video.status) }]}>
                  {video.status}
                </Text>
              </View>
            </View>
            <View style={[styles.tableCell, { flex: 1, flexDirection: 'row' }]}>
              <TouchableOpacity style={styles.actionButtonSmall}>
                <Ionicons name="create-outline" size={16} color={COLORS.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButtonSmall}>
                <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  const renderRecentUsers = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Users</Text>
        <TouchableOpacity onPress={() => router.push('/admin/AdminScreen')}>
          <Text style={styles.seeAllText}>View All</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.tableContainer}>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderCell, { flex: 2 }]}>Name</Text>
          <Text style={[styles.tableHeaderCell, { flex: 2 }]}>phoneNumber</Text>
          <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Join Date</Text>
          <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Status</Text>
          <Text style={[styles.tableHeaderCell, { flex: 1 }]}>Actions</Text>
        </View>
        {recentUsers.map((user) => (
          <View key={user.id} style={styles.tableRow}>
            <Text style={[styles.tableCell, { flex: 2 }]}>{user.name}</Text>
            <Text style={[styles.tableCell, { flex: 2 }]} numberOfLines={1}>{user.phoneNumber}</Text>
            <Text style={[styles.tableCell, { flex: 1 }]}>{user.joinDate}</Text>
            <View style={[styles.tableCell, { flex: 1 }]}>
              <View style={[
                styles.statusBadge, 
                { 
                  backgroundColor: user.isSubscribed 
                    ? 'rgba(81, 207, 102, 0.1)' 
                    : 'rgba(108, 117, 125, 0.1)' 
                }
              ]}>
                <Text style={[
                  styles.statusText, 
                  { color: user.isSubscribed ? COLORS.success : COLORS.gray }
                ]}>
                  {user.isSubscribed ? 'Subscribed' : 'Free'}
                </Text>
              </View>
            </View>
            <View style={[styles.tableCell, { flex: 1, flexDirection: 'row' }]}>
              <TouchableOpacity style={styles.actionButtonSmall}>
                <Ionicons name="mail-outline" size={16} color={COLORS.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButtonSmall}>
                <Ionicons name="create-outline" size={16} color={COLORS.secondary} />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.adminName}>{user?.name || 'Admin'}</Text>
          <Text style={styles.adminRole}>Administrator</Text>
        </View>
        <TouchableOpacity 
          style={styles.profileButton}
          onPress={() => router.push('/admin/AdminProfileScreen')}
        >
          <View style={styles.profileAvatar}>
            <Text style={styles.profileAvatarText}>
              {user?.name?.charAt(0).toUpperCase() || 'A'}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      {renderStatsCards()}
      {renderQuickActions()}
      {renderRecentVideos()}
      {renderRecentUsers()}

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Last updated: {new Date().toLocaleString()}
        </Text>
        <Text style={styles.footerSubtext}>
          Admin Dashboard • Video Streaming App
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.gray,
  },
  header: {
    backgroundColor: '#fff',
    padding: 24,
    paddingTop: 48,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  greeting: {
    fontSize: 14,
    color: COLORS.gray,
  },
  adminName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginTop: 4,
  },
  adminRole: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '500',
    marginTop: 2,
  },
  profileButton: {
    padding: 4,
  },
  profileAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileAvatarText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 16,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  statIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.gray,
    marginBottom: 4,
  },
  statChange: {
    fontSize: 10,
    color: COLORS.success,
    fontWeight: '500',
  },
  section: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  seeAllText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  actionCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  actionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 4,
    textAlign: 'center',
  },
  actionDesc: {
    fontSize: 12,
    color: COLORS.gray,
    textAlign: 'center',
  },
  tableContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  tableHeaderCell: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray,
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    alignItems: 'center',
  },
  tableCell: {
    fontSize: 13,
    color: COLORS.dark,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
  },
  actionButtonSmall: {
    padding: 4,
    marginHorizontal: 2,
  },
  footer: {
    alignItems: 'center',
    padding: 24,
    paddingBottom: 32,
  },
  footerText: {
    fontSize: 12,
    color: COLORS.gray,
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 10,
    color: COLORS.gray,
    opacity: 0.7,
  },
});