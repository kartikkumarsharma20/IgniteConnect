import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Plus, Check, X, ArrowRight } from 'lucide-react';
import { teamService } from '../../services/teamService';
import { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';

export default function Teams() {
  const { user } = useAuth();
  const toast = useToast();
  const myId = user?.id || user?._id;

  const [tab, setTab] = useState('mine');
  const [teams, setTeams] = useState([]);
  const [requests, setRequests] = useState({
    incomingInvites: [],
    myJoinRequests: [],
    leaderPendingRequests: [],
  });
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    requiredSkills: '',
    maxMembers: 5,
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [allTeams, myReqs] = await Promise.all([
        teamService.listTeams(),
        teamService.getMyRequests(),
      ]);
      setTeams(allTeams || []);
      setRequests(
        myReqs || {
          incomingInvites: [],
          myJoinRequests: [],
          leaderPendingRequests: [],
        }
      );
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load teams'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSubmitting(true);
    try {
      const created = await teamService.createTeam({
        ...form,
        maxMembers: Number(form.maxMembers) || 5,
      });
      setTeams((prev) => [created, ...prev]);
      setCreateOpen(false);
      setForm({ name: '', description: '', requiredSkills: '', maxMembers: 5 });
      toast.success('Team created successfully!');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to create team'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinRequest = async (teamId) => {
    try {
      await teamService.requestJoin(teamId);
      toast.success('Join request sent to team leader!');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not send join request'));
    }
  };

  const handleProcessRequest = async (teamId, requestId, action) => {
    try {
      await teamService.acceptMember(teamId, { requestId, action });
      toast.success(action === 'REJECT' ? 'Request declined' : 'Member accepted!');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to process request'));
    }
  };

  const myTeams = teams.filter((t) =>
    t.members?.some((m) => (m.id || m._id) === myId)
  );
  const discoverTeams = teams.filter(
    (t) => !t.members?.some((m) => (m.id || m._id) === myId)
  );
  const totalRequests =
    (requests.incomingInvites?.length || 0) +
    (requests.leaderPendingRequests?.length || 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#21152D]">Teams</h1>
          <p className="text-sm text-[#756B80]">
            Create a squad, discover open teams, and collaborate on IgniteHub projects.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="btn-accent"
        >
          <Plus className="h-4 w-4" /> Create Team
        </button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-purple-100 pb-3">
        {[
          { key: 'mine', label: `My Teams (${myTeams.length})` },
          { key: 'discover', label: `Discover Teams (${discoverTeams.length})` },
          { key: 'requests', label: `Invitations & Requests (${totalRequests})` },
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
        <Loader label="Loading teams..." />
      ) : tab === 'requests' ? (
        <div className="space-y-6">
          <div className="card">
            <h2 className="mb-3 text-base font-bold text-[#21152D]">
              Team Invitations Received
            </h2>
            {requests.incomingInvites?.length === 0 ? (
              <p className="text-sm text-[#756B80]">No pending invitations.</p>
            ) : (
              <div className="divide-y divide-purple-50">
                {requests.incomingInvites.map((inv) => {
                  const rid = inv.id || inv._id;
                  const tid = inv.teamId?.id || inv.teamId?._id;
                  return (
                    <div
                      key={rid}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div>
                        <p className="font-bold text-[#21152D]">{inv.teamId?.name}</p>
                        <p className="text-xs text-[#756B80]">
                          Invited by {inv.invitedBy?.name}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleProcessRequest(tid, rid, 'ACCEPT')}
                          className="btn-primary px-3 py-1.5 text-xs"
                        >
                          <Check className="h-3.5 w-3.5" /> Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => handleProcessRequest(tid, rid, 'REJECT')}
                          className="btn-secondary px-3 py-1.5 text-xs"
                        >
                          <X className="h-3.5 w-3.5" /> Decline
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="mb-3 text-base font-bold text-[#21152D]">
              Join Requests for Your Teams
            </h2>
            {requests.leaderPendingRequests?.length === 0 ? (
              <p className="text-sm text-[#756B80]">No pending join requests.</p>
            ) : (
              <div className="divide-y divide-purple-50">
                {requests.leaderPendingRequests.map((reqDoc) => {
                  const rid = reqDoc.id || reqDoc._id;
                  const tid = reqDoc.teamId?.id || reqDoc.teamId?._id;
                  return (
                    <div
                      key={rid}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div>
                        <p className="font-bold text-[#21152D]">
                          {reqDoc.userId?.name} → {reqDoc.teamId?.name}
                        </p>
                        <p className="text-xs text-[#756B80]">
                          {reqDoc.userId?.email}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleProcessRequest(tid, rid, 'ACCEPT')}
                          className="btn-primary px-3 py-1.5 text-xs"
                        >
                          <Check className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleProcessRequest(tid, rid, 'REJECT')}
                          className="btn-secondary px-3 py-1.5 text-xs"
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        (() => {
          const list = tab === 'mine' ? myTeams : discoverTeams;
          if (list.length === 0) {
            return (
              <EmptyState
                icon={Users}
                title={tab === 'mine' ? 'No teams joined yet' : 'No other teams found'}
                description={
                  tab === 'mine'
                    ? 'Create a team or browse Discover Teams to send a join request.'
                    : 'All existing teams are already in your list.'
                }
              />
            );
          }

          return (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {list.map((team) => {
                const tid = team.id || team._id;
                const isMember = team.members?.some(
                  (m) => (m.id || m._id) === myId
                );
                return (
                  <div key={tid} className="card flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base font-bold text-[#21152D]">
                          {team.name}
                        </h3>
                        <span className="rounded-full bg-[#F3EAFE] px-2.5 py-0.5 text-xs font-bold text-[#6415A8]">
                          {team.members?.length || 0}/{team.maxMembers}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-2 text-sm text-[#756B80]">
                        {team.description || 'No description provided.'}
                      </p>
                      <p className="mt-2 text-xs text-[#756B80]">
                        Leader:{' '}
                        <span className="font-semibold text-[#21152D]">
                          {team.leaderId?.name}
                        </span>
                      </p>

                      {team.requiredSkills?.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {team.requiredSkills.map((s) => (
                            <span
                              key={s}
                              className="rounded-md bg-[#FAF8FD] px-2 py-0.5 text-xs font-semibold text-[#6415A8] ring-1 ring-purple-100"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-5 flex gap-2 border-t border-purple-50 pt-3">
                      <Link
                        to={`/app/teams/${tid}`}
                        className="btn-secondary flex-1 py-1.5 text-xs"
                      >
                        Details <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      {!isMember &&
                        (team.members?.length || 0) < team.maxMembers && (
                          <button
                            type="button"
                            onClick={() => handleJoinRequest(tid)}
                            className="btn-accent flex-1 py-1.5 text-xs"
                          >
                            Request Join
                          </button>
                        )}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create a New Team"
      >
        <form onSubmit={handleCreateTeam} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
              Team Name
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Backend Warriors"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What will your team build?"
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                Required Skills
              </label>
              <input
                type="text"
                value={form.requiredSkills}
                onChange={(e) =>
                  setForm({ ...form, requiredSkills: e.target.value })
                }
                placeholder="Node.js, React, MongoDB"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
                Max Members
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={form.maxMembers}
                onChange={(e) => setForm({ ...form, maxMembers: e.target.value })}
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
              {submitting ? 'Creating...' : 'Create Team'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
