import { useContext } from 'react';
import { AuthContext } from '@/contexts/AuthContext';

// ✅ এই function টা সম্পূর্ণ আলাদা hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};