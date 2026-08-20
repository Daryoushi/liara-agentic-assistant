import fs from 'fs';
import path from 'path';
import { DocChunk, KnowledgeBase, SearchOptions, SearchResult } from './types';
import { cosineSimilarity, generateEmbedding } from './embeddings';

let kbInstance: KnowledgeBase | null = null;

function getKnowledgeBase(): KnowledgeBase {
  if (kbInstance) return kbInstance;

  try {
    const kbPath = path.join(process.cwd(), 'src/lib/rag/knowledge-base.json');
    if (fs.existsSync(kbPath)) {
      const raw = fs.readFileSync(kbPath, 'utf-8');
      kbInstance = JSON.parse(raw) as KnowledgeBase;
      return kbInstance;
    }
  } catch (e) {
    console.error('Error loading knowledge base:', e);
  }

  // Fallback empty
  return {
    metadata: {
      totalDocuments: 0,
      totalChunks: 0,
      totalWords: 0,
      estimatedTokens: 0,
      embeddingModel: 'text-embedding-3-small',
      embeddingProvider: 'AvalAI',
      embeddingDimension: 1536,
      categories: [],
      platforms: [],
      generatedAt: new Date().toISOString(),
    },
    chunks: [],
  };
}

// Persian stopwords
const STOP_WORDS = new Set([
  'و', 'در', 'به', 'از', 'که', 'این', 'را', 'با', 'است', 'برای', 'آن', 'یک', 'خود',
  'تا', 'کرد', 'بر', 'هم', 'نیز', 'می', 'شود', 'شد', 'های', 'ها', 'کند', 'یا', 'اما',
  'the', 'is', 'at', 'which', 'on', 'a', 'an', 'in', 'to', 'for', 'of', 'with', 'and'
]);

function normalizeText(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[ي]/g, 'ی')
    .replace(/[ك]/g, 'ک')
    .replace(/[\u200c\u200b]/g, ' ') // zero width non-joiner
    .replace(/[^\w\s\u0600-\u06FF\.\-_:\/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text: string): string[] {
  const normalized = normalizeText(text);
  const words = normalized.split(/\s+/);
  return words.filter(w => w.length > 1 && !STOP_WORDS.has(w));
}

// Precompute inverted index and IDF
interface InvertedIndexEntry {
  chunkIndex: number;
  freq: number;
}

let invertedIndex: Map<string, InvertedIndexEntry[]> | null = null;
let docLengths: number[] = [];
let avgDocLength = 0;

function ensureInvertedIndex() {
  if (invertedIndex) return;

  const kb = getKnowledgeBase();
  invertedIndex = new Map();
  docLengths = [];
  let totalLength = 0;

  for (let i = 0; i < kb.chunks.length; i++) {
    const chunk = kb.chunks[i];
    const fullText = `${chunk.pageTitle} ${chunk.sectionTitle} ${chunk.breadcrumb.join(' ')} ${chunk.platform || ''} ${chunk.category} ${chunk.content}`;
    const tokens = tokenize(fullText);
    docLengths[i] = tokens.length;
    totalLength += tokens.length;

    const termFreqs: Map<string, number> = new Map();
    for (const t of tokens) {
      termFreqs.set(t, (termFreqs.get(t) || 0) + 1);
    }

    for (const [term, freq] of termFreqs.entries()) {
      let entries = invertedIndex.get(term);
      if (!entries) {
        entries = [];
        invertedIndex.set(term, entries);
      }
      entries.push({ chunkIndex: i, freq });
    }
  }

  avgDocLength = totalLength / (kb.chunks.length || 1);
}

const BM25_K1 = 1.4;
const BM25_B = 0.75;

export async function searchLiaraDocs(
  query: string,
  options: SearchOptions = {}
): Promise<SearchResult[]> {
  ensureInvertedIndex();
  const kb = getKnowledgeBase();
  const totalDocs = kb.chunks.length;

  const limit = options.limit || 5;
  const platform = options.platform ? options.platform.toLowerCase() : null;
  const category = options.category ? options.category.toLowerCase() : null;
  const semanticWeight = options.semanticWeight !== undefined ? options.semanticWeight : 0.35;

  const queryTokens = tokenize(query);
  if (queryTokens.length === 0 || !invertedIndex) {
    return [];
  }

  // 1. Calculate BM25 Scores
  const scores: Map<number, { bm25: number; reasons: Set<string> }> = new Map();

  for (const token of queryTokens) {
    const entries = invertedIndex.get(token);
    if (!entries) continue;

    const n = entries.length;
    const idf = Math.log(1 + (totalDocs - n + 0.5) / (n + 0.5));

    for (const { chunkIndex, freq } of entries) {
      const chunk = kb.chunks[chunkIndex];

      if (platform && chunk.platform && chunk.platform.toLowerCase() !== platform) {
        continue;
      }
      if (category && chunk.category && chunk.category.toLowerCase() !== category) {
        continue;
      }

      const docLen = docLengths[chunkIndex] || avgDocLength;
      const num = freq * (BM25_K1 + 1);
      const denom = freq + BM25_K1 * (1 - BM25_B + BM25_B * (docLen / avgDocLength));
      let termScore = idf * (num / denom);

      const normTitle = normalizeText(chunk.pageTitle);
      const normSection = normalizeText(chunk.sectionTitle);
      if (normTitle.includes(token)) {
        termScore *= 2.2;
      }
      if (normSection.includes(token)) {
        termScore *= 1.8;
      }
      if (chunk.platform && normalizeText(chunk.platform).includes(token)) {
        termScore *= 2.0;
      }

      const current = scores.get(chunkIndex) || { bm25: 0, reasons: new Set() };
      current.bm25 += termScore;
      current.reasons.add(token);
      scores.set(chunkIndex, current);
    }
  }

  const candidates = Array.from(scores.entries())
    .map(([chunkIndex, data]) => ({
      chunkIndex,
      chunk: kb.chunks[chunkIndex],
      bm25Score: data.bm25,
      reasons: Array.from(data.reasons),
    }))
    .sort((a, b) => b.bm25Score - a.bm25Score)
    .slice(0, 20);

  if (candidates.length === 0) {
    return [];
  }

  const maxBM25 = candidates[0].bm25Score || 1;
  for (const c of candidates) {
    c.bm25Score = c.bm25Score / maxBM25;
  }

  let queryEmbedding: number[] | null = null;
  try {
    queryEmbedding = await generateEmbedding(query);
  } catch {
    queryEmbedding = null;
  }

  const results: SearchResult[] = candidates.map(c => {
    let semanticScore = 0;
    if (queryEmbedding && c.chunk.embedding) {
      semanticScore = cosineSimilarity(queryEmbedding, c.chunk.embedding);
    }

    const finalScore = queryEmbedding && c.chunk.embedding
      ? (1 - semanticWeight) * c.bm25Score + semanticWeight * semanticScore
      : c.bm25Score;

    return {
      chunk: c.chunk,
      score: finalScore,
      bm25Score: c.bm25Score,
      semanticScore: semanticScore,
      matchReasons: c.reasons,
    };
  });

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit);
}

export function getKnowledgeBaseStats() {
  const kb = getKnowledgeBase();
  return kb.metadata;
}

export function getCategoriesAndPlatforms() {
  const kb = getKnowledgeBase();
  return {
    categories: kb.metadata.categories,
    platforms: kb.metadata.platforms,
  };
}
