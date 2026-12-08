import { Calendar, Trash2 } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import Avatar from '../common/Avatar';

const TASK_STATUSES = ['TODO', 'IN_PROGRESS', 'REVIEW', 'COMPLETED'];

export default function TaskCard({
  task,
  members = [],
  canManage = false,
  onStatusChange,
  onAssign,
  onDelete,
}) {
  const taskId = task.id || task._id;
  const isOverdue =
    task.dueDate &&
    task.status !== 'COMPLETED' &&
    new Date(task.dueDate) < new Date();

  return (
    <div className="rounded-xl border border-purple-100 bg-white p-3.5 shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-bold text-[#21152D]">{task.title}</h4>
        <StatusBadge status={task.priority} />
      </div>
      {task.description && (
        <p className="mt-1.5 text-xs text-[#756B80]">{task.description}</p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#756B80]">
        {task.assignedTo ? (
          <span className="inline-flex items-center gap-1.5 font-medium text-[#21152D]">
            <Avatar
              name={task.assignedTo.name}
              src={task.assignedTo.profileImage}
              size="sm"
            />
            {task.assignedTo.name}
          </span>
        ) : (
          <span className="italic">Unassigned</span>
        )}
        {task.dueDate && (
          <span
            className={`inline-flex items-center gap-1 ${
              isOverdue ? 'font-bold text-red-600' : ''
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            {new Date(task.dueDate).toLocaleDateString()}
            {isOverdue && ' (Overdue)'}
          </span>
        )}
      </div>

      {canManage && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-purple-50 pt-2.5">
          <select
            value={task.status}
            onChange={(e) => onStatusChange(taskId, e.target.value)}
            className="rounded-md border border-purple-200 bg-[#FAF8FD] px-2 py-1 text-xs font-semibold text-[#21152D]"
            aria-label="Task status"
          >
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, ' ')}
              </option>
            ))}
          </select>

          {members.length > 0 && (
            <select
              value={task.assignedTo?.id || task.assignedTo?._id || ''}
              onChange={(e) => onAssign(taskId, e.target.value)}
              className="max-w-[130px] rounded-md border border-purple-200 bg-[#FAF8FD] px-2 py-1 text-xs text-[#21152D]"
              aria-label="Assign member"
            >
              <option value="">Unassigned</option>
              {members.map((m) => {
                const mid = m.id || m._id;
                return (
                  <option key={mid} value={mid}>
                    {m.name}
                  </option>
                );
              })}
            </select>
          )}

          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(taskId)}
              className="ml-auto rounded p-1 text-[#756B80] hover:bg-red-50 hover:text-red-600"
              aria-label="Delete task"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
