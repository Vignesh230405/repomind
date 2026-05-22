const express    = require('express');
const router     = express.Router();
const requireAuth = require('../middleware/requireAuth');
const Repo        = require('../models/Repo');
const { queryRepo } = require('../services/ragService');

// POST /api/query
// Body: { repoId, question }
// Streams the answer token by token via Socket.IO
// Also returns the full answer in the HTTP response
router.post('/', requireAuth, async (req, res) => {
  try {
    const { repoId, question } = req.body;

    // Validate inputs
    if (!repoId)   return res.status(400).json({ error: 'repoId is required' });
    if (!question) return res.status(400).json({ error: 'question is required' });
    if (question.trim().length < 3) {
      return res.status(400).json({ error: 'Question too short' });
    }

    // Find the repo — must belong to this user and be ready
    const repo = await Repo.findOne({
      _id:   repoId,
      owner: req.user._id,
    });

    if (!repo) {
      return res.status(404).json({ error: 'Repo not found' });
    }

    if (repo.status !== 'ready') {
      return res.status(400).json({
        error: `Repo is not ready for querying. Current status: ${repo.status}`,
      });
    }

    // Get the Socket.IO instance to stream tokens to the client
    // req.app.get('io') is how we access Socket.IO from a route
    const io       = req.app.get('io');
    const socketId = req.headers['x-socket-id']; // client sends their socket ID

    // Token streaming callback — pushes each token to the specific client
    const onToken = (token) => {
      if (io && socketId) {
        io.to(socketId).emit('answer:token', { token });
      }
    };

    console.log(`[Query] User ${req.user.username} asking: "${question}"`);

    // Run the RAG pipeline
    const { answer, sources } = await queryRepo(
      repo.repoOwner,
      repo.repoName,
      question,
      onToken
    );

    // Signal the client that streaming is complete
    if (io && socketId) {
      io.to(socketId).emit('answer:done', { sources });
    }

    // Also return the full answer in the HTTP response
    // (useful for testing in Postman)
    res.json({
      question,
      answer,
      sources,
      repo: {
        owner: repo.repoOwner,
        name:  repo.repoName,
      },
    });

  } catch (error) {
    console.error('[Query] Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;