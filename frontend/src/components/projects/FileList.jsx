import { FileText, Download, Trash2 } from 'lucide-react';

function formatBytes(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileList({ files, canDelete = false, onDelete }) {
  if (!files || files.length === 0) {
    return (
      <p className="rounded-xl border border-purple-100 bg-white p-6 text-center text-sm text-[#756B80]">
        No files uploaded to this project yet.
      </p>
    );
  }

  return (
    <div className="divide-y divide-purple-100 rounded-xl border border-purple-100 bg-white">
      {files.map((file) => {
        const fid = file.id || file._id;
        return (
          <div
            key={fid}
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F3EAFE] text-[#6415A8]">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#21152D]">
                  {file.originalName}
                </p>
                <p className="text-xs text-[#756B80]">
                  {formatBytes(file.size)} • Uploaded by{' '}
                  {file.uploadedBy?.name || 'Member'} •{' '}
                  {new Date(file.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <Download className="h-3.5 w-3.5" /> Open
              </a>
              {canDelete && onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(fid)}
                  className="rounded-lg p-2 text-[#756B80] hover:bg-red-50 hover:text-red-600"
                  aria-label="Delete file"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
