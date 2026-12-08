import TaskCard from './TaskCard';

const COLUMNS = [
  { key: 'TODO', label: 'To Do', accent: 'border-t-slate-400' },
  { key: 'IN_PROGRESS', label: 'In Progress', accent: 'border-t-amber-500' },
  { key: 'REVIEW', label: 'In Review', accent: 'border-t-[#6415A8]' },
  { key: 'COMPLETED', label: 'Completed', accent: 'border-t-[#1F9D55]' },
];

export default function TaskBoard({
  tasks,
  members = [],
  canManage = false,
  onStatusChange,
  onAssign,
  onDelete,
}) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.key);
        return (
          <div
            key={col.key}
            className={`rounded-xl border border-purple-100 border-t-4 ${col.accent} bg-[#FAF8FD] p-3`}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#21152D]">
                {col.label}
              </h3>
              <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-[#6415A8]">
                {colTasks.length}
              </span>
            </div>
            <div className="space-y-3">
              {colTasks.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#756B80]">No tasks</p>
              ) : (
                colTasks.map((t) => (
                  <TaskCard
                    key={t.id || t._id}
                    task={t}
                    members={members}
                    canManage={canManage}
                    onStatusChange={onStatusChange}
                    onAssign={onAssign}
                    onDelete={onDelete}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
