import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import NewOrderPage from './pages/NewOrderPage';
import MenuPage from './pages/MenuPage';
import DashboardPage from './pages/DashboardPage';
import AlertsPage from './pages/AlertsPage';
import KitchenBoardPage from './pages/KitchenBoardPage';
import StaffPage from './pages/StaffPage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import { ProtectedRoute, homeFor } from './components/ProtectedRoute';
import { ToastProvider, useDocumentTitle } from './components/ui';
import { HelpProvider } from './components/Help';
import './styles.css';

// Role-aware landing page: managers start on the dashboard, waiters on their orders.
// (v1 tried this but rendered a function as a child, so everyone landed on /orders.)
function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={homeFor(user)} replace />;
}

function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="notfound">
      <div className="big">404</div>
      <h2>We couldn't find that page</h2>
      <p className="muted" style={{ marginTop: 8 }}>The link may be old, or the page may have moved.</p>
      <Link to="/" className="btn btn-primary" style={{ marginTop: 20 }}>Go to home</Link>
    </div>
  );
}

const guard = (el, roles) => <ProtectedRoute allowedRoles={roles}>{el}</ProtectedRoute>;

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <HelpProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<Home />} />
          <Route path="/orders" element={guard(<OrdersPage />)} />
          <Route path="/orders/new" element={guard(<NewOrderPage />)} />
          <Route path="/orders/:id" element={guard(<OrderDetailPage />)} />
          <Route path="/board" element={guard(<KitchenBoardPage />)} />
          <Route path="/menu" element={guard(<MenuPage />, ['MANAGER'])} />
          <Route path="/dashboard" element={guard(<DashboardPage />, ['MANAGER'])} />
          <Route path="/alerts" element={guard(<AlertsPage />)} />
          <Route path="/staff" element={guard(<StaffPage />, ['MANAGER'])} />
          <Route path="/change-password" element={<ChangePasswordPage />} />
          <Route path="*" element={guard(<NotFound />)} />
        </Routes>
        </HelpProvider>
      </ToastProvider>
    </AuthProvider>
  );
}
