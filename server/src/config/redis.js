import { Redis } from '@upstash/redis';

let client = null;

export function getRedisClient() {
  if (client) return client;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  client = new Redis({ url, token });
  return client;
}

export async function getCachedJson(key) {
  try {
    const redis = getRedisClient();
    if (!redis) return null;
    return await redis.get(key);
  } catch {
    return null;
  }
}

export async function setCachedJson(key, value, ttlSeconds = 60) {
  try {
    const redis = getRedisClient();
    if (!redis) return;
    await redis.set(key, value, { ex: ttlSeconds });
  } catch {
    // Non-fatal cache write failure
  }
}

export async function deleteCachedKey(key) {
  try {
    const redis = getRedisClient();
    if (!redis) return;
    await redis.del(key);
  } catch {
    // Non-fatal cache invalidation failure
  }
}
