import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { indexRepo, getRepos, logout } from '../services/api';
import useSocket from '../hooks/useSocket';

export default function DashboardPage() {
  const { user, logout: logoutStore } = useAuthStore();
  const navigate = useNavigate();
  const socket   = useSocket();

  const [githubUrl, setGithubUrl]   = useState('');
  const [repos, setRepos]           = useState([]);
  const [indexing, setIndexing]     = useState(false);
  const [progress, setProgress]     = useState(0);
  const [statusMsg, setStatusMsg]   = useState('');
  const [error, setError]           = useState('');

  // Load existing repos on mount
  useEffect(() => {
    getRepos().then(r => setRepos(r.data)).catch(console.error);
  }, []);

  // Listen for indexing progress from Socket.IO
  useEffect(() => {
    if (!socket) return;
    socket.on('indexing:progress', ({ progress, message }) => {
      setProgress(progress);
      if (message) setStatusMsg(message);
    });
    return () => socket.off('indexing:progress');
  }, [socket]);

  const handleIndex = async (e) => {
    e.preventDefault();
    if (!githubUrl.trim()) return;
    setError('');
    setIndexing(true);
    setProgress(0);
    setStatusMsg('Submitting repo...');

    try {
      await indexRepo(githubUrl.trim());
      setStatusMsg('Indexing started — this takes 2-5 minutes...');

      // Poll for repo status every 5 seconds
      const poll = setInterval(async () => {
        const { data } = await getRepos();
        setRepos(data);
        const target = data.find(r =>
          githubUrl.includes(r.repoOwner) && githubUrl.includes(r.repoName)
        );
        if (target?.status === 'ready') {
          clearInterval(poll);
          setIndexing(false);
          setProgress(100);
          setStatusMsg('Indexing complete!');
          setTimeout(() => {
            navigate(`/chat/${target._id}`);
          }, 1000);
        }
        if (target?.status === 'failed') {
          clearInterval(poll);
          setIndexing(false);
          setError('Indexing failed. Please try again.');
        }
      }, 5000);

    } catch (err) {
      setIndexing(false);
      setError(err.response?.data?.error || 'Something went wrong');
    }
  };

  const handleLogout = async () => {
    await logout();
    logoutStore();
    navigate('/login');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#080810' }}>

      {/* Navbar */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 5%', height: 64,
        borderBottom: '1px solid #1a1a2e',
        background: 'rgba(8,8,16,.9)', backdropFilter: 'blur(12px)',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <svg width="28" height="28" viewBox="0 0 64 64" fill="none">
            <rect width="64" height="64" rx="12" fill="#111111" stroke="#2a2a2a" strokeWidth="1"/>
            <polyline points="32,10 54,22 54,42 32,54 10,42 10,22 32,10" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinejoin="round"/>
            <circle cx="32" cy="32" r="4" fill="#ffffff"/>
          </svg>
          <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 18, color: '#f0f0fa' }}>
            Repo<span style={{ color: '#6366f1' }}>Mind</span>
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={user?.avatar} alt="" style={{ width: 28, height: 28, borderRadius: '50%' }} />
          <span style={{ fontSize: 14, color: '#94939f' }}>{user?.username}</span>
          <button onClick={handleLogout} style={{
            background: 'transparent', border: '1px solid #1e1e2e',
            color: '#6b6b80', padding: '6px 14px', borderRadius: 6,
            fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
          }}>
            Logout
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: 800, margin: '0 auto', padding: '60px 5%' }}>

        {/* Index new repo */}
        <div style={{
          background: '#0d0d1a', border: '1px solid #1a1a2e',
          borderRadius: 16, padding: 32, marginBottom: 40,
        }}>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 20, color: '#f0f0fa', marginBottom: 8 }}>
            Index a repository
          </h2>
          <p style={{ color: '#6b6b80', fontSize: 14, marginBottom: 24 }}>
            Paste any public GitHub repo URL to start indexing.
          </p>

          <form onSubmit={handleIndex} style={{ display: 'flex', gap: 10 }}>
            <input
              value={githubUrl}
              onChange={e => setGithubUrl(e.target.value)}
              placeholder="https://github.com/owner/repo"
              disabled={indexing}
              style={{
                flex: 1, background: '#080810', border: '1px solid #1e1e2e',
                borderRadius: 8, padding: '12px 16px', color: '#e8e8f0',
                fontSize: 14, fontFamily: 'inherit', outline: 'none',
              }}
            />
            <button
              type="submit"
              disabled={indexing || !githubUrl.trim()}
              style={{
                background: indexing ? '#2a2a3e' : '#4f46e5',
                color: '#fff', border: 'none', borderRadius: 8,
                padding: '12px 24px', fontSize: 14, fontWeight: 500,
                cursor: indexing ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit', whiteSpace: 'nowrap',
              }}
            >
              {indexing ? 'Indexing...' : 'Index repo'}
            </button>
          </form>

          {/* Progress bar */}
          {indexing && (
            <div style={{ marginTop: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: '#6b6b80' }}>{statusMsg}</span>
                <span style={{ fontSize: 13, color: '#6b6b80' }}>{progress}%</span>
              </div>
              <div style={{ height: 4, background: '#1a1a2e', borderRadius: 99, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 99, background: '#4f46e5',
                  width: `${progress}%`, transition: 'width .5s ease',
                }} />
              </div>
            </div>
          )}

          {error && (
            <p style={{ color: '#ef4444', fontSize: 13, marginTop: 12 }}>{error}</p>
          )}
        </div>

        {/* Existing repos */}
        {repos.length > 0 && (
          <div>
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 16, color: '#f0f0fa', marginBottom: 16 }}>
              Your repositories
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {repos.map(repo => (
                <div
                  key={repo._id}
                  onClick={() => repo.status === 'ready' && navigate(`/chat/${repo._id}`)}
                  style={{
                    background: '#0d0d1a', border: '1px solid #1a1a2e',
                    borderRadius: 12, padding: '16px 20px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    cursor: repo.status === 'ready' ? 'pointer' : 'default',
                    transition: 'border-color .2s',
                  }}
                  onMouseOver={e => repo.status === 'ready' && (e.currentTarget.style.borderColor = '#4f46e5')}
                  onMouseOut={e => e.currentTarget.style.borderColor = '#1a1a2e'}
                >
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 500, color: '#e8e8f0' }}>
                      {repo.repoOwner}/{repo.repoName}
                    </div>
                    <div style={{ fontSize: 13, color: '#6b6b80', marginTop: 2 }}>
                      {repo.totalChunks} chunks indexed
                    </div>
                  </div>
                  <span style={{
                    fontSize: 12, fontWeight: 500, padding: '4px 10px',
                    borderRadius: 99,
                    background: repo.status === 'ready' ? '#ECFDF5' : repo.status === 'failed' ? '#FEF2F2' : '#EEF2FF',
                    color: repo.status === 'ready' ? '#065F46' : repo.status === 'failed' ? '#7F1D1D' : '#3730A3',
                  }}>
                    {repo.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}