// services/video.ts
import api from './api';
import { VideoResponse, Video } from '../types/index';

// ✅ Helper function - সঠিকভাবে full URL তৈরি করে
const getFullVideoUrl = (relativePath: string | undefined): string | undefined => {
  if (!relativePath) {
    console.warn('⚠️ [getFullVideoUrl] No path provided');
    return undefined;
  }
  
  // যদি ইতিমধ্যে সম্পূর্ণ URL হয়
  if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
    console.log('✅ [getFullVideoUrl] Already full URL:', relativePath);
    return relativePath;
  }
  
  // ✅ IMPORTANT: baseURL থেকে '/api' remove করে video path যোগ করুন
  // api.defaults.baseURL = 'http://10.43.219.66:5000/api'
  // আমরা শুধু 'http://10.43.219.66:5000' চাই
  const baseURL = api.defaults.baseURL?.replace('/api', '') || 'http://10.43.219.66:5000';
  
  // যদি path '/' দিয়ে শুরু না হয়, তাহলে যোগ করুন
  const cleanPath = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
  const fullUrl = `${baseURL}${cleanPath}`;
  
  console.log('========================================');
  console.log('🔗 [getFullVideoUrl] Converting URL');
  console.log('========================================');
  console.log('Base URL:', baseURL);
  console.log('Relative Path:', relativePath);
  console.log('Clean Path:', cleanPath);
  console.log('Full URL:', fullUrl);
  console.log('========================================');
  
  return fullUrl;
};

export const videoService = {
  // Get all videos with pagination and filters
  getAllVideos: async (
    page: number = 1,
    limit: number = 10,
    category?: string,
    search?: string,
    free?: boolean
  ): Promise<VideoResponse> => {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });
    
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    if (free !== undefined) params.append('free', free.toString());
    
    const response = await api.get(`/videos?${params.toString()}`);
    
    // ✅ Convert all video URLs to full URLs
    if (response.data?.data?.videos) {
      response.data.data.videos = response.data.data.videos.map((video: Video) => ({
        ...video,
        url: getFullVideoUrl(video.url),
        thumbnailUrl: getFullVideoUrl(video.thumbnailUrl)
      }));
    }
    
    return response.data;
  },

  // ✅ Get video by ID
  getVideoById: async (id: string): Promise<{ 
    success: boolean; 
    data: Video;
    message?: string 
  }> => {
    try {
      console.log('========================================');
      console.log('🔍 [videoService] Fetching video');
      console.log('========================================');
      console.log('Video ID:', id);
      console.log('========================================');
      
      const response = await api.get(`/videos/${id}`);
      
      console.log('========================================');
      console.log('📦 [videoService] Response received');
      console.log('========================================');
      console.log('Success:', response.data?.success);
      console.log('Has Data:', !!response.data?.data);
      console.log('========================================');
      
      if (response.data?.success === true && response.data?.data) {
        const videoData = response.data.data;
        
        console.log('========================================');
        console.log('✅ [videoService] Video data found');
        console.log('========================================');
        console.log('Title:', videoData.title);
        console.log('Original URL:', videoData.url);
        console.log('Original Thumbnail:', videoData.thumbnailUrl);
        console.log('========================================');
        
        // ✅ Convert URLs
        const fullVideoUrl = getFullVideoUrl(videoData.url);
        const fullThumbnailUrl = getFullVideoUrl(videoData.thumbnailUrl);
        
        console.log('========================================');
        console.log('🎬 [videoService] Final URLs');
        console.log('========================================');
        console.log('Video URL:', fullVideoUrl);
        console.log('Thumbnail URL:', fullThumbnailUrl);
        console.log('========================================');
        
        // ✅ Validate URL
        if (!fullVideoUrl) {
          console.error('❌ [videoService] Failed to generate full URL');
          return {
            success: false,
            data: {} as Video,
            message: 'Failed to generate video URL'
          };
        }
        
        const finalData = {
          ...videoData,
          url: fullVideoUrl,
          thumbnailUrl: fullThumbnailUrl
        };
        
        console.log('========================================');
        console.log('✅ [videoService] Returning video data');
        console.log('========================================');
        console.log('Final URL:', finalData.url);
        console.log('========================================');
        
        return {
          success: true,
          data: finalData
        };
      }
      
      if (response.data?.success === false) {
        return {
          success: false,
          data: {} as Video,
          message: response.data.message || 'Video not found'
        };
      }
      
      console.warn('⚠️ [videoService] Unexpected response structure');
      return {
        success: false,
        data: {} as Video,
        message: 'Unexpected response format'
      };
      
    } catch (error: any) {
      console.error('========================================');
      console.error('❌ [videoService] Error');
      console.error('========================================');
      console.error('Message:', error.message);
      console.error('Response:', error.response?.data);
      console.error('========================================');
      
      return {
        success: false,
        data: {} as Video,
        message: error.response?.data?.message || 'Failed to fetch video'
      };
    }
  },

  // Alternative method (keep for compatibility)
  getVideo: async (id: string): Promise<{ success: boolean; data: any }> => {
    return videoService.getVideoById(id);
  },

  // Stream video URL
  getStreamUrl: (id: string, token: string): string => {
    return `${api.defaults.baseURL}/videos/${id}/stream`;
  },

  // Get video categories
  getCategories: async (): Promise<string[]> => {
    return ['action', 'comedy', 'drama', 'documentary', 'sci-fi', 'horror', 'romance', 'animation'];
  },

  // Upload function
  uploadVideo: async (formData: FormData): Promise<any> => {
    const response = await api.post('/videos', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Increment views function
  incrementViews: async (videoId: string) => {
    try {
      const response = await api.patch(`/videos/${videoId}/view`);
      return response.data;
    } catch (error: any) {
      console.log('⚠️ Views increment failed (not critical)');
      return { 
        success: false
      };
    }
  },

  // Search videos
  searchVideos: async (query: string, page: number = 1, limit: number = 10) => {
    const params = new URLSearchParams({
      search: query,
      page: page.toString(),
      limit: limit.toString()
    });
    
    const response = await api.get(`/videos?${params.toString()}`);
    
    if (response.data?.data?.videos) {
      response.data.data.videos = response.data.data.videos.map((video: Video) => ({
        ...video,
        url: getFullVideoUrl(video.url),
        thumbnailUrl: getFullVideoUrl(video.thumbnailUrl)
      }));
    }
    
    return response.data;
  },

  // Get videos by category
  getVideosByCategory: async (category: string, page: number = 1, limit: number = 10) => {
    const params = new URLSearchParams({
      category: category,
      page: page.toString(),
      limit: limit.toString()
    });
    
    const response = await api.get(`/videos?${params.toString()}`);
    
    if (response.data?.data?.videos) {
      response.data.data.videos = response.data.data.videos.map((video: Video) => ({
        ...video,
        url: getFullVideoUrl(video.url),
        thumbnailUrl: getFullVideoUrl(video.thumbnailUrl)
      }));
    }
    
    return response.data;
  },

  // Update video (admin)
  updateVideo: async (videoId: string, data: any) => {
    const response = await api.put(`/videos/${videoId}`, data);
    return response.data;
  },

  // Delete video (admin)
  deleteVideo: async (videoId: string) => {
    const response = await api.delete(`/videos/${videoId}`);
    return response.data;
  },

  // Get featured videos
  getFeaturedVideos: async (limit: number = 10) => {
    const response = await api.get(`/videos?isFeatured=true&limit=${limit}`);
    
    if (response.data?.data?.videos) {
      response.data.data.videos = response.data.data.videos.map((video: Video) => ({
        ...video,
        url: getFullVideoUrl(video.url),
        thumbnailUrl: getFullVideoUrl(video.thumbnailUrl)
      }));
    }
    
    return response.data;
  },

  // Get free videos
  getFreeVideos: async (page: number = 1, limit: number = 10) => {
    const params = new URLSearchParams({
      free: 'true',
      page: page.toString(),
      limit: limit.toString()
    });
    
    const response = await api.get(`/videos?${params.toString()}`);
    
    if (response.data?.data?.videos) {
      response.data.data.videos = response.data.data.videos.map((video: Video) => ({
        ...video,
        url: getFullVideoUrl(video.url),
        thumbnailUrl: getFullVideoUrl(video.thumbnailUrl)
      }));
    }
    
    return response.data;
  }
};
// ```

// এখন test করুন এবং এই logs খুঁজুন:
// ```
// ========================================
// 🔗 [getFullVideoUrl] Converting URL
// ========================================
// Base URL: http://10.43.219.66:5000
// Relative Path: /uploads/videos/1765705947887_VID-20251207-WA0013.mp4
// Clean Path: /uploads/videos/1765705947887_VID-20251207-WA0013.mp4
// Full URL: http://10.43.219.66:5000/uploads/videos/1765705947887_VID-20251207-WA0013.mp4
// ========================================