import { Outlet, Link } from 'react-router-dom';
import Navbar from '../common/Navbar';

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8FD]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-purple-100 bg-[#3D086F] text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm sm:flex-row sm:px-6 lg:px-8">
          <p className="font-semibold">
            Ignite<span className="text-[#F47A12]">Hub</span> — Academy Collaboration Platform
          </p>
          <div className="flex items-center gap-6 text-purple-200">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <Link to="/showcase" className="hover:text-white">
              Showcase
            </Link>
            <Link to="/login" className="hover:text-white">
              Login
            </Link>
            <Link to="/register" className="hover:text-[#F47A12]">
              Sign Up
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
