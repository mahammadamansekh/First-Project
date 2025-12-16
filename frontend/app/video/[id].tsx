import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Video, AVPlaybackStatus } from 'expo-av';
import { COLORS } from '../../utils/constants';
import { videoService } from '../../services/video';
import { Video as VideoType } from '../../types';

const { width } = Dimensions.get('window');
const VIDEO_HEIGHT = width * (9 / 16);

export default function VideoPlayerScreen() {
  const { id } = useLocalSearchParams();
  const videoId = Array.isArray(id) ? id[0] : id;
  
  const videoRef = useRef<Video>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [video, setVideo] = useState<VideoType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // ✅ Database থেকে ভিডিও ডেটা fetch করুন
  useEffect(() => {
    const fetchVideo = async () => {
      if (!videoId) {
        setError('No video ID provided');
        setLoading(false);
        return;
      }

      try {
        console.log('🎬 [VideoScreen] Fetching video ID:', videoId);
        const response = await videoService.getVideoById(videoId);
        
        console.log('📥 [VideoScreen] Full API response:', {
          success: response.success,
          message: response.message,
          hasData: !!response.data,
          dataKeys: response.data ? Object.keys(response.data) : 'No data',
        });
        
        if (response.success && response.data) {
          // ✅ Debug: Check all fields for video URL
          const videoData = response.data;
          console.log('🔍 [VideoScreen] Video data structure:', {
            videoUrl: videoData.videoUrl,
            url: videoData.url,
            video_url: videoData.video_url,
            videoPath: videoData.videoPath,
            fileUrl: videoData.fileUrl,
            videoFile: videoData.videoFile,
            filename: videoData.filename,
          });
          
          // ✅ Find video URL in multiple possible fields
          const possibleVideoFields = [
            'videoUrl',    // Primary
            'url',         // Alternative 1
            'video_url',   // Alternative 2  
            'videoPath',   // Alternative 3
            'fileUrl',     // Alternative 4
            'videoFile',   // Alternative 5
            'filename',    // Alternative 6
            'video',       // Alternative 7
            'file',        // Alternative 8
          ];
          
          let foundVideoUrl = '';
          for (const field of possibleVideoFields) {
            if (videoData[field]) {
              foundVideoUrl = videoData[field];
              console.log(`✅ [VideoScreen] Found video in field "${field}":`, foundVideoUrl);
              break;
            }
          }
          
          // ✅ If video URL was found in a different field, add it to videoData
          if (foundVideoUrl && !videoData.videoUrl) {
            videoData.videoUrl = foundVideoUrl;
            console.log('🔄 [VideoScreen] Added videoUrl to data:', foundVideoUrl);
          }
          
          console.log('✅ [VideoScreen] Final video data:', {
            title: videoData.title,
            videoUrl: videoData.videoUrl,
            hasVideoUrl: !!videoData.videoUrl,
          });
          
          setVideo(videoData);
        } else {
          console.error('❌ [VideoScreen] API error:', response.message);
          setError(response.message || 'Failed to load video');
          Alert.alert('Error', response.message || 'Video not found');
        }
      } catch (error: any) {
        console.error('❌ [VideoScreen] Fetch error:', {
          message: error.message,
          response: error.response?.data,
          stack: error.stack,
        });
        setError('Failed to load video. Please try again.');
        Alert.alert('Error', 'Failed to load video');
      } finally {
        setLoading(false);
      }
    };

    fetchVideo();
  }, [videoId]);

  // ✅ ভিডিও URL ফরম্যাট করুন - FIXED IP ADDRESS
  const getVideoUrl = () => {
    if (!video) {
      console.log('❌ [getVideoUrl] No video object');
      return '';
    }

    // ✅ Multiple ways to get video URL
    const possibleVideoFields = [
      'videoUrl',    // Primary
      'url',         // Alternative 1
      'video_url',   // Alternative 2  
      'videoPath',   // Alternative 3
      'fileUrl',     // Alternative 4
      'videoFile',   // Alternative 5
      'filename',    // Alternative 6
    ];

    let videoUrl = '';
    
    // Check each possible field
    for (const field of possibleVideoFields) {
      if (video[field]) {
        videoUrl = video[field];
        console.log(`✅ [getVideoUrl] Found video in field "${field}":`, videoUrl);
        break;
      }
    }

    if (!videoUrl) {
      console.log('❌ [getVideoUrl] No video URL found in any field');
      console.log('[getVideoUrl] Video object keys:', Object.keys(video));
      return '';
    }

    // ✅ Clean and format URL
    videoUrl = videoUrl.trim().replace(/\\/g, '/'); // Replace backslashes with forward slashes
    console.log('🔗 [getVideoUrl] Cleaned URL:', videoUrl);
    
    // If already full URL with correct IP
    if (videoUrl.startsWith('http://10.197.233.126') || videoUrl.startsWith('http://10.43.219.66')) {
      console.log('✅ [getVideoUrl] Already correct full URL:', videoUrl);
      return videoUrl;
    }
    
    // If already full URL with localhost
    if (videoUrl.startsWith('http://localhost') || videoUrl.startsWith('http://127.0.0.1')) {
      // Replace localhost with correct IP
      const correctedUrl = videoUrl.replace('http://localhost:5000', 'http://10.197.233.126:5000')
                                   .replace('http://127.0.0.1:5000', 'http://10.197.233.126:5000');
      console.log('🔄 [getVideoUrl] Corrected localhost URL:', correctedUrl);
      return correctedUrl;
    }
    
    // If already full URL with any other domain
    if (videoUrl.startsWith('http')) {
      console.log('✅ [getVideoUrl] Full URL (different domain):', videoUrl);
      return videoUrl;
    }
    
    // If relative path (starts with /uploads/)
    if (videoUrl.startsWith('/uploads/')) {
      const baseUrl = 'http://10.197.233.126:5000'; // ✅ CORRECT IP - Use this one
      const fullUrl = baseUrl + videoUrl;
      console.log('🔗 [getVideoUrl] Constructed from relative path:', fullUrl);
      return fullUrl;
    }
    
    // If just filename (like video.mp4)
    if (videoUrl.includes('.mp4') || videoUrl.includes('.mov') || videoUrl.includes('.avi')) {
      const baseUrl = 'http://10.197.233.126:5000';
      // Check if it's thumbnail or video
      if (videoUrl.includes('thumbnail')) {
        const fullUrl = `${baseUrl}/uploads/thumbnails/${videoUrl}`;
        console.log('🔗 [getVideoUrl] Constructed thumbnail URL:', fullUrl);
        return fullUrl;
      } else {
        const fullUrl = `${baseUrl}/uploads/videos/${videoUrl}`;
        console.log('🔗 [getVideoUrl] Constructed video URL:', fullUrl);
        return fullUrl;
      }
    }
    
    console.log('❌ [getVideoUrl] Cannot construct video URL from:', videoUrl);
    return '';
  };

  const handlePlayPause = async () => {
    if (videoRef.current) {
      if (isPlaying) {
        await videoRef.current.pauseAsync();
      } else {
        await videoRef.current.playAsync();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handlePlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      setCurrentTime(status.positionMillis / 1000);
      setDuration(status.durationMillis ? status.durationMillis / 1000 : 0);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading video...</Text>
      </View>
    );
  }

  if (error || !video) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={64} color={COLORS.primary} />
        <Text style={styles.errorTitle}>Video Not Found</Text>
        <Text style={styles.errorText}>{error || 'The video you are looking for does not exist.'}</Text>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={20} color="#fff" />
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const videoUrl = getVideoUrl();
  
  if (!videoUrl) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="videocam-off" size={64} color={COLORS.primary} />
        <Text style={styles.errorTitle}>Video Unavailable</Text>
        <Text style={styles.errorText}>Video URL is not available or format is incorrect.</Text>
        <Text style={styles.debugText}>Video Object:</Text>
        <Text style={styles.debugText}>
          {JSON.stringify(video, null, 2).substring(0, 200)}...
        </Text>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={20} color="#fff" />
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Video Player */}
      <View style={styles.videoContainer}>
        <Video
          ref={videoRef}
          style={styles.video}
          source={{ uri: videoUrl }}
          resizeMode="contain"
          shouldPlay={isPlaying}
          isLooping={false}
          onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
          onError={(error) => {
            console.error('🎬 Video player error:', error);
            Alert.alert('Error', 'Failed to play video. Please check the video URL.');
          }}
          onLoad={() => {
            console.log('✅ Video loaded successfully:', videoUrl);
          }}
        />

        {/* Controls */}
        <TouchableOpacity 
          style={styles.controlsOverlay}
          onPress={() => setShowControls(!showControls)}
          activeOpacity={0.8}
        >
          {showControls && (
            <>
              <View style={styles.topControls}>
                <TouchableOpacity 
                  style={styles.backButtonControl}
                  onPress={() => router.back()}
                >
                  <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                
                <View style={styles.videoInfoBadge}>
                  <Text style={styles.videoInfoText}>
                    {video.isFree ? 'FREE' : 'PREMIUM'}
                  </Text>
                </View>
              </View>

              <View style={styles.centerControls}>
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
              </View>

              <View style={styles.bottomControls}>
                <Text style={styles.timeText}>
                  {formatTime(currentTime)} / {formatTime(duration)}
                </Text>
                <Text style={styles.videoTitleSmall}>
                  {video.title}
                </Text>
              </View>
            </>
          )}
        </TouchableOpacity>

        {/* Show Controls Button */}
        {!showControls && (
          <TouchableOpacity
            style={styles.showControlsButton}
            onPress={() => setShowControls(true)}
          >
            <Ionicons name="ellipsis-horizontal" size={24} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {/* Video Info */}
      <ScrollView style={styles.infoContainer} showsVerticalScrollIndicator={false}>
        <Text style={styles.videoTitle}>{video.title}</Text>
        
        <View style={styles.metaContainer}>
          <View style={styles.metaItem}>
            <Ionicons name="eye-outline" size={16} color={COLORS.gray} />
            <Text style={styles.metaText}>{video.views || 0} views</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Ionicons name="folder-outline" size={16} color={COLORS.gray} />
            <Text style={styles.metaText}>{video.category}</Text>
          </View>
          
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={16} color={COLORS.gray} />
            <Text style={styles.metaText}>
              {video.duration ? formatTime(video.duration) : '0:00'}
            </Text>
          </View>
          
          {!video.isFree && (
            <View style={[styles.metaItem, styles.premiumBadge]}>
              <Ionicons name="lock-closed" size={14} color="#fff" />
              <Text style={styles.premiumText}>PREMIUM</Text>
            </View>
          )}
        </View>
        
        <Text style={styles.uploadedBy}>
          Uploaded by: <Text style={styles.uploadedByName}>{video.uploadedBy?.name || 'Admin'}</Text>
        </Text>
        
        <Text style={styles.videoDescription}>{video.description}</Text>
        
        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.playActionButton]}
            onPress={handlePlayPause}
          >
            <Ionicons 
              name={isPlaying ? 'pause' : 'play'} 
              size={24} 
              color="#fff" 
            />
            <Text style={styles.actionButtonText}>
              {isPlaying ? 'Pause Video' : 'Play Video'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={() => Alert.alert('Info', 'Share feature coming soon')}
          >
            <Ionicons name="share-social-outline" size={24} color={COLORS.primary} />
            <Text style={styles.secondaryButtonText}>Share</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={() => Alert.alert('Info', 'Download feature coming soon')}
          >
            <Ionicons name="download-outline" size={24} color={COLORS.primary} />
            <Text style={styles.secondaryButtonText}>Download</Text>
          </TouchableOpacity>
        </View>
        
        {/* Debug Info (Remove in production) */}
        <View style={styles.debugContainer}>
          <Text style={styles.debugTitle}>Debug Info:</Text>
          <Text style={styles.debugText}>Video ID: {videoId}</Text>
          <Text style={styles.debugText}>Video Title: {video.title}</Text>
          <Text style={styles.debugText}>Video URL Found: {video.videoUrl ? 'Yes' : 'No'}</Text>
          <Text style={styles.debugText}>Final Video URL: {videoUrl.substring(0, 80)}...</Text>
          <Text style={styles.debugText}>Playing: {isPlaying ? 'Yes' : 'No'}</Text>
        </View>
      </ScrollView>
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
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'space-between',
    padding: 16,
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButtonControl: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 8,
  },
  videoInfoBadge: {
    backgroundColor: 'rgba(255, 107, 107, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  videoInfoText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  centerControls: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 40,
    padding: 16,
  },
  bottomControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  videoTitleSmall: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
    paddingLeft: 16,
  },
  showControlsButton: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    padding: 8,
  },
  infoContainer: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  videoTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 12,
    lineHeight: 30,
  },
  metaContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    flexWrap: 'wrap',
    gap: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.gray,
    marginLeft: 6,
  },
  premiumBadge: {
    backgroundColor: COLORS.primary,
  },
  premiumText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  uploadedBy: {
    fontSize: 14,
    color: COLORS.gray,
    marginBottom: 16,
  },
  uploadedByName: {
    fontWeight: 'bold',
    color: COLORS.dark,
  },
  videoDescription: {
    fontSize: 16,
    color: COLORS.gray,
    marginBottom: 24,
    lineHeight: 24,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    flex: 1,
  },
  playActionButton: {
    backgroundColor: COLORS.primary,
    flex: 2,
  },
  secondaryButton: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  secondaryButtonText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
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
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginTop: 20,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 16,
    color: COLORS.gray,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 22,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  debugContainer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  debugTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 8,
  },
  debugText: {
    fontSize: 12,
    color: COLORS.gray,
    marginBottom: 4,
    fontFamily: 'monospace',
  },
});