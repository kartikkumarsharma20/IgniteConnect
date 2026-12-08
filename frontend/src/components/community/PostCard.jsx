import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Pencil, Trash2, Check, X } from 'lucide-react';
import { communityService } from '../../services/communityService';
import { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Avatar from '../common/Avatar';
import StatusBadge from '../common/StatusBadge';
import ConfirmDialog from '../common/ConfirmDialog';
import CommentSection from './CommentSection';

export default function PostCard({ post, onUpdated, onDeleted }) {
  const { user } = useAuth();
  const toast = useToast();
  const [showComments, setShowComments] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const postId = post.id || post._id;
  const authorId = post.authorId?.id || post.authorId?._id;
  const myId = user?.id || user?._id;
  const canModify = authorId === myId || user?.role === 'ADMIN';

  const handleToggleLike = async () => {
    try {
      const res = post.likedByMe
        ? await communityService.unlikePost(postId)
        : await communityService.likePost(postId);
      if (onUpdated) {
        onUpdated({
          ...post,
          likesCount: res.likesCount,
          likedByMe: res.likedByMe,
        });
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update like'));
    }
  };

  const handleSaveEdit = async () => {
    if (!editContent.trim()) return;
    try {
      const updated = await communityService.updatePost(postId, {
        content: editContent.trim(),
      });
      setEditing(false);
      if (onUpdated) onUpdated(updated);
      toast.success('Post updated');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update post'));
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await communityService.deletePost(postId);
      setConfirmOpen(false);
      toast.success('Post deleted');
      if (onDeleted) onDeleted(postId);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete post'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <article className="card">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar
            name={post.authorId?.name}
            src={post.authorId?.profileImage}
            size="md"
          />
          <div>
            <div className="flex items-center gap-2">
              <Link
                to={authorId === myId ? '/app/profile' : `/app/users/${authorId}`}
                className="text-sm font-bold text-[#21152D] hover:text-[#6415A8]"
              >
                {post.authorId?.name || 'IgniteHub User'}
              </Link>
              <StatusBadge status={post.authorId?.role || 'STUDENT'} />
            </div>
            <p className="text-xs text-[#756B80]">
              {new Date(post.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        {canModify && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setEditContent(post.content);
                setEditing((v) => !v);
              }}
              className="rounded-lg p-1.5 text-[#756B80] hover:bg-[#F3EAFE] hover:text-[#6415A8]"
              aria-label="Edit post"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="rounded-lg p-1.5 text-[#756B80] hover:bg-red-50 hover:text-red-600"
              aria-label="Delete post"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <div className="mt-3">
        {editing ? (
          <div className="space-y-2">
            <textarea
              rows={3}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="input-field"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <X className="h-3.5 w-3.5" /> Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="btn-primary px-3 py-1.5 text-xs"
              >
                <Check className="h-3.5 w-3.5" /> Save
              </button>
            </div>
          </div>
        ) : (
          <p className="whitespace-pre-line text-sm leading-relaxed text-[#21152D]">
            {post.content}
          </p>
        )}

        {post.imageUrl && (
          <img
            src={post.imageUrl}
            alt="Post attachment"
            className="mt-3 max-h-80 w-full rounded-xl border border-purple-100 object-cover"
          />
        )}
      </div>

      <div className="mt-4 flex items-center gap-4 border-t border-purple-50 pt-3">
        <button
          type="button"
          onClick={handleToggleLike}
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
            post.likedByMe
              ? 'bg-[#F3EAFE] text-[#6415A8]'
              : 'text-[#756B80] hover:bg-[#F3EAFE] hover:text-[#6415A8]'
          }`}
        >
          <Heart
            className={`h-4 w-4 ${post.likedByMe ? 'fill-[#F47A12] text-[#F47A12]' : ''}`}
          />
          <span>{post.likesCount || 0} Likes</span>
        </button>

        <button
          type="button"
          onClick={() => setShowComments((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#756B80] transition hover:bg-[#F3EAFE] hover:text-[#6415A8]"
        >
          <MessageCircle className="h-4 w-4" />
          <span>{post.commentsCount || 0} Comments</span>
        </button>
      </div>

      {showComments && (
        <CommentSection
          postId={postId}
          onCountChange={(count) =>
            onUpdated && onUpdated({ ...post, commentsCount: count })
          }
        />
      )}

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete Post"
        message="Are you sure you want to delete this community post? This cannot be undone."
        confirmText="Delete Post"
        loading={deleting}
      />
    </article>
  );
}
