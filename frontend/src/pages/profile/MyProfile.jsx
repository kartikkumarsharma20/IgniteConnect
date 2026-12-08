import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Github, Linkedin, Globe, Pencil } from 'lucide-react';
import { userService } from '../../services/userService';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Avatar from '../../components/common/Avatar';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import Modal from '../../components/common/Modal';
import EditProfile from './EditProfile';

export default function MyProfile() {
  const toast = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [followModal, setFollowModal] = useState({ open: false, title: '', users: [] });

  useEffect(() => {
    userService
      .getMe()
      .then(setProfile)
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load profile')))
      .finally(() => setLoading(false));
  }, [toast]);

  const openConnections = async (type) => {
    if (!profile) return;
    const uid = profile.id || profile._id;
    try {
      const list =
        type === 'followers'
          ? await userService.getFollowers(uid)
          : await userService.getFollowing(uid);
      setFollowModal({
        open: true,
        title: type === 'followers' ? 'Followers' : 'Following',
        users: list,
      });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load connections'));
    }
  };

  if (loading) return <Loader label="Loading your profile..." />;
  if (!profile) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar name={profile.name} src={profile.profileImage} size="xl" />
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-extrabold text-[#21152D]">
                  {profile.name}
                </h1>
                <StatusBadge status={profile.role} />
              </div>
              <p className="mt-0.5 text-sm text-[#756B80]">{profile.email}</p>
              <div className="mt-3 flex flex-wrap gap-4 text-sm">
                <button
                  type="button"
                  onClick={() => openConnections('followers')}
                  className="font-semibold text-[#21152D] hover:text-[#6415A8]"
                >
                  <span className="font-extrabold">{profile.followersCount ?? 0}</span>{' '}
                  <span className="text-[#756B80]">Followers</span>
                </button>
                <button
                  type="button"
                  onClick={() => openConnections('following')}
                  className="font-semibold text-[#21152D] hover:text-[#6415A8]"
                >
                  <span className="font-extrabold">{profile.followingCount ?? 0}</span>{' '}
                  <span className="text-[#756B80]">Following</span>
                </button>
                <span className="font-semibold text-[#21152D]">
                  <span className="font-extrabold">{profile.postsCount ?? 0}</span>{' '}
                  <span className="text-[#756B80]">Posts</span>
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="btn-primary"
          >
            <Pencil className="h-4 w-4" /> Edit Profile
          </button>
        </div>

        <div className="mt-6 border-t border-purple-100 pt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#756B80]">
            About
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#21152D]">
            {profile.bio || 'No bio added yet. Click Edit Profile to introduce yourself.'}
          </p>
        </div>

        <div className="mt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#756B80]">
            Skills
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {profile.skills?.length > 0 ? (
              profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-[#F3EAFE] px-3 py-1 text-xs font-semibold text-[#6415A8]"
                >
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-xs text-[#756B80]">No skills listed yet.</span>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          {profile.github && (
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <Github className="h-4 w-4" /> GitHub
            </a>
          )}
          {profile.linkedin && (
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <Linkedin className="h-4 w-4" /> LinkedIn
            </a>
          )}
          {profile.portfolio && (
            <a
              href={profile.portfolio}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <Globe className="h-4 w-4" /> Portfolio
            </a>
          )}
        </div>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Your Profile"
        maxWidth="max-w-2xl"
      >
        <EditProfile
          profile={profile}
          onSaved={(updated) => {
            setProfile(updated);
            setEditOpen(false);
          }}
          onCancel={() => setEditOpen(false)}
        />
      </Modal>

      <Modal
        open={followModal.open}
        onClose={() => setFollowModal({ open: false, title: '', users: [] })}
        title={followModal.title}
      >
        {followModal.users.length === 0 ? (
          <p className="py-4 text-center text-sm text-[#756B80]">
            No users in this list yet.
          </p>
        ) : (
          <div className="divide-y divide-purple-50">
            {followModal.users.map((u) => {
              const uid = u.id || u._id;
              return (
                <Link
                  key={uid}
                  to={`/app/users/${uid}`}
                  onClick={() => setFollowModal({ open: false, title: '', users: [] })}
                  className="flex items-center gap-3 py-2.5 hover:bg-[#FAF8FD]"
                >
                  <Avatar name={u.name} src={u.profileImage} size="sm" />
                  <div>
                    <p className="text-sm font-bold text-[#21152D]">{u.name}</p>
                    <p className="text-xs text-[#756B80]">{u.role}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
}
