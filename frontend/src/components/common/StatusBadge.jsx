const STATUS_STYLES = {
  PLANNING: 'bg-purple-100 text-[#6415A8] border-purple-200',
  IN_PROGRESS: 'bg-amber-100 text-amber-800 border-amber-200',
  SUBMITTED: 'bg-blue-100 text-blue-800 border-blue-200',
  CHANGES_REQUIRED: 'bg-orange-100 text-[#c25b06] border-orange-200',
  APPROVED: 'bg-emerald-100 text-[#1F9D55] border-emerald-200',
  COMPLETED: 'bg-emerald-100 text-[#1F9D55] border-emerald-200',
  TODO: 'bg-slate-100 text-slate-700 border-slate-200',
  REVIEW: 'bg-purple-100 text-[#6415A8] border-purple-200',
  LOW: 'bg-slate-100 text-slate-700 border-slate-200',
  MEDIUM: 'bg-amber-100 text-amber-800 border-amber-200',
  HIGH: 'bg-red-100 text-red-700 border-red-200',
  STUDENT: 'bg-[#F3EAFE] text-[#6415A8] border-purple-200',
  MENTOR: 'bg-orange-100 text-[#c25b06] border-orange-200',
  ADMIN: 'bg-[#3D086F] text-white border-[#3D086F]',
};

export default function StatusBadge({ status }) {
  const key = String(status || '').toUpperCase();
  const style = STATUS_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      {key.replace(/_/g, ' ')}
    </span>
  );
}
