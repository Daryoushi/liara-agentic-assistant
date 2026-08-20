export interface DocChunk {
  id: string;
  pageUrl: string;
  pageTitle: string;
  sectionTitle: string;
  category: string;
  platform: string | null;
  relPath: string;
  breadcrumb: string[];
  content: string;
  embedding?: number[];
}

export interface KnowledgeBaseMetadata {
  totalDocuments: number;
  totalChunks: number;
  totalWords: number;
  estimatedTokens: number;
  embeddingModel: string;
  embeddingProvider: string;
  embeddingDimension: number;
  categories: string[];
  platforms: string[];
  generatedAt: string;
}

export interface KnowledgeBase {
  metadata: KnowledgeBaseMetadata;
  chunks: DocChunk[];
}

export interface SearchResult {
  chunk: DocChunk;
  score: number;
  bm25Score: number;
  semanticScore: number;
  matchReasons: string[];
}

export interface SearchOptions {
  limit?: number;
  platform?: string;
  category?: string;
  minScore?: number;
  semanticWeight?: number; // 0 to 1, default 0.4
}
