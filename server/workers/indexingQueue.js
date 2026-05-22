const { Queue, Worker } = require('bullmq');
const { getFileContent, getRepoTree }   = require('../services/githubService');
const { chunkFileContent }              = require('../services/chunkingService');
const { embedBatch }                    = require('../services/embeddingService');
const { upsertChunks, deleteCollection } = require('../services/chromaService');
const Repo                              = require('../models/Repo');

const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
};

const indexingQueue = new Queue('indexing', { connection });

const indexingWorker = new Worker(
  'indexing',
  async (job) => {
    const { repoId, repoOwner, repoName, branch } = job.data;

    console.log(`\n[Worker] ═══ Starting: ${repoOwner}/${repoName} ═══`);

    // Update repo status to "indexing" in MongoDB
    await Repo.findByIdAndUpdate(repoId, {
      status: 'indexing',
      progress: 0,
    });

    try {
      // ── STEP 1: Fetch file tree ──
      console.log('[Worker] Step 1/4 — Fetching file tree...');
      await job.updateProgress(5);

      const token = process.env.GITHUB_TOKEN || '';
      const files = await getRepoTree(repoOwner, repoName, branch, token);
      console.log(`[Worker] Found ${files.length} files to index`);

      // ── STEP 2: Fetch content + chunk all files ──
      console.log('[Worker] Step 2/4 — Fetching content and chunking...');

      const allChunks = [];
      const indexedFiles = [];
      let processed = 0;

      for (const file of files) {
        const content = await getFileContent(repoOwner, repoName, file.path, token);
        if (!content) continue;

        const chunks = chunkFileContent(content, file.path);
        if (chunks.length > 0) {
          allChunks.push(...chunks);
          indexedFiles.push(file.path);
        }

        processed++;
        // Update progress: 5% to 40% during this phase
        const progress = 5 + Math.floor((processed / files.length) * 35);
        await job.updateProgress(progress);

        // Small delay to avoid GitHub API rate limits
        await new Promise(r => setTimeout(r, 50));
      }

      console.log(`[Worker] Generated ${allChunks.length} chunks from ${indexedFiles.length} files`);

      // ── STEP 3: Embed all chunks ──
      console.log('[Worker] Step 3/4 — Generating embeddings...');
      await job.updateProgress(45);

      const texts      = allChunks.map(c => c.code);
      const embeddings = await embedBatch(texts, 20);

      // Attach embeddings to chunks
      const chunksWithEmbeddings = allChunks.map((chunk, i) => ({
        ...chunk,
        embedding: embeddings[i],
      }));

      await job.updateProgress(80);

      // ── STEP 4: Store in ChromaDB ──
      console.log('[Worker] Step 4/4 — Storing in ChromaDB...');

      // Clear old vectors first (for re-indexing)
      await deleteCollection(repoOwner, repoName);

      // Upsert in batches of 100
      const BATCH = 100;
      for (let i = 0; i < chunksWithEmbeddings.length; i += BATCH) {
        await upsertChunks(repoOwner, repoName, chunksWithEmbeddings.slice(i, i + BATCH));
      }

      await job.updateProgress(100);

      // ── Update MongoDB: mark repo as ready ──
      await Repo.findByIdAndUpdate(repoId, {
        status:        'ready',
        progress:      100,
        totalChunks:   allChunks.length,
        indexedFiles,
        lastIndexedAt: new Date(),
      });

      console.log(`[Worker] ✓ Done: ${repoOwner}/${repoName} — ${allChunks.length} chunks indexed`);
      return { success: true, totalChunks: allChunks.length };

    } catch (error) {
      // Mark repo as failed in MongoDB
      await Repo.findByIdAndUpdate(repoId, { status: 'failed', progress: 0 });
      console.error(`[Worker] ✗ Failed: ${error.message}`);
      throw error; // rethrow so BullMQ retries
    }
  },
  { 
  connection, 
  concurrency: 1,
  lockDuration: 300000,    // 5 minutes — enough for large repos
  lockRenewTime: 60000,    // renew every 1 minute
} // process one repo at a time
);

indexingWorker.on('completed', (job) => {
  console.log(`[Worker] Job ${job.id} completed ✓`);
});

indexingWorker.on('failed', (job, err) => {
  console.error(`[Worker] Job ${job.id} failed: ${err.message}`);
});

module.exports = { indexingQueue };