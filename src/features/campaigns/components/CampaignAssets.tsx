import React, { useCallback, useState } from 'react';
import { UploadCloud, FileType, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { useJobSimulation } from '../../../store/JobContext';
import { createJob } from '../../jobs/api';
import { cn } from '../../../utils/tw';
import { Button } from '../../../components/ui/Button';

export const CampaignAssets: React.FC<{ campaignId: string }> = () => {
  const [dragActive, setDragActive] = useState(false);
  const [filesToUpload, setFilesToUpload] = useState<File[]>([]);
  const [showModal, setShowModal] = useState(false);
  const { jobs, addJob } = useJobSimulation();

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFilesToUpload(Array.from(e.dataTransfer.files));
      setShowModal(true);
    }
  }, []);

  const confirmUpload = useCallback(() => {
    filesToUpload.forEach(async file => {
      const message = `Uploading ${file.name}`;
      const jobId = await createJob('upload_assets', message);
      addJob(jobId, { id: jobId, type: 'upload_assets', status: 'pending', progress: 0, message, createdAt: Date.now() });
    });
    setShowModal(false);
    setFilesToUpload([]);
  }, [addJob, filesToUpload]);

  // For this demo, only show jobs of type upload_assets
  const uploadJobs = jobs.filter(j => j.type === 'upload_assets');

  return (
    <Card className="flex flex-col space-y-6">
      <div 
        className={cn(
          "relative border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center transition-all bg-slate-200/50 dark:bg-slate-900/50 backdrop-blur-md",
          dragActive ? "border-primary-500 bg-primary-950/20" : "border-slate-400 dark:border-slate-700 hover:border-primary-500/50 hover:bg-slate-300/50 dark:hover:bg-slate-800/50"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <UploadCloud className="w-12 h-12 text-slate-600 dark:text-slate-400 mb-4" />
        <h4 className="text-lg font-medium text-slate-800 dark:text-slate-200">Drag and drop assets here</h4>
        <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">Simulate uploading files (PNG, JPG, SVG)</p>
      </div>

      {uploadJobs.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-base font-semibold text-slate-700 dark:text-slate-300">Upload Status</h4>
          <div className="grid gap-3">
            {uploadJobs.map(job => (
              <div key={job.id} className="glass p-4 rounded-lg flex items-center gap-4">
                <div className="flex-shrink-0">
                  {job.status === 'completed' ? <CheckCircle className="text-emerald-500 w-6 h-6" /> :
                   job.status === 'failed' ? <XCircle className="text-red-500 w-6 h-6" /> :
                   <Loader2 className="text-primary-400 animate-spin w-6 h-6" />}
                </div>
                
                <div className="flex-grow">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-slate-800 dark:text-slate-200">{job.message || 'Processing...'}</span>
                    <span className="text-slate-600 dark:text-slate-400">{job.progress}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full transition-all duration-300",
                        job.status === 'completed' ? "bg-emerald-500" :
                        job.status === 'failed' ? "bg-red-500" : "bg-primary-500"
                      )} 
                      style={{ width: `${job.progress}%` }}
                    />
                  </div>
                  {job.status === 'failed' && (
                    <p className="text-xs text-red-400 mt-1">Upload validation failed. Please try again.</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <Card className="w-full max-w-md border-slate-400 dark:border-slate-700 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative">
            <div className="mb-4">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <UploadCloud className="text-primary-500 w-6 h-6" /> Confirm Upload
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mt-2 text-sm">
                You are about to upload {filesToUpload.length} file(s). Do you want to proceed?
              </p>
            </div>
            
            <div className="max-h-48 overflow-y-auto mb-6 bg-slate-200/50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-300 dark:border-slate-800">
              {filesToUpload.map((f, i) => (
                <div key={i} className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300 py-1.5 border-b last:border-0 border-slate-300/50 dark:border-slate-800/50">
                  <FileType className="w-4 h-4 text-slate-500 dark:text-slate-500" /> {f.name}
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => { setShowModal(false); setFilesToUpload([]); }}>
                Cancel
              </Button>
              <Button onClick={confirmUpload}>
                Upload Files
              </Button>
            </div>
          </Card>
        </div>
      )}
    </Card>
  );
};
