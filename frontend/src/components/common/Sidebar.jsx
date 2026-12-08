import { NavLink, Link } from 'react-router-dom';
import {
  Flame,
  Home,
  MessageSquare,
  Users,
  FolderKanban,
  Award,
  Bell,
  User,
  ClipboardCheck,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();

  const navItems = [
    { to: '/app', label: 'Dashboard', icon: Home, end: true },
    { to: '/app/community', label: 'Community', icon: Sparkles },
    { to: '/app/messages', label: 'Messages', icon: MessageSquare },
    { to: '/app/teams', label: 'Teams', icon: Users },
    { to: '/app/projects', label: 'Projects', icon: FolderKanban },
    { to: '/app/showcase', label: 'Showcase', icon: Award },
    { to: '/app/notifications', label: 'Notifications', icon: Bell },
    { to: '/app/profile', label: 'Profile', icon: User },
  ];

  if (user?.role === 'MENTOR' || user?.role === 'ADMIN') {
    navItems.splice(5, 0, {
      to: '/app/mentor/reviews',
      label: 'Mentor Reviews',
      icon: ClipboardCheck,
    });
  }
  if (user?.role === 'ADMIN') {
    navItems.push({
      to: '/app/admin',
      label: 'Admin Panel',
      icon: ShieldCheck,
    });
  }

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
      isActive
        ? 'bg-[#F47A12] text-white shadow-md'
        : 'text-purple-100 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-[#21152D]/50 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-gradient-to-b from-[#6415A8] to-[#3D086F] text-white shadow-xl transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
          <Link to="/app" className="flex items-center gap-2.5" onClick={onClose}>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <Flame className="h-5 w-5 text-[#F47A12]" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight">
                Ignite<span className="text-[#F47A12]">Hub</span>
              </span>
              <p className="text-[11px] text-purple-200">Academy Workspace</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-purple-200 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={linkClass}
                onClick={onClose}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/15 p-4 text-xs text-purple-200">
          <p className="font-semibold text-white">{user?.name}</p>
          <p className="mt-0.5 uppercase tracking-wider text-[#F47A12]">
            {user?.role || 'STUDENT'}
          </p>
        </div>
      </aside>
    </>
  );
}
