import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Video as ExpoVideo } from 'expo-av';
import { COLORS } from '../utils/constants';
import { videoService } from '../services/video';

const { width } = Dimensions.get('window');
const VIDEO_HEIGHT = width * (9 / 16);

export default function VideoPlayerScreen() {
  const { id } = useLocalSearchParams();
  const videoId = Array.isArray(id) ? id[0] : id;
  
  const videoRef = useRef<ExpoVideo>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [video, setVideo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const viewCountedRef = useRef(false);

  useEffect(() => {
    const fetchVideo = async () => {
      if (!videoId) {
        setError('No video ID provided');
        setLoading(false);
        return;
      }

      try {
        console.log('========================================');
        console.log('🎬 [VideoPlayer] Starting fetch');
        console.log('========================================');
        console.log('Video ID:', videoId);
        console.log('========================================');
        
        const response = await videoService.getVideoById(videoId);
        
        console.log('========================================');
        console.log('📥 [VideoPlayer] Received response');
        console.log('========================================');
        console.log('Success:', response.success);
        console.log('Has Data:', !!response.data);
        console.log('Data keys:', response.data ? Object.keys(response.data) : 'none');
        console.log('========================================');
        
        if (response.success && response.data) {
          console.log('========================================');
          console.log('✅ [VideoPlayer] Processing video data');
          console.log('========================================');
          console.log('Title:', response.data.title);
          console.log('URL:', response.data.url);
          console.log('URL Type:', typeof response.data.url);
          console.log('URL Exists:', !!response.data.url);
          console.log('========================================');
          
          if (!response.data.url) {
            console.error('❌ [VideoPlayer] URL is missing from data');
            setError('Video URL not available');
          } else if (typeof response.data.url !== 'string') {
            console.error('❌ [VideoPlayer] URL is not a string');
            setError('Invalid video URL format');
          } else if (!response.data.url.startsWith('http')) {
            console.error('❌ [VideoPlayer] URL does not start with http');
            setError('Invalid video URL format');
          } else {
            console.log('✅ [VideoPlayer] Setting video state');
            setVideo(response.data);
            console.log('✅ [VideoPlayer] Video state set successfully');
          }
        } else {
          console.error('❌ [VideoPlayer] Response not successful');
          setError(response.message || 'Failed to load video');
        }
        
      } catch (error: any) {
        console.error('========================================');
        console.error('❌ [VideoPlayer] Catch error');
        console.error('========================================');
        console.error('Error:', error);
        console.error('Message:', error.message);
        console.error('========================================');
        setError(error.message || 'Failed to load video');
      } finally {
        console.log('🏁 [VideoPlayer] Fetch complete, setting loading to false');
        setLoading(false);
      }
    };

    fetchVideo();
  }, [videoId]);

  // Increment views only once when video starts playing
  useEffect(() => {
    if (isPlaying && videoId && !viewCountedRef.current) {
      console.log('📊 [VideoPlayer] Incrementing view count (first time only)');
      viewCountedRef.current = true;
      videoService.incrementViews(videoId as string);
    }
  }, [isPlaying, videoId]);

  const handlePlayPause = async () => {
    if (videoRef.current) {
      try {
        if (isPlaying) {
          await videoRef.current.pauseAsync();
          console.log('⏸️ [VideoPlayer] Video paused');
        } else {
          await videoRef.current.playAsync();
          console.log('▶️ [VideoPlayer] Video playing');
        }
        setIsPlaying(!isPlaying);
      } catch (err) {
        console.error('❌ [VideoPlayer] Play/Pause error:', err);
      }
    }
  };

  // Loading state
  if (loading) {
    console.log('⏳ [VideoPlayer] Rendering loading state');
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading video...</Text>
      </View>
    );
  }

  // Error state
  if (error) {
    console.log('❌ [VideoPlayer] Rendering error state:', error);
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color={COLORS.primary} />
        <Text style={styles.errorTitle}>Cannot Load Video</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // No video data
  if (!video) {
    console.log('❌ [VideoPlayer] No video object');
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color={COLORS.primary} />
        <Text style={styles.errorTitle}>No Video Data</Text>
        <Text style={styles.errorText}>Failed to load video information</Text>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // No video URL
  if (!video.url) {
    console.log('========================================');
    console.log('❌ [VideoPlayer] No video URL in state');
    console.log('========================================');
    console.log('Video object:', video);
    console.log('Video keys:', Object.keys(video));
    console.log('URL value:', video.url);
    console.log('========================================');
    
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="videocam-off-outline" size={64} color={COLORS.primary} />
        <Text style={styles.errorTitle}>No Video URL</Text>
        <Text style={styles.errorText}>
          Video URL is missing.{'\n'}
          Video ID: {videoId}{'\n'}
          Title: {video.title || 'Unknown'}
        </Text>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  console.log('========================================');
  console.log('✅ [VideoPlayer] Rendering video player');
  console.log('========================================');
  console.log('Video URL:', video.url);
  console.log('Video Title:', video.title);
  console.log('========================================');

  return (
    <View style={styles.container}>
      {/* Video Player */}
      <View style={styles.videoContainer}>
        <ExpoVideo
          ref={videoRef}
          style={styles.video}
          source={{ uri: video.url }}
          resizeMode="contain"
          shouldPlay={false}
          isLooping={false}
          onPlaybackStatusUpdate={(status) => {
            if (status.isLoaded) {
              setIsPlaying(status.isPlaying);
            }
          }}
          onError={(error) => {
            console.error('========================================');
            console.error('❌ [Video] Playback error');
            console.error('========================================');
            console.error('Error:', error);
            console.error('URL:', video.url);
            console.error('========================================');
            setError('Failed to play video');
          }}
          onLoad={() => {
            console.log('✅ [Video] Video loaded successfully');
          }}
        />

        {/* Controls Overlay */}
        <TouchableOpacity 
          style={styles.controlsOverlay}
          activeOpacity={1}
          onPress={handlePlayPause}
        >
          <TouchableOpacity 
            style={styles.backButtonControl}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.playButton}
            onPress={handlePlayPause}
          >
            <Ionicons 
              name={isPlaying ? 'pause' : 'play'} 
              size={48} 
              color="#fff" 
            />
          </TouchableOpacity>
        </TouchableOpacity>
      </View>

      {/* Video Info */}
      <View style={styles.infoContainer}>
        <Text style={styles.videoTitle}>{video.title}</Text>
        
        {/* Debug Info */}
        <View style={styles.debugContainer}>
          <Text style={styles.debugText}>🔗 {video.url}</Text>
        </View>
        
        <View style={styles.metaContainer}>
          <View style={styles.metaItem}>
            <Ionicons name="eye-outline" size={16} color={COLORS.gray} />
            <Text style={styles.metaText}>{video.views || 0} views</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Ionicons name="folder-outline" size={16} color={COLORS.gray} />
            <Text style={styles.metaText}>{video.category}</Text>
          </View>
          
          {!video.isFree && (
            <View style={styles.premiumBadge}>
              <Ionicons name="lock-closed" size={14} color="#fff" />
              <Text style={styles.premiumText}>PREMIUM</Text>
            </View>
          )}
        </View>
        
        {video.description && (
          <Text style={styles.videoDescription}>{video.description}</Text>
        )}
        
        {video.uploadedBy && (
          <View style={styles.uploaderContainer}>
            <Ionicons name="person-circle-outline" size={20} color={COLORS.gray} />
            <Text style={styles.uploaderText}>
              {video.uploadedBy.name || video.uploadedBy.phoneNumber}
            </Text>
          </View>
        )}
        
        <TouchableOpacity 
          style={styles.controlButton}
          onPress={handlePlayPause}
        >
          <Ionicons 
            name={isPlaying ? 'pause' : 'play'} 
            size={20} 
            color="#fff" 
          />
          <Text style={styles.controlButtonText}>
            {isPlaying ? 'Pause' : 'Play Video'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  videoContainer: {
    height: VIDEO_HEIGHT,
    backgroundColor: '#000',
    position: 'relative',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  controlsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'space-between',
    padding: 16,
  },
  backButtonControl: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20,
    padding: 8,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 40,
    padding: 16,
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContainer: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  videoTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 12,
  },
  debugContainer: {
    backgroundColor: '#e8f5e9',
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#4caf50',
  },
  debugText: {
    fontSize: 10,
    color: '#2e7d32',
    fontFamily: 'monospace',
  },
  metaContainer: {
    flexDirection: 'row',
    marginBottom: 15,
    flexWrap: 'wrap',
    gap: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 6,
  },
  metaText: {
    fontSize: 14,
    color: COLORS.gray,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  premiumText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: 'bold',
  },
  videoDescription: {
    fontSize: 15,
    color: COLORS.gray,
    marginBottom: 15,
    lineHeight: 22,
  },
  uploaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  uploaderText: {
    fontSize: 14,
    color: COLORS.gray,
  },
  controlButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  controlButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginTop: 20,
    marginBottom: 10,
  },
  errorText: {
    fontSize: 16,
    color: COLORS.gray,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  backButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 10,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});




