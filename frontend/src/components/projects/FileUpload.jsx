import { useState } from 'react';
import { Upload } from 'lucide-react';
import { projectService } from '../../services/projectService';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function FileUpload({ projectId, onUploaded }) {
  const toast = useToast();
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File exceeds maximum 10MB limit.');
      e.target.value = '';
      return;
    }

    setUploading(true);
    setProgress(0);
    try {
      const uploaded = await projectService.uploadFile(projectId, file, setProgress);
      toast.success(`Uploaded "${uploaded.originalName}"`);
      if (onUploaded) onUploaded(uploaded);
    } catch (err) {
      toast.error(getErrorMessage(err, 'File upload failed'));
    } finally {
      setUploading(false);
      setProgress(0);
      e.target.value = '';
    }
  };

  return (
    <div className="rounded-xl border border-dashed border-purple-300 bg-[#FAF8FD] p-5 text-center">
      <Upload className="mx-auto h-7 w-7 text-[#6415A8]" />
      <p className="mt-2 text-sm font-semibold text-[#21152D]">
        Upload Project Report, PPT, Screenshots or Docs
      </p>
      <p className="mt-1 text-xs text-[#756B80]">
        Accepted: PDF, PPT/PPTX, DOC/DOCX, PNG/JPG/WEBP, TXT, ZIP (Max 10MB)
      </p>
      <label className="btn-primary mt-4 cursor-pointer">
        <span>{uploading ? `Uploading ${progress}%...` : 'Choose File'}</span>
        <input
          type="file"
          className="hidden"
          onChange={handleFileChange}
          disabled={uploading}
        />
      </label>
      {uploading && (
        <div className="mx-auto mt-3 h-2 max-w-xs overflow-hidden rounded-full bg-purple-100">
          <div
            className="h-full bg-[#F47A12] transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}
