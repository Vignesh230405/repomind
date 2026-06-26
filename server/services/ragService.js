const { embedText }      = require('./embeddingService');
const { queryCollection } = require('./chromaService');
const { chatCompletion }  = require('./groqService');

// ── Build the system prompt ──
// This tells the LLM exactly how to behave and format its answers
const buildSystemPrompt = (repoOwner, repoName) => `
You are RepoMind, an expert AI assistant for the GitHub repository ${repoOwner}/${repoName}.

Your job is to answer developer questions about this codebase accurately and concisely.

RULES:
- Always cite the exact file path and line numbers for every claim you make
- Format citations as: [filepath:startLine-endLine]
- If the answer spans multiple files, cite all of them
- If you are not sure, say so — do not hallucinate code that is not in the context
- Keep answers focused and developer-friendly
- Use code blocks when showing code snippets

RESPONSE FORMAT:
1. Direct answer to the question
2. Relevant code snippet with citation
3. Brief explanation of how it works
`.trim();

// ── Main RAG function ──
// 1. Embed the question
// 2. Query ChromaDB for top-20 similar chunks
// 3. Assemble context from retrieved chunks
// 4. Stream answer from Groq LLM
const queryRepo = async (repoOwner, repoName, question, onToken) => {
  // STEP 1 — Embed the user's question
  console.log(`[RAG] Embedding question: "${question}"`);
  const questionEmbedding = await embedText(question);

  // STEP 2 — Find the most similar chunks in ChromaDB
  console.log('[RAG] Querying ChromaDB...');
  const results = await queryCollection(repoOwner, repoName, questionEmbedding, 5);

  if (!results.ids?.[0]?.length) {
    throw new Error('No relevant code found. Make sure the repo is indexed first.');
  }

  // STEP 3 — Build context from retrieved chunks
  // We take the top 20 results and format them for the LLM prompt
  const chunks = results.ids[0].map((id, i) => ({
    id,
    document: results.documents[0][i],
    metadata: results.metadatas[0][i],
    distance: results.distances[0][i],
  }));

  console.log(`[RAG] Retrieved ${chunks.length} chunks, building context...`);

  // Format each chunk as a readable context block for the LLM
  const contextBlocks = chunks.map((chunk, i) => {
    const meta = chunk.metadata;
    return [
      `--- Chunk ${i + 1} ---`,
      `File: ${meta.filePath}`,
      `Lines: ${meta.startLine}-${meta.endLine}`,
      `Similarity: ${(1 - chunk.distance).toFixed(3)}`,
      '',
      chunk.document.slice(0, 500), // limit each chunk to 500 chars
      '',
    ].join('\n');
  }).join('\n');

  // STEP 4 — Build the full prompt and stream the answer
  const systemPrompt = buildSystemPrompt(repoOwner, repoName);
  const userMessage  = `
Here are the most relevant code chunks from the repository:

${contextBlocks}

---

Question: ${question}

Please answer based only on the code chunks provided above.
`.trim();

  console.log('[RAG] Streaming answer from Groq...');
  const answer = await chatCompletion(systemPrompt, userMessage, onToken);

  console.log(`[RAG] Answer complete — ${answer.length} chars`);

  // Return both the answer and the source chunks for citation display
  return {
    answer,
    sources: chunks.slice(0, 5).map(c => ({
      filePath:  c.metadata.filePath,
      startLine: c.metadata.startLine,
      endLine:   c.metadata.endLine,
      language:  c.metadata.language || 'js',
      snippet:   c.document.split('---\n')[1]?.slice(0, 300) || '',
    })),
  };
};

module.exports = { queryRepo };