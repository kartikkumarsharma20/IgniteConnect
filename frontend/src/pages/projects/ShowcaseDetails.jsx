import { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { projectService } from '../../services/projectService';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import Avatar from '../../components/common/Avatar';
import ProjectLinksPanel from '../../components/projects/ProjectLinksPanel';
import FileList from '../../components/projects/FileList';

export default function ShowcaseDetails() {
  const { id } = useParams();
  const location = useLocation();
  const toast = useToast();
  const isAppRoute = location.pathname.startsWith('/app');
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    projectService
      .getShowcaseProjectById(id)
      .then(setProject)
      .catch((err) =>
        toast.error(getErrorMessage(err, 'Failed to load showcase project'))
      )
      .finally(() => setLoading(false));
  }, [id, toast]);

  if (loading) return <Loader label="Loading showcase project..." />;
  if (!project) return null;

  const wrapperClass = isAppRoute
    ? 'space-y-6'
    : 'mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8';

  return (
    <div className={wrapperClass}>
      <Link
        to={isAppRoute ? '/app/showcase' : '/showcase'}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6415A8] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Showcase
      </Link>

      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[#21152D]">{project.name}</h1>
            <p className="mt-1 text-sm text-[#756B80]">
              Built by {project.teamId?.name}
            </p>
          </div>
          <StatusBadge status={project.status} />
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[#21152D]">
          {project.description}
        </p>

        {project.technologies?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {project.technologies.map((t) => (
              <span
                key={t}
                className="rounded-full bg-[#F3EAFE] px-3 py-1 text-xs font-semibold text-[#6415A8]"
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {project.reportSummary && (
            <div className="card space-y-4">
              <h2 className="text-lg font-bold text-[#21152D]">Project Report</h2>
              {project.reportSummary.problemStatement && (
                <div>
                  <h3 className="text-xs font-bold uppercase text-[#6415A8]">
                    Problem Statement
                  </h3>
                  <p className="mt-1 text-sm text-[#21152D]">
                    {project.reportSummary.problemStatement}
                  </p>
                </div>
              )}
              {project.reportSummary.implementationSummary && (
                <div>
                  <h3 className="text-xs font-bold uppercase text-[#6415A8]">
                    Implementation
                  </h3>
                  <p className="mt-1 text-sm text-[#21152D]">
                    {project.reportSummary.implementationSummary}
                  </p>
                </div>
              )}
              {project.reportSummary.outcome && (
                <div>
                  <h3 className="text-xs font-bold uppercase text-[#6415A8]">
                    Outcome
                  </h3>
                  <p className="mt-1 text-sm text-[#21152D]">
                    {project.reportSummary.outcome}
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="space-y-2">
            <h2 className="text-base font-bold text-[#21152D]">Deliverables & Files</h2>
            <FileList files={project.files || []} />
          </div>
        </div>

        <div className="space-y-6">
          <ProjectLinksPanel project={project} />
          <div className="card">
            <h3 className="text-sm font-bold text-[#21152D]">Team Members</h3>
            <div className="mt-3 space-y-2.5">
              {(project.teamId?.members || []).map((m) => (
                <div key={m.id || m._id} className="flex items-center gap-2.5">
                  <Avatar name={m.name} src={m.profileImage} size="sm" />
                  <span className="text-xs font-semibold text-[#21152D]">{m.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
