import { useState } from 'react';
import { Image as ImageIcon, Send } from 'lucide-react';
import { communityService } from '../../services/communityService';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../common/Avatar';

export default function CreatePost({ onCreated }) {
  const { user } = useAuth();
  const toast = useToast();
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showImageInput, setShowImageInput] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) {
      toast.error('Please write something before posting.');
      return;
    }
    setSubmitting(true);
    try {
      const post = await communityService.createPost({
        content: content.trim(),
        imageUrl: imageUrl.trim(),
      });
      setContent('');
      setImageUrl('');
      setShowImageInput(false);
      toast.success('Post shared with the community!');
      if (onCreated) onCreated(post);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to create post'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card">
      <div className="flex gap-3">
        <Avatar name={user?.name} src={user?.profileImage} size="md" />
        <div className="flex-1 space-y-3">
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your project progress, a coding tip, or ask the academy..."
            className="input-field resize-none"
          />

          {showImageInput && (
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Optional image URL (https://...)"
              className="input-field"
            />
          )}

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowImageInput((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#6415A8] hover:bg-[#F3EAFE]"
            >
              <ImageIcon className="h-4 w-4" />
              {showImageInput ? 'Hide Image URL' : 'Add Image URL'}
            </button>
            <button type="submit" disabled={submitting} className="btn-accent">
              <Send className="h-4 w-4" />
              {submitting ? 'Posting...' : 'Publish Post'}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
