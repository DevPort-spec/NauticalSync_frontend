// hooks/useJobs.ts
import { useState, useEffect } from 'react';
import { jobsService } from '@/lib/api/services/jobs.service';

interface Job {
  _id: string;
  title: string;
  company: string;
  description: string;
  location: string;
  salary?: {
    min: number;
    max: number;
    currency: string;
  };
  contractType: string;
  status: string;
  createdAt: string;
}

export const useJobs = (autoFetch = true) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchJobs = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await jobsService.getAllJobs();
      setJobs(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch jobs');
      console.error('Error fetching jobs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchActiveJobs = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await jobsService.getActiveJobs();
      setJobs(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch active jobs');
      console.error('Error fetching active jobs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const searchJobs = async (query: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await jobsService.searchJobs(query);
      setJobs(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to search jobs');
      console.error('Error searching jobs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (autoFetch) {
      fetchJobs();
    }
  }, [autoFetch]);

  return {
    jobs,
    isLoading,
    error,
    fetchJobs,
    fetchActiveJobs,
    searchJobs,
    refetch: fetchJobs,
  };
};

// Hook for single job
export const useJob = (jobId: string | null) => {
  const [job, setJob] = useState<Job | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchJob = async (id: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await jobsService.getJobById(id);
      setJob(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch job');
      console.error('Error fetching job:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (jobId) {
      fetchJob(jobId);
    }
  }, [jobId]);

  return {
    job,
    isLoading,
    error,
    refetch: () => jobId && fetchJob(jobId),
  };
};
