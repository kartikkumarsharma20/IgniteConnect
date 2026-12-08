import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  FileText,
  FolderKanban,
  CheckSquare,
  Bell,
  MessageSquare,
  Plus,
} from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';
import { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ProjectCard from '../../components/projects/ProjectCard';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardService
      .getStudentDashboard()
      .then(setData)
      .catch((err) => setError(getErrorMessage(err, 'Failed to load dashboard')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading your dashboard..." />;
  if (error) {
    return (
      <div className="card border-red-200 bg-red-50 text-sm text-red-700">{error}</div>
    );
  }

  const stats = [
    { label: 'Followers', value: data?.followers ?? 0, icon: Users },
    { label: 'Following', value: data?.following ?? 0, icon: UserCheck },
    { label: 'Posts', value: data?.posts ?? 0, icon: FileText },
    { label: 'Teams', value: data?.teams ?? 0, icon: Users },
    { label: 'Projects', value: data?.projects ?? 0, icon: FolderKanban },
    { label: 'Pending Tasks', value: data?.tasksPending ?? 0, icon: CheckSquare },
    { label: 'Unread Alerts', value: data?.unreadNotifications ?? 0, icon: Bell },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#6415A8] to-[#3D086F] p-6 text-white shadow-md">
        <div>
          <h1 className="text-2xl font-extrabold">Welcome back, {user?.name}!</h1>
          <p className="mt-1 text-sm text-purple-100">
            Track your teams, tasks, messages, and mentor reviews from one workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/app/community" className="btn-accent">
            <Plus className="h-4 w-4" /> Create Post
          </Link>
          <Link
            to="/app/teams"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-4 py-2 text-sm font-semibold text-white hover:bg-white/25"
          >
            <Users className="h-4 w-4" /> Create Team
          </Link>
          <Link
            to="/app/messages"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-4 py-2 text-sm font-semibold text-white hover:bg-white/25"
          >
            <MessageSquare className="h-4 w-4" /> Messages
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="card p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#756B80]">
                  {item.label}
                </span>
                <Icon className="h-4 w-4 text-[#6415A8]" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#21152D]">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#21152D]">Recent Projects</h2>
          <Link
            to="/app/projects"
            className="text-sm font-semibold text-[#6415A8] hover:underline"
          >
            View all projects
          </Link>
        </div>
        {!data?.recentProjects || data.recentProjects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No projects yet"
            description="Create or join a team first, then start your first IgniteHub project."
            action={
              <Link to="/app/teams" className="btn-primary">
                Explore Teams
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.recentProjects.map((proj) => (
              <ProjectCard key={proj.id || proj._id} project={proj} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
