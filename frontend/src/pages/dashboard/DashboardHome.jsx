import { useAuth } from '../../context/AuthContext';
import StudentDashboard from './StudentDashboard';
import MentorDashboard from './MentorDashboard';
import AdminDashboard from './AdminDashboard';

export default function DashboardHome() {
  const { user } = useAuth();

  if (user?.role === 'MENTOR') return <MentorDashboard />;
  if (user?.role === 'ADMIN') return <AdminDashboard />;
  return <StudentDashboard />;
}
