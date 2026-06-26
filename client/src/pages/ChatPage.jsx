import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { io } from 'socket.io-client';
import useAuthStore from '../store/authStore';
import { getRepo, queryRepo, logout } from '../services/api';

// ── Suggested starter questions ──
const SUGGESTIONS = [
  'Where is authentication handled?',
  'How does routing work?',
  'What happens when a request comes in?',
  'Where are errors handled?',
];

export default function ChatPage() {
  const { repoId }  = useParams();
  const navigate    = useNavigate();
  const { user, logout: logoutStore } = useAuthStore();

  const [repo, setRepo]           = useState(null);
  const [messages, setMessages]   = useState([]);
  const [input, setInput]         = useState('');
  const [isAsking, setIsAsking]   = useState(false);
  const [socket, setSocket]       = useState(null);

  const bottomRef  = useRef(null);
  const socketRef  = useRef(null);
  const inputRef   = useRef(null);

  // ── Load repo info ──
  useEffect(() => {
    getRepo(repoId)
      .then(r => setRepo(r.data))
      .catch(() => navigate('/dashboard'));
  }, [repoId]);

  // ── Set up Socket.IO ──
  useEffect(() => {
    const s = io('http://localhost:5000', { withCredentials: true });
    socketRef.current = s;
    setSocket(s);

    // Each token from Groq gets appended to the last message
    s.on('answer:token', ({ token }) => {
      setMessages(prev => {
        const updated = [...prev];
        const last    = updated[updated.length - 1];
        if (last && last.role === 'assistant') {
          updated[updated.length - 1] = { ...last, content: last.content + token };
        }
        return updated;
      });
    });

    // Streaming done — attach sources to last message
    s.on('answer:done', ({ sources }) => {
      setMessages(prev => {
        const updated = [...prev];
        const last    = updated[updated.length - 1];
        if (last && last.role === 'assistant') {
          updated[updated.length - 1] = { ...last, sources, streaming: false };
        }
        return updated;
      });
      setIsAsking(false);
    });

    return () => s.disconnect();
  }, []);

  // ── Auto-scroll to bottom on new content ──
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── Send a question ──
  const handleAsk = async (question) => {
    const q = question || input.trim();
    if (!q || isAsking) return;

    setInput('');
    setIsAsking(true);

    // Add user message
    setMessages(prev => [...prev, { role: 'user', content: q }]);

    // Add empty assistant message — tokens will fill it
    setMessages(prev => [...prev, { role: 'assistant', content: '', streaming: true, sources: [] }]);

    try {
      await queryRepo(repoId, q, socketRef.current?.id);
    } catch (err) {
      setMessages(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: 'assistant',
          content: 'Something went wrong. Please try again.',
          streaming: false,
          sources: [],
          error: true,
        };
        return updated;
      });
      setIsAsking(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    logoutStore();
    navigate('/login');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAsk();
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#080810' }}>

      {/* ── Navbar ── */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px', height: 56, flexShrink: 0,
        borderBottom: '1px solid #1a1a2e',
        background: 'rgba(8,8,16,.95)', backdropFilter: 'blur(12px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* Back to dashboard */}
          <button
            onClick={() => navigate('/dashboard')}
            style={{ background: 'none', border: 'none', color: '#6b6b80', cursor: 'pointer', fontSize: 18, lineHeight: 1 }}
          >
            ←
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <svg width="22" height="22" viewBox="0 0 64 64" fill="none">
              <rect width="64" height="64" rx="12" fill="#111111" stroke="#2a2a2a" strokeWidth="1"/>
              <polyline points="32,10 54,22 54,42 32,54 10,42 10,22 32,10" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinejoin="round"/>
              <circle cx="32" cy="32" r="4" fill="#ffffff"/>
            </svg>
            <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 16, color: '#f0f0fa' }}>
              Repo<span style={{ color: '#6366f1' }}>Mind</span>
            </span>
          </div>
          {repo && (
            <span style={{
              fontSize: 13, color: '#6b6b80',
              padding: '3px 10px', background: '#0d0d1a',
              border: '1px solid #1a1a2e', borderRadius: 99,
            }}>
              {repo.repoOwner}/{repo.repoName}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src={user?.avatar} alt="" style={{ width: 26, height: 26, borderRadius: '50%' }} />
          <button onClick={handleLogout} style={{
            background: 'transparent', border: '1px solid #1e1e2e',
            color: '#6b6b80', padding: '5px 12px', borderRadius: 6,
            fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
          }}>Logout</button>
        </div>
      </nav>

      {/* ── Message thread ── */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '24px 0' }}>
        <div style={{ maxWidth: 760, margin: '0 auto', padding: '0 24px', overflowX: 'hidden' }}>

          {/* Empty state — show suggestion chips */}
          {messages.length === 0 && (
            <div style={{ textAlign: 'center', paddingTop: 80 }}>
              <h2 style={{
                fontFamily: "'Syne', sans-serif", fontWeight: 700,
                fontSize: 28, color: '#f0f0fa', marginBottom: 12,
              }}>
                Ask anything about{' '}
                <span style={{ color: '#6366f1' }}>
                  {repo ? `${repo.repoOwner}/${repo.repoName}` : 'this repo'}
                </span>
              </h2>
              <p style={{ color: '#6b6b80', fontSize: 15, marginBottom: 40 }}>
                {repo?.totalChunks} code chunks indexed and ready to search.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                {SUGGESTIONS.map(s => (
                  <button
                    key={s}
                    onClick={() => handleAsk(s)}
                    style={{
                      background: '#0d0d1a', border: '1px solid #1a1a2e',
                      borderRadius: 99, padding: '10px 18px',
                      color: '#94939f', fontSize: 13, cursor: 'pointer',
                      fontFamily: 'inherit', transition: 'all .2s',
                    }}
                    onMouseOver={e => { e.currentTarget.style.borderColor = '#4f46e5'; e.currentTarget.style.color = '#e8e8f0'; }}
                    onMouseOut={e => { e.currentTarget.style.borderColor = '#1a1a2e'; e.currentTarget.style.color = '#94939f'; }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          {messages.map((msg, i) => (
            <div key={i} style={{ marginBottom: 32 }}>

              {/* Role label */}
              <div style={{
                fontSize: 12, fontWeight: 500, letterSpacing: '.05em',
                color: msg.role === 'user' ? '#6366f1' : '#6b6b80',
                marginBottom: 8, textTransform: 'uppercase',
              }}>
                {msg.role === 'user' ? 'You' : 'RepoMind'}
              </div>

              {/* User message bubble */}
              {msg.role === 'user' && (
                <div style={{
                  background: '#0d0d1a', border: '1px solid #1a1a2e',
                  borderRadius: 12, padding: '14px 18px',
                  color: '#e8e8f0', fontSize: 15, lineHeight: 1.6,
                }}>
                  {msg.content}
                </div>
              )}

              {/* Assistant message with markdown */}
              {msg.role === 'assistant' && (
                <div>
                  <div style={{
  color: '#c9c9d4', fontSize: 15, lineHeight: 1.8,
  overflowWrap: 'break-word',
  wordBreak: 'break-word',
  overflow: 'hidden',
}}>
                    {msg.content ? (
                      <ReactMarkdown
                        components={{
                          // Syntax-highlighted code blocks
                          code({ node, inline, className, children, ...props }) {
  const match = /language-(\w+)/.exec(className || '');
  const code  = String(children).replace(/\n$/, '');
  if (!code || code === 'undefined') return null;
  return !inline && match ? (
    <SyntaxHighlighter
      style={oneDark}
      language={match[1]}
      PreTag="div"
      customStyle={{
  borderRadius: 10, fontSize: 13,
  margin: '12px 0', border: '1px solid #1a1a2e',
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
  overflowX: 'hidden',
}}
      {...props}
    >
      {code}
    </SyntaxHighlighter>
  ) : (
    <code style={{ background: '#1a1a2e', padding: '2px 6px', borderRadius: 4, fontSize: 13, color: '#a5b4fc' }} {...props}>
      {children}
    </code>
  );
},
                          // Style paragraphs
                          p({ children }) {
                            return <p style={{ marginBottom: 12 }}>{children}</p>;
                          },
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    ) : (
                      // Streaming indicator while waiting for first token
                      <div style={{ display: 'flex', gap: 4, alignItems: 'center', padding: '8px 0' }}>
                        {[0, 1, 2].map(i => (
                          <div key={i} style={{
                            width: 6, height: 6, borderRadius: '50%',
                            background: '#4f46e5',
                            animation: `bounce 1s ease-in-out ${i * 0.15}s infinite`,
                          }} />
                        ))}
                        <style>{`@keyframes bounce { 0%,100%{opacity:.3;transform:translateY(0)} 50%{opacity:1;transform:translateY(-4px)} }`}</style>
                      </div>
                    )}
                  </div>

                  {/* Source citations */}
                  {!msg.streaming && msg.sources?.length > 0 && (
                    <div style={{ marginTop: 16 }}>
                      <div style={{ fontSize: 11, color: '#6b6b80', letterSpacing: '.06em', marginBottom: 8 }}>
                        SOURCES
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {msg.sources.map((src, si) => (
                          <div key={si} style={{
                            background: '#0d0d1a', border: '1px solid #1a1a2e',
                            borderRadius: 8, padding: '8px 12px',
                            fontSize: 12, color: '#6b6b80',
                          }}>
                            <span style={{ color: '#a5b4fc' }}>{src.filePath}</span>
                            <span style={{ color: '#3a3a4a', margin: '0 4px' }}>·</span>
                            lines {src.startLine}–{src.endLine}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* ── Input bar ── */}
      <div style={{
        borderTop: '1px solid #1a1a2e', padding: '16px 24px',
        background: 'rgba(8,8,16,.95)', flexShrink: 0,
      }}>
        <div style={{ maxWidth: 760, margin: '0 auto', display: 'flex', gap: 10 }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about this codebase..."
            disabled={isAsking}
            rows={1}
            style={{
              flex: 1, background: '#0d0d1a',
              border: '1px solid #1e1e2e', borderRadius: 10,
              padding: '12px 16px', color: '#e8e8f0',
              fontSize: 14, fontFamily: 'inherit',
              resize: 'none', outline: 'none',
              lineHeight: 1.6,
              transition: 'border-color .2s',
            }}
            onFocus={e => e.target.style.borderColor = '#4f46e5'}
            onBlur={e => e.target.style.borderColor = '#1e1e2e'}
          />
          <button
            onClick={() => handleAsk()}
            disabled={isAsking || !input.trim()}
            style={{
              background: isAsking || !input.trim() ? '#2a2a3e' : '#4f46e5',
              color: '#fff', border: 'none', borderRadius: 10,
              padding: '12px 20px', fontSize: 14, fontWeight: 500,
              cursor: isAsking || !input.trim() ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit', transition: 'background .2s',
              alignSelf: 'flex-end',
            }}
          >
            {isAsking ? '...' : '↑'}
          </button>
        </div>
        <p style={{ textAlign: 'center', fontSize: 12, color: '#2a2a3e', marginTop: 8 }}>
          Enter to send  ·  Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}