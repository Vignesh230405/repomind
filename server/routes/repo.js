const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');
const Repo = require('../models/Repo');
const { parseRepoUrl, getRepoInfo } = require('../services/githubService');
const { indexingQueue } = require('../workers/indexingQueue');

// POST /api/repos/index
// Accepts a GitHub URL, creates a Repo doc, and enqueues an indexing job
router.post('/index', requireAuth, async (req, res) => {
  try {
    const { githubUrl } = req.body;

    if (!githubUrl) {
      return res.status(400).json({ error: 'githubUrl is required' });
    }

    // Parse owner + repo name from URL
    const { owner, name } = parseRepoUrl(githubUrl);

    // Check if this user has already indexed this repo
    const existing = await Repo.findOne({
      owner: req.user._id,
      repoOwner: owner,
      repoName: name,
    });

    if (existing && existing.status === 'ready') {
      return res.json({
        message: 'Repo already indexed',
        repo: existing,
      });
    }

    // Fetch repo metadata from GitHub
    // Note: we use the user's GitHub token stored in their session
    // For now we use the env token — we'll wire up per-user tokens on Day 8
    const repoInfo = await getRepoInfo(owner, name, process.env.GITHUB_TOKEN || '');

    // Create or update the Repo document
    const repo = existing || new Repo({
      owner: req.user._id,
      githubUrl,
      repoOwner: owner,
      repoName: name,
    });

    repo.description = repoInfo.description;
    repo.defaultBranch = repoInfo.defaultBranch;
    repo.isPrivate = repoInfo.isPrivate;
    repo.status = 'pending';
    repo.progress = 0;
    await repo.save();

    // Add indexing job to BullMQ queue
    const job = await indexingQueue.add(
      'index-repo',
      {
        repoId: repo._id.toString(),
        repoOwner: owner,
        repoName: name,
        branch: repoInfo.defaultBranch,
        userId: req.user._id.toString(),
      },
      {
        attempts: 3,        // retry up to 3 times on failure
        backoff: {
          type: 'exponential',
          delay: 2000,      // 2s → 4s → 8s between retries
        },
      }
    );

    console.log(`[Queue] Job ${job.id} added for ${owner}/${name}`);

    res.status(201).json({
      message: 'Indexing started',
      jobId: job.id,
      repo,
    });
  } catch (error) {
    console.error('[Route] /api/repos/index error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/repos
// Returns all repos belonging to the logged-in user
router.get('/', requireAuth, async (req, res) => {
  try {
    const repos = await Repo.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json(repos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/repos/:id
// Returns a single repo by ID
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const repo = await Repo.findOne({
      _id: req.params.id,
      owner: req.user._id, // users can only see their own repos
    });
    if (!repo) return res.status(404).json({ error: 'Repo not found' });
    res.json(repo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;