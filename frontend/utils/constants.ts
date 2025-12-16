import { Platform } from 'react-native';

// ==================== API CONFIGURATION ====================

/**
 * Automatically select correct Base URL based on device
 */
export const getApiBaseUrl = (): string => {
  console.log("🔧 Determining API Base URL...");
  
  if (__DEV__) {
    console.log('🔧 Running in DEVELOPMENT mode');

    // 1️⃣ Android Emulator (AVD)
    if (Platform.OS === 'android') {
      console.log("📱 Android device detected");

      // If running on real phone:
      return 'http://192.168.1.3:5000'; // <-- YOUR PC IPv4
    }

    // 2️⃣ iOS Simulator
    if (Platform.OS === 'ios') {
      return 'http://localhost:5000';
    }

    // 3️⃣ Physical Device (Android or iOS)
    console.log("📱 Physical mobile device detected");
    return 'http://10.197.233.235:5000'; // <-- YOUR PC IPv4
  }

  // PRODUCTION mode (deploy server)
  return 'https://your-production-api.com';
};

// Final auto-selected Base URL
export const API_BASE_URL = getApiBaseUrl();

/**
 * API Endpoints (WITHOUT /api/ prefix - it's added in api.ts)
 * Example final URL: http://10.197.233.235:5000/api/auth/login
 */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    PROFILE: '/auth/profile',
    REFRESH_TOKEN: '/auth/refresh',
  },
  VIDEOS: {
    LIST: '/videos',
    DETAIL: '/videos/:id',
    STREAM: '/videos/:id/stream',
  },
  SUBSCRIPTION: {
    STATUS: '/subscribe/status',
    SUBSCRIBE: '/subscribe',
    CANCEL: '/subscribe/cancel',
  },
  ADMIN: {
    STATS: '/admin/stats',
    USERS: '/admin/users',
  },
};

/* ============================================================
   STORAGE KEYS
============================================================ */
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
  USER_DATA: 'user',
  THEME: 'theme',
  LANGUAGE: 'language',
  NOTIFICATIONS: 'notifications',
  VIDEO_QUALITY: 'videoQuality',
  AUTOPLAY: 'autoplay',
  DOWNLOAD_QUALITY: 'downloadQuality',
  CACHE_TIMESTAMP: 'cacheTimestamp',
  CACHED_VIDEOS: 'cachedVideos',
  CACHED_PROFILE: 'cachedProfile',
} as const;

/* ============================================================
   COLORS
============================================================ */
export const COLORS = {
  primary: '#FF6B6B',
  primaryDark: '#FF5252',
  primaryLight: '#FF8A8A',
  secondary: '#4ECDC4',
  secondaryDark: '#26A69A',
  secondaryLight: '#80CBC4',
  dark: '#292F36',
  light: '#F7FFF7',
  gray: '#6C757D',
  grayLight: '#E9ECEF',
  grayDark: '#495057',
  success: '#51CF66',
  successDark: '#40C057',
  warning: '#FFD43B',
  warningDark: '#FCC419',
  danger: '#FF6B6B',
  dangerDark: '#FA5252',
  info: '#339AF0',
  background: '#F8F9FA',
  card: '#FFFFFF',
  border: '#DEE2E6',
  text: '#212529',
  textSecondary: '#6C757D',
  textLight: '#F8F9FA',
  textDark: '#212529',
} as const;

/* ============================================================
   VIDEO SETTINGS
============================================================ */
export const VIDEO_CATEGORIES = [
  'Action',
  'Comedy',
  'Drama',
  'Documentary',
  'Sci-Fi',
  'Horror',
  'Romance',
  'Animation',
  'Thriller',
  'Fantasy',
  'Adventure',
  'Family',
] as const;

export const TRIAL_DURATION = 30; // seconds

export const VIDEO_QUALITIES = [
  { label: 'Auto', value: 'auto' },
  { label: '1080p HD', value: '1080' },
  { label: '720p HD', value: '720' },
  { label: '480p', value: '480' },
  { label: '360p', value: '360' },
] as const;

export const SUBSCRIPTION_PLANS = {
  MONTHLY: {
    id: 'monthly',
    name: 'Monthly',
    price: 9.99,
    period: 'month',
    features: [
      'Unlimited video streaming',
      'HD Quality',
      'Download for offline',
      'No ads',
      'Multiple devices',
    ],
  },
  YEARLY: {
    id: 'yearly',
    name: 'Yearly',
    price: 99.99,
    period: 'year',
    features: [
      'Everything in Monthly',
      'Save 16%',
      'Priority support',
      'Early access to new content',
    ],
  },
} as const;

/* ============================================================
   APP METADATA
============================================================ */
export const APP_METADATA = {
  NAME: 'VideoStream Pro',
  VERSION: '1.0.0',
  BUILD: '1',
  SUPPORT_EMAIL: 'support@videostream.com',
  PRIVACY_POLICY_URL: 'https://yourdomain.com/privacy',
  TERMS_URL: 'https://yourdomain.com/terms',
} as const;

/* ============================================================
   CACHE DURATIONS
============================================================ */
export const CACHE_DURATIONS = {
  VIDEOS: 5 * 60 * 1000,
  PROFILE: 10 * 60 * 1000,
  SUBSCRIPTION: 2 * 60 * 1000,
  CONFIG: 24 * 60 * 60 * 1000,
} as const;

/* ============================================================
   PAGINATION & UPLOAD
============================================================ */
export const PAGINATION = {
  VIDEOS_PER_PAGE: 12,
  COMMENTS_PER_PAGE: 10,
  NOTIFICATIONS_PER_PAGE: 20,
} as const;

export const UPLOAD_LIMITS = {
  VIDEO_SIZE: 500 * 1024 * 1024,
  THUMBNAIL_SIZE: 5 * 1024 * 1024,
  AVATAR_SIZE: 2 * 1024 * 1024,
} as const;

/* ============================================================
   VALIDATION
============================================================ */
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 6,
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 20,
  USERNAME_REGEX: /^[a-zA-Z0-9_.-]+$/,
} as const;

/* ============================================================
   MESSAGES
============================================================ */
export const ERROR_MESSAGES = {
  NETWORK: 'Network error. Please check your connection.',
  SERVER: 'Server error. Please try again later.',
  UNAUTHORIZED: 'Session expired. Please login again.',
  NOT_FOUND: 'Resource not found.',
  FORBIDDEN: "You don't have permission to access this.",
  VALIDATION: 'Please check your input and try again.',
  DEFAULT: 'Something went wrong. Please try again.',
} as const;

export const SUCCESS_MESSAGES = {
  LOGIN: 'Login successful!',
  REGISTER: 'Registration successful!',
  LOGOUT: 'Logged out successfully!',
  PROFILE_UPDATE: 'Profile updated successfully!',
  SUBSCRIPTION: 'Subscription activated successfully!',
  VIDEO_UPLOAD: 'Video uploaded successfully!',
} as const;

/* ============================================================
   HELPERS
============================================================ */
export const NAVIGATION = {
  AUTH_STACK: 'Auth',
  MAIN_TABS: 'MainTabs',
  HOME: 'Home',
  PROFILE: 'Profile',
  UPDATES: 'Updates',
  ADMIN: 'Admin',
  VIDEO_DETAIL: 'VideoDetail',
  SETTINGS: 'Settings',
} as const;

export const logApiConfig = () => {
  console.log('🔧 API Configuration:');
  console.log('   Base URL:', API_BASE_URL);
  console.log('   Platform:', Platform.OS);
  console.log('   Environment:', __DEV__ ? 'Development' : 'Production');
};

export const isPhysicalDevice = Platform.OS !== 'web' && !__DEV__;

export const formatCurrency = (amount: number): string => {
  return `$${amount.toFixed(2)}`;
};

export const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const colorWithOpacity = (color: string, opacity: number): string => {
  if (color.startsWith('#')) {
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }
  return color;
};

// Auto log config
if (__DEV__) {
  setTimeout(() => {
    console.log('\n🎬 VideoStream App Constants Loaded');
    console.log('==================================');
    logApiConfig();
    console.log('==================================\n');
  }, 1000);
}