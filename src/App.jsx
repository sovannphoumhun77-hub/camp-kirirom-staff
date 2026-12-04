import { AuthProvider, useAuth } from './context/AuthContext';
import PortalLogin from './pages/PortalLogin';
import StaffDashboard from './pages/StaffDashboard';

function StaffGate() {
  const { user } = useAuth();
  if (!user || (user.role !== 'RECEPTIONIST' && user.role !== 'ADMIN')) {
    return <PortalLogin />;
  }
  return <StaffDashboard />;
}

export default function App() {
  return (
    <AuthProvider>
      <StaffGate />
    </AuthProvider>
  );
}
