import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import { COLORS } from '../../utils/constants';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { videoService } from '../../services/video';
import { Video, VideoResponse } from '../../types/index';
import { VideoCard } from '@/components/VideoCard';

// Static categories for UI
const CATEGORIES = [
  { id: 'all', name: 'All', icon: 'grid' },
  { id: 'action', name: 'Action', icon: 'flash' },
  { id: 'comedy', name: 'Comedy', icon: 'happy' },
  { id: 'drama', name: 'Drama', icon: 'film' },
  { id: 'documentary', name: 'Documentary', icon: 'document' },
  { id: 'sci-fi', name: 'Sci-Fi', icon: 'rocket' },
  { id: 'horror', name: 'Horror', icon: 'skull' },
  { id: 'romance', name: 'Romance', icon: 'heart' },
  { id: 'animation', name: 'Animation', icon: 'color-palette' },
  { id: 'education', name: 'Education', icon: 'school' },
  { id: 'music', name: 'Music', icon: 'musical-notes' },
];

// Fallback thumbnail images
const FALLBACK_THUMBNAILS = [
  'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=225&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400&h=225&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=225&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=225&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=225&fit=crop&auto=format',
];

export default function HomeScreen() {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [videos, setVideos] = useState<Video[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Get fallback thumbnail
  const getFallbackThumbnail = (index: number): string => {
    return FALLBACK_THUMBNAILS[index % FALLBACK_THUMBNAILS.length];
  };

  // Format thumbnail URL
  const formatThumbnailUrl = (url: string | undefined): string => {
    if (!url || url.trim() === '') {
      return getFallbackThumbnail(0);
    }
    
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    
    if (url.startsWith('/uploads/')) {
      const baseUrl = 'http://10.43.219.66:5000';
      return baseUrl + url;
    }
    
    return getFallbackThumbnail(0);
  };

  // Fetch videos from API
  const fetchVideos = async (isRefreshing = false) => {
    try {
      if (isRefreshing) {
        setRefreshing(true);
        setPage(1);
      } else {
        if (isRefreshing || page === 1) {
          setLoading(true);
        }
      }

      console.log('========================================');
      console.log('📥 [HomeScreen] Fetching videos');
      console.log('========================================');
      console.log('Page:', isRefreshing ? 1 : page);
      console.log('Category:', selectedCategory);
      console.log('Search:', searchQuery);
      console.log('========================================');

      const response = await videoService.getAllVideos(
        isRefreshing ? 1 : page,
        10,
        selectedCategory !== 'all' ? selectedCategory : undefined,
        searchQuery || undefined,
        undefined
      );

      if (response.success && response.data) {
        console.log('✅ [HomeScreen] Videos fetched:', response.data.length);
        
        const formattedVideos = response.data.map(video => ({
          ...video,
          thumbnailUrl: formatThumbnailUrl(video.thumbnailUrl)
        }));

        if (isRefreshing || page === 1) {
          setVideos(formattedVideos);
        } else {
          setVideos(prev => [...prev, ...formattedVideos]);
        }

        const totalItems = response.pagination?.total || 0;
        const currentItems = (isRefreshing ? 1 : page) * 10;
        setHasMore(currentItems < totalItems);
      } else {
        console.error('❌ [HomeScreen] Failed to fetch videos');
        Alert.alert('Error', response.message || 'Failed to load videos');
      }
    } catch (error: any) {
      console.error('❌ [HomeScreen] Error:', error.message);
      Alert.alert(
        'Connection Error',
        'Unable to connect to server. Please check your internet connection.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchVideos();
  }, [selectedCategory, searchQuery]);

  // Load more videos when reaching end
  const loadMoreVideos = () => {
    if (!loading && hasMore && videos.length > 0) {
      setPage(prev => prev + 1);
      fetchVideos();
    }
  };

  // Handle refresh
  const onRefresh = () => {
    fetchVideos(true);
  };

  // Handle video press - UPDATED with better logging
  const handleVideoPress = (videoId: string) => {
    console.log('========================================');
    console.log('🎬 [HomeScreen] Video card pressed');
    console.log('========================================');
    console.log('Video ID:', videoId);
    console.log('Will navigate to:', `/video/${videoId}`);
    console.log('========================================');
    
    // Increment views in background (don't wait for it)
    videoService.incrementViews(videoId).catch((err) => {
      console.log('⚠️ [HomeScreen] View increment failed (non-critical):', err.message);
    });
    
    // Navigate to video player
    try {
      console.log('🚀 [HomeScreen] Navigating now...');
      router.push(`/video/${videoId}`);
      console.log('✅ [HomeScreen] Navigation called');
    } catch (error: any) {
      console.error('❌ [HomeScreen] Navigation error:', error.message);
      Alert.alert('Error', 'Failed to open video');
    }
  };

  // Handle subscribe button
  const handleSubscribe = () => {
    router.push('/subscription');
  };

  // Handle search input change
  const handleSearchChange = (text: string) => {
    setSearchQuery(text);
    if (text !== searchQuery) {
      setPage(1);
    }
  };

  // Render header component
  const renderHeader = () => (
    <View style={styles.header}>
      {/* Welcome Section */}
      <View style={styles.welcomeSection}>
        <View>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.name || 'Guest'}</Text>
        </View>
        <TouchableOpacity 
          style={styles.notificationButton}
          onPress={() => Alert.alert('Notifications', 'No new notifications')}
        >
          <Ionicons name="notifications-outline" size={24} color={COLORS.dark} />
          <View style={styles.notificationBadge}>
            <Text style={styles.notificationText}>3</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={COLORS.gray} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search videos, categories..."
          value={searchQuery}
          onChangeText={handleSearchChange}
          placeholderTextColor={COLORS.gray}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={COLORS.gray} />
          </TouchableOpacity>
        )}
      </View>

      {/* Subscription Banner */}
      {!user?.isSubscribed && (
        <TouchableOpacity style={styles.premiumBanner} onPress={handleSubscribe}>
          <View style={styles.premiumContent}>
            <Ionicons name="diamond" size={24} color="#FFD700" />
            <View style={styles.premiumTextContainer}>
              <Text style={styles.premiumTitle}>Go Premium</Text>
              <Text style={styles.premiumSubtitle}>Unlock all videos • No ads • Offline viewing</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#fff" />
        </TouchableOpacity>
      )}

      {/* Categories */}
      <View style={styles.categoriesSection}>
        <Text style={styles.sectionTitle}>Categories</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesScroll}
        >
          {CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryButton,
                selectedCategory === category.id && styles.categoryButtonActive
              ]}
              onPress={() => setSelectedCategory(category.id)}
            >
              <Ionicons 
                name={category.icon as any} 
                size={20} 
                color={selectedCategory === category.id ? '#fff' : COLORS.primary} 
              />
              <Text style={[
                styles.categoryText,
                selectedCategory === category.id && styles.categoryTextActive
              ]}>
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Featured Videos Title */}
      <View style={styles.featuredHeader}>
        <Text style={styles.sectionTitle}>
          {searchQuery ? 'Search Results' : 'Featured Videos'}
        </Text>
        <Text style={styles.videoCount}>
          {videos.length} {videos.length === 1 ? 'video' : 'videos'}
        </Text>
      </View>
    </View>
  );

  // Render video item using VideoCard component
  const renderVideoItem = ({ item, index }: { item: Video; index: number }) => {
    console.log('🎨 [HomeScreen] Rendering video card:', item._id);
    
    return (
      <VideoCard
        key={item._id}
        id={item._id}
        title={item.title}
        description={item.description}
        thumbnailUrl={item.thumbnailUrl || getFallbackThumbnail(index)}
        duration={item.duration}
        views={item.views}
        category={item.category}
        isFree={item.isFree}
        uploadedBy={item.uploadedBy?.name || 'Unknown'}
        onPress={handleVideoPress}
        style={styles.videoCard}
      />
    );
  };

  // Render footer with loading indicator
  const renderFooter = () => {
    if (!loading || page === 1) return null;
    
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={COLORS.primary} />
        <Text style={styles.footerText}>Loading more videos...</Text>
      </View>
    );
  };

  // Render empty state
  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="search" size={60} color={COLORS.gray} />
      <Text style={styles.emptyTitle}>No videos found</Text>
      <Text style={styles.emptyText}>
        {searchQuery 
          ? 'Try different search terms' 
          : selectedCategory !== 'all'
          ? 'No videos available in this category'
          : 'No videos available yet'}
      </Text>
      <TouchableOpacity 
        style={styles.emptyButton}
        onPress={() => {
          setSearchQuery('');
          setSelectedCategory('all');
          fetchVideos(true);
        }}
      >
        <Text style={styles.emptyButtonText}>Refresh</Text>
      </TouchableOpacity>
    </View>
  );

  // Show loading screen on initial load
  if (loading && videos.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading videos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={videos}
        renderItem={renderVideoItem}
        keyExtractor={(item) => item._id}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        onEndReached={loadMoreVideos}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={5}
      />
    </View>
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
    backgroundColor: '#f8f9fa',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.dark,
    textAlign: 'center',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
  },
  welcomeSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 14,
    color: COLORS.gray,
  },
  userName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginTop: 2,
  },
  notificationButton: {
    position: 'relative',
    padding: 8,
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: COLORS.primary,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f3f5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: COLORS.dark,
  },
  premiumBanner: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  premiumContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  premiumTextContainer: {
    marginLeft: 12,
  },
  premiumTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  premiumSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  categoriesSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 12,
  },
  categoriesScroll: {
    marginHorizontal: -4,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  categoryButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryText: {
    marginLeft: 6,
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  categoryTextActive: {
    color: '#fff',
  },
  featuredHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  videoCount: {
    fontSize: 14,
    color: COLORS.gray,
    fontWeight: '500',
  },
  listContent: {
    paddingBottom: 32,
  },
  videoCard: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  footerLoader: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    marginTop: 8,
    fontSize: 14,
    color: COLORS.gray,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginTop: 20,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.gray,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  emptyButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
});

