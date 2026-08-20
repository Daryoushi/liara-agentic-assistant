import Redis from 'ioredis';

let redisInstance: Redis | null = null;
let isRedisAvailable = false;

// In-memory fallback storage when Redis is unavailable or unconfigured
const memoryStore = new Map<string, { value: string; expiresAt: number }>();

export function getRedisClient(): Redis | null {
  if (redisInstance) return redisInstance;

  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) {
    return null;
  }

  try {
    redisInstance = new Redis(redisUrl, {
      maxRetriesPerRequest: 2,
      retryStrategy(times) {
        if (times > 3) {
          isRedisAvailable = false;
          return null; // Stop retrying
        }
        return Math.min(times * 100, 2000);
      },
      connectTimeout: 5000,
      lazyConnect: true,
    });

    redisInstance.on('connect', () => {
      isRedisAvailable = true;
    });

    redisInstance.on('error', () => {
      isRedisAvailable = false;
    });

    redisInstance.connect().catch(() => {
      isRedisAvailable = false;
    });

    return redisInstance;
  } catch {
    isRedisAvailable = false;
    return null;
  }
}

/**
 * Universal Key-Value operations with Redis + In-Memory Fallback
 */
export const redisCache = {
  async get(key: string): Promise<string | null> {
    const client = getRedisClient();
    if (client && isRedisAvailable) {
      try {
        return await client.get(key);
      } catch {
        // Fallback to memory
      }
    }

    const item = memoryStore.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      memoryStore.delete(key);
      return null;
    }
    return item.value;
  },

  async set(key: string, value: string, ttlSeconds: number = 3600): Promise<void> {
    const client = getRedisClient();
    if (client && isRedisAvailable) {
      try {
        await client.set(key, value, 'EX', ttlSeconds);
        return;
      } catch {
        // Fallback to memory
      }
    }

    memoryStore.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  },

  async incr(key: string, ttlSeconds: number = 60): Promise<number> {
    const client = getRedisClient();
    if (client && isRedisAvailable) {
      try {
        const count = await client.incr(key);
        if (count === 1) {
          await client.expire(key, ttlSeconds);
        }
        return count;
      } catch {
        // Fallback to memory
      }
    }

    const item = memoryStore.get(key);
    const now = Date.now();
    let current = 0;
    if (item && now <= item.expiresAt) {
      current = parseInt(item.value, 10) || 0;
    }

    const next = current + 1;
    memoryStore.set(key, {
      value: next.toString(),
      expiresAt: item && now <= item.expiresAt ? item.expiresAt : now + ttlSeconds * 1000,
    });
    return next;
  },

  isUsingRedis(): boolean {
    return isRedisAvailable && !!redisInstance;
  }
};
