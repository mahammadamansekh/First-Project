import React, { createContext, useState, useEffect, ReactNode, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, AuthResponse } from '@/types';
import { authService } from '@/services/auth';
import { STORAGE_KEYS } from '@/utils/constants';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (phoneNumber: string, password: string) => Promise<void>;
  register: (username: string, name: string, phoneNumber: string, password: string) => Promise<void>;
  logout: () => Promise<{ success: boolean; message: string }>;
  updateUser: (userData: Partial<User>) => void;
  clearAllStorage: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

// ✅ Helper: Clear all storage
const clearAllStorageData = async () => {
  try {
    console.log('🧹 [Storage] Clearing ALL AsyncStorage data...');
    await AsyncStorage.clear();
    console.log('✅ [Storage] All data cleared successfully');
  } catch (error) {
    console.error('❌ [Storage] Clear error:', error);
  }
};

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserFromStorage();
  }, []);

  const loadUserFromStorage = async () => {
    try {
      console.log('📱 [AuthContext] Loading user from storage...');
      const userJson = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      
      if (userJson) {
        const parsedUser = JSON.parse(userJson);
        console.log('✅ [AuthContext] User loaded from storage:', parsedUser.phoneNumber);
        setUser(parsedUser);
      } else {
        console.log('ℹ️ [AuthContext] No user found in storage');
      }
    } catch (error) {
      console.error('❌ [AuthContext] Error loading user from storage:', error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Phone number validation function
  const validatePhoneNumber = (phoneNumber: string): string => {
    // Remove all non-digit characters
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    
    // Check if it's a valid Bangladeshi number
    if (cleanPhone.length < 10 || cleanPhone.length > 15) {
      throw new Error('Phone number must be 10-15 digits long');
    }
    
    // Optional: Check if it starts with 01 for BD numbers
    if (!cleanPhone.startsWith('01') && cleanPhone.length === 11) {
      console.warn('⚠️ Phone number may not be valid Bangladeshi number');
    }
    
    return cleanPhone;
  };

  const login = async (phoneNumber: string, password: string) => {
    try {
      console.log('🔐 [AuthContext] Attempting login for:', phoneNumber);
      
      // ✅ Phone number validation
      const cleanPhone = validatePhoneNumber(phoneNumber);
      
      // Clear any existing data before login
      console.log('🧹 [AuthContext] Clearing old data before login...');
      await Promise.all([
        AsyncStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN),
        AsyncStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN),
        AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA),
      ]);
      
      const response = await authService.login(cleanPhone, password);
      
      if (response.success) {
        const { user, accessToken, refreshToken } = response.data;
        
        console.log('✅ [AuthContext] Login API successful');
        console.log('📝 User data:', { 
          id: user._id, 
          phoneNumber: user.phoneNumber, 
          name: user.name 
        });
        console.log('🔑 Tokens received:', { 
          accessToken: accessToken ? 'Yes' : 'No', 
          refreshToken: refreshToken ? 'Yes' : 'No' 
        });
        
        // Verify tokens exist before saving
        if (!accessToken || !refreshToken) {
          throw new Error('Tokens not received from server');
        }
        
        // Save tokens and user data
        await Promise.all([
          AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken),
          AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken),
          AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(user)),
        ]);
        
        // Verify data was saved
        const savedToken = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
        console.log('💾 [AuthContext] Data saved to storage:', {
          tokenSaved: !!savedToken,
          tokenLength: savedToken?.length || 0
        });
        
        setUser(user);
        console.log('✅ [AuthContext] Login process completed');
      } else {
        console.error('❌ [AuthContext] Login failed:', response.message);
        throw new Error(response.message || 'Login failed');
      }
    } catch (error: any) {
      console.error('❌ [AuthContext] Login error:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      
      // Better error messages for phone number login
      if (error.message.includes('Phone number')) {
        throw new Error('Invalid phone number format');
      }
      
      if (error.response?.status === 401) {
        throw new Error('Invalid phone number or password');
      }
      
      if (error.response?.status === 404) {
        throw new Error('User not found with this phone number');
      }
      
      throw error;
    }
  };

  const register = async (username: string, name: string, phoneNumber: string, password: string) => {
    try {
      // Clear ALL storage before registration
      console.log('🧹 [AuthContext] Clearing ALL storage before registration...');
      await AsyncStorage.clear();
      
      // Trim and validate input
      const trimmedUsername = username.trim();
      const trimmedName = name.trim();
      
      console.log('📝 [AuthContext] Attempting registration for:', phoneNumber);
      console.log('📝 Registration data:', { 
        username: trimmedUsername, 
        name: trimmedName, 
        phoneNumber: phoneNumber 
      });
      
      // Basic validation
      if (!trimmedUsername || !phoneNumber || !trimmedName || !password) {
        throw new Error('All fields are required');
      }
      
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }
      
      // Phone number validation
      const cleanPhone = validatePhoneNumber(phoneNumber);
      
      const response = await authService.register(
        trimmedUsername, 
        trimmedName, 
        cleanPhone, 
        password
      );
      
      if (response.success) {
        const { user, accessToken, refreshToken } = response.data;
        
        console.log('✅ [AuthContext] Registration API successful');
        console.log('📝 User created:', { 
          id: user._id, 
          username: user.username, 
          phoneNumber: user.phoneNumber 
        });
        console.log('🔑 Tokens received:', { 
          accessToken: accessToken ? 'Yes' : 'No', 
          refreshToken: refreshToken ? 'Yes' : 'No' 
        });
        
        // Verify tokens exist
        if (!accessToken || !refreshToken) {
          throw new Error('Tokens not received from server');
        }
        
        // Save tokens and user data
        await Promise.all([
          AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken),
          AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken),
          AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(user)),
        ]);
        
        // Verify data was saved
        const savedToken = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
        const savedUser = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
        console.log('💾 [AuthContext] Registration data saved:', {
          tokenSaved: !!savedToken,
          userSaved: !!savedUser,
          tokenLength: savedToken?.length || 0
        });
        
        setUser(user);
        console.log('✅ [AuthContext] Registration process completed');
      } else {
        console.error('❌ [AuthContext] Registration failed:', response.message);
        throw new Error(response.message || 'Registration failed');
      }
    } catch (error: any) {
      console.error('❌ [AuthContext] Registration error:', {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
        url: error.config?.url,
      });
      
      // Improved error handling for phone number registration
      if (error.response?.status === 400) {
        const errorMsg = error.response?.data?.message || error.message;
        
        if (errorMsg.includes('phoneNumber') && errorMsg.includes('unique')) {
          throw new Error('Phone number already registered');
        }
        
        if (errorMsg.includes('username') && errorMsg.includes('unique')) {
          throw new Error('Username already taken');
        }
        
        throw new Error(errorMsg);
      } else if (error.response?.status === 500) {
        throw new Error('Server error. Please try again later.');
      } else if (!error.response) {
        throw new Error('Network error. Check your connection.');
      }
      
      throw error;
    }
  };

  const logout = async (): Promise<{ success: boolean; message: string }> => {
    console.log('🚪 [AuthContext] Starting logout process...');
    
    let apiSuccess = false;
    let apiMessage = '';
    
    try {
      // Step 1: Try API logout
      console.log('📡 [AuthContext] Calling API logout...');
      const apiResult = await authService.logout();
      console.log('📡 [AuthContext] API logout result:', apiResult);
      
      apiSuccess = apiResult.success;
      apiMessage = apiResult.message || 'API logout completed';
      
    } catch (apiError: any) {
      console.warn('⚠️ [AuthContext] API logout failed:', {
        message: apiError.message,
        status: apiError.response?.status,
      });
      apiMessage = 'Local logout completed (API call failed)';
    }
    
    // Step 2: Always clear local storage
    try {
      console.log('🗑️ [AuthContext] Clearing local storage...');
      
      // Get current values for debugging
      const tokenBefore = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      const userBefore = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      
      console.log('📊 Before cleanup:', {
        tokenExists: !!tokenBefore,
        userExists: !!userBefore,
      });
      
      // Use clear() instead of individual removeItem
      await AsyncStorage.clear();
      
      // Verify removal
      const tokenAfter = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      const userAfter = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      
      console.log('📊 After cleanup:', {
        tokenExists: !!tokenAfter,
        userExists: !!userAfter,
      });
      
      console.log('✅ [AuthContext] Storage cleared successfully');
      
    } catch (storageError) {
      console.error('❌ [AuthContext] Error clearing storage:', storageError);
    }
    
    // Step 3: Update state
    console.log('🔄 [AuthContext] Setting user to null');
    setUser(null);
    
    console.log('✅ [AuthContext] Logout completed successfully');
    
    return {
      success: true,
      message: apiMessage || 'Logged out successfully'
    };
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      console.log('🔄 [AuthContext] Updating user data:', userData);
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(updatedUser));
      console.log('✅ [AuthContext] User data updated');
    }
  };

  // Export clear storage function
  const clearAllStorage = async () => {
    await clearAllStorageData();
  };

  // Auto-logout on token expiration with better logic
  useEffect(() => {
    const checkTokenExpiry = async () => {
      if (user) {
        try {
          const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
          if (!token) {
            console.log('⚠️ [AuthContext] Token missing, auto-logout');
            await logout();
          }
        } catch (error) {
          console.error('❌ [AuthContext] Token check error:', error);
        }
      }
    };

    // Check every 5 minutes
    const interval = setInterval(checkTokenExpiry, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
        clearAllStorage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for using auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};