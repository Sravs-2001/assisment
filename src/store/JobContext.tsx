import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { Job } from '../features/jobs/types';
import { pollJob } from '../features/jobs/api';

interface JobContextValue {
  jobs: Job[];
  addJob: (id: string, initialData: Job) => void;
  removeJob: (id: string) => void;
  getJob: (id: string) => Job | undefined;
}

const JobContext = createContext<JobContextValue | undefined>(undefined);

export const JobProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [jobs, setJobs] = useState<Job[]>([]);

  const addJob = useCallback((id: string, initialData: Job) => {
    setJobs(prev => {
      if (prev.find(j => j.id === id)) return prev;
      return [...prev, initialData];
    });
  }, []);

  const removeJob = useCallback((id: string) => {
    setJobs(prev => prev.filter(j => j.id !== id));
  }, []);

  const updateJob = useCallback((id: string, updatedData: Job) => {
    setJobs(prev => prev.map(j => j.id === id ? updatedData : j));
  }, []);

  const getJob = useCallback((id: string) => jobs.find(j => j.id === id), [jobs]);

  // Polling effect for non-terminal jobs using abstracted service layer.
  useEffect(() => {
    const activeJobs = jobs.filter(j => j.status === 'pending' || j.status === 'processing');
    
    if (activeJobs.length === 0) return;

    const interval = setInterval(async () => {
      // Poll active jobs
      for (const job of activeJobs) {
        try {
          const polled = await pollJob(job.id);
          // Only update if it changed
          if (polled.status !== job.status || polled.progress !== job.progress) {
            updateJob(job.id, polled);
          }
        } catch (err) {
          console.error(`Failed to poll job ${job.id}`, err);
          updateJob(job.id, { ...job, status: 'failed', message: 'Polling network fail' });
        }
      }
    }, 1000); // UI poll every 1s

    return () => clearInterval(interval);
  }, [jobs, updateJob]);

  return (
    <JobContext.Provider value={{ jobs, addJob, removeJob, getJob }}>
      {children}
    </JobContext.Provider>
  );
};

export const useJobSimulation = () => {
  const ctx = useContext(JobContext);
  if (!ctx) throw new Error("useJobSimulation must be used within a JobProvider");
  return ctx;
};
