export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface Job {
  id: string;
  type: 'update_status' | 'bulk_delete' | 'export_report' | 'upload_assets';
  status: JobStatus;
  progress: number;
  message?: string;
  createdAt: number;
}
