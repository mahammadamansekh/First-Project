import api from './api';
import { AuthResponse, User } from '@/types';
import { API_BASE_URL, STORAGE_KEYS } from '@/utils/constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const authService = {
  // ✅ Login with phone number
  login: async (phoneNumber: string, password: string): Promise<AuthResponse> => {
    try {
      // Clean phone number (remove non-digits)
      const cleanPhone = phoneNumber.replace(/\D/g, '');
      
      // Validate phone number
      if (cleanPhone.length < 10) {
        throw new Error('Please enter a valid 10-digit phone number');
      }
      
      console.log('🔐 [AuthService] Login request to:', `${API_BASE_URL}/api/auth/login`);
      console.log('📱 [AuthService] Login phone:', cleanPhone);
      
      // Send phoneNumber instead of email
      const response = await api.post('/auth/login', { 
        phoneNumber: cleanPhone, 
        password 
      });
      
      console.log('✅ [AuthService] Login response:', {
        success: response.data.success,
        message: response.data.message
      });
      
      // Check if response has success: false
      if (response.data.success === false) {
        throw new Error(response.data.message || 'Login failed');
      }
      
      // Verify response structure
      if (!response.data.data?.accessToken || !response.data.data?.refreshToken) {
        console.error('❌ [AuthService] Missing tokens in response');
        throw new Error('Invalid response from server - tokens missing');
      }
      
      return response.data;
    } catch (error: any) {
      console.error('❌ [AuthService] Login error:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        url: error.config?.url,
      });
      
      // Better error messages based on backend response
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      } else if (error.response?.status === 401) {
        throw new Error('Invalid phone number or password');
      } else if (error.response?.status === 404) {
        throw new Error('User not found');
      } else if (error.message.includes('Network Error') || !error.response) {
        throw new Error('Cannot connect to server. Please check:\n1. Internet connection\n2. Backend server is running\n3. Correct IP: ' + API_BASE_URL);
      }
      
      throw error;
    }
  },

  // ✅ Register with phone number
  register: async (
    username: string, 
    name: string, 
    phoneNumber: string, 
    password: string
  ): Promise<AuthResponse> => {
    try {
      // Clean phone number
      const cleanPhone = phoneNumber.replace(/\D/g, '');
      
      // Trim inputs
      const trimmedUsername = username.trim();
      const trimmedName = name.trim();
      
      // Validation with phone number
      if (!trimmedUsername || trimmedUsername.length < 3) {
        throw new Error('Username must be at least 3 characters');
      }
      
      if (!trimmedName || trimmedName.length < 2) {
        throw new Error('Name must be at least 2 characters');
      }
      
      // Phone number validation
      if (!cleanPhone || cleanPhone.length < 10) {
        throw new Error('Please enter a valid 10-digit phone number');
      }
      
      if (!password || password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }
      
      console.log('📝 [AuthService] Register request to:', `${API_BASE_URL}/api/auth/register`);
      console.log('📝 [AuthService] Registration data:', {
        username: trimmedUsername,
        name: trimmedName,
        phoneNumber: cleanPhone,
        passwordLength: password.length
      });
      
      // Send phoneNumber instead of email
      const response = await api.post('/auth/register', {
        username: trimmedUsername,
        name: trimmedName,
        phoneNumber: cleanPhone,
        password,
      });
      
      console.log('✅ [AuthService] Register response:', {
        success: response.data.success,
        message: response.data.message,
        userId: response.data.data?.user?._id,
        phoneNumber: response.data.data?.user?.phoneNumber,
      });
      
      // Check if response has success: false
      if (response.data.success === false) {
        throw new Error(response.data.message || 'Registration failed');
      }
      
      // Verify response structure
      if (!response.data.data?.accessToken || !response.data.data?.refreshToken) {
        console.error('❌ [AuthService] Missing tokens in registration response');
        throw new Error('Invalid response from server - tokens missing');
      }
      
      return response.data;
    } catch (error: any) {
      console.error('❌ [AuthService] Register error:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        url: error.config?.url,
      });
      
      // Use backend error message if available
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      } else if (error.response?.status === 400) {
        throw new Error('Invalid input. Please check your details.');
      } else if (error.response?.status === 409) {
        throw new Error('Phone number or username already exists');
      } else if (error.response?.status === 500) {
        throw new Error('Server error. Please try again later.');
      } else if (error.message.includes('Network Error') || !error.response) {
        throw new Error(`Cannot connect to server at ${API_BASE_URL}\n\nPlease check:\n1. Backend server is running\n2. Correct IP address\n3. Port 5000 is accessible`);
      } else if (error.message.includes('timeout')) {
        throw new Error('Server is not responding. Please try again later.');
      }
      
      throw error;
    }
  },

  getProfile: async (): Promise<{ success: boolean; data: { user: User } }> => {
    try {
      console.log('👤 [AuthService] Fetching user profile...');
      
      // Check if token exists before request
      const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      if (!token) {
        console.warn('⚠️ [AuthService] No token found, profile request may fail');
      }
      
      const response = await api.get('/auth/profile');
      
      console.log('✅ [AuthService] Profile fetched:', {
        userId: response.data.data?.user?._id,
        phoneNumber: response.data.data?.user?.phoneNumber
      });
      
      return response.data;
    } catch (error: any) {
      console.error('❌ [AuthService] Get profile error:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      
      // Handle 401 specifically
      if (error.response?.status === 401) {
        console.warn('⚠️ [AuthService] Unauthorized - token may be expired');
        throw new Error('Session expired. Please login again.');
      }
      
      throw error;
    }
  },

  logout: async (): Promise<{ success: boolean; message: string }> => {
    try {
      console.log('🚪 [AuthService] Logout request');
      
      // Get token for debugging
      const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      console.log('🔑 [AuthService] Token available:', !!token);
      
      // Only call API if token exists
      if (!token) {
        console.warn('⚠️ [AuthService] No token found, skipping API call');
        return {
          success: true,
          message: 'Local logout completed'
        };
      }
      
      const response = await api.post('/auth/logout', {});
      
      console.log('✅ [AuthService] Logout API success');
      
      return response.data;
      
    } catch (error: any) {
      console.error('❌ [AuthService] Logout API failed:', error.message);
      
      // Even if API fails, return success for local cleanup
      return {
        success: true,
        message: 'Local logout completed'
      };
    }
  },

  refreshToken: async (refreshToken: string): Promise<{
    success: boolean;
    data: {
      accessToken: string;
      refreshToken: string;
    };
  }> => {
    try {
      console.log('🔄 [AuthService] Refresh token request');
      
      // Validate refresh token
      if (!refreshToken || refreshToken.trim() === '') {
        throw new Error('Refresh token is required');
      }
      
      const response = await api.post('/auth/refresh', { refreshToken });
      
      console.log('✅ [AuthService] Token refreshed successfully');
      
      // Verify new tokens received
      if (!response.data.data?.accessToken || !response.data.data?.refreshToken) {
        throw new Error('Invalid refresh response - tokens missing');
      }
      
      // Auto-save new tokens
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, response.data.data.accessToken),
        AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, response.data.data.refreshToken),
      ]);
      
      console.log('💾 [AuthService] New tokens saved to storage');
      
      return response.data;
    } catch (error: any) {
      console.error('❌ [AuthService] Refresh token error:', {
        message: error.message,
        status: error.response?.status,
      });
      
      // Clear storage on refresh failure
      if (error.response?.status === 401 || error.response?.status === 403) {
        console.warn('⚠️ [AuthService] Refresh token invalid, clearing storage');
        await AsyncStorage.multiRemove([
          STORAGE_KEYS.ACCESS_TOKEN,
          STORAGE_KEYS.REFRESH_TOKEN,
          STORAGE_KEYS.USER_DATA,
        ]);
        throw new Error('Session expired. Please login again.');
      }
      
      throw error;
    }
  },
  
  // Helper function to check if user is authenticated
  isAuthenticated: async (): Promise<boolean> => {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      return !!token;
    } catch (error) {
      console.error('❌ [AuthService] Error checking authentication:', error);
      return false;
    }
  },
  
  // Helper function to get stored user
  getStoredUser: async (): Promise<User | null> => {
    try {
      const userJson = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      if (userJson) {
        const user = JSON.parse(userJson);
        // Ensure phoneNumber is properly formatted (remove non-digits)
        if (user.phoneNumber) {
          user.phoneNumber = user.phoneNumber.replace(/\D/g, '');
        }
        return user;
      }
      return null;
    } catch (error) {
      console.error('❌ [AuthService] Error getting stored user:', error);
      return null;
    }
  },

  // Test backend connection
  testConnection: async (): Promise<boolean> => {
    try {
      console.log('🔗 [AuthService] Testing connection to:', API_BASE_URL);
      
      // Try multiple endpoints
      const endpoints = ['/health', '/api/health', '/auth/health'];
      
      for (const endpoint of endpoints) {
        try {
          const response = await api.get(endpoint, { timeout: 5000 });
          if (response.status === 200) {
            console.log('✅ [AuthService] Connection test successful via', endpoint);
            return true;
          }
        } catch (e) {
          // Try next endpoint
        }
      }
      
      // If all endpoints fail, try base URL
      try {
        const response = await fetch(API_BASE_URL, { method: 'HEAD', timeout: 5000 });
        if (response.ok) {
          console.log('✅ [AuthService] Base URL is reachable');
          return true;
        }
      } catch (e) {
        // Ignore
      }
      
      console.error('❌ [AuthService] All connection tests failed');
      return false;
      
    } catch (error: any) {
      console.error('❌ [AuthService] Connection test failed:', error.message);
      return false;
    }
  },

  // Validate phone number format
  validatePhoneNumber: (phoneNumber: string): boolean => {
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    return cleanPhone.length >= 10 && cleanPhone.length <= 15;
  },

  // Clean phone number
  cleanPhoneNumber: (phoneNumber: string): string => {
    return phoneNumber.replace(/\D/g, '');
  },

  // Check backend status
  checkBackendStatus: async (): Promise<{ running: boolean; message: string }> => {
    try {
      const isConnected = await authService.testConnection();
      return {
        running: isConnected,
        message: isConnected 
          ? `Backend is running at ${API_BASE_URL}` 
          : `Cannot connect to backend at ${API_BASE_URL}`
      };
    } catch (error) {
      return {
        running: false,
        message: `Connection error: ${error.message}`
      };
    }
  }
};