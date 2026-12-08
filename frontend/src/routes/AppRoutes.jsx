import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';

import Landing from '../pages/public/Landing';
import Login from '../pages/public/Login';
import Register from '../pages/public/Register';

import DashboardHome from '../pages/dashboard/DashboardHome';
import AdminDashboard from '../pages/dashboard/AdminDashboard';
import MyProfile from '../pages/profile/MyProfile';
import UserProfile from '../pages/profile/UserProfile';
import CommunityFeed from '../pages/community/CommunityFeed';
import Messages from '../pages/messages/Messages';
import Teams from '../pages/teams/Teams';
import TeamDetails from '../pages/teams/TeamDetails';
import Projects from '../pages/projects/Projects';
import ProjectDetails from '../pages/projects/ProjectDetails';
import Showcase from '../pages/projects/Showcase';
import ShowcaseDetails from '../pages/projects/ShowcaseDetails';
import ReviewQueue from '../pages/mentor/ReviewQueue';
import ReviewDetails from '../pages/mentor/ReviewDetails';
import Notifications from '../pages/notifications/Notifications';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/showcase" element={<Showcase />} />
        <Route path="/showcase/:id" element={<ShowcaseDetails />} />
      </Route>

      {/* Authenticated App Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<DashboardLayout />}>
          <Route index element={<DashboardHome />} />
          <Route path="profile" element={<MyProfile />} />
          <Route path="users/:id" element={<UserProfile />} />
          <Route path="community" element={<CommunityFeed />} />
          <Route path="messages" element={<Messages />} />
          <Route path="teams" element={<Teams />} />
          <Route path="teams/:id" element={<TeamDetails />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:id" element={<ProjectDetails />} />
          <Route path="showcase" element={<Showcase />} />
          <Route path="showcase/:id" element={<ShowcaseDetails />} />
          <Route path="notifications" element={<Notifications />} />

          {/* Mentor & Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['MENTOR', 'ADMIN']} />}>
            <Route path="mentor/reviews" element={<ReviewQueue />} />
            <Route path="mentor/reviews/:id" element={<ReviewDetails />} />
          </Route>

          {/* Admin Route */}
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="admin" element={<AdminDashboard />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
