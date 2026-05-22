const axios = require('axios');

// Base GitHub API client — attaches auth token to every request
const githubAPI = axios.create({
  baseURL: 'https://api.github.com',
  headers: {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  },
});

// ── Parse owner and repo name from a GitHub URL ──
// Input:  "https://github.com/facebook/react"
// Output: { owner: "facebook", name: "react" }
const parseRepoUrl = (url) => {
  try {
    const cleaned = url.replace(/\.git$/, '').trim();
    const parts = new URL(cleaned).pathname.split('/').filter(Boolean);
    if (parts.length < 2) throw new Error('Invalid URL');
    return { owner: parts[0], name: parts[1] };
  } catch {
    throw new Error('Invalid GitHub URL. Use format: https://github.com/owner/repo');
  }
};

// ── Fetch basic repo metadata ──
const getRepoInfo = async (owner, name, token) => {
  const { data } = await githubAPI.get(`/repos/${owner}/${name}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return {
    description: data.description || '',
    defaultBranch: data.default_branch,
    isPrivate: data.private,
    stars: data.stargazers_count,
    language: data.language,
  };
};

// ── Recursively fetch the full file tree ──
// Uses GitHub's recursive tree API — returns every file path in one call
const getRepoTree = async (owner, name, branch, token) => {
  const { data } = await githubAPI.get(
    `/repos/${owner}/${name}/git/trees/${branch}?recursive=1`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  // Filter to only files we can meaningfully index
  // Exclude: node_modules, lock files, images, binaries
  const SUPPORTED_EXTENSIONS = [
    '.js', '.jsx', '.ts', '.tsx', '.py', '.java',
    '.go', '.rs', '.cpp', '.c', '.cs', '.rb',
    '.php', '.swift', '.kt', '.md', '.json', '.yaml', '.yml',
  ];

  const EXCLUDED_PATHS = [
    'node_modules', 'dist', 'build', '.git',
    'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml',
  ];

  return data.tree.filter((item) => {
    // Only files (not directories)
    if (item.type !== 'blob') return false;

    // Skip excluded paths
    if (EXCLUDED_PATHS.some((ex) => item.path.includes(ex))) return false;

    // Only supported file extensions
    const ext = '.' + item.path.split('.').pop();
    return SUPPORTED_EXTENSIONS.includes(ext);
  });
};

// ── Fetch the raw content of a single file ──
const getFileContent = async (owner, name, filePath, token) => {
  try {
    const { data } = await githubAPI.get(
      `/repos/${owner}/${name}/contents/${filePath}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    // GitHub returns content as base64 — decode it
    if (data.encoding === 'base64') {
      return Buffer.from(data.content, 'base64').toString('utf-8');
    }
    return data.content;
  } catch {
    // Some files may be too large or inaccessible — skip them
    return null;
  }
};

// ── Fetch commit history for a specific file ──
const getFileCommits = async (owner, name, filePath, token) => {
  try {
    const { data } = await githubAPI.get(
      `/repos/${owner}/${name}/commits?path=${filePath}&per_page=10`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return data.map((commit) => ({
      sha: commit.sha.substring(0, 7),
      message: commit.commit.message.split('\n')[0], // first line only
      author: commit.commit.author.name,
      date: commit.commit.author.date,
    }));
  } catch {
    return [];
  }
};

module.exports = {
  parseRepoUrl,
  getRepoInfo,
  getRepoTree,
  getFileContent,
  getFileCommits,
};