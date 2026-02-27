// lib/api/services/seafarer.service.ts
import apiClient from '../client';

export interface Seafarer {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  nationality?: string;
  rank?: string;
  experience?: number;
  certifications?: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  // Add other fields based on your Seafarer model
}

export interface SeafarerUpdateData {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  nationality?: string;
  rank?: string;
  experience?: number;
  certifications?: string[];
  // Add other updatable fields
}

export interface SeafarersResponse {
  success: boolean;
  data: Seafarer[];
  total?: number;
  page?: number;
  pages?: number;
}

export interface SingleSeafarerResponse {
  success: boolean;
  data: Seafarer;
}

export const seafarerService = {
  /**
   * Get all seafarers (Protected - may require admin role)
   */
  getAllSeafarers: async (params?: { page?: number; limit?: number }) => {
    const response = await apiClient.get<SeafarersResponse>('/seafarers', { params });
    return response;
  },

  /**
   * Get seafarer by ID
   */
  getSeafarerById: async (id: string) => {
    const response = await apiClient.get<SingleSeafarerResponse>(`/seafarers/${id}`);
    return response;
  },

  /**
   * Update seafarer profile (Protected)
   */
  updateSeafarer: async (id: string, data: SeafarerUpdateData) => {
    const response = await apiClient.put<SingleSeafarerResponse>(`/seafarers/${id}`, data);
    return response;
  },

  /**
   * Search seafarers
   */
  searchSeafarers: async (query: string) => {
    const response = await apiClient.get<SeafarersResponse>(`/seafarers/search/${query}`);
    return response;
  },

  /**
   * Get seafarer statistics
   */
  getSeafarerStatistics: async () => {
    const response = await apiClient.get<{
      success: boolean;
      data: {
        totalSeafarers: number;
        activeSeafarers: number;
        byRank?: Record<string, number>;
        byNationality?: Record<string, number>;
      };
    }>('/seafarers/statistics/overview');
    return response;
  },
};
