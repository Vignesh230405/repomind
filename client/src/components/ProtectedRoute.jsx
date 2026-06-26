import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

// Wraps routes that require authentication
// If not logged in → redirect to login page
// If still checking auth → show nothing (avoid flash)
const ProtectedRoute = ({ children }) => {
  const { user, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', color: '#6b6b80', fontSize: 14,
      }}>
        Loading...
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return children;
};

export default ProtectedRoute;