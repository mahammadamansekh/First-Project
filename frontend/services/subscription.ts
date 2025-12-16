import api from './api';
import { SubscriptionStatus } from '../types';

export const subscriptionService = {
  // Subscribe user
  subscribe: async (): Promise<{
    success: boolean;
    message: string;
    data: {
      subscriptionExpires: string;
      daysRemaining: number;
    };
  }> => {
    const response = await api.post('/subscribe');
    return response.data;
  },

  // Check subscription status
  checkStatus: async (): Promise<{
    success: boolean;
    data: SubscriptionStatus;
  }> => {
    const response = await api.get('/subscribe/status');
    return response.data;
  },

  // Cancel subscription
  cancelSubscription: async (): Promise<{ success: boolean; message: string }> => {
    const response = await api.post('/subscribe/cancel');
    return response.data;
  },
};