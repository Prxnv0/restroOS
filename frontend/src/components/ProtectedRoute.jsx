import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Layout from './Layout';

export function homeFor(user) {
  return user?.role === 'MANAGER' ? '/dashboard' : '/orders';
}

export function ProtectedRoute({ children, allowedRoles }) {
  const { loading, isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'grid', placeItems: 'center', minHeight: '60vh', color: 'var(--brand)' }}>
        <span className="spinner" aria-label="Loading" />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Remember where the user was going so login can send them back there.
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // A manager-issued temporary password must be replaced before anything else.
  if (user.mustChangePassword) {
    return <Navigate to="/change-password" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={homeFor(user)} replace />;
  }

  return <Layout>{children}</Layout>;
}
