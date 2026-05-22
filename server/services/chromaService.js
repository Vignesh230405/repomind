const { ChromaClient } = require('chromadb');

// Connect to local ChromaDB Docker container
// We pass our own embedding function (null) since we provide embeddings manually
const client = new ChromaClient({
  path: 'http://localhost:8000',
});

// Dummy embedding function — we provide our own embeddings from HuggingFace
// This prevents ChromaDB from trying to load its own embedding model
const dummyEmbeddingFunction = {
  generate: async (texts) => texts.map(() => new Array(384).fill(0)),
};

const getCollectionName = (repoOwner, repoName) =>
  `repo_${repoOwner}_${repoName}`.toLowerCase().replace(/[^a-z0-9_]/g, '_');

const getOrCreateCollection = async (repoOwner, repoName) => {
  const name = getCollectionName(repoOwner, repoName);
  const collection = await client.getOrCreateCollection({
    name,
    embeddingFunction: dummyEmbeddingFunction,
    metadata: { repoOwner, repoName },
  });
  return collection;
};

const upsertChunks = async (repoOwner, repoName, chunks) => {
  const collection = await getOrCreateCollection(repoOwner, repoName);

  await collection.upsert({
    ids:        chunks.map(c => c.id),
    embeddings: chunks.map(c => c.embedding),
    documents:  chunks.map(c => c.code),
    metadatas:  chunks.map(c => ({
      filePath:  c.filePath,
      fnName:    c.fnName    || 'unknown',
      language:  c.language  || 'unknown',
      startLine: String(c.startLine || 0),
      endLine:   String(c.endLine   || 0),
      chunkType: c.chunkType || 'block',
      repoOwner,
      repoName,
    })),
  });

  console.log(`[Chroma] Upserted ${chunks.length} chunks`);
};

const queryCollection = async (repoOwner, repoName, queryEmbedding, nResults = 20) => {
  const collection = await getOrCreateCollection(repoOwner, repoName);
  return collection.query({
    queryEmbeddings: [queryEmbedding],
    nResults,
    include: ['documents', 'metadatas', 'distances'],
  });
};

const deleteCollection = async (repoOwner, repoName) => {
  const name = getCollectionName(repoOwner, repoName);
  try {
    await client.deleteCollection({ name });
    console.log(`[Chroma] Deleted collection: ${name}`);
  } catch { /* didn't exist — fine */ }
};

module.exports = {
  getOrCreateCollection,
  upsertChunks,
  queryCollection,
  deleteCollection,
};