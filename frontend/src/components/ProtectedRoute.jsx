import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PlaceholderPage from '../pages/PlaceholderPage';
import StateMessage from './StateMessage';

export default function ProtectedRoute({ role, children }) {
  const { user, checking, sessionEnded } = useAuth();
  const location = useLocation();

  if (sessionEnded) return null; // SessionRedirect yang mengarahkan, beserta pesannya
  if (checking) return <StateMessage type="loading" message="Memeriksa sesi…" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (role && user.role !== role) {
    return <PlaceholderPage title="Akses ditolak" description="Halaman ini hanya untuk akun Admin HR." />;
  }
  return children;
}
