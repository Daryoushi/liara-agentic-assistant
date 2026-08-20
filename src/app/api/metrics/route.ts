import { NextResponse } from 'next/server';
import { getKnowledgeBaseStats } from '@/lib/rag/search';

export async function GET() {
  const stats = getKnowledgeBaseStats();

  return NextResponse.json({
    metrics: {
      knowledgeBase: {
        documents: stats.totalDocuments,
        chunks: stats.totalChunks,
        totalWords: stats.totalWords,
        estimatedTokens: stats.estimatedTokens,
        categories: stats.categories,
        platforms: stats.platforms,
      },
      model: {
        provider: 'AvalAI / Google DeepMind',
        name: 'Gemini 3.7 Flash / 2.5 Flash',
        contextWindow: '1M tokens',
        pricing: {
          inputPerMillionUsd: 0.10,
          outputPerMillionUsd: 0.40,
        },
      },
      monitoring: {
        rateLimiter: 'Sliding Window 25 req/min',
        caching: 'Redis + Fallback TTL 24h',
        sanitization: 'Prompt Injection Guard Active',
      }
    }
  });
}
