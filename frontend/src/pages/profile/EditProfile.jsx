import { useState } from 'react';
import { Save } from 'lucide-react';
import { userService } from '../../services/userService';
import { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function EditProfile({ profile, onSaved, onCancel }) {
  const { setUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    name: profile?.name || '',
    bio: profile?.bio || '',
    profileImage: profile?.profileImage || '',
    skills: Array.isArray(profile?.skills) ? profile.skills.join(', ') : '',
    github: profile?.github || '',
    linkedin: profile?.linkedin || '',
    portfolio: profile?.portfolio || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Name is required');
      return;
    }
    setSaving(true);
    try {
      const updated = await userService.updateMe({
        ...form,
        skills: form.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setUser(updated);
      localStorage.setItem('ignitehub_user', JSON.stringify(updated));
      toast.success('Profile updated successfully!');
      if (onSaved) onSaved(updated);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
            Full Name
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
            Profile Image URL
          </label>
          <input
            type="url"
            value={form.profileImage}
            onChange={(e) => setForm({ ...form, profileImage: e.target.value })}
            placeholder="https://..."
            className="input-field"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
          Bio
        </label>
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          placeholder="Tell peers and mentors what you are learning and building..."
          className="input-field"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
          Skills (comma-separated)
        </label>
        <input
          type="text"
          value={form.skills}
          onChange={(e) => setForm({ ...form, skills: e.target.value })}
          placeholder="React, Node.js, MongoDB, Express"
          className="input-field"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
            GitHub URL
          </label>
          <input
            type="url"
            value={form.github}
            onChange={(e) => setForm({ ...form, github: e.target.value })}
            placeholder="https://github.com/..."
            className="input-field"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
            LinkedIn URL
          </label>
          <input
            type="url"
            value={form.linkedin}
            onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
            placeholder="https://linkedin.com/in/..."
            className="input-field"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase text-[#756B80]">
            Portfolio URL
          </label>
          <input
            type="url"
            value={form.portfolio}
            onChange={(e) => setForm({ ...form, portfolio: e.target.value })}
            placeholder="https://..."
            className="input-field"
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
        )}
        <button type="submit" disabled={saving} className="btn-accent">
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>
    </form>
  );
}
