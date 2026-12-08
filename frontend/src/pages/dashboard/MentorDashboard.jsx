import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';
import { getErrorMessage } from '../../services/api';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';

export default function MentorDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardService
      .getMentorDashboard()
      .then(setData)
      .catch((err) => setError(getErrorMessage(err, 'Failed to load mentor dashboard')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading mentor overview..." />;
  if (error) {
    return (
      <div className="card border-red-200 bg-red-50 text-sm text-red-700">{error}</div>
    );
  }

  const cards = [
    { label: 'Awaiting Review', value: data?.submittedCount ?? 0, icon: Clock },
    { label: 'Approved Projects', value: data?.approvedCount ?? 0, icon: CheckCircle2 },
    {
      label: 'Changes Required',
      value: data?.changesRequiredCount ?? 0,
      icon: AlertTriangle,
    },
    { label: 'Your Reviews', value: data?.totalReviews ?? 0, icon: ClipboardCheck },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#6415A8] to-[#3D086F] p-6 text-white">
        <div>
          <h1 className="text-2xl font-extrabold">Mentor Review Workspace</h1>
          <p className="mt-1 text-sm text-purple-100">
            Inspect submitted student projects, review deliverables, and approve for
            showcase.
          </p>
        </div>
        <Link to="/app/mentor/reviews" className="btn-accent">
          Open Review Queue
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="card">
              <div className="flex items-center justify-between text-xs font-semibold text-[#756B80]">
                <span>{c.label}</span>
                <Icon className="h-4 w-4 text-[#6415A8]" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-[#21152D]">{c.value}</p>
            </div>
          );
        })}
      </div>

      <section className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#21152D]">
            Projects Awaiting Review
          </h2>
          <Link
            to="/app/mentor/reviews"
            className="text-sm font-semibold text-[#6415A8] hover:underline"
          >
            View full queue
          </Link>
        </div>

        {!data?.recentQueue || data.recentQueue.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title="All caught up!"
            description="No submitted projects are currently waiting in the mentor review queue."
          />
        ) : (
          <div className="divide-y divide-purple-100">
            {data.recentQueue.map((proj) => {
              const pid = proj.id || proj._id;
              return (
                <div
                  key={pid}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="font-bold text-[#21152D]">{proj.name}</p>
                    <p className="text-xs text-[#756B80]">
                      Team: {proj.teamId?.name} • Owner: {proj.ownerId?.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={proj.status} />
                    <Link
                      to={`/app/mentor/reviews/${pid}`}
                      className="btn-primary px-3 py-1.5 text-xs"
                    >
                      Inspect & Review
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
