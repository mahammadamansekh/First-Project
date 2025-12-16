export interface User {
  _id: string;
  phoneNumber: string;
  name: string;
  isAdmin: boolean;
  subscription?: {
    active: boolean;
    startedAt: string;
    expiresAt: string;
    plan?: string;
  };
  lastLogin?: string;
  createdAt: string;
}

export interface Video {
  _id: string;
  title: string;
  url: string;
  description: string;
  thumbnailUrl: string;
  duration: number;
  views: number;
  category: string;
  isFree: boolean;
  uploadedBy: {
    _id: string;
    name: string;
    phoneNumber?: string;
  };
  createdAt: string;
  updatedAt: string;
}


export interface  VideoResponse{
  _id: string;
  title: string;
  description: string;
  url: string;
  thumbnailUrl: string;
  duration: number;
  isPremium: boolean;
  uploadDate: string;
  views: number;
  category: string;
  tags: string[];
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}