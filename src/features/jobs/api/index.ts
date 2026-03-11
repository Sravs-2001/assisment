import type { Job } from '../types';

// In-memory Job store
const jobStore = new Map<string, Job>();

const generateId = () => Math.random().toString(36).substring(2, 9);

export const createJob = async (type: Job['type'], message?: string): Promise<string> => {
  const id = generateId();
  jobStore.set(id, {
    id,
    type,
    status: 'pending',
    progress: 0,
    message,
    createdAt: Date.now()
  });
  return id;
};

// Simulate server-side processing that naturally progresses over time
const progressJobState = (job: Job) => {
  const timeElapsed = Date.now() - job.createdAt;
  
  // Transition from pending to processing after 1s
  if (job.status === 'pending' && timeElapsed > 1000) {
    job.status = 'processing';
  }

  // During processing, increase progress
  if (job.status === 'processing') {
    // 10% every ~500ms -> full in ~5 seconds
    const progressChunks = Math.floor((timeElapsed - 1000) / 400); 
    let newProgress = progressChunks * 10;
    
    // Some randomness in failure for 'upload_assets'
    if (job.type === 'upload_assets' && newProgress > 70 && Math.random() < 0.1) {
      job.status = 'failed';
      job.message = 'Asset validation failed during processing.';
      return;
    }

    if (newProgress >= 100) {
      newProgress = 100;
      job.status = 'completed';
      if (!job.message) job.message = 'Job completed successfully';
    }
    
    job.progress = newProgress;
  }
};

// The abstraction that the UI polls
export const pollJob = async (id: string): Promise<Job> => {
  // Simulate network roundtrip
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const job = jobStore.get(id);
  if (!job) throw new Error(`Job ${id} not found`);

  // Progress the state if it's not completed or failed
  if (job.status === 'pending' || job.status === 'processing') {
    progressJobState(job);
  }

  return { ...job }; // return copy 
};
