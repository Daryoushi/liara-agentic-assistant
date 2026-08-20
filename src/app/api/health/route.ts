import { NextResponse } from 'next/server';
import { getKnowledgeBaseStats } from '@/lib/rag/search';
import { redisCache } from '@/lib/redis/client';

export async function GET() {
  const stats = getKnowledgeBaseStats();
  const isRedisConnected = redisCache.isUsingRedis();

  return NextResponse.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    rag: {
      totalDocuments: stats.totalDocuments,
      totalChunks: stats.totalChunks,
      estimatedTokens: stats.estimatedTokens,
      embeddingModel: stats.embeddingModel,
    },
    redis: {
      connected: isRedisConnected,
      mode: isRedisConnected ? 'redis_cluster' : 'persistent_in_memory_fallback',
    },
    uptimeSeconds: Math.floor(process.uptime()),
    memoryUsageMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
  });
}
