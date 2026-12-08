import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Flame, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `text-sm font-semibold transition ${
      isActive ? 'text-[#F47A12]' : 'text-[#21152D] hover:text-[#6415A8]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-purple-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6415A8] to-[#3D086F] text-white shadow-sm">
            <Flame className="h-5 w-5 text-[#F47A12]" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-[#3D086F]">
            Ignite<span className="text-[#F47A12]">Hub</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/" className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/showcase" className={linkClass}>
            Showcase
          </NavLink>
          {isAuthenticated ? (
            <Link to="/app" className="btn-accent">
              Open Workspace
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="btn-secondary">
                Login
              </Link>
              <Link to="/register" className="btn-accent">
                Sign Up
              </Link>
            </div>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="rounded-lg p-2 text-[#6415A8] hover:bg-[#F3EAFE] md:hidden"
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-purple-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" className={linkClass} onClick={() => setMenuOpen(false)}>
              Home
            </NavLink>
            <NavLink
              to="/showcase"
              className={linkClass}
              onClick={() => setMenuOpen(false)}
            >
              Showcase
            </NavLink>
            {isAuthenticated ? (
              <Link
                to="/app"
                className="btn-accent w-full"
                onClick={() => setMenuOpen(false)}
              >
                Open Workspace
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn-secondary w-full"
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn-accent w-full"
                  onClick={() => setMenuOpen(false)}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
