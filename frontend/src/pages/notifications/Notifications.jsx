import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

export default function Notifications() {
  const toast = useToast();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadNotifications = () => {
    setLoading(true);
    notificationService
      .getNotifications()
      .then((res) => {
        setNotifications(res.notifications || []);
        setUnreadCount(res.unreadCount || 0);
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load notifications')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleNotificationClick = async (n) => {
    const nid = n.id || n._id;
    if (!n.isRead) {
      try {
        await notificationService.markRead(nid);
        setNotifications((prev) =>
          prev.map((item) =>
            (item.id || item._id) === nid ? { ...item, isRead: true } : item
          )
        );
        setUnreadCount((c) => Math.max(c - 1, 0));
      } catch {}
    }

    if (n.relatedId) {
      if (n.type === 'FOLLOW') navigate(`/app/users/${n.relatedId}`);
      else if (n.type === 'CHAT') navigate(`/app/messages?conv=${n.relatedId}`);
      else if (n.type.startsWith('TEAM')) navigate(`/app/teams/${n.relatedId}`);
      else if (['TASK_ASSIGNED', 'MENTOR_REVIEW'].includes(n.type))
        navigate(`/app/projects/${n.relatedId}`);
      else if (['LIKE', 'COMMENT'].includes(n.type)) navigate('/app/community');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to mark notifications as read'));
    }
  };

  if (loading) return <Loader label="Loading notifications..." />;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#21152D]">Notifications</h1>
          <p className="text-sm text-[#756B80]">
            {unreadCount} unread activity alerts
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="btn-secondary text-xs"
          >
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="Follows, likes, comments, team invites, task assignments, and mentor reviews will show up here."
        />
      ) : (
        <div className="divide-y divide-purple-100 overflow-hidden rounded-xl border border-purple-100 bg-white">
          {notifications.map((n) => {
            const nid = n.id || n._id;
            return (
              <button
                key={nid}
                type="button"
                onClick={() => handleNotificationClick(n)}
                className={`flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition hover:bg-[#FAF8FD] ${
                  !n.isRead ? 'bg-[#F3EAFE]/50' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                      n.isRead ? 'bg-purple-200' : 'bg-[#F47A12]'
                    }`}
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#21152D]">{n.message}</p>
                    <p className="mt-0.5 text-xs text-[#756B80]">
                      {n.type.replace(/_/g, ' ')} •{' '}
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
