import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Switch,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../utils/constants';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { videoService } from '@/services/video';
import * as VideoThumbnails from 'expo-video-thumbnails';

const CATEGORIES = [
  'Action',
  'Comedy',
  'Drama',
  'Documentary',
  'Sci-Fi',
  'Horror',
  'Romance',
  'Animation',
  'Education',
  'Music',
];

export default function UploadVideoScreen() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    isFree: false,
    isFeatured: false,
  });
  const [videoFile, setVideoFile] = useState<any>(null);
  const [thumbnailFile, setThumbnailFile] = useState<any>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [autoThumbnail, setAutoThumbnail] = useState<string | null>(null);

  // Permissions check
  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    if (Platform.OS !== 'web') {
      const { status: mediaStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (mediaStatus !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Sorry, we need media library permissions to upload thumbnails!'
        );
      }
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (!formData.category) {
      newErrors.category = 'Category is required';
    }
    if (!videoFile) {
      newErrors.video = 'Video file is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Generate thumbnail from video
  const generateThumbnail = async (videoUri: string) => {
    try {
      const { uri } = await VideoThumbnails.getThumbnailAsync(videoUri, {
        time: 1000, // 1 second into the video
      });
      setAutoThumbnail(uri);
      
      // Auto-set thumbnail if not already set
      if (!thumbnailFile) {
        setThumbnailFile({
          name: `auto_thumbnail_${Date.now()}.jpg`,
          size: 'Auto-generated',
          uri: uri,
          type: 'image/jpeg',
        });
        Alert.alert('Info', 'Auto-generated thumbnail created from video!');
      }
    } catch (error) {
      console.error('Error generating thumbnail:', error);
    }
  };

  // Get video duration using HTML5 video element (web) or native
  const getVideoDuration = (uri: string): Promise<number> => {
    return new Promise((resolve, reject) => {
      if (Platform.OS === 'web') {
        // Web implementation
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.onloadedmetadata = () => {
          resolve(video.duration);
          URL.revokeObjectURL(video.src);
        };
        video.onerror = () => {
          reject(new Error('Failed to load video metadata'));
          URL.revokeObjectURL(video.src);
        };
        video.src = uri;
      } else {
        // Native implementation - using a simple approach
        // In production, you might want to use a library like react-native-video
        resolve(0); // Placeholder - will be set by backend
      }
    });
  };

  // REAL FILE PICKER FUNCTIONS
  const pickVideoFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'video/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const file = result.assets[0];
        
        // Check file size (min 1 byte, max 5GB)
        const minSize = 1; // 1 byte minimum
        const maxSize = 5 * 1024 * 1024 * 1024; // 5GB in bytes
        
        if (!file.size || file.size < minSize) {
          Alert.alert(
            'Invalid File',
            'Video file is too small. Minimum size is 1 byte.'
          );
          return;
        }
        
        if (file.size > maxSize) {
          Alert.alert(
            'File Too Large',
            'Video file must be less than 5GB. Please select a smaller file.'
          );
          return;
        }

        // Check file type
        const allowedTypes = [
          'video/mp4', 
          'video/mov', 
          'video/avi', 
          'video/mkv',
          'video/webm',
          'video/wmv',
          'video/flv',
          'video/3gp'
        ];
        
        if (file.mimeType && !allowedTypes.includes(file.mimeType)) {
          Alert.alert(
            'Invalid File Type',
            'Please select a valid video file (MP4, MOV, AVI, MKV, WEBM, WMV, FLV, 3GP).'
          );
          return;
        }

        // Format file size for display
        const formatFileSize = (bytes: number): string => {
          if (bytes < 1024) return bytes + ' bytes';
          else if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
          else if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
          else return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
        };

        // Try to get video duration
        let duration = 0;
        try {
          duration = await getVideoDuration(file.uri);
        } catch (error) {
          console.warn('Could not get video duration:', error);
          duration = 0; // Backend will calculate it
        }

        setVideoFile({
          name: file.name,
          size: formatFileSize(file.size || 0),
          actualSize: file.size || 0,
          uri: file.uri,
          type: file.mimeType || 'video/mp4',
          duration: duration,
        });

        setVideoDuration(duration);
        
        // Generate auto thumbnail
        await generateThumbnail(file.uri);
        
        Alert.alert('Success', 'Video file selected successfully!');
      }
    } catch (error) {
      console.error('Error picking video:', error);
      Alert.alert('Error', 'Failed to pick video file. Please try again.');
    }
  };

  const pickThumbnailFile = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Sorry, we need media library permissions to upload thumbnails!'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
        base64: false,
      });

      if (!result.canceled && result.assets[0]) {
        const file = result.assets[0];
        
        // Check image size (max 10MB for thumbnails)
        const maxSize = 10 * 1024 * 1024; // 10MB in bytes
        if (file.fileSize && file.fileSize > maxSize) {
          Alert.alert(
            'Image Too Large',
            'Thumbnail must be less than 10MB. Please select a smaller image.'
          );
          return;
        }

        setThumbnailFile({
          name: `thumbnail_${Date.now()}.jpg`,
          size: file.fileSize ? `${(file.fileSize / 1024).toFixed(2)} KB` : 'Image',
          uri: file.uri,
          type: 'image/jpeg',
          width: file.width,
          height: file.height,
        });
        
        Alert.alert('Success', 'Thumbnail selected successfully!');
      }
    } catch (error) {
      console.error('Error picking thumbnail:', error);
      Alert.alert('Error', 'Failed to pick thumbnail image. Please try again.');
    }
  };

  const handleFileUpload = (type: 'video' | 'thumbnail') => {
    if (type === 'video') {
      pickVideoFile();
    } else {
      pickThumbnailFile();
    }
  };

  // Format duration for display
  const formatDuration = (seconds: number): string => {
    if (seconds <= 0) return 'Calculating...';
    
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    } else {
      return `${minutes}:${secs.toString().padStart(2, '0')}`;
    }
  };

  // REAL UPLOAD FUNCTION
  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fill in all required fields');
      return;
    }

    Alert.alert(
      'Confirm Upload',
      `Are you sure you want to upload this video?\n\nTitle: ${formData.title}\nSize: ${videoFile.size}\nDuration: ${formatDuration(videoDuration)}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Upload',
          style: 'default',
          onPress: startUpload
        }
      ]
    );
  };

  const startUpload = async () => {
    setLoading(true);

    try {
        
      // Create FormData for multipart upload
      const formDataToSend = new FormData();
      
      // Add video file
      if (videoFile && videoFile.uri) {
        const videoFileObject = {
          uri: videoFile.uri,
          type: videoFile.type || 'video/mp4',
          name: videoFile.name || `video_${Date.now()}.mp4`,
        };
        formDataToSend.append('video', videoFileObject as any);
      }
      
      // Add thumbnail if exists (either auto-generated or manually selected)
      let finalThumbnailFile = thumbnailFile;
      if (!finalThumbnailFile && autoThumbnail) {
        // Use auto-generated thumbnail
        finalThumbnailFile = {
          name: `auto_thumbnail_${Date.now()}.jpg`,
          uri: autoThumbnail,
          type: 'image/jpeg',
        };
      }
      
      if (finalThumbnailFile && finalThumbnailFile.uri) {
        const thumbnailFileObject = {
          uri: finalThumbnailFile.uri,
          type: finalThumbnailFile.type || 'image/jpeg',
          name: finalThumbnailFile.name || `thumbnail_${Date.now()}.jpg`,
        };
        formDataToSend.append('thumbnail', thumbnailFileObject as any);
      }
      
      // Add other form data
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description || '');
      formDataToSend.append('category', formData.category.toLowerCase());
      formDataToSend.append('isFree', formData.isFree.toString());
      formDataToSend.append('duration', Math.round(videoDuration).toString());

      

      console.log('Uploading video...', {
        title: formData.title,
        category: formData.category,
        fileSize: videoFile.actualSize,
        estimatedDuration: videoDuration,
        isFree: formData.isFree,
        hasThumbnail: !!finalThumbnailFile,
      });

      // Call API
      const response = await videoService.uploadVideo(formDataToSend);
      
      if (response.success) {
        Alert.alert(
          'Success!',
          'Video uploaded successfully!\n\nDuration will be calculated automatically by the server.',
          [
            {
              text: 'View Videos',
              onPress: () => {
                router.push('/admin/VideoListScreen');
              }
            },
            {
              text: 'Upload Another',
              style: 'cancel',
              onPress: resetForm
            }
          ]
        );
      } else {
        throw new Error(response.message || 'Upload failed');
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      Alert.alert(
        'Upload Failed',
        error.message || 'Failed to upload video. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: '',
      isFree: false,
      isFeatured: false,
    });
    setVideoFile(null);
    setThumbnailFile(null);
    setAutoThumbnail(null);
    setVideoDuration(0);
    setErrors({});
  };

  const renderCategoryButtons = () => (
    <View style={styles.categoriesContainer}>
      {CATEGORIES.map(category => (
        <TouchableOpacity
          key={category}
          style={[
            styles.categoryButton,
            formData.category === category && styles.categoryButtonActive,
            loading && styles.buttonDisabled
          ]}
          onPress={() => !loading && handleInputChange('category', category)}
          disabled={loading}
        >
          <Text style={[
            styles.categoryText,
            formData.category === category && styles.categoryTextActive,
            loading && { color: COLORS.grayLight }
          ]}>
            {category}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderFileUpload = (type: 'video' | 'thumbnail', file: any) => (
    <TouchableOpacity
      style={styles.fileUploadContainer}
      onPress={() => handleFileUpload(type)}
      disabled={loading}
    >
      <View style={styles.fileUploadContent}>
        {file ? (
          <>
            <Ionicons name="checkmark-circle" size={40} color={COLORS.success} />
            <View style={styles.fileInfo}>
              <Text style={styles.fileName} numberOfLines={1}>
                {file.name}
              </Text>
              <Text style={styles.fileSize}>{file.size}</Text>
              {type === 'video' && videoDuration > 0 && (
                <Text style={styles.durationText}>
                  Duration: {formatDuration(videoDuration)}
                </Text>
              )}
              {type === 'thumbnail' && file.width && file.height && (
                <Text style={styles.dimensions}>
                  {file.width}x{file.height} pixels
                </Text>
              )}
            </View>
            <TouchableOpacity
              style={styles.removeFileButton}
              onPress={() => {
                if (type === 'video') {
                  setVideoFile(null);
                  setVideoDuration(0);
                  setAutoThumbnail(null);
                  if (thumbnailFile?.name?.includes('auto_thumbnail')) {
                    setThumbnailFile(null);
                  }
                } else {
                  setThumbnailFile(null);
                }
              }}
              disabled={loading}
            >
              <Ionicons name="close-circle" size={20} color={COLORS.danger} />
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Ionicons 
              name={type === 'video' ? 'videocam' : 'image'} 
              size={40} 
              color={loading ? COLORS.grayLight : COLORS.gray} 
            />
            <View style={styles.uploadPrompt}>
              <Text style={[styles.uploadTitle, loading && { color: COLORS.grayLight }]}>
                {type === 'video' ? 'Select Video File' : 'Select Thumbnail'}
              </Text>
              <Text style={[styles.uploadSubtitle, loading && { color: COLORS.grayLight }]}>
                {type === 'video' 
                  ? 'MP4, MOV, AVI, MKV, WEBM up to 5GB' 
                  : 'JPG, PNG up to 10MB (16:9 ratio)'}
              </Text>
            </View>
            <TouchableOpacity 
              style={[styles.browseButton, loading && { backgroundColor: '#e0e0e0' }]}
              disabled={loading}
            >
              <Text style={[styles.browseButtonText, loading && { color: COLORS.grayLight }]}>
                Browse
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
          disabled={loading}
        >
          <Ionicons name="arrow-back" size={24} color={loading ? COLORS.grayLight : COLORS.dark} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, loading && { color: COLORS.grayLight }]}>Upload Video</Text>
        <TouchableOpacity 
          style={[styles.submitButton, (loading || !videoFile) && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading || !videoFile}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>Upload</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Form */}
      <View style={styles.formContainer}>
        {/* Video File Upload */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Video File *</Text>
          {renderFileUpload('video', videoFile)}
          {errors.video && (
            <Text style={styles.errorText}>{errors.video}</Text>
          )}
          {videoFile && (
            <View style={styles.videoInfo}>
              <Text style={styles.infoText}>
                <Ionicons name="information-circle" size={14} color={COLORS.primary} /> 
                File size: {videoFile.size}
              </Text>
              {videoDuration > 0 && (
                <Text style={styles.infoText}>
                  <Ionicons name="time-outline" size={14} color={COLORS.primary} /> 
                  Duration: {formatDuration(videoDuration)}
                </Text>
              )}
              <Text style={styles.helpText}>
                Duration will be calculated automatically by the server
              </Text>
            </View>
          )}
        </View>

        {/* Thumbnail Upload */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thumbnail Image (Optional)</Text>
          {renderFileUpload('thumbnail', thumbnailFile)}
          {autoThumbnail && !thumbnailFile && (
            <View style={styles.autoThumbnailInfo}>
              <Ionicons name="sparkles" size={14} color={COLORS.warning} />
              <Text style={styles.autoThumbnailText}>
                Auto-generated thumbnail available
              </Text>
            </View>
          )}
          <Text style={styles.helpText}>
            Recommended: 1280x720 pixels (16:9 aspect ratio)
            {autoThumbnail && !thumbnailFile && '\n✓ Auto-thumbnail will be used'}
          </Text>
        </View>

        {/* Basic Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Title *</Text>
            <TextInput
              style={[styles.input, errors.title && styles.inputError, loading && styles.inputDisabled]}
              placeholder="Enter video title"
              value={formData.title}
              onChangeText={(value) => handleInputChange('title', value)}
              maxLength={200}
              editable={!loading}
            />
            {errors.title && (
              <Text style={styles.errorText}>{errors.title}</Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea, loading && styles.inputDisabled]}
              placeholder="Enter video description"
              value={formData.description}
              onChangeText={(value) => handleInputChange('description', value)}
              multiline
              numberOfLines={4}
              maxLength={1000}
              editable={!loading}
            />
            <Text style={styles.charCount}>
              {formData.description.length}/1000 characters
            </Text>
          </View>
        </View>

        {/* Category */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Category *</Text>
          {errors.category && (
            <Text style={styles.errorText}>{errors.category}</Text>
          )}
          {renderCategoryButtons()}
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, loading && { color: COLORS.grayLight }]}>Free Video</Text>
              <Text style={[styles.settingDescription, loading && { color: COLORS.grayLight }]}>
                Make this video available to all users for free
              </Text>
            </View>
            <Switch
              value={formData.isFree}
              onValueChange={(value) => !loading && handleInputChange('isFree', value)}
              trackColor={{ false: '#ddd', true: COLORS.primary }}
              thumbColor="#fff"
              disabled={loading}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingTitle, loading && { color: COLORS.grayLight }]}>Featured Video</Text>
              <Text style={[styles.settingDescription, loading && { color: COLORS.grayLight }]}>
                Show this video in featured section
              </Text>
            </View>
            <Switch
              value={formData.isFeatured}
              onValueChange={(value) => !loading && handleInputChange('isFeatured', value)}
              trackColor={{ false: '#ddd', true: COLORS.primary }}
              thumbColor="#fff"
              disabled={loading}
            />
          </View>
        </View>

        {/* Upload Info Summary */}
        {videoFile && (
          <View style={styles.summarySection}>
            <Text style={styles.summaryTitle}>Upload Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Video File:</Text>
              <Text style={styles.summaryValue}>{videoFile.name}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>File Size:</Text>
              <Text style={styles.summaryValue}>{videoFile.size}</Text>
            </View>
            {videoDuration > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Estimated Duration:</Text>
                <Text style={styles.summaryValue}>{formatDuration(videoDuration)}</Text>
              </View>
            )}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Thumbnail:</Text>
              <Text style={styles.summaryValue}>
                {thumbnailFile ? 'Custom' : autoThumbnail ? 'Auto-generated' : 'None'}
              </Text>
            </View>
          </View>
        )}

        {/* Upload Button */}
        <TouchableOpacity 
          style={[styles.uploadButton, (loading || !videoFile) && styles.uploadButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading || !videoFile}
        >
          {loading ? (
            <>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.uploadButtonText}>Uploading...</Text>
            </>
          ) : (
            <>
              <Ionicons name="cloud-upload" size={24} color="#fff" />
              <Text style={styles.uploadButtonText}>
                {videoFile ? 'Upload Video' : 'Select Video First'}
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* Help Text */}
        <View style={styles.helpContainer}>
          <Ionicons name="information-circle" size={16} color={COLORS.gray} />
          <View style={styles.helpContent}>
            <Text style={styles.helpTitle}>Important Notes:</Text>
            <Text style={styles.helpText}>
              • Video duration is calculated automatically{'\n'}
              • Maximum file size: 5GB{'\n'}
              • Supported formats: MP4, MOV, AVI, MKV, WEBM{'\n'}
              • Auto-thumbnail generated at 1-second mark
            </Text>
          </View>
        </View>

        {/* Progress Indicator */}
        {loading && (
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>Uploading your video...</Text>
            <ActivityIndicator size="large" color={COLORS.primary} style={styles.progressSpinner} />
            <Text style={styles.progressSubtext}>
              Please don't close the app during upload
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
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
  submitButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  formContainer: {
    padding: 16,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 16,
  },
  fileUploadContainer: {
    borderWidth: 2,
    borderColor: '#e9ecef',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 20,
  },
  fileUploadContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fileInfo: {
    flex: 1,
    marginHorizontal: 12,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.dark,
    marginBottom: 4,
  },
  fileSize: {
    fontSize: 12,
    color: COLORS.gray,
    marginBottom: 2,
  },
  durationText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '500',
    marginTop: 2,
  },
  dimensions: {
    fontSize: 10,
    color: COLORS.grayLight,
    fontStyle: 'italic',
  },
  removeFileButton: {
    padding: 4,
  },
  uploadPrompt: {
    flex: 1,
    marginHorizontal: 12,
  },
  uploadTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.dark,
    marginBottom: 4,
  },
  uploadSubtitle: {
    fontSize: 12,
    color: COLORS.gray,
  },
  browseButton: {
    backgroundColor: '#f1f3f5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  browseButtonText: {
    fontSize: 12,
    color: COLORS.dark,
    fontWeight: '500',
  },
  videoInfo: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f0f7ff',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  infoText: {
    fontSize: 12,
    color: COLORS.dark,
    marginBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  autoThumbnailInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    padding: 8,
    backgroundColor: '#fff8e1',
    borderRadius: 6,
  },
  autoThumbnailText: {
    fontSize: 12,
    color: COLORS.warning,
    marginLeft: 6,
    fontWeight: '500',
  },
  helpText: {
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 8,
    fontStyle: 'italic',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: COLORS.dark,
    backgroundColor: '#f8f9fa',
  },
  inputError: {
    borderColor: COLORS.danger,
  },
  inputDisabled: {
    backgroundColor: '#f0f0f0',
    color: COLORS.grayLight,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: COLORS.gray,
    textAlign: 'right',
    marginTop: 4,
  },
  errorText: {
    fontSize: 12,
    color: COLORS.danger,
    marginTop: 4,
  },
  categoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f1f3f5',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  categoryButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  categoryText: {
    fontSize: 13,
    color: COLORS.gray,
    fontWeight: '500',
  },
  categoryTextActive: {
    color: '#fff',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    color: COLORS.gray,
    lineHeight: 16,
  },
  summarySection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e3f2fd',
    backgroundColor: '#f5fbff',
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  summaryLabel: {
    fontSize: 13,
    color: COLORS.gray,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 13,
    color: COLORS.dark,
    fontWeight: '600',
  },
  uploadButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    gap: 12,
  },
  uploadButtonDisabled: {
    opacity: 0.6,
    backgroundColor: '#ccc',
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  helpContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 32,
    gap: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  helpContent: {
    flex: 1,
  },
  helpTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 8,
  },
  progressContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  progressText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.dark,
    marginBottom: 12,
  },
  progressSpinner: {
    marginVertical: 20,
  },
  progressSubtext: {
    fontSize: 12,
    color: COLORS.gray,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});