// lib/api/services/auth.service.ts
import apiClient from '../client';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  // Authentication
  email: string;
  password: string;
  role: 'seafarer' | 'recruiter';
  
  // Personal Information
  firstName: string;
  lastName: string;
  middleName?: string;
  dateOfBirth: string;
  nationality: string;
  gender: 'Male' | 'Female' | 'Other';
  
  // Contact Information
  phone: string;
  address?: {
    street?: string;
    city: string;
    state?: string;
    country: string;
    zipCode?: string;
  };
  
  // Seafarer Identification (required for seafarers)
  seamanBookNumber?: string;
  passportNumber?: string;
  passportExpiry?: string;
  
  // Professional Details (for seafarers)
  rank?: 'Deck Officer' | 'Engineer Officer' | 'Rating' | 'Catering' | 'Master' | 'Chief Engineer' | 'Other' | 'Cadet';
  yearsOfExperience?: number;
}

export interface User {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  role: string;
  isActive: boolean;
  
  // Personal Information
  dateOfBirth?: string;
  nationality?: string;
  gender?: string;
  
  // Contact Information
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  };
  
  // Seafarer-specific fields
  seamanBookNumber?: string;
  passportNumber?: string;
  passportExpiry?: string;
  rank?: string;
  yearsOfExperience?: number;
  status?: string;
  
  createdAt: string;
  updatedAt?: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  data: User;
}

export interface ProfileUpdateData {
  firstName?: string;
  lastName?: string;
  middleName?: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  };
  nationality?: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export const authService = {
  /**
   * Login user
   */
  login: async (credentials: LoginCredentials) => {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return response;
  },

  /**
   * Register new user
   */
  register: async (data: RegisterData) => {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    return response;
  },

  /**
   * Get current user profile
   */
  getProfile: async () => {
    const response = await apiClient.get<{ success: boolean; data: User }>('/auth/profile');
    return response;
  },

  /**
   * Update user profile
   */
  updateProfile: async (data: ProfileUpdateData) => {
    const response = await apiClient.put<{ success: boolean; data: User }>(
      '/auth/profile',
      data
    );
    return response;
  },

  /**
   * Change password
   */
  changePassword: async (data: ChangePasswordData) => {
    const response = await apiClient.put<{ success: boolean; message: string }>(
      '/auth/change-password',
      data
    );
    return response;
  },

  /**
   * Logout user
   */
  logout: async () => {
    const response = await apiClient.post<{ success: boolean; message: string }>('/auth/logout');
    return response;
  },
};
