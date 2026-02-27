// lib/api/services/jobs.service.ts
import apiClient from '../client';

export interface Job {
  _id: string;
  title: string;
  company: string;
  description: string;
  requirements: string[];
  location: string;
  salary?: {
    min: number;
    max: number;
    currency: string;
  };
  contractType: string;
  vesselType?: string;
  rank?: string;
  status: 'active' | 'closed' | 'draft';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  // Add other fields based on your Job model
}

export interface CreateJobData {
  title: string;
  company: string;
  description: string;
  requirements: string[];
  location: string;
  salary?: {
    min: number;
    max: number;
    currency: string;
  };
  contractType: string;
  vesselType?: string;
  rank?: string;
  // Add other required fields
}

export interface UpdateJobData extends Partial<CreateJobData> {
  status?: 'active' | 'closed' | 'draft';
}

export interface JobsResponse {
  success: boolean;
  data: Job[];
  total?: number;
  page?: number;
  pages?: number;
}

export interface SingleJobResponse {
  success: boolean;
  data: Job;
}

export const jobsService = {
  /**
   * Get all jobs
   */
  getAllJobs: async (params?: { page?: number; limit?: number }) => {
    const response = await apiClient.get<JobsResponse>('/jobs', { params });
    return response;
  },

  /**
   * Get active jobs only
   */
  getActiveJobs: async () => {
    const response = await apiClient.get<JobsResponse>('/jobs/active');
    return response;
  },

  /**
   * Get job by ID
   */
  getJobById: async (id: string) => {
    const response = await apiClient.get<SingleJobResponse>(`/jobs/${id}`);
    return response;
  },

  /**
   * Search jobs
   */
  searchJobs: async (query: string) => {
    const response = await apiClient.get<JobsResponse>(`/jobs/search/${query}`);
    return response;
  },

  /**
   * Get jobs by recruiter (Protected - requires auth)
   */
  getJobsByRecruiter: async (recruiterId: string) => {
    const response = await apiClient.get<JobsResponse>(`/jobs/recruiter/${recruiterId}`);
    return response;
  },

  /**
   * Create new job (Protected - requires recruiter/admin role)
   */
  createJob: async (data: CreateJobData) => {
    const response = await apiClient.post<SingleJobResponse>('/jobs', data);
    return response;
  },

  /**
   * Update job (Protected - requires recruiter/admin role)
   */
  updateJob: async (id: string, data: UpdateJobData) => {
    const response = await apiClient.put<SingleJobResponse>(`/jobs/${id}`, data);
    return response;
  },

  /**
   * Delete job (Protected - requires recruiter/admin role)
   */
  deleteJob: async (id: string) => {
    const response = await apiClient.delete<{ success: boolean; message: string }>(
      `/jobs/${id}`
    );
    return response;
  },

  /**
   * Close job (Protected - requires recruiter/admin role)
   */
  closeJob: async (id: string) => {
    const response = await apiClient.put<SingleJobResponse>(`/jobs/${id}/close`);
    return response;
  },

  /**
   * Get job statistics
   */
  getJobStatistics: async () => {
    const response = await apiClient.get<{
      success: boolean;
      data: {
        totalJobs: number;
        activeJobs: number;
        closedJobs: number;
        draftJobs: number;
      };
    }>('/jobs/statistics/overview');
    return response;
  },
};
