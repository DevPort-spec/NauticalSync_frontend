// lib/api/services/applications.service.ts
import apiClient from '../client';

export interface Application {
  _id: string;
  jobId: string;
  seafarerId: string;
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
  coverLetter?: string;
  resumeUrl?: string;
  createdAt: string;
  updatedAt: string;
  // Add other fields based on your Application model
}

export interface CreateApplicationData {
  jobId: string;
  coverLetter?: string;
  resumeUrl?: string;
}

export interface UpdateApplicationData {
  status?: 'pending' | 'reviewed' | 'accepted' | 'rejected';
  notes?: string;
}

export interface ApplicationsResponse {
  success: boolean;
  data: Application[];
  total?: number;
  page?: number;
  pages?: number;
}

export interface SingleApplicationResponse {
  success: boolean;
  data: Application;
}

export const applicationsService = {
  /**
   * Get all applications (Protected)
   */
  getAllApplications: async (params?: { page?: number; limit?: number }) => {
    const response = await apiClient.get<ApplicationsResponse>('/applications', { params });
    return response;
  },

  /**
   * Get application by ID
   */
  getApplicationById: async (id: string) => {
    const response = await apiClient.get<SingleApplicationResponse>(`/applications/${id}`);
    return response;
  },

  /**
   * Create new application (Protected - seafarer)
   */
  createApplication: async (data: CreateApplicationData) => {
    const response = await apiClient.post<SingleApplicationResponse>('/applications', data);
    return response;
  },

  /**
   * Update application status (Protected - recruiter/admin)
   */
  updateApplication: async (id: string, data: UpdateApplicationData) => {
    const response = await apiClient.put<SingleApplicationResponse>(
      `/applications/${id}`,
      data
    );
    return response;
  },

  /**
   * Get applications by job ID
   */
  getApplicationsByJob: async (jobId: string) => {
    const response = await apiClient.get<ApplicationsResponse>(
      `/applications/job/${jobId}`
    );
    return response;
  },

  /**
   * Get applications by seafarer ID
   */
  getApplicationsBySeafarer: async (seafarerId: string) => {
    const response = await apiClient.get<ApplicationsResponse>(
      `/applications/seafarer/${seafarerId}`
    );
    return response;
  },

  /**
   * Delete application
   */
  deleteApplication: async (id: string) => {
    const response = await apiClient.delete<{ success: boolean; message: string }>(
      `/applications/${id}`
    );
    return response;
  },
};
