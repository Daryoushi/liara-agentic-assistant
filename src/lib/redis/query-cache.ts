import { redisCache } from './client';
import crypto from 'crypto';

export interface CachedResponse {
  content: string;
  toolInvocations?: any[];
  citations?: string[];
  suggestedFollowUps?: string[];
  userProfileUpdates?: Record<string, any>;
  cachedAt: string;
}

function hashKey(query: string, profileContext: string = ''): string {
  const normalized = `${query.trim().toLowerCase()}::${profileContext.trim().toLowerCase()}`;
  return `querycache:${crypto.createHash('sha256').update(normalized).digest('hex')}`;
}

export async function getCachedQueryResponse(
  query: string,
  profileContext: string = ''
): Promise<CachedResponse | null> {
  try {
    const key = hashKey(query, profileContext);
    const data = await redisCache.get(key);
    if (!data) return null;
    return JSON.parse(data) as CachedResponse;
  } catch {
    return null;
  }
}

export async function setCachedQueryResponse(
  query: string,
  response: CachedResponse,
  profileContext: string = '',
  ttlSeconds: number = 86400 // 24 hours default
): Promise<void> {
  try {
    const key = hashKey(query, profileContext);
    await redisCache.set(key, JSON.stringify(response), ttlSeconds);
  } catch {
    // Ignore cache write errors
  }
}
