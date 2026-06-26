import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

export default function LoginPage() {
  const { user } = useAuthStore();
  const navigate  = useNavigate();

  // If already logged in, skip login page
  useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  const handleLogin = () => {
    // Redirect to backend GitHub OAuth — backend handles the rest
    window.location.href = 'http://localhost:5000/auth/github';
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: '#080810',
      backgroundImage: 'radial-gradient(#1a1a2e 1px, transparent 1px)',
      backgroundSize: '32px 32px',
    }}>
      {/* Glow */}
      <div style={{
        position: 'fixed', top: '30%', left: '50%',
        transform: 'translateX(-50%)', width: 500, height: 500,
        background: 'radial-gradient(circle, rgba(79,70,229,.15) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        position: 'relative', textAlign: 'center',
        padding: '48px', maxWidth: 420, width: '100%',
        background: '#0d0d1a', border: '1px solid #1a1a2e',
        borderRadius: '16px',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 32 }}>
          <svg width="36" height="36" viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="12" fill="#111111" stroke="#2a2a2a" strokeWidth="1"/>
            <polyline points="32,10 54,22 54,42 32,54 10,42 10,22 32,10" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinejoin="round"/>
            <line x1="32" y1="10" x2="32" y2="54" stroke="#ffffff" strokeWidth="1" opacity="0.25"/>
            <line x1="10" y1="22" x2="54" y2="22" stroke="#ffffff" strokeWidth="1" opacity="0.25"/>
            <line x1="10" y1="42" x2="54" y2="42" stroke="#ffffff" strokeWidth="1" opacity="0.25"/>
            <circle cx="32" cy="32" r="4" fill="#ffffff"/>
            <circle cx="32" cy="10" r="2.5" fill="#ffffff"/>
            <circle cx="54" cy="22" r="2.5" fill="#ffffff"/>
            <circle cx="54" cy="42" r="2.5" fill="#ffffff"/>
            <circle cx="32" cy="54" r="2.5" fill="#ffffff"/>
            <circle cx="10" cy="42" r="2.5" fill="#ffffff"/>
            <circle cx="10" cy="22" r="2.5" fill="#ffffff"/>
          </svg>
          <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 22, color: '#f0f0fa' }}>
            Repo<span style={{ color: '#6366f1' }}>Mind</span>
          </span>
        </div>

        <h1 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 24, color: '#f0f0fa', marginBottom: 12 }}>
          Welcome back
        </h1>
        <p style={{ color: '#6b6b80', fontSize: 15, marginBottom: 32, lineHeight: 1.6 }}>
          Connect your GitHub account to start asking questions about your codebase.
        </p>

        {/* GitHub login button */}
        <button
          onClick={handleLogin}
          style={{
            width: '100%', display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: 10,
            background: '#f0f0fa', color: '#080810',
            border: 'none', borderRadius: '8px',
            padding: '14px 24px', fontSize: 15, fontWeight: 600,
            cursor: 'pointer', transition: 'opacity .2s',
            fontFamily: 'inherit',
          }}
          onMouseOver={e => e.currentTarget.style.opacity = '0.9'}
          onMouseOut={e => e.currentTarget.style.opacity = '1'}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#080810">
            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
          </svg>
          Continue with GitHub
        </button>

        <p style={{ color: '#3a3a4a', fontSize: 12, marginTop: 24 }}>
          By signing in you agree to let RepoMind read your repository contents.
        </p>
      </div>
    </div>
  );
}