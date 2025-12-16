import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../utils/constants';

// Mock upcoming videos data
const UPCOMING_VIDEOS = [
  {
    id: '1',
    title: 'React Native Expo Masterclass',
    description: 'Learn to build production-ready apps with Expo',
    releaseDate: '2024-01-25',
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=225&fit=crop',
    category: 'Programming',
    duration: '4:30:00',
    isReminderSet: true,
  },
  {
    id: '2',
    title: 'Advanced TypeScript Patterns',
    description: 'Master advanced TypeScript techniques for enterprise apps',
    releaseDate: '2024-01-28',
    thumbnail: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400&h=225&fit=crop',
    category: 'Programming',
    duration: '3:45:00',
    isReminderSet: false,
  },
  {
    id: '3',
    title: 'UI/UX Animation in React Native',
    description: 'Create stunning animations and micro-interactions',
    releaseDate: '2024-02-01',
    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=225&fit=crop',
    category: 'Design',
    duration: '2:15:00',
    isReminderSet: true,
  },
  {
    id: '4',
    title: 'Machine Learning for Mobile Apps',
    description: 'Integrate ML models into your mobile applications',
    releaseDate: '2024-02-05',
    thumbnail: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=225&fit=crop',
    category: 'AI',
    duration: '5:20:00',
    isReminderSet: false,
  },
  {
    id: '5',
    title: 'Mobile App Security Best Practices',
    description: 'Secure your mobile apps from common vulnerabilities',
    releaseDate: '2024-02-10',
    thumbnail: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=225&fit=crop',
    category: 'Security',
    duration: '3:30:00',
    isReminderSet: true,
  },
];

// Mock events data
const UPCOMING_EVENTS = [
  {
    id: 'e1',
    title: 'Live Q&A with React Native Team',
    date: '2024-01-22',
    time: '14:00',
    duration: '1 hour',
    type: 'live',
    speakers: ['John Doe', 'Jane Smith'],
  },
  {
    id: 'e2',
    title: 'Mobile Development Workshop',
    date: '2024-01-24',
    time: '10:00',
    duration: '3 hours',
    type: 'workshop',
    speakers: ['Alex Johnson'],
  },
  {
    id: 'e3',
    title: 'App Launch Event',
    date: '2024-01-30',
    time: '18:00',
    duration: '2 hours',
    type: 'launch',
    speakers: ['Sarah Wilson', 'Mike Brown'],
  },
];

export default function UpcomingScreen() {
  const [upcomingVideos, setUpcomingVideos] = useState(UPCOMING_VIDEOS);
  const [events, setEvents] = useState(UPCOMING_EVENTS);
  const [selectedFilter, setSelectedFilter] = useState('all'); // all, videos, events

  const toggleReminder = (videoId: string) => {
    setUpcomingVideos(prev => 
      prev.map(video => 
        video.id === videoId 
          ? { ...video, isReminderSet: !video.isReminderSet }
          : video
      )
    );
    
    const video = upcomingVideos.find(v => v.id === videoId);
    if (video) {
      if (!video.isReminderSet) {
        Alert.alert('Reminder Set', `You'll be notified when "${video.title}" is released!`);
      } else {
        Alert.alert('Reminder Removed', `Reminder for "${video.title}" has been removed.`);
      }
    }
  };

  const joinEvent = (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if (event) {
      Alert.alert(
        'Join Event',
        `Would join: ${event.title}\n\nDate: ${event.date}\nTime: ${event.time}`,
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Add to Calendar', 
            onPress: () => Alert.alert('Added', 'Event added to your calendar')
          },
          { text: 'Join Now' }
        ]
      );
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      });
    }
  };

  const daysUntilRelease = (dateString: string) => {
    const releaseDate = new Date(dateString);
    const today = new Date();
    const diffTime = releaseDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Releases today!';
    if (diffDays === 1) return '1 day to go';
    if (diffDays < 0) return 'Released';
    return `${diffDays} days to go`;
  };

  const renderVideoItem = ({ item }: any) => (
    <View style={styles.videoCard}>
      <View style={styles.videoHeader}>
        <View style={styles.releaseBadge}>
          <Ionicons name="time-outline" size={14} color="#fff" />
          <Text style={styles.releaseText}>{formatDate(item.releaseDate)}</Text>
        </View>
        <TouchableOpacity 
          onPress={() => toggleReminder(item.id)}
          style={styles.reminderButton}
        >
          <Ionicons 
            name={item.isReminderSet ? 'notifications' : 'notifications-outline'} 
            size={20} 
            color={item.isReminderSet ? COLORS.primary : COLORS.gray} 
          />
        </TouchableOpacity>
      </View>
      
      <View style={styles.videoContent}>
        <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
        <View style={styles.videoInfo}>
          <Text style={styles.videoTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.videoDescription} numberOfLines={2}>
            {item.description}
          </Text>
          
          <View style={styles.videoMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={12} color={COLORS.gray} />
              <Text style={styles.metaText}>{item.duration}</Text>
            </View>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{item.category}</Text>
            </View>
          </View>
          
          <View style={styles.countdownContainer}>
            <Ionicons name="calendar-outline" size={14} color={COLORS.primary} />
            <Text style={styles.countdownText}>{daysUntilRelease(item.releaseDate)}</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderEventItem = ({ item }: any) => (
    <TouchableOpacity 
      style={styles.eventCard}
      onPress={() => joinEvent(item.id)}
    >
      <View style={styles.eventHeader}>
        <View style={[
          styles.eventTypeBadge,
          item.type === 'live' && styles.liveBadge,
          item.type === 'workshop' && styles.workshopBadge,
          item.type === 'launch' && styles.launchBadge,
        ]}>
          <Text style={styles.eventTypeText}>
            {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
          </Text>
        </View>
        <View style={styles.eventTime}>
          <Ionicons name="time-outline" size={12} color={COLORS.gray} />
          <Text style={styles.eventTimeText}>{item.time} • {item.duration}</Text>
        </View>
      </View>
      
      <Text style={styles.eventTitle}>{item.title}</Text>
      
      <View style={styles.eventDetails}>
        <View style={styles.eventDate}>
          <Ionicons name="calendar" size={14} color={COLORS.primary} />
          <Text style={styles.eventDateText}>{formatDate(item.date)}</Text>
        </View>
        
        <View style={styles.speakersContainer}>
          <Ionicons name="people-outline" size={14} color={COLORS.gray} />
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.speakersScroll}
          >
            {item.speakers.map((speaker: string, index: number) => (
              <Text key={index} style={styles.speakerText}>
                {speaker}{index < item.speakers.length - 1 ? ', ' : ''}
              </Text>
            ))}
          </ScrollView>
        </View>
      </View>
      
      <TouchableOpacity 
        style={styles.joinButton}
        onPress={() => joinEvent(item.id)}
      >
        <Ionicons name="videocam-outline" size={16} color="#fff" />
        <Text style={styles.joinButtonText}>Join Event</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons name="calendar-outline" size={80} color={COLORS.gray} />
      </View>
      <Text style={styles.emptyTitle}>Nothing Upcoming</Text>
      <Text style={styles.emptyText}>
        Check back later for new videos and events
      </Text>
    </View>
  );

  const filteredContent = () => {
    if (selectedFilter === 'videos') {
      return upcomingVideos;
    } else if (selectedFilter === 'events') {
      return events;
    }
    return [...upcomingVideos, ...events];
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Upcoming</Text>
        <Text style={styles.headerSubtitle}>Videos and events coming soon</Text>
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        {['all', 'videos', 'events'].map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[
              styles.filterButton,
              selectedFilter === filter && styles.filterButtonActive
            ]}
            onPress={() => setSelectedFilter(filter)}
          >
            <Ionicons 
              name={
                filter === 'all' ? 'apps' : 
                filter === 'videos' ? 'film' : 'calendar'
              } 
              size={16} 
              color={selectedFilter === filter ? '#fff' : COLORS.primary} 
            />
            <Text style={[
              styles.filterText,
              selectedFilter === filter && styles.filterTextActive
            ]}>
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content List */}
      <FlatList
        data={filteredContent()}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          if (item.type) {
            return renderEventItem({ item });
          }
          return renderVideoItem({ item });
        }}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
      />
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
    padding: 24,
    paddingTop: 48,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.gray,
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
    marginLeft: 6,
  },
  filterTextActive: {
    color: '#fff',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  videoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  videoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  releaseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  releaseText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  reminderButton: {
    padding: 4,
  },
  videoContent: {
    flexDirection: 'row',
  },
  thumbnail: {
    width: 100,
    height: 80,
    borderRadius: 8,
  },
  videoInfo: {
    flex: 1,
    marginLeft: 12,
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 4,
  },
  videoDescription: {
    fontSize: 12,
    color: COLORS.gray,
    marginBottom: 8,
    lineHeight: 16,
  },
  videoMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  metaText: {
    fontSize: 11,
    color: COLORS.gray,
    marginLeft: 4,
  },
  categoryBadge: {
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  categoryText: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: '500',
  },
  countdownContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countdownText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '500',
    marginLeft: 6,
  },
  eventCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  eventTypeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  liveBadge: {
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
  },
  workshopBadge: {
    backgroundColor: 'rgba(78, 205, 196, 0.1)',
  },
  launchBadge: {
    backgroundColor: 'rgba(255, 212, 59, 0.1)',
  },
  eventTypeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  eventTime: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventTimeText: {
    fontSize: 12,
    color: COLORS.gray,
    marginLeft: 4,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 12,
  },
  eventDetails: {
    marginBottom: 16,
  },
  eventDate: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  eventDateText: {
    fontSize: 14,
    color: COLORS.dark,
    marginLeft: 8,
    fontWeight: '500',
  },
  speakersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  speakersScroll: {
    marginLeft: 8,
  },
  speakerText: {
    fontSize: 12,
    color: COLORS.gray,
    marginRight: 4,
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: 8,
  },
  joinButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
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
    lineHeight: 20,
  },
});