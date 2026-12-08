import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { projectService } from '../../services/projectService';
import { reviewService } from '../../services/reviewService';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import ProjectLinksPanel from '../../components/projects/ProjectLinksPanel';
import FileList from '../../components/projects/FileList';

export default function ReviewDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [project, setProject] = useState(null);
  const [files, setFiles] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [status, setStatus] = useState('APPROVED');
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      projectService.getProjectById(id),
      projectService.getProjectFiles(id),
      reviewService.getProjectReviews(id),
    ])
      .then(([proj, fileList, revList]) => {
        setProject(proj);
        setFiles(fileList || []);
        setReviews(revList || []);
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load project')))
      .finally(() => setLoading(false));
  }, [id, toast]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!feedback.trim()) {
      toast.error('Please enter detailed review feedback.');
      return;
    }
    setSubmitting(true);
    try {
      await reviewService.submitReview(id, {
        status,
        feedback: feedback.trim(),
      });
      toast.success(`Project marked as ${status}`);
      navigate('/app/mentor/reviews');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to submit review'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader label="Loading project for review..." />;
  if (!project) return null;

  return (
    <div className="space-y-6">
      <Link
        to="/app/mentor/reviews"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6415A8] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Review Queue
      </Link>

      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[#21152D]">{project.name}</h1>
            <p className="text-sm text-[#756B80]">
              Team: {project.teamId?.name} • Owner: {project.ownerId?.name}
            </p>
          </div>
          <StatusBadge status={project.status} />
        </div>
        <p className="mt-4 text-sm text-[#21152D]">{project.description}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card">
            <h2 className="mb-3 text-base font-bold text-[#21152D]">
              Submit Mentor Evaluation
            </h2>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                  Decision
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="input-field"
                >
                  <option value="APPROVED">APPROVED (Publish to Showcase)</option>
                  <option value="CHANGES_REQUIRED">CHANGES_REQUIRED</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                  Mentor Feedback
                </label>
                <textarea
                  rows={4}
                  required
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Provide constructive architectural, code quality, or UX feedback..."
                  className="input-field"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="btn-accent"
              >
                <CheckCircle2 className="h-4 w-4" />
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-[#21152D]">Uploaded Files</h2>
            <FileList files={files} />
          </div>

          {reviews.length > 0 && (
            <div className="card space-y-3">
              <h2 className="text-base font-bold text-[#21152D]">Previous Reviews</h2>
              {reviews.map((r) => (
                <div
                  key={r.id || r._id}
                  className="rounded-lg border border-purple-100 bg-[#FAF8FD] p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#21152D]">
                      {r.mentorId?.name}
                    </span>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="mt-1.5 text-sm text-[#21152D]">{r.feedback}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <ProjectLinksPanel project={project} />
        </div>
      </div>
    </div>
  );
}
