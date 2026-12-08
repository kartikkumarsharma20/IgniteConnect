import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, ArrowRight } from 'lucide-react';
import { reviewService } from '../../services/reviewService';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';

export default function ReviewQueue() {
  const toast = useToast();
  const [filter, setFilter] = useState('SUBMITTED');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    reviewService
      .getMentorProjects({ status: filter })
      .then((list) => setProjects(list || []))
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load review queue')))
      .finally(() => setLoading(false));
  }, [filter, toast]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#21152D]">Mentor Review Queue</h1>
        <p className="text-sm text-[#756B80]">
          Evaluate submitted team builds, check deliverables, and approve for showcase.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-purple-100 pb-3">
        {[
          { key: 'SUBMITTED', label: 'Awaiting Review' },
          { key: 'CHANGES_REQUIRED', label: 'Changes Required' },
          { key: 'APPROVED', label: 'Approved' },
          { key: 'ALL', label: 'All Reviewed / Submitted' },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
              filter === item.key
                ? 'bg-[#6415A8] text-white'
                : 'bg-white text-[#756B80] hover:bg-[#F3EAFE] hover:text-[#6415A8]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader label="Loading projects for review..." />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No projects in this queue"
          description="Try another filter or check back when teams submit projects."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => {
            const pid = p.id || p._id;
            return (
              <div key={pid} className="card flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-[#21152D]">{p.name}</h3>
                    <StatusBadge status={p.status} />
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-[#756B80]">
                    {p.description || 'No description'}
                  </p>
                  <p className="mt-3 text-xs text-[#756B80]">
                    Team: <span className="font-semibold text-[#21152D]">{p.teamId?.name}</span>
                  </p>
                </div>
                <Link
                  to={`/app/mentor/reviews/${pid}`}
                  className="btn-accent mt-5 w-full py-2 text-xs"
                >
                  Open Review Workspace <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
