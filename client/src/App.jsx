import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore';
import { getMe } from './services/api';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage    from './pages/LandingPage';
import LoginPage      from './pages/LoginPage';
import DashboardPage  from './pages/DashboardPage';

export default function App() {
  const { setUser, setLoading } = useAuthStore();

  // On app load — check if user is already logged in via cookie
  useEffect(() => {
    getMe()
      .then(r => setUser(r.data))
      .catch(() => setLoading(false)); // not logged in — that's fine
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"         element={<LandingPage />} />
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/dashboard" element={
          <ProtectedRoute><DashboardPage /></ProtectedRoute>
        } />
        {/* Day 9: chat route placeholder */}
        <Route path="/chat/:repoId" element={
          <ProtectedRoute><DashboardPage /></ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}