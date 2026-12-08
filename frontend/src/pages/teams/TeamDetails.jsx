import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { UserPlus, Trash2, MessageSquare, Check, X } from 'lucide-react';
import { teamService } from '../../services/teamService';
import { projectService } from '../../services/projectService';
import { chatService } from '../../services/chatService';
import { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/common/Loader';
import Avatar from '../../components/common/Avatar';
import Modal from '../../components/common/Modal';
import ProjectCard from '../../components/projects/ProjectCard';

export default function TeamDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const myId = user?.id || user?._id;

  const [team, setTeam] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [teamData, projList] = await Promise.all([
        teamService.getTeamById(id),
        projectService.getTeamProjects(id),
      ]);
      setTeam(teamData);
      setProjects(projList || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load team details'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [id]);

  const isLeader =
    (team?.leaderId?.id || team?.leaderId?._id) === myId || user?.role === 'ADMIN';
  const isMember = team?.members?.some((m) => (m.id || m._id) === myId);

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    try {
      await teamService.inviteUser(id, { email: inviteEmail.trim() });
      toast.success(`Invitation sent to ${inviteEmail}`);
      setInviteEmail('');
      setInviteOpen(false);
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to invite user'));
    }
  };

  const handleRemoveMember = async (memberId) => {
    try {
      await teamService.removeMember(id, memberId);
      toast.success('Member removed from team');
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not remove member'));
    }
  };

  const handleProcessRequest = async (requestId, action) => {
    try {
      await teamService.acceptMember(id, { requestId, action });
      toast.success(action === 'REJECT' ? 'Request rejected' : 'Member accepted');
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to process request'));
    }
  };

  const handleTeamChat = async () => {
    try {
      const conv = await chatService.createOrGetConversation({
        type: 'TEAM',
        teamId: id,
      });
      navigate(`/app/messages?conv=${conv.id || conv._id}`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to open team chat'));
    }
  };

  if (loading) return <Loader label="Loading team details..." />;
  if (!team) return null;

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#21152D]">{team.name}</h1>
            <p className="mt-1 text-sm text-[#756B80]">
              {team.description || 'No description added.'}
            </p>
            <p className="mt-2 text-xs text-[#756B80]">
              Leader: <span className="font-bold text-[#21152D]">{team.leaderId?.name}</span>{' '}
              • Members: {team.members?.length || 0}/{team.maxMembers}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {isMember && (
              <button type="button" onClick={handleTeamChat} className="btn-secondary">
                <MessageSquare className="h-4 w-4" /> Team Chat
              </button>
            )}
            {isLeader && (
              <button
                type="button"
                onClick={() => setInviteOpen(true)}
                className="btn-accent"
              >
                <UserPlus className="h-4 w-4" /> Invite Member
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-purple-100 pb-3">
        {[
          { key: 'overview', label: 'Overview' },
          { key: 'members', label: `Members (${team.members?.length || 0})` },
          { key: 'projects', label: `Projects (${projects.length})` },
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

      {tab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card space-y-3">
            <h2 className="text-base font-bold text-[#21152D]">Required Skills</h2>
            <div className="flex flex-wrap gap-2">
              {team.requiredSkills?.length > 0 ? (
                team.requiredSkills.map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-[#F3EAFE] px-3 py-1 text-xs font-semibold text-[#6415A8]"
                  >
                    {s}
                  </span>
                ))
              ) : (
                <p className="text-sm text-[#756B80]">No specific skills listed.</p>
              )}
            </div>
          </div>

          {isLeader && (
            <div className="card">
              <h2 className="mb-3 text-base font-bold text-[#21152D]">
                Pending Requests & Invitations
              </h2>
              {team.pendingRequests?.length === 0 ? (
                <p className="text-sm text-[#756B80]">No pending items.</p>
              ) : (
                <div className="divide-y divide-purple-50">
                  {team.pendingRequests.map((r) => {
                    const rid = r.id || r._id;
                    return (
                      <div
                        key={rid}
                        className="flex items-center justify-between gap-2 py-2.5"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#21152D]">
                            {r.userId?.name}
                          </p>
                          <p className="text-xs text-[#756B80]">{r.type}</p>
                        </div>
                        {r.type === 'JOIN_REQUEST' && (
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleProcessRequest(rid, 'ACCEPT')}
                              className="btn-primary px-2.5 py-1 text-xs"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleProcessRequest(rid, 'REJECT')}
                              className="btn-secondary px-2.5 py-1 text-xs"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'members' && (
        <div className="card divide-y divide-purple-50">
          {(team.members || []).map((m) => {
            const mid = m.id || m._id;
            const isTeamLead = mid === (team.leaderId?.id || team.leaderId?._id);
            const canRemove = (isLeader && !isTeamLead) || (mid === myId && !isTeamLead);
            return (
              <div
                key={mid}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <Link to={`/app/users/${mid}`} className="flex items-center gap-3">
                  <Avatar name={m.name} src={m.profileImage} size="md" />
                  <div>
                    <p className="text-sm font-bold text-[#21152D]">
                      {m.name}{' '}
                      {isTeamLead && (
                        <span className="ml-1.5 rounded bg-[#F47A12]/15 px-2 py-0.5 text-[10px] font-bold text-[#F47A12]">
                          LEADER
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-[#756B80]">{m.email}</p>
                  </div>
                </Link>
                {canRemove && (
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(mid)}
                    className="rounded-lg p-2 text-[#756B80] hover:bg-red-50 hover:text-red-600"
                    aria-label="Remove member"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'projects' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.length === 0 ? (
            <p className="text-sm text-[#756B80]">
              No projects created for this team yet.
            </p>
          ) : (
            projects.map((p) => <ProjectCard key={p.id || p._id} project={p} />)
          )}
        </div>
      )}

      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Member by Email"
      >
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
              Student Email
            </label>
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="student@ignitehub.dev"
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setInviteOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-accent">
              Send Invitation
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
