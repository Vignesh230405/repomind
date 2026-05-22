// Pure line-based chunker — no native dependencies, works on all platforms
// Tree-sitter AST chunking can be added later once the pipeline is stable
// Line chunking already produced 75+ good chunks from expressjs/express

const CHUNK_SIZE    = 60;  // lines per chunk
const MIN_CHUNK_LEN = 10;  // skip chunks shorter than this

const SUPPORTED_EXTENSIONS = new Set([
  '.js', '.jsx', '.ts', '.tsx', '.py', '.java',
  '.go', '.rs', '.cpp', '.c', '.cs', '.rb',
  '.php', '.swift', '.kt', '.md', '.json', '.yaml', '.yml',
]);

const getExtension = (filePath) => {
  const parts = filePath.split('.');
  return parts.length > 1 ? '.' + parts.pop().toLowerCase() : '';
};

const chunkFileContent = (content, filePath) => {
  const ext = getExtension(filePath);
  if (!SUPPORTED_EXTENSIONS.has(ext)) return [];
  if (!content || content.trim().length === 0) return [];

  const lines  = content.split('\n');
  const chunks = [];

  for (let i = 0; i < lines.length; i += CHUNK_SIZE) {
    const slice = lines.slice(i, i + CHUNK_SIZE).join('\n');
    if (slice.trim().length < MIN_CHUNK_LEN) continue;

    // Enrich the chunk text with file context
    // This helps the embedding model understand what file this came from
    const enriched = [
      `File: ${filePath}`,
      `Lines: ${i + 1}-${Math.min(i + CHUNK_SIZE, lines.length)}`,
      `Extension: ${ext}`,
      '---',
      slice,
    ].join('\n');

    chunks.push({
      id:        `${filePath}::${i + 1}`,
      code:      enriched,
      rawCode:   slice,
      filePath,
      fnName:    `lines_${i + 1}`,
      startLine: i + 1,
      endLine:   Math.min(i + CHUNK_SIZE, lines.length),
      chunkType: 'line_block',
      language:  ext.replace('.', ''),
    });
  }

  return chunks;
};

module.exports = { chunkFileContent };