// Local embeddings using @xenova/transformers
// Runs entirely on your machine — no API key, no rate limits, no internet needed
// Model downloads once (~25MB) then caches locally
// Produces 384-dimensional embeddings — same as all-MiniLM-L6-v2

let pipeline = null;

// Load the model once and cache it
const getEmbedder = async () => {
  if (pipeline) return pipeline;

  console.log('[Embed] Loading local embedding model (first run downloads ~25MB)...');

  // Dynamic import — @xenova/transformers uses ES modules
  const { pipeline: createPipeline } = await import('@xenova/transformers');

  pipeline = await createPipeline(
    'feature-extraction',
    'Xenova/all-MiniLM-L6-v2'  // same model as HuggingFace, runs locally
  );

  console.log('[Embed] Model loaded and ready');
  return pipeline;
};

// Embed a single text string
const embedText = async (text) => {
  const embedder = await getEmbedder();
  const output   = await embedder(text.slice(0, 512), {
    pooling:   'mean',
    normalize: true,
  });
  return Array.from(output.data); // convert Float32Array to plain array
};

// Embed multiple texts — local model has no rate limits so we go faster
const embedBatch = async (texts) => {
  const embedder   = await getEmbedder();
  const embeddings = [];

  console.log(`[Embed] Embedding ${texts.length} chunks locally...`);

  for (let i = 0; i < texts.length; i++) {
    try {
      const output = await embedder(texts[i].slice(0, 512), {
        pooling:   'mean',
        normalize: true,
      });
      embeddings.push(Array.from(output.data));

      if ((i + 1) % 10 === 0 || i === texts.length - 1) {
        console.log(`[Embed] ${i + 1}/${texts.length} done`);
      }
    } catch (err) {
      console.warn(`[Embed] Chunk ${i} failed:`, err.message);
      embeddings.push(new Array(384).fill(0));
    }
  }

  console.log(`[Embed] All ${texts.length} chunks embedded`);
  return embeddings;
};

module.exports = { embedText, embedBatch };