import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import Spinner from './Spinner.jsx';

// Wraps private pages: anonymous visitors are sent to /login and returned afterwards.
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner fullPage label="Checking your session…" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

// Login/Register pages: signed-in users go straight to the dashboard.
export function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner fullPage label="Checking your session…" />;
  if (user) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
