import { useEffect, useState } from 'react';
import { Users, FolderKanban, MessageSquare, ShieldCheck, ClipboardCheck } from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';
import { getErrorMessage } from '../../services/api';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardService
      .getAdminDashboard()
      .then(setData)
      .catch((err) => setError(getErrorMessage(err, 'Failed to load admin dashboard')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading admin summary..." />;
  if (error) {
    return (
      <div className="card border-red-200 bg-red-50 text-sm text-red-700">{error}</div>
    );
  }

  const stats = [
    { label: 'Total Users', value: data?.usersCount ?? 0, icon: Users },
    { label: 'Students', value: data?.studentsCount ?? 0, icon: Users },
    { label: 'Mentors', value: data?.mentorsCount ?? 0, icon: ShieldCheck },
    { label: 'Teams', value: data?.teamsCount ?? 0, icon: Users },
    { label: 'Projects', value: data?.projectsCount ?? 0, icon: FolderKanban },
    { label: 'Community Posts', value: data?.postsCount ?? 0, icon: MessageSquare },
    { label: 'Pending Reviews', value: data?.pendingReviewsCount ?? 0, icon: ClipboardCheck },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-[#3D086F] to-[#6415A8] p-6 text-white">
        <h1 className="text-2xl font-extrabold">Admin Platform Overview</h1>
        <p className="mt-1 text-sm text-purple-100">
          Monitor academy activity across users, teams, projects, and mentor reviews.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card">
              <div className="flex items-center justify-between text-xs font-semibold text-[#756B80]">
                <span>{s.label}</span>
                <Icon className="h-4 w-4 text-[#6415A8]" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#21152D]">{s.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-3 text-base font-bold text-[#21152D]">Recent Users</h2>
          <div className="divide-y divide-purple-50">
            {(data?.recentUsers || []).map((u) => (
              <div
                key={u.id || u._id}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <div>
                  <p className="font-semibold text-[#21152D]">{u.name}</p>
                  <p className="text-xs text-[#756B80]">{u.email}</p>
                </div>
                <StatusBadge status={u.role} />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="mb-3 text-base font-bold text-[#21152D]">Recent Projects</h2>
          <div className="divide-y divide-purple-50">
            {(data?.recentProjects || []).map((p) => (
              <div
                key={p.id || p._id}
                className="flex items-center justify-between py-2.5 text-sm"
              >
                <div>
                  <p className="font-semibold text-[#21152D]">{p.name}</p>
                  <p className="text-xs text-[#756B80]">{p.teamId?.name || 'Team'}</p>
                </div>
                <StatusBadge status={p.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
