import axios from 'axios';

// Base axios instance — all requests go through here
const api = axios.create({
  baseURL: 'http://localhost:5000',
  withCredentials: true, // send cookies with every request (needed for JWT)
});

// ── Auth ──
export const getMe = () => api.get('/api/me');
export const logout = () => api.post('/auth/logout');

// ── Repos ──
export const indexRepo   = (githubUrl) => api.post('/api/repos/index', { githubUrl });
export const getRepos    = () => api.get('/api/repos');
export const getRepo     = (id) => api.get(`/api/repos/${id}`);

// ── Query ──
export const queryRepo = (repoId, question, socketId) =>
  api.post('/api/query', { repoId, question }, {
    headers: { 'x-socket-id': socketId },
  });

export default api;