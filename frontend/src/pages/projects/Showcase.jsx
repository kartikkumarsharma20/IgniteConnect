import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Award } from 'lucide-react';
import { projectService } from '../../services/projectService';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ProjectCard from '../../components/projects/ProjectCard';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

export default function Showcase() {
  const toast = useToast();
  const location = useLocation();
  const isAppRoute = location.pathname.startsWith('/app');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    projectService
      .getShowcaseProjects()
      .then((list) => setProjects(list || []))
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load showcase')))
      .finally(() => setLoading(false));
  }, [toast]);

  const wrapperClass = isAppRoute
    ? 'space-y-6'
    : 'mx-auto max-w-7xl space-y-6 px-4 py-12 sm:px-6 lg:px-8';

  return (
    <div className={wrapperClass}>
      <div>
        <h1 className="text-2xl font-extrabold text-[#21152D] sm:text-3xl">
          IgniteHub Project Showcase
        </h1>
        <p className="mt-1 text-sm text-[#756B80]">
          Mentor-approved and completed builds crafted by academy teams.
        </p>
      </div>

      {loading ? (
        <Loader label="Loading showcase projects..." />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No showcase projects yet"
          description="Projects approved by mentors will appear here automatically."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard
              key={p.id || p._id}
              project={p}
              basePath={isAppRoute ? '/app/showcase' : '/showcase'}
            />
          ))}
        </div>
      )}
    </div>
  );
}
