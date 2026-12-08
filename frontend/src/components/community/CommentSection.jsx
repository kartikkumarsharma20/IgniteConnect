import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Send } from 'lucide-react';
import { communityService } from '../../services/communityService';
import { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Avatar from '../common/Avatar';

export default function CommentSection({ postId, onCountChange }) {
  const { user } = useAuth();
  const toast = useToast();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    communityService
      .getComments(postId)
      .then((data) => {
        if (mounted) setComments(data);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [postId]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      const created = await communityService.addComment(postId, text.trim());
      const next = [...comments, created];
      setComments(next);
      setText('');
      if (onCountChange) onCountChange(next.length);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to add comment'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await communityService.deleteComment(commentId);
      const next = comments.filter((c) => (c.id || c._id) !== commentId);
      setComments(next);
      if (onCountChange) onCountChange(next.length);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete comment'));
    }
  };

  return (
    <div className="mt-4 border-t border-purple-100 pt-3">
      {loading ? (
        <p className="text-xs text-[#756B80]">Loading comments...</p>
      ) : (
        <div className="space-y-2.5">
          {comments.map((c) => {
            const cid = c.id || c._id;
            const authorId = c.authorId?.id || c.authorId?._id;
            const canDelete =
              authorId === (user?.id || user?._id) || user?.role === 'ADMIN';
            return (
              <div
                key={cid}
                className="flex items-start justify-between gap-2 rounded-lg bg-[#FAF8FD] p-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <Avatar
                    name={c.authorId?.name}
                    src={c.authorId?.profileImage}
                    size="sm"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/app/users/${authorId}`}
                        className="text-xs font-bold text-[#21152D] hover:text-[#6415A8]"
                      >
                        {c.authorId?.name}
                      </Link>
                      <span className="text-[11px] text-[#756B80]">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm text-[#21152D]">{c.content}</p>
                  </div>
                </div>
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(cid)}
                    className="rounded p-1 text-[#756B80] hover:bg-red-50 hover:text-red-600"
                    aria-label="Delete comment"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <form onSubmit={handleAdd} className="mt-3 flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment..."
          className="input-field flex-1 py-1.5"
        />
        <button type="submit" disabled={submitting} className="btn-primary px-3 py-1.5">
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
