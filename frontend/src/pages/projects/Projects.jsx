import { useEffect, useState } from 'react';
import { FolderKanban, Plus } from 'lucide-react';
import { projectService } from '../../services/projectService';
import { teamService } from '../../services/teamService';
import { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import ProjectCard from '../../components/projects/ProjectCard';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';

export default function Projects() {
  const { user } = useAuth();
  const toast = useToast();
  const myId = user?.id || user?._id;

  const [tab, setTab] = useState('mine');
  const [myProjects, setMyProjects] = useState([]);
  const [allProjects, setAllProjects] = useState([]);
  const [showcase, setShowcase] = useState([]);
  const [myTeams, setMyTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    teamId: '',
    technologies: '',
    githubUrl: '',
    liveUrl: '',
    deadline: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [mine, all, approved, teams] = await Promise.all([
        projectService.listProjects({ mine: true }),
        projectService.listProjects(),
        projectService.getShowcaseProjects(),
        teamService.listTeams({ mine: true }),
      ]);
      setMyProjects(mine || []);
      setAllProjects(all || []);
      setShowcase(approved || []);
      setMyTeams(teams || []);
      if (teams?.length > 0 && !form.teamId) {
        setForm((f) => ({ ...f, teamId: teams[0].id || teams[0]._id }));
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load projects'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.teamId) {
      toast.error('Project name and team are required.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await projectService.createProject(form);
      setMyProjects((prev) => [created, ...prev]);
      setAllProjects((prev) => [created, ...prev]);
      setCreateOpen(false);
      setForm({
        name: '',
        description: '',
        teamId: myTeams[0]?.id || myTeams[0]?._id || '',
        technologies: '',
        githubUrl: '',
        liveUrl: '',
        deadline: '',
      });
      toast.success('Project created successfully!');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to create project'));
    } finally {
      setSubmitting(false);
    }
  };

  const activeList =
    tab === 'mine' ? myProjects : tab === 'team' ? allProjects : showcase;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#21152D]">Projects</h1>
          <p className="text-sm text-[#756B80]">
            Manage team builds, track tasks, upload reports, and submit for mentor review.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="btn-accent"
          disabled={myTeams.length === 0}
        >
          <Plus className="h-4 w-4" /> New Project
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-purple-100 pb-3">
        {[
          { key: 'mine', label: `My Projects (${myProjects.length})` },
          { key: 'team', label: `All Academy Projects (${allProjects.length})` },
          { key: 'showcase', label: `Showcase (${showcase.length})` },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === item.key
                ? 'bg-[#6415A8] text-white'
                : 'bg-white text-[#756B80] hover:bg-[#F3EAFE] hover:text-[#6415A8]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader label="Loading projects..." />
      ) : activeList.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects here yet"
          description={
            myTeams.length === 0
              ? 'Join or create a team first to start a project.'
              : 'Click New Project to kick off your next build.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {activeList.map((proj) => (
            <ProjectCard
              key={proj.id || proj._id}
              project={proj}
              basePath={tab === 'showcase' ? '/app/showcase' : '/app/projects'}
            />
          ))}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Project"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreateProject} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
              Project Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="IgniteHub"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
              Team
            </label>
            <select
              required
              value={form.teamId}
              onChange={(e) => setForm({ ...form, teamId: e.target.value })}
              className="input-field"
            >
              {myTeams.map((t) => {
                const tid = t.id || t._id;
                return (
                  <option key={tid} value={tid}>
                    {t.name}
                  </option>
                );
              })}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                Technologies
              </label>
              <input
                type="text"
                value={form.technologies}
                onChange={(e) => setForm({ ...form, technologies: e.target.value })}
                placeholder="React, Node.js, MongoDB"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                Deadline
              </label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                GitHub URL
              </label>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                placeholder="https://github.com/..."
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                Live Demo URL
              </label>
              <input
                type="url"
                value={form.liveUrl}
                onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                placeholder="https://..."
                className="input-field"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-accent">
              {submitting ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
