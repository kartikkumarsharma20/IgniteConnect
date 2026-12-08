import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, Search, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { notificationService } from '../../services/notificationService';
import Avatar from './Avatar';

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let mounted = true;
    notificationService
      .getNotifications()
      .then((res) => {
        if (mounted) setUnreadCount(res.unreadCount || 0);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/app/community?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-purple-100 bg-white px-4 py-3 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-[#6415A8] hover:bg-[#F3EAFE] lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <form onSubmit={handleSearch} className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#756B80]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search community or students..."
            className="w-64 rounded-lg border border-purple-200 bg-[#FAF8FD] py-1.5 pl-9 pr-3 text-sm text-[#21152D] placeholder-[#756B80] focus:border-[#6415A8] focus:bg-white focus:outline-none md:w-80"
          />
        </form>
      </div>

      <div className="flex items-center gap-3">
        <Link
          to="/app/notifications"
          className="relative rounded-lg p-2 text-[#6415A8] transition hover:bg-[#F3EAFE]"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F47A12] px-1 text-[10px] font-bold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        <Link
          to="/app/profile"
          className="flex items-center gap-2 rounded-lg px-2 py-1 transition hover:bg-[#F3EAFE]"
        >
          <Avatar name={user?.name} src={user?.profileImage} size="sm" />
          <div className="hidden text-left sm:block">
            <p className="text-xs font-bold text-[#21152D]">{user?.name}</p>
            <p className="text-[11px] text-[#756B80]">{user?.role}</p>
          </div>
        </Link>

        <Link
          to="/app/profile"
          className="rounded-lg p-2 text-[#756B80] hover:bg-[#F3EAFE] hover:text-[#6415A8] sm:hidden"
          aria-label="Profile"
        >
          <User className="h-5 w-5" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 px-3 py-1.5 text-xs font-semibold text-[#6415A8] transition hover:bg-[#F3EAFE]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
