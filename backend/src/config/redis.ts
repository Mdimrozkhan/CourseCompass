import Redis from 'ioredis';
import { env } from './env';

let client: Redis | null = null;
let isConnected = false;

export function getRedis(): Redis | null {
  if (!client) {
    try {
      client = new Redis(env.REDIS_URL, {
        lazyConnect: true,
        retryStrategy: (times) => {
          if (times > 3) {
            console.warn('[redis] Max retries reached, disabling Redis');
            return null;
          }
          return Math.min(times * 100, 2000);
        },
      });
      
      client.on('connect', () => {
        isConnected = true;
        console.log('[redis] connected');
      });
      
      client.on('error', (err: unknown) => {
        isConnected = false;
        console.warn('[redis] error (caching disabled):', err);
      });

      // Try to connect
      client.connect().catch((err) => {
        console.warn('[redis] Failed to connect, caching disabled:', err);
        isConnected = false;
      });
    } catch (err) {
      console.warn('[redis] Failed to initialize, caching disabled:', err);
      return null;
    }
  }
  return isConnected ? client : null;
}

export const DEFAULT_TTL_SECONDS = env.REDIS_TTL_SECONDS;
