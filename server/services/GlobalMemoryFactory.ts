/**
 * GlobalMemory Factory
 * 
 * Creates appropriate GlobalMemory instance based on environment:
 * - Uses RedisGlobalMemory if Redis is available
 * - Falls back to in-memory GlobalMemory if Redis is unavailable
 */

import { GlobalMemory } from './GlobalMemory';
import { RedisGlobalMemory } from './RedisGlobalMemory';

let globalMemoryInstance: GlobalMemory | null = null;

export async function createGlobalMemory(): Promise<GlobalMemory> {
  const useRedis = process.env.USE_REDIS_GLOBAL_MEMORY === 'true';

  if (useRedis) {
    try {
      console.log('[GlobalMemoryFactory] Attempting to initialize Redis GlobalMemory...');
      const redisMemory = new RedisGlobalMemory();
      await redisMemory.initialize();
      
      const isConnected = await redisMemory.healthCheck();
      if (isConnected) {
        console.log('[GlobalMemoryFactory] ✅ Using Redis-backed GlobalMemory');
        return redisMemory;
      }
    } catch (error) {
      console.warn('[GlobalMemoryFactory] Redis initialization failed:', error);
    }
  }

  console.log('[GlobalMemoryFactory] ✅ Using in-memory GlobalMemory');
  return new GlobalMemory();
}

export function getGlobalMemoryInstance(): GlobalMemory | null {
  return globalMemoryInstance;
}

export async function initializeGlobalMemory(): Promise<GlobalMemory> {
  if (!globalMemoryInstance) {
    globalMemoryInstance = await createGlobalMemory();
  }
  return globalMemoryInstance;
}

export function getGlobalMemory(): GlobalMemory {
  if (!globalMemoryInstance) {
    throw new Error('GlobalMemory not initialized. Call initializeGlobalMemory() first.');
  }
  return globalMemoryInstance;
}
