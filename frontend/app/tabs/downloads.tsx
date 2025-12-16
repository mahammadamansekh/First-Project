import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../utils/constants';

// Mock downloaded videos data
const DOWNLOADED_VIDEOS = [
  {
    id: '1',
    title: 'Complete React Native Course',
    duration: '2:15:30',
    size: '1.2 GB',
    downloadedDate: '2024-01-15',
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=225&fit=crop',
    isWatched: true,
  },
  {
    id: '2',
    title: 'Advanced JavaScript Masterclass',
    duration: '3:45:20',
    size: '2.1 GB',
    downloadedDate: '2024-01-10',
    thumbnail: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400&h=225&fit=crop',
    isWatched: false,
  },
  {
    id: '3',
    title: 'UI/UX Design Fundamentals',
    duration: '1:30:15',
    size: '850 MB',
    downloadedDate: '2024-01-05',
    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=225&fit=crop',
    isWatched: true,
  },
  {
    id: '4',
    title: 'Machine Learning Basics',
    duration: '4:20:45',
    size: '3.2 GB',
    downloadedDate: '2024-01-01',
    thumbnail: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=225&fit=crop',
    isWatched: false,
  },
];

export default function DownloadsScreen() {
  const [downloadedVideos, setDownloadedVideos] = useState(DOWNLOADED_VIDEOS);
  const [showWatchedOnly, setShowWatchedOnly] = useState(false);
  const [sortBy, setSortBy] = useState('date'); // date, size, name
  const [selectedVideo, setSelectedVideo] = useState<any>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Filter videos based on watched status
  const filteredVideos = downloadedVideos.filter(video => 
    !showWatchedOnly || video.isWatched
  );

  // Sort videos
  const sortedVideos = [...filteredVideos].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.downloadedDate).getTime() - new Date(a.downloadedDate).getTime();
    } else if (sortBy === 'size') {
      const sizeA = parseFloat(a.size);
      const sizeB = parseFloat(b.size);
      return sizeB - sizeA;
    } else {
      return a.title.localeCompare(b.title);
    }
  });

  const handlePlayVideo = (video: any) => {
    Alert.alert(
      'Play Video',
      `Would play: ${video.title}\n\nThis is offline playback in a real app.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Mark as Watched', 
          onPress: () => markAsWatched(video.id)
        },
        { text: 'Play' }
      ]
    );
  };

  const markAsWatched = (videoId: string) => {
    setDownloadedVideos(prev => 
      prev.map(video => 
        video.id === videoId ? { ...video, isWatched: true } : video
      )
    );
    Alert.alert('Success', 'Video marked as watched!');
  };

  const confirmDeleteVideo = (video: any) => {
    setSelectedVideo(video);
    setShowDeleteModal(true);
  };

  const deleteVideo = () => {
    if (selectedVideo) {
      setDownloadedVideos(prev => prev.filter(v => v.id !== selectedVideo.id));
      Alert.alert('Deleted', `${selectedVideo.title} has been deleted`);
      setShowDeleteModal(false);
      setSelectedVideo(null);
    }
  };

  const deleteAllVideos = () => {
    Alert.alert(
      'Delete All Videos',
      'Are you sure you want to delete all downloaded videos?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete All', 
          style: 'destructive',
          onPress: () => {
            setDownloadedVideos([]);
            Alert.alert('Success', 'All videos deleted');
          }
        }
      ]
    );
  };

  const calculateTotalSize = () => {
    const totalMB = downloadedVideos.reduce((total, video) => {
      const size = parseFloat(video.size);
      const unit = video.size.includes('GB') ? 1024 : 1;
      return total + (size * unit);
    }, 0);
    
    if (totalMB >= 1024) {
      return `${(totalMB / 1024).toFixed(1)} GB`;
    }
    return `${totalMB.toFixed(1)} MB`;
  };

  const renderVideoItem = ({ item }: any) => (
    <TouchableOpacity 
      style={styles.videoItem}
      onPress={() => handlePlayVideo(item)}
      onLongPress={() => confirmDeleteVideo(item)}
    >
      <View style={styles.thumbnailContainer}>
        <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
        <View style={styles.durationBadge}>
          <Ionicons name="time-outline" size={12} color="#fff" />
          <Text style={styles.durationText}>{item.duration}</Text>
        </View>
        {item.isWatched && (
          <View style={styles.watchedBadge}>
            <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
          </View>
        )}
      </View>
      
      <View style={styles.videoInfo}>
        <View style={styles.videoHeader}>
          <Text style={styles.videoTitle} numberOfLines={2}>{item.title}</Text>
          <TouchableOpacity 
            onPress={() => confirmDeleteVideo(item)}
            style={styles.deleteButton}
          >
            <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
          </TouchableOpacity>
        </View>
        
        <View style={styles.videoMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="download-outline" size={14} color={COLORS.gray} />
            <Text style={styles.metaText}>{item.size}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="calendar-outline" size={14} color={COLORS.gray} />
            <Text style={styles.metaText}>{item.downloadedDate}</Text>
          </View>
          <View style={[
            styles.statusBadge,
            item.isWatched ? styles.watchedStatus : styles.unwatchedStatus
          ]}>
            <Text style={styles.statusText}>
              {item.isWatched ? 'Watched' : 'Unwatched'}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons name="download-outline" size={80} color={COLORS.gray} />
      </View>
      <Text style={styles.emptyTitle}>No Downloads Yet</Text>
      <Text style={styles.emptyText}>
        Videos you download will appear here for offline viewing
      </Text>
      <TouchableOpacity 
        style={styles.emptyButton}
        onPress={() => Alert.alert('Info', 'In a real app, you would browse videos to download')}
      >
        <Ionicons name="cloud-download-outline" size={20} color="#fff" />
        <Text style={styles.emptyButtonText}>Browse Videos to Download</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{downloadedVideos.length}</Text>
          <Text style={styles.statLabel}>Videos</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{calculateTotalSize()}</Text>
          <Text style={styles.statLabel}>Total Size</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {downloadedVideos.filter(v => v.isWatched).length}
          </Text>
          <Text style={styles.statLabel}>Watched</Text>
        </View>
      </View>

      {/* Filter and Sort Controls */}
      <View style={styles.controlsContainer}>
        <View style={styles.filterContainer}>
          <View style={styles.filterItem}>
            <Ionicons name="eye-outline" size={20} color={COLORS.gray} />
            <Text style={styles.filterLabel}>Show Watched Only</Text>
            <Switch
              value={showWatchedOnly}
              onValueChange={setShowWatchedOnly}
              trackColor={{ false: '#ddd', true: COLORS.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        <View style={styles.sortContainer}>
          <Text style={styles.sortLabel}>Sort by:</Text>
          {['date', 'size', 'name'].map((sortType) => (
            <TouchableOpacity
              key={sortType}
              style={[
                styles.sortButton,
                sortBy === sortType && styles.sortButtonActive
              ]}
              onPress={() => setSortBy(sortType)}
            >
              <Text style={[
                styles.sortText,
                sortBy === sortType && styles.sortTextActive
              ]}>
                {sortType.charAt(0).toUpperCase() + sortType.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Delete All Button */}
      {downloadedVideos.length > 0 && (
        <TouchableOpacity 
          style={styles.deleteAllButton}
          onPress={deleteAllVideos}
        >
          <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
          <Text style={styles.deleteAllText}>Delete All Downloads</Text>
        </TouchableOpacity>
      )}

      {/* Videos List */}
      <FlatList
        data={sortedVideos}
        renderItem={renderVideoItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="warning" size={48} color={COLORS.warning} />
            <Text style={styles.modalTitle}>Delete Video</Text>
            <Text style={styles.modalText}>
              Are you sure you want to delete "{selectedVideo?.title}"?
            </Text>
            <Text style={styles.modalSubtext}>
              This action cannot be undone.
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowDeleteModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.deleteButtonModal]}
                onPress={deleteVideo}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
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
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.gray,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e9ecef',
    marginHorizontal: 10,
  },
  controlsContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  filterContainer: {
    marginBottom: 16,
  },
  filterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  filterLabel: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: COLORS.dark,
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sortLabel: {
    fontSize: 14,
    color: COLORS.gray,
    marginRight: 12,
  },
  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f1f3f5',
    marginHorizontal: 4,
  },
  sortButtonActive: {
    backgroundColor: COLORS.primary,
  },
  sortText: {
    fontSize: 12,
    color: COLORS.gray,
    fontWeight: '500',
  },
  sortTextActive: {
    color: '#fff',
  },
  deleteAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.danger,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  deleteAllText: {
    color: COLORS.danger,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  videoItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  thumbnailContainer: {
    width: 120,
    height: 100,
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    color: '#fff',
    fontSize: 10,
    marginLeft: 2,
  },
  watchedBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
    padding: 2,
  },
  videoInfo: {
    flex: 1,
    padding: 12,
  },
  videoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  videoTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginRight: 8,
  },
  deleteButton: {
    padding: 4,
  },
  videoMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 11,
    color: COLORS.gray,
    marginLeft: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  watchedStatus: {
    backgroundColor: 'rgba(81, 207, 102, 0.1)',
  },
  unwatchedStatus: {
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    backgroundColor: '#fff',
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.dark,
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
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginTop: 16,
    marginBottom: 8,
  },
  modalText: {
    fontSize: 16,
    color: COLORS.dark,
    textAlign: 'center',
    marginBottom: 4,
  },
  modalSubtext: {
    fontSize: 14,
    color: COLORS.gray,
    textAlign: 'center',
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f1f3f5',
  },
  cancelButtonText: {
    color: COLORS.gray,
    fontSize: 16,
    fontWeight: '500',
  },
  deleteButtonModal: {
    backgroundColor: COLORS.danger,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
});