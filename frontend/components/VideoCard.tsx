import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ImageSourcePropType,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/utils/constants';

interface VideoCardProps {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl: string | ImageSourcePropType;
  duration: number | string;
  views: number | string;
  category: string;
  isFree: boolean;
  uploadedBy: string;
  onPress: (id: string) => void;
  style?: any;
  showCategory?: boolean;
}

// Fallback image URLs
const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=225&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400&h=225&fit=crop&auto=format',
  'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=225&fit=crop&auto=format',
];

export const VideoCard: React.FC<VideoCardProps> = ({
  id,
  title,
  description,
  thumbnailUrl,
  duration,
  views,
  category,
  isFree,
  uploadedBy,
  onPress,
  style,
  showCategory = true,
}) => {
  const [imageError, setImageError] = useState(false);
  
  const getImageSource = () => {
    if (imageError || !thumbnailUrl) {
      // Generate a consistent fallback based on video ID
      const fallbackIndex = id.charCodeAt(0) % FALLBACK_IMAGES.length;
      return { uri: FALLBACK_IMAGES[fallbackIndex] };
    }
    
    if (typeof thumbnailUrl === 'string') {
      let finalUrl = thumbnailUrl;
      
      // Check if it's a relative URL
      if (thumbnailUrl.startsWith('/uploads/')) {
        finalUrl = `http://10.43.219.66:5000${thumbnailUrl}`;
      }
      
      // Check if URL is valid
      if (!finalUrl.startsWith('http')) {
        const fallbackIndex = id.charCodeAt(0) % FALLBACK_IMAGES.length;
        return { uri: FALLBACK_IMAGES[fallbackIndex] };
      }
      
      return { uri: finalUrl };
    }
    
    return thumbnailUrl;
  };

  const formatDuration = (duration: number | string): string => {
    if (typeof duration === 'number') {
      const hours = Math.floor(duration / 3600);
      const minutes = Math.floor((duration % 3600) / 60);
      const seconds = Math.floor(duration % 60);
      
      if (hours > 0) {
        return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      }
      return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
    return duration;
  };

  const formatViews = (views: number | string): string => {
    if (typeof views === 'number') {
      if (views >= 1000000) {
        return (views / 1000000).toFixed(1) + 'M';
      }
      if (views >= 1000) {
        return (views / 1000).toFixed(1) + 'K';
      }
      return views.toString();
    }
    return views;
  };

  const handleImageError = () => {
    setImageError(true);
  };

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={() => onPress(id)}
      activeOpacity={0.7}
    >
      {/* Thumbnail */}
      <View style={styles.thumbnailContainer}>
        <Image
          source={getImageSource()}
          style={styles.thumbnail}
          resizeMode="cover"
          onError={handleImageError}
        />
        
        {/* Duration Badge */}
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{formatDuration(duration)}</Text>
        </View>
        
        {/* Premium Badge */}
        {!isFree && (
          <View style={styles.premiumBadge}>
            <Ionicons name="lock-closed" size={12} color="#fff" />
            <Text style={styles.premiumBadgeText}>PREMIUM</Text>
          </View>
        )}
        
        {/* Play Button Overlay */}
        <View style={styles.playButtonOverlay}>
          <Ionicons name="play-circle" size={40} color="rgba(255, 255, 255, 0.9)" />
        </View>
      </View>
      
      {/* Video Info */}
      <View style={styles.infoContainer}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        
        {description && (
          <Text style={styles.description} numberOfLines={2}>
            {description}
          </Text>
        )}
        
        {/* Meta Information */}
        <View style={styles.metaContainer}>
          <View style={styles.metaItem}>
            <Ionicons name="eye-outline" size={14} color={COLORS.gray} />
            <Text style={styles.metaText}>{formatViews(views)}</Text>
          </View>
          
          {showCategory && (
            <View style={styles.metaItem}>
              <Ionicons name="folder-outline" size={14} color={COLORS.gray} />
              <Text style={styles.metaText}>{category}</Text>
            </View>
          )}
          
          <View style={styles.metaItem}>
            <Ionicons name="person-outline" size={14} color={COLORS.gray} />
            <Text style={styles.metaText} numberOfLines={1}>
              {uploadedBy}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  thumbnailContainer: {
    position: 'relative',
    height: 200,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e0e0e0',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  durationText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  premiumBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(255, 107, 107, 0.9)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  premiumBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  playButtonOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  infoContainer: {
    padding: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 8,
    lineHeight: 22,
  },
  description: {
    fontSize: 14,
    color: COLORS.gray,
    marginBottom: 12,
    lineHeight: 20,
  },
  metaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.gray,
    marginLeft: 4,
    flexShrink: 1,
  },
});