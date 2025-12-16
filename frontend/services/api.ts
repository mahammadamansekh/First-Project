// services/api.ts
import axios, { InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, STORAGE_KEYS } from '@/utils/constants';

async function getAuthToken(): Promise<string | null> {
  try {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    console.log(`🔑 [TOKEN] ${token ? 'Found token' : 'No token found'}`);
    return token;
  } catch (e) {
    console.error('❌ [TOKEN] Failed to retrieve:', e);
    return null;
  }
}

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 300000, // 5 minutes for large file uploads
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  }
});

// Request Interceptor
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await getAuthToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Don't log for file uploads (too verbose)
    const isFileUpload = config.data instanceof FormData;
    
    console.log('========================================');
    console.log('➡️ [API REQUEST]');
    console.log('========================================');
    console.log('Method:', config.method?.toUpperCase());
    console.log('URL:', config.baseURL + config.url);
    console.log('Has Token:', !!token);
    console.log('Is File Upload:', isFileUpload);
    if (!isFileUpload && config.data) {
      console.log('Data:', config.data);
    }
    console.log('========================================');
    
    return config;
  },
  error => {
    console.error('❌ [API REQUEST ERROR]:', error);
    return Promise.reject(error);
  }
);

// Response Interceptor
api.interceptors.response.use(
  res => {
    console.log('========================================');
    console.log('✅ [API SUCCESS]');
    console.log('========================================');
    console.log('Status:', res.status);
    console.log('URL:', res.config.url);
    console.log('Data Keys:', Object.keys(res.data || {}));
    console.log('========================================');
    return res;
  },
  err => {
    console.log('========================================');
    console.log('❌ [API ERROR]');
    console.log('========================================');
    console.log('Message:', err.message);
    console.log('Status:', err.response?.status);
    console.log('URL:', err.config?.url);
    console.log('Response Data:', err.response?.data);
    console.log('========================================');
    
    // Enhanced error handling
    if (err.response?.status === 401) {
      console.warn('⚠️ [AUTH] 401 Unauthorized - Token might be invalid or expired');
      // Optional: Trigger logout or token refresh here
    }
    
    if (err.code === 'ECONNABORTED') {
      console.error('⏱️ [TIMEOUT] Request timeout - file might be too large');
    }
    
    if (err.message === 'Network Error') {
      console.error('📡 [NETWORK] Cannot connect to server');
      console.error('🔍 Check:');
      console.error('   1) Is backend server running?');
      console.error('   2) Correct IP address?');
      console.error('   3) Connected to same WiFi network?');
      console.error('   4) Firewall blocking connection?');
    }
    
    if (err.response?.status === 404) {
      console.error('🔍 [404] Endpoint not found');
    }
    
    if (err.response?.status === 500) {
      console.error('🔥 [500] Internal server error');
    }
    
    return Promise.reject(err);
  }
);

// Helper function for common API calls
export const apiHelper = {
  get: async <T>(url: string, config?: any): Promise<T> => {
    const response = await api.get<T>(url, config);
    return response.data;
  },
  
  post: async <T>(url: string, data?: any, config?: any): Promise<T> => {
    const response = await api.post<T>(url, data, config);
    return response.data;
  },
  
  put: async <T>(url: string, data?: any, config?: any): Promise<T> => {
    const response = await api.put<T>(url, data, config);
    return response.data;
  },
  
  delete: async <T>(url: string, config?: any): Promise<T> => {
    const response = await api.delete<T>(url, config);
    return response.data;
  },
  
  patch: async <T>(url: string, data?: any, config?: any): Promise<T> => {
    const response = await api.patch<T>(url, data, config);
    return response.data;
  }
};

export default api;