import { redisCache } from './client';

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
}

export async function checkRateLimit(
  identifier: string,
  limit: number = 20,
  windowSeconds: number = 60
): Promise<RateLimitResult> {
  const key = `ratelimit:${identifier}:${Math.floor(Date.now() / (windowSeconds * 1000))}`;
  
  try {
    const current = await redisCache.incr(key, windowSeconds);
    const remaining = Math.max(0, limit - current);
    const success = current <= limit;

    return {
      success,
      limit,
      remaining,
      resetSeconds: windowSeconds,
    };
  } catch {
    // If rate limiting encounters any internal issue, fail-open to preserve user experience
    return {
      success: true,
      limit,
      remaining: limit,
      resetSeconds: windowSeconds,
    };
  }
}
