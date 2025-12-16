import api from './api';
import { AdminStats, User, Video } from '../types';

export const adminService = {
  // Get admin dashboard stats
  getDashboardStats: async (): Promise<{
    success: boolean;
    data: {
      stats: AdminStats;
      recentVideos: Video[];
    };
  }> => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  // Get all users
  getAllUsers: async (page: number = 1, limit: number = 20): Promise<{
    success: boolean;
    data: {
      users: User[];
      pagination: {
        currentPage: number;
        totalPages: number;
        totalUsers: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
      };
    };
  }> => {
    const response = await api.get(`/admin/users?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Update user
  updateUser: async (
    userId: string,
    userData: Partial<User>
  ): Promise<{ success: boolean; data: { user: User } }> => {
    const response = await api.put(`/admin/users/${userId}`, userData);
    return response.data;
  },

  // Delete user
  deleteUser: async (userId: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  },

  // Upload video
  uploadVideo: async (
    formData: FormData
  ): Promise<{ success: boolean; data: { video: Video } }> => {
    const response = await api.post('/videos', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Update video
  updateVideo: async (
    videoId: string,
    formData: FormData
  ): Promise<{ success: boolean; data: { video: Video } }> => {
    const response = await api.put(`/videos/${videoId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete video
  deleteVideo: async (videoId: string): Promise<{ success: boolean; message: string }> => {
    const response = await api.delete(`/videos/${videoId}`);
    return response.data;
  },
};