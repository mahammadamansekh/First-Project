import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  FlatList,
  Switch,
  Modal,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../utils/constants';

// Mock videos data
const MOCK_VIDEOS = [
  {
    id: '1',
    title: 'React Native Tutorial - Part 1',
    category: 'Education',
    views: 15400,
    uploadDate: '2024-01-20',
    duration: '15:30',
    isFree: true,
    isFeatured: true,
    status: 'published',
  },
  {
    id: '2',
    title: 'Advanced JavaScript Patterns',
    category: 'Programming',
    views: 9800,
    uploadDate: '2024-01-19',
    duration: '22:45',
    isFree: false,
    isFeatured: true,
    status: 'published',
  },
  {
    id: '3',
    title: 'UI/UX Design Principles',
    category: 'Design',
    views: 23400,
    uploadDate: '2024-01-18',
    duration: '18:20',
    isFree: true,
    isFeatured: false,
    status: 'published',
  },
  {
    id: '4',
    title: 'Machine Learning Basics',
    category: 'AI',
    views: 5600,
    uploadDate: '2024-01-17',
    duration: '28:10',
    isFree: false,
    isFeatured: false,
    status: 'draft',
  },
  {
    id: '5',
    title: 'Mobile App Security',
    category: 'Security',
    views: 3200,
    uploadDate: '2024-01-16',
    duration: '35:45',
    isFree: true,
    isFeatured: false,
    status: 'published',
  },
  {
    id: '6',
    title: 'Web Development 2024',
    category: 'Programming',
    views: 18900,
    uploadDate: '2024-01-15',
    duration: '42:30',
    isFree: false,
    isFeatured: true,
    status: 'published',
  },
  {
    id: '7',
    title: 'Data Structures & Algorithms',
    category: 'Education',
    views: 8700,
    uploadDate: '2024-01-14',
    duration: '56:15',
    isFree: false,
    isFeatured: false,
    status: 'processing',
  },
  {
    id: '8',
    title: 'Cloud Computing Fundamentals',
    category: 'Technology',
    views: 4500,
    uploadDate: '2024-01-13',
    duration: '33:20',
    isFree: true,
    isFeatured: false,
    status: 'published',
  },
];

const CATEGORIES = [
  'All',
  'Education',
  'Programming',
  'Design',
  'AI',
  'Security',
  'Technology',
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
  { value: 'processing', label: 'Processing' },
];

export default function VideoManagementScreen() {
  const [videos, setVideos] = useState(MOCK_VIDEOS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showFreeOnly, setShowFreeOnly] = useState(false);
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<any>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Filter videos
  const filteredVideos = videos.filter(video => {
    const matchesSearch = searchQuery === '' || 
      video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || 
      video.category === selectedCategory;
    
    const matchesStatus = selectedStatus === 'all' || 
      video.status === selectedStatus;
    
    const matchesFree = !showFreeOnly || video.isFree;
    const matchesFeatured = !showFeaturedOnly || video.isFeatured;
    
    return matchesSearch && matchesCategory && matchesStatus && matchesFree && matchesFeatured;
  });

  const handleDeleteVideo = (videoId: string) => {
    Alert.alert(
      'Delete Video',
      'Are you sure you want to delete this video?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setVideos(prev => prev.filter(v => v.id !== videoId));
            Alert.alert('Success', 'Video deleted successfully');
          }
        }
      ]
    );
  };

  const handleBulkDelete = () => {
    Alert.alert(
      'Bulk Delete',
      'Delete all filtered videos?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: () => {
            setVideos(prev => prev.filter(v => 
              !filteredVideos.some(fv => fv.id === v.id)
            ));
            Alert.alert('Success', `${filteredVideos.length} videos deleted`);
          }
        }
      ]
    );
  };

  const handleToggleFree = (videoId: string) => {
    setVideos(prev => prev.map(video => 
      video.id === videoId ? { ...video, isFree: !video.isFree } : video
    ));
  };

  const handleToggleFeatured = (videoId: string) => {
    setVideos(prev => prev.map(video => 
      video.id === videoId ? { ...video, isFeatured: !video.isFeatured } : video
    ));
  };

  const handleEditVideo = (video: any) => {
    setSelectedVideo(video);
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    if (selectedVideo) {
      setVideos(prev => prev.map(video => 
        video.id === selectedVideo.id ? selectedVideo : video
      ));
      setShowEditModal(false);
      setSelectedVideo(null);
      Alert.alert('Success', 'Video updated successfully');
    }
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

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  const renderVideoItem = ({ item }: any) => (
    <View style={styles.videoCard}>
      <View style={styles.videoHeader}>
        <View style={styles.videoTitleContainer}>
          <Text style={styles.videoTitle} numberOfLines={1}>{item.title}</Text>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
        </View>
        <View style={styles.videoActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleEditVideo(item)}
          >
            <Ionicons name="create-outline" size={18} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => handleDeleteVideo(item.id)}
          >
            <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.videoDetails}>
        <View style={styles.detailRow}>
          <View style={styles.detailItem}>
            <Ionicons name="eye-outline" size={14} color={COLORS.gray} />
            <Text style={styles.detailText}>{formatNumber(item.views)} views</Text>
          </View>
          <View style={styles.detailItem}>
            <Ionicons name="time-outline" size={14} color={COLORS.gray} />
            <Text style={styles.detailText}>{item.duration}</Text>
          </View>
          <View style={styles.detailItem}>
            <Ionicons name="calendar-outline" size={14} color={COLORS.gray} />
            <Text style={styles.detailText}>{item.uploadDate}</Text>
          </View>
        </View>

        <View style={styles.statusRow}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {item.status.toUpperCase()}
            </Text>
          </View>
          
          <View style={styles.toggleContainer}>
            <TouchableOpacity 
              style={[styles.toggleButton, item.isFree && styles.toggleButtonActive]}
              onPress={() => handleToggleFree(item.id)}
            >
              <Ionicons 
                name={item.isFree ? 'lock-open' : 'lock-closed'} 
                size={14} 
                color={item.isFree ? COLORS.success : COLORS.gray} 
              />
              <Text style={[styles.toggleText, item.isFree && styles.toggleTextActive]}>
                {item.isFree ? 'Free' : 'Premium'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.toggleButton, item.isFeatured && styles.toggleButtonActive]}
              onPress={() => handleToggleFeatured(item.id)}
            >
              <Ionicons 
                name={item.isFeatured ? 'star' : 'star-outline'} 
                size={14} 
                color={item.isFeatured ? COLORS.warning : COLORS.gray} 
              />
              <Text style={[styles.toggleText, item.isFeatured && styles.toggleTextActive]}>
                {item.isFeatured ? 'Featured' : 'Feature'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  const renderFilters = () => (
    <View style={styles.filtersContainer}>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={COLORS.gray} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search videos..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={COLORS.gray}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={COLORS.gray} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesScroll}
      >
        {CATEGORIES.map(category => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryFilter,
              selectedCategory === category && styles.categoryFilterActive
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text style={[
              styles.categoryFilterText,
              selectedCategory === category && styles.categoryFilterTextActive
            ]}>
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.filterRow}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.statusScroll}
        >
          {STATUS_OPTIONS.map(status => (
            <TouchableOpacity
              key={status.value}
              style={[
                styles.statusFilter,
                selectedStatus === status.value && styles.statusFilterActive
              ]}
              onPress={() => setSelectedStatus(status.value)}
            >
              <Text style={[
                styles.statusFilterText,
                selectedStatus === status.value && styles.statusFilterTextActive
              ]}>
                {status.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.toggleFilters}>
          <View style={styles.toggleFilter}>
            <Ionicons name="lock-open" size={16} color={COLORS.gray} />
            <Text style={styles.toggleLabel}>Free Only</Text>
            <Switch
              value={showFreeOnly}
              onValueChange={setShowFreeOnly}
              trackColor={{ false: '#ddd', true: COLORS.primary }}
              thumbColor="#fff"
            />
          </View>
          <View style={styles.toggleFilter}>
            <Ionicons name="star" size={16} color={COLORS.gray} />
            <Text style={styles.toggleLabel}>Featured Only</Text>
            <Switch
              value={showFeaturedOnly}
              onValueChange={setShowFeaturedOnly}
              trackColor={{ false: '#ddd', true: COLORS.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>
      </View>

      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          Showing {filteredVideos.length} of {videos.length} videos
        </Text>
        {filteredVideos.length > 0 && (
          <TouchableOpacity 
            style={styles.bulkDeleteButton}
            onPress={handleBulkDelete}
          >
            <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
            <Text style={styles.bulkDeleteText}>Delete All</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.dark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Video Management</Text>
        <TouchableOpacity 
          style={styles.newButton}
          onPress={() => router.push('/admin/UploadVideoScreen')}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.newButtonText}>New</Text>
        </TouchableOpacity>
      </View>

      {renderFilters()}

      {/* Videos List */}
      <FlatList
        data={filteredVideos}
        renderItem={renderVideoItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="film-outline" size={60} color={COLORS.gray} />
            <Text style={styles.emptyTitle}>No videos found</Text>
            <Text style={styles.emptyText}>
              Try changing your filters or upload a new video
            </Text>
            <TouchableOpacity 
              style={styles.emptyButton}
              onPress={() => router.push('/admin/UploadVideoScreen')}
            >
              <Ionicons name="cloud-upload" size={20} color="#fff" />
              <Text style={styles.emptyButtonText}>Upload New Video</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Edit Modal */}
      <Modal
        visible={showEditModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Video</Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.dark} />
              </TouchableOpacity>
            </View>

            {selectedVideo && (
              <ScrollView style={styles.modalBody}>
                <View style={styles.modalInputGroup}>
                  <Text style={styles.modalLabel}>Title</Text>
                  <TextInput
                    style={styles.modalInput}
                    value={selectedVideo.title}
                    onChangeText={(text) => setSelectedVideo({...selectedVideo, title: text})}
                  />
                </View>

                <View style={styles.modalInputGroup}>
                  <Text style={styles.modalLabel}>Category</Text>
                  <View style={styles.modalCategories}>
                    {['Education', 'Programming', 'Design', 'AI', 'Security'].map(category => (
                      <TouchableOpacity
                        key={category}
                        style={[
                          styles.modalCategory,
                          selectedVideo.category === category && styles.modalCategoryActive
                        ]}
                        onPress={() => setSelectedVideo({...selectedVideo, category})}
                      >
                        <Text style={[
                          styles.modalCategoryText,
                          selectedVideo.category === category && styles.modalCategoryTextActive
                        ]}>
                          {category}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.modalRow}>
                  <View style={styles.modalToggle}>
                    <Text style={styles.modalLabel}>Free Video</Text>
                    <Switch
                      value={selectedVideo.isFree}
                      onValueChange={(value) => setSelectedVideo({...selectedVideo, isFree: value})}
                      trackColor={{ false: '#ddd', true: COLORS.primary }}
                      thumbColor="#fff"
                    />
                  </View>
                  <View style={styles.modalToggle}>
                    <Text style={styles.modalLabel}>Featured</Text>
                    <Switch
                      value={selectedVideo.isFeatured}
                      onValueChange={(value) => setSelectedVideo({...selectedVideo, isFeatured: value})}
                      trackColor={{ false: '#ddd', true: COLORS.primary }}
                      thumbColor="#fff"
                    />
                  </View>
                </View>

                <View style={styles.modalInputGroup}>
                  <Text style={styles.modalLabel}>Status</Text>
                  <View style={styles.modalStatuses}>
                    {['published', 'draft', 'processing'].map(status => (
                      <TouchableOpacity
                        key={status}
                        style={[
                          styles.modalStatus,
                          selectedVideo.status === status && styles.modalStatusActive
                        ]}
                        onPress={() => setSelectedVideo({...selectedVideo, status})}
                      >
                        <Text style={[
                          styles.modalStatusText,
                          selectedVideo.status === status && styles.modalStatusTextActive
                        ]}>
                          {status.toUpperCase()}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </ScrollView>
            )}

            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.modalCancelButton}
                onPress={() => setShowEditModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalSaveButton}
                onPress={handleSaveEdit}
              >
                <Text style={styles.modalSaveText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  newButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  newButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  filtersContainer: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 1,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.dark,
  },
  categoriesScroll: {
    marginHorizontal: -4,
    marginBottom: 12,
  },
  categoryFilter: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 20,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  categoryFilterActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryFilterText: {
    fontSize: 12,
    color: COLORS.gray,
    fontWeight: '500',
  },
  categoryFilterTextActive: {
    color: '#fff',
  },
  filterRow: {
    marginBottom: 12,
  },
  statusScroll: {
    marginHorizontal: -4,
    marginBottom: 12,
  },
  statusFilter: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    marginHorizontal: 4,
  },
  statusFilterActive: {
    backgroundColor: COLORS.primary,
  },
  statusFilterText: {
    fontSize: 11,
    color: COLORS.gray,
    fontWeight: '500',
  },
  statusFilterTextActive: {
    color: '#fff',
  },
  toggleFilters: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  toggleFilter: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  toggleLabel: {
    fontSize: 12,
    color: COLORS.gray,
    marginLeft: 8,
    marginRight: 8,
    flex: 1,
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  statsText: {
    fontSize: 12,
    color: COLORS.gray,
  },
  bulkDeleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderRadius: 6,
  },
  bulkDeleteText: {
    fontSize: 12,
    color: COLORS.danger,
    fontWeight: '500',
    marginLeft: 4,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  videoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  videoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  videoTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  categoryText: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: '500',
  },
  videoActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 4,
    marginLeft: 8,
  },
  videoDetails: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 12,
    color: COLORS.gray,
    marginLeft: 4,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  toggleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  toggleButtonActive: {
    backgroundColor: COLORS.primary + '10',
    borderColor: COLORS.primary,
  },
  toggleText: {
    fontSize: 11,
    color: COLORS.gray,
    marginLeft: 4,
  },
  toggleTextActive: {
    color: COLORS.primary,
    fontWeight: '500',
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
    marginTop: 24,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.gray,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    width: '100%',
    maxWidth: 500,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  modalBody: {
    padding: 20,
  },
  modalInputGroup: {
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: 8,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: COLORS.dark,
    backgroundColor: '#f8f9fa',
  },
  modalCategories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  modalCategory: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  modalCategoryActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  modalCategoryText: {
    fontSize: 12,
    color: COLORS.gray,
    fontWeight: '500',
  },
  modalCategoryTextActive: {
    color: '#fff',
  },
  modalRow: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 20,
  },
  modalToggle: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalStatuses: {
    flexDirection: 'row',
    gap: 8,
  },
  modalStatus: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  modalStatusActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  modalStatusText: {
    fontSize: 12,
    color: COLORS.gray,
    fontWeight: '500',
  },
  modalStatusTextActive: {
    color: '#fff',
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalCancelText: {
    color: COLORS.gray,
    fontSize: 16,
    fontWeight: '500',
  },
  modalSaveButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalSaveText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
});