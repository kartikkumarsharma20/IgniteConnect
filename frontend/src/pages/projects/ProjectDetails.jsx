import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Send,
  Pencil,
  Plus,
  Calendar,
  Users,
  CheckCircle2,
  ClipboardList,
} from 'lucide-react';
import { projectService } from '../../services/projectService';
import { reviewService } from '../../services/reviewService';
import { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/common/Loader';
import StatusBadge from '../../components/common/StatusBadge';
import Avatar from '../../components/common/Avatar';
import Modal from '../../components/common/Modal';
import ProjectLinksPanel from '../../components/projects/ProjectLinksPanel';
import FileUpload from '../../components/projects/FileUpload';
import FileList from '../../components/projects/FileList';
import TaskBoard from '../../components/projects/TaskBoard';

const TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'report', label: 'Report' },
  { key: 'files', label: 'Files' },
  { key: 'tasks', label: 'Team & Tasks' },
  { key: 'review', label: 'Mentor Review' },
  { key: 'activity', label: 'Activity' },
];

export default function ProjectDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const myId = user?.id || user?._id;

  const [tab, setTab] = useState('overview');
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [files, setFiles] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'MEDIUM',
    dueDate: '',
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [proj, taskList, fileList, reviewList] = await Promise.all([
        projectService.getProjectById(id),
        projectService.getProjectTasks(id),
        projectService.getProjectFiles(id),
        reviewService.getProjectReviews(id),
      ]);
      setProject(proj);
      setTasks(taskList || []);
      setFiles(fileList || []);
      setReviews(reviewList || []);
      setEditForm({
        name: proj.name || '',
        description: proj.description || '',
        technologies: (proj.technologies || []).join(', '),
        githubUrl: proj.githubUrl || '',
        liveUrl: proj.liveUrl || '',
        linkedinUrl: proj.linkedinUrl || '',
        docsUrl: proj.docsUrl || '',
        problemStatement: proj.reportSummary?.problemStatement || '',
        objectives: proj.reportSummary?.objectives || '',
        implementationSummary: proj.reportSummary?.implementationSummary || '',
        keyFeatures: (proj.reportSummary?.keyFeatures || []).join(', '),
        outcome: proj.reportSummary?.outcome || '',
      });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load project details'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [id]);

  if (loading) return <Loader label="Loading project workspace..." />;
  if (!project) return null;

  const members = project.teamId?.members || [];
  const isMember =
    members.some((m) => (m.id || m._id) === myId) ||
    (project.ownerId?.id || project.ownerId?._id) === myId ||
    user?.role === 'ADMIN';

  const handleSaveProject = async (e) => {
    e.preventDefault();
    try {
      const updated = await projectService.updateProject(id, {
        name: editForm.name,
        description: editForm.description,
        technologies: editForm.technologies,
        githubUrl: editForm.githubUrl,
        liveUrl: editForm.liveUrl,
        linkedinUrl: editForm.linkedinUrl,
        docsUrl: editForm.docsUrl,
        reportSummary: {
          problemStatement: editForm.problemStatement,
          objectives: editForm.objectives,
          implementationSummary: editForm.implementationSummary,
          keyFeatures: editForm.keyFeatures
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          outcome: editForm.outcome,
        },
      });
      setProject(updated);
      setEditOpen(false);
      toast.success('Project updated!');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update project'));
    }
  };

  const handleStatusTransition = async (nextStatus) => {
    try {
      const updated = await projectService.updateProjectStatus(id, nextStatus);
      setProject((p) => ({ ...p, status: updated.status }));
      toast.success(`Project status updated to ${nextStatus}`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not change project status'));
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;
    try {
      const created = await projectService.createTask(id, taskForm);
      setTasks((prev) => [created, ...prev]);
      setTaskModalOpen(false);
      setTaskForm({
        title: '',
        description: '',
        assignedTo: '',
        priority: 'MEDIUM',
        dueDate: '',
      });
      const refreshed = await projectService.getProjectById(id);
      setProject(refreshed);
      toast.success('Task added!');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to create task'));
    }
  };

  const handleTaskStatusChange = async (taskId, status) => {
    try {
      const updated = await projectService.updateTaskStatus(taskId, status);
      setTasks((prev) =>
        prev.map((t) => ((t.id || t._id) === taskId ? updated : t))
      );
      const refreshed = await projectService.getProjectById(id);
      setProject(refreshed);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update task status'));
    }
  };

  const handleTaskAssign = async (taskId, assignedTo) => {
    try {
      const updated = await projectService.assignTask(taskId, assignedTo || null);
      setTasks((prev) =>
        prev.map((t) => ((t.id || t._id) === taskId ? updated : t))
      );
      toast.success('Task assignment updated');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Only team leader/owner can assign tasks'));
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await projectService.deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => (t.id || t._id) !== taskId));
      const refreshed = await projectService.getProjectById(id);
      setProject(refreshed);
      toast.success('Task deleted');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete task'));
    }
  };

  const handleDeleteFile = async (fileId) => {
    try {
      await projectService.deleteFile(fileId);
      setFiles((prev) => prev.filter((f) => (f.id || f._id) !== fileId));
      toast.success('File deleted');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete file'));
    }
  };

  const activityItems = [
    ...files.map((f) => ({
      id: `file-${f.id || f._id}`,
      text: `${f.uploadedBy?.name || 'Member'} uploaded file "${f.originalName}"`,
      date: f.createdAt,
    })),
    ...tasks.map((t) => ({
      id: `task-${t.id || t._id}`,
      text: `Task "${t.title}" is currently ${t.status}`,
      date: t.updatedAt || t.createdAt,
    })),
    ...reviews.map((r) => ({
      id: `rev-${r.id || r._id}`,
      text: `Mentor ${r.mentorId?.name || ''} reviewed project (${r.status})`,
      date: r.reviewedAt || r.createdAt,
    })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold text-[#21152D]">
                {project.name}
              </h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="max-w-3xl text-sm text-[#756B80]">
              {project.description || 'No project description provided.'}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#756B80]">
              <Link
                to={`/app/teams/${project.teamId?.id || project.teamId?._id}`}
                className="inline-flex items-center gap-1 font-semibold text-[#6415A8] hover:underline"
              >
                <Users className="h-3.5 w-3.5" />
                {project.teamId?.name}
              </Link>
              {project.deadline && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[#F47A12]" />
                  Deadline: {new Date(project.deadline).toLocaleDateString()}
                </span>
              )}
              <span className="font-bold text-[#21152D]">
                Progress: {project.progress || 0}%
              </span>
            </div>
          </div>

          {isMember && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="btn-secondary text-xs"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit Project
              </button>
              {['PLANNING', 'IN_PROGRESS', 'CHANGES_REQUIRED'].includes(
                project.status
              ) && (
                <button
                  type="button"
                  onClick={() => handleStatusTransition('SUBMITTED')}
                  className="btn-accent text-xs"
                >
                  <Send className="h-3.5 w-3.5" /> Submit for Review
                </button>
              )}
              {project.status === 'APPROVED' && (
                <button
                  type="button"
                  onClick={() => handleStatusTransition('COMPLETED')}
                  className="btn-primary text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Mark Completed
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto border-b border-purple-100 pb-3">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`shrink-0 rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === t.key
                ? 'bg-[#6415A8] text-white'
                : 'bg-white text-[#756B80] hover:bg-[#F3EAFE] hover:text-[#6415A8]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="card space-y-4">
              <h2 className="text-base font-bold text-[#21152D]">Project Summary</h2>
              <p className="text-sm leading-relaxed text-[#756B80]">
                {project.description || 'No description added yet.'}
              </p>
              <div>
                <h3 className="text-xs font-bold uppercase text-[#756B80]">
                  Technologies
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {project.technologies?.length > 0 ? (
                    project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-[#F3EAFE] px-3 py-1 text-xs font-semibold text-[#6415A8]"
                      >
                        {tech}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#756B80]">None specified</span>
                  )}
                </div>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs font-semibold">
                  <span className="text-[#756B80]">Completion Progress</span>
                  <span className="text-[#21152D]">{project.progress || 0}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F3EAFE]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#6415A8] to-[#F47A12]"
                    style={{ width: `${project.progress || 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <ProjectLinksPanel project={project} />
            <div className="card">
              <h3 className="text-sm font-bold text-[#21152D]">
                Team Members ({members.length})
              </h3>
              <div className="mt-3 space-y-2.5">
                {members.map((m) => {
                  const mid = m.id || m._id;
                  return (
                    <Link
                      key={mid}
                      to={`/app/users/${mid}`}
                      className="flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-[#FAF8FD]"
                    >
                      <Avatar name={m.name} src={m.profileImage} size="sm" />
                      <div>
                        <p className="text-xs font-bold text-[#21152D]">{m.name}</p>
                        <p className="text-[11px] text-[#756B80]">{m.role}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report Tab */}
      {tab === 'report' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="card space-y-5 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#21152D]">Project Report</h2>
              {isMember && (
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  Edit Report Details
                </button>
              )}
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-[#6415A8]">
                Problem Statement
              </h3>
              <p className="mt-1 text-sm text-[#21152D]">
                {project.reportSummary?.problemStatement ||
                  'Not documented yet. Click Edit Project to add your problem statement.'}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-[#6415A8]">
                Objectives
              </h3>
              <p className="mt-1 text-sm text-[#21152D]">
                {project.reportSummary?.objectives || 'Not documented yet.'}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-[#6415A8]">
                Implementation Summary
              </h3>
              <p className="mt-1 text-sm text-[#21152D]">
                {project.reportSummary?.implementationSummary ||
                  'Not documented yet.'}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-[#6415A8]">
                Key Features
              </h3>
              {project.reportSummary?.keyFeatures?.length > 0 ? (
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-[#21152D]">
                  {project.reportSummary.keyFeatures.map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-[#756B80]">No key features listed.</p>
              )}
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-[#6415A8]">
                Outcome & Learnings
              </h3>
              <p className="mt-1 text-sm text-[#21152D]">
                {project.reportSummary?.outcome || 'Not documented yet.'}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <ProjectLinksPanel project={project} />
          </div>
        </div>
      )}

      {/* Files Tab */}
      {tab === 'files' && (
        <div className="space-y-5">
          {isMember && (
            <FileUpload
              projectId={id}
              onUploaded={(doc) => setFiles((prev) => [doc, ...prev])}
            />
          )}
          <FileList
            files={files}
            canDelete={isMember}
            onDelete={handleDeleteFile}
          />
        </div>
      )}

      {/* Team & Tasks Tab */}
      {tab === 'tasks' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#21152D]">
              Task Board ({tasks.length})
            </h2>
            {isMember && (
              <button
                type="button"
                onClick={() => setTaskModalOpen(true)}
                className="btn-accent text-xs"
              >
                <Plus className="h-4 w-4" /> Add Task
              </button>
            )}
          </div>

          <TaskBoard
            tasks={tasks}
            members={members}
            canManage={isMember}
            onStatusChange={handleTaskStatusChange}
            onAssign={handleTaskAssign}
            onDelete={handleDeleteTask}
          />
        </div>
      )}

      {/* Mentor Review Tab */}
      {tab === 'review' && (
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="card text-center text-sm text-[#756B80]">
              No mentor reviews recorded yet. Submit your project when ready for
              evaluation.
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id || rev._id} className="card space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      name={rev.mentorId?.name}
                      src={rev.mentorId?.profileImage}
                      size="sm"
                    />
                    <div>
                      <p className="text-sm font-bold text-[#21152D]">
                        {rev.mentorId?.name || 'Mentor'}
                      </p>
                      <p className="text-xs text-[#756B80]">
                        {new Date(rev.reviewedAt || rev.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={rev.status} />
                </div>
                <p className="rounded-lg bg-[#FAF8FD] p-3 text-sm text-[#21152D]">
                  {rev.feedback}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Activity Tab */}
      {tab === 'activity' && (
        <div className="card">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-[#21152D]">
            <ClipboardList className="h-4 w-4 text-[#6415A8]" /> Recent Activity
          </h2>
          {activityItems.length === 0 ? (
            <p className="text-sm text-[#756B80]">No activity yet.</p>
          ) : (
            <div className="divide-y divide-purple-50">
              {activityItems.map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-4 py-2.5 text-sm"
                >
                  <span className="text-[#21152D]">{act.text}</span>
                  <span className="shrink-0 text-xs text-[#756B80]">
                    {new Date(act.date).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Edit Project & Report Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Project & Report"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveProject} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                Project Name
              </label>
              <input
                type="text"
                required
                value={editForm.name || ''}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                Technologies
              </label>
              <input
                type="text"
                value={editForm.technologies || ''}
                onChange={(e) =>
                  setEditForm({ ...editForm, technologies: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
              Description
            </label>
            <textarea
              rows={2}
              value={editForm.description || ''}
              onChange={(e) =>
                setEditForm({ ...editForm, description: e.target.value })
              }
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                GitHub URL
              </label>
              <input
                type="url"
                value={editForm.githubUrl || ''}
                onChange={(e) =>
                  setEditForm({ ...editForm, githubUrl: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                Live Demo URL
              </label>
              <input
                type="url"
                value={editForm.liveUrl || ''}
                onChange={(e) =>
                  setEditForm({ ...editForm, liveUrl: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                LinkedIn Project URL
              </label>
              <input
                type="url"
                value={editForm.linkedinUrl || ''}
                onChange={(e) =>
                  setEditForm({ ...editForm, linkedinUrl: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                Documentation URL
              </label>
              <input
                type="url"
                value={editForm.docsUrl || ''}
                onChange={(e) =>
                  setEditForm({ ...editForm, docsUrl: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>

          <hr className="border-purple-100" />
          <h3 className="text-sm font-bold text-[#6415A8]">Report Details</h3>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
              Problem Statement
            </label>
            <textarea
              rows={2}
              value={editForm.problemStatement || ''}
              onChange={(e) =>
                setEditForm({ ...editForm, problemStatement: e.target.value })
              }
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
              Objectives
            </label>
            <textarea
              rows={2}
              value={editForm.objectives || ''}
              onChange={(e) =>
                setEditForm({ ...editForm, objectives: e.target.value })
              }
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
              Implementation Summary
            </label>
            <textarea
              rows={2}
              value={editForm.implementationSummary || ''}
              onChange={(e) =>
                setEditForm({ ...editForm, implementationSummary: e.target.value })
              }
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                Key Features (comma-separated)
              </label>
              <input
                type="text"
                value={editForm.keyFeatures || ''}
                onChange={(e) =>
                  setEditForm({ ...editForm, keyFeatures: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                Outcome / Learning
              </label>
              <input
                type="text"
                value={editForm.outcome || ''}
                onChange={(e) =>
                  setEditForm({ ...editForm, outcome: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-accent">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Task Modal */}
      <Modal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title="Add Project Task"
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
              Task Title
            </label>
            <input
              type="text"
              required
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              placeholder="Create Login API"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
              Description
            </label>
            <textarea
              rows={2}
              value={taskForm.description}
              onChange={(e) =>
                setTaskForm({ ...taskForm, description: e.target.value })
              }
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                Assign To
              </label>
              <select
                value={taskForm.assignedTo}
                onChange={(e) =>
                  setTaskForm({ ...taskForm, assignedTo: e.target.value })
                }
                className="input-field"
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
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                Priority
              </label>
              <select
                value={taskForm.priority}
                onChange={(e) =>
                  setTaskForm({ ...taskForm, priority: e.target.value })
                }
                className="input-field"
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                Due Date
              </label>
              <input
                type="date"
                value={taskForm.dueDate}
                onChange={(e) =>
                  setTaskForm({ ...taskForm, dueDate: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-accent">
              Create Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
