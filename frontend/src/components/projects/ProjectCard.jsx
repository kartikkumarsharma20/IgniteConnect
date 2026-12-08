import { Link } from 'react-router-dom';
import { Calendar, Users, ArrowRight } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

export default function ProjectCard({ project, basePath = '/app/projects' }) {
  const id = project.id || project._id;
  const progress = Math.min(Math.max(project.progress || 0, 0), 100);

  return (
    <div className="card flex flex-col justify-between transition hover:border-[#6415A8]/40 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-[#21152D]">{project.name}</h3>
          <StatusBadge status={project.status} />
        </div>
        <p className="mt-2 line-clamp-2 text-sm text-[#756B80]">
          {project.description || 'No description provided yet.'}
        </p>

        {project.technologies?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded-md bg-[#F3EAFE] px-2 py-0.5 text-xs font-semibold text-[#6415A8]"
              >
                {tech}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 space-y-3 border-t border-purple-50 pt-3">
        <div>
          <div className="mb-1 flex items-center justify-between text-xs font-medium text-[#756B80]">
            <span>Progress</span>
            <span className="font-bold text-[#21152D]">{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3EAFE]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6415A8] to-[#F47A12]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#756B80]">
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-[#6415A8]" />
            {project.teamId?.name || 'Team'}
          </span>
          {project.deadline && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#F47A12]" />
              {new Date(project.deadline).toLocaleDateString()}
            </span>
          )}
        </div>

        <Link to={`${basePath}/${id}`} className="btn-secondary w-full py-1.5 text-xs">
          Open Project <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
