import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Sparkles, Users } from 'lucide-react';
import { communityService } from '../../services/communityService';
import { userService } from '../../services/userService';
import { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import CreatePost from '../../components/community/CreatePost';
import PostCard from '../../components/community/PostCard';
import Avatar from '../../components/common/Avatar';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

export default function CommunityFeed() {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const search = searchParams.get('search') || '';

  const [posts, setPosts] = useState([]);
  const [peers, setPeers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      communityService.getPosts({ limit: 30 }),
      userService.listUsers(search ? { search } : {}),
    ])
      .then(([postRes, userList]) => {
        setPosts(postRes.posts || []);
        const myId = user?.id || user?._id;
        setPeers((userList || []).filter((u) => (u.id || u._id) !== myId).slice(0, 6));
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load community feed')))
      .finally(() => setLoading(false));
  }, [search, user, toast]);

  const filteredPosts = search
    ? posts.filter(
        (p) =>
          p.content.toLowerCase().includes(search.toLowerCase()) ||
          p.authorId?.name?.toLowerCase().includes(search.toLowerCase())
      )
    : posts;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-5 lg:col-span-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-[#21152D]">Community Feed</h1>
            <p className="text-sm text-[#756B80]">
              Share project milestones, learn from peers, and spark discussions.
            </p>
          </div>
        </div>

        <CreatePost onCreated={(created) => setPosts((prev) => [created, ...prev])} />

        {loading ? (
          <Loader label="Loading community feed..." />
        ) : filteredPosts.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No posts found"
            description="Be the first to share a progress update with IgniteHub!"
          />
        ) : (
          <div className="space-y-4">
            {filteredPosts.map((post) => {
              const pid = post.id || post._id;
              return (
                <PostCard
                  key={pid}
                  post={post}
                  onUpdated={(updated) =>
                    setPosts((prev) =>
                      prev.map((item) => ((item.id || item._id) === pid ? updated : item))
                    )
                  }
                  onDeleted={(deletedId) =>
                    setPosts((prev) =>
                      prev.filter((item) => (item.id || item._id) !== deletedId)
                    )
                  }
                />
              );
            })}
          </div>
        )}
      </div>

      <aside className="space-y-4">
        <div className="card">
          <div className="mb-3 flex items-center gap-2">
            <Users className="h-4 w-4 text-[#6415A8]" />
            <h2 className="text-sm font-bold text-[#21152D]">
              {search ? `Matching Peers (${peers.length})` : 'Connect with Peers'}
            </h2>
          </div>
          {peers.length === 0 ? (
            <p className="text-xs text-[#756B80]">No peers found.</p>
          ) : (
            <div className="divide-y divide-purple-50">
              {peers.map((p) => {
                const uid = p.id || p._id;
                return (
                  <Link
                    key={uid}
                    to={`/app/users/${uid}`}
                    className="flex items-center gap-3 py-2.5 transition hover:bg-[#FAF8FD]"
                  >
                    <Avatar name={p.name} src={p.profileImage} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#21152D]">
                        {p.name}
                      </p>
                      <p className="truncate text-xs text-[#756B80]">
                        {p.skills?.slice(0, 3).join(', ') || p.role}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
