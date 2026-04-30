/**
 * Redis-backed GlobalMemory Implementation
 * 
 * Extends GlobalMemory with Redis persistence for:
 * - Distributed deployment support
 * - Data persistence across server restarts
 * - Scalable session storage
 */

import { createClient, RedisClientType } from 'redis';
import { GlobalMemory, Entity, Relation, GapReport } from './GlobalMemory';

export class RedisGlobalMemory extends GlobalMemory {
  private redisClient: RedisClientType | null = null;
  private isConnected: boolean = false;
  private readonly redisUrl: string;
  private readonly sessionKeyPrefix = 'session:';
  private readonly entityKeyPrefix = 'entity:';
  private readonly relationKeyPrefix = 'relation:';
  private readonly vectorKeyPrefix = 'vector:';

  constructor(redisUrl?: string) {
    super();
    this.redisUrl = redisUrl || process.env.REDIS_URL || 'redis://localhost:6379';
  }

  /**
   * Initialize Redis connection
   */
  async initialize(): Promise<void> {
    try {
      this.redisClient = createClient({
        url: this.redisUrl,
      });

      this.redisClient.on('error', (err: Error) => {
        console.error('[RedisGlobalMemory] Redis error:', err);
        this.isConnected = false;
      });

      this.redisClient.on('connect', () => {
        console.log('[RedisGlobalMemory] Connected to Redis');
        this.isConnected = true;
      });

      await this.redisClient.connect();
      this.isConnected = true;
      console.log('[RedisGlobalMemory] Redis initialization completed');
    } catch (error) {
      console.error('[RedisGlobalMemory] Failed to initialize Redis:', error);
      console.warn('[RedisGlobalMemory] Falling back to in-memory storage');
      this.isConnected = false;
    }
  }

  /**
   * Short-term memory operations with Redis persistence
   */

  async setSessionContext(key: string, value: any): Promise<void> {
    const redisKey = `${this.sessionKeyPrefix}${key}`;
    
    try {
      if (this.isConnected && this.redisClient) {
        // Store in Redis with 24-hour expiration
        await this.redisClient.setEx(
          redisKey,
          86400, // 24 hours
          JSON.stringify(value)
        );
        console.log(`[RedisGlobalMemory] Stored session key: ${redisKey}`);
      }
    } catch (error) {
      console.error(`[RedisGlobalMemory] Failed to store session key ${redisKey}:`, error);
    }

    // Always store in memory as fallback
    await super.setSessionContext(key, value);
  }

  async getSessionContext(key: string): Promise<any> {
    const redisKey = `${this.sessionKeyPrefix}${key}`;

    try {
      if (this.isConnected && this.redisClient) {
        const value = await this.redisClient.get(redisKey);
        if (value) {
          console.log(`[RedisGlobalMemory] Retrieved session key from Redis: ${redisKey}`);
          return JSON.parse(value);
        }
      }
    } catch (error) {
      console.error(`[RedisGlobalMemory] Failed to retrieve session key ${redisKey}:`, error);
    }

    // Fallback to memory storage
    return await super.getSessionContext(key);
  }

  async clearSessionContext(): Promise<void> {
    try {
      if (this.isConnected && this.redisClient) {
        // Clear all session keys from Redis
        const keys = await this.redisClient.keys(`${this.sessionKeyPrefix}*`);
        if (keys.length > 0) {
          await this.redisClient.del(keys);
          console.log(`[RedisGlobalMemory] Cleared ${keys.length} session keys from Redis`);
        }
      }
    } catch (error) {
      console.error('[RedisGlobalMemory] Failed to clear session context:', error);
    }

    // Clear memory storage
    await super.clearSessionContext();
  }

  /**
   * Knowledge graph operations with Redis persistence
   */

  async addEntity(entity: Entity): Promise<void> {
    const redisKey = `${this.entityKeyPrefix}${entity.entityId}`;

    try {
      if (this.isConnected && this.redisClient) {
        await this.redisClient.set(redisKey, JSON.stringify(entity));
        console.log(`[RedisGlobalMemory] Stored entity: ${redisKey}`);
      }
    } catch (error) {
      console.error(`[RedisGlobalMemory] Failed to store entity ${redisKey}:`, error);
    }

    // Always store in memory
    await super.addEntity(entity);
  }

  async addRelation(relation: Relation): Promise<void> {
    const relationKey = `${relation.sourceEntityId}_${relation.targetEntityId}_${relation.relationType}`;
    const redisKey = `${this.relationKeyPrefix}${relationKey}`;

    try {
      if (this.isConnected && this.redisClient) {
        await this.redisClient.set(redisKey, JSON.stringify(relation));
        console.log(`[RedisGlobalMemory] Stored relation: ${redisKey}`);
      }
    } catch (error) {
      console.error(`[RedisGlobalMemory] Failed to store relation ${redisKey}:`, error);
    }

    // Always store in memory
    await super.addRelation(relation);
  }

  /**
   * Vector memory operations with Redis persistence
   */

  async storeVector(key: string, vector: number[]): Promise<void> {
    const redisKey = `${this.vectorKeyPrefix}${key}`;

    try {
      if (this.isConnected && this.redisClient) {
        await this.redisClient.set(redisKey, JSON.stringify(vector));
        console.log(`[RedisGlobalMemory] Stored vector: ${redisKey}`);
      }
    } catch (error) {
      console.error(`[RedisGlobalMemory] Failed to store vector ${redisKey}:`, error);
    }
  }

  async retrieveVector(key: string): Promise<number[] | null> {
    const redisKey = `${this.vectorKeyPrefix}${key}`;

    try {
      if (this.isConnected && this.redisClient) {
        const value = await this.redisClient.get(redisKey);
        if (value) {
          console.log(`[RedisGlobalMemory] Retrieved vector from Redis: ${redisKey}`);
          return JSON.parse(value);
        }
      }
    } catch (error) {
      console.error(`[RedisGlobalMemory] Failed to retrieve vector ${redisKey}:`, error);
    }

    return null;
  }

  /**
   * Health check and cleanup
   */

  async healthCheck(): Promise<boolean> {
    try {
      if (this.isConnected && this.redisClient) {
        await this.redisClient.ping();
        return true;
      }
    } catch (error) {
      console.error('[RedisGlobalMemory] Health check failed:', error);
      this.isConnected = false;
    }
    return false;
  }

  async disconnect(): Promise<void> {
    try {
      if (this.redisClient) {
        await this.redisClient.disconnect();
        this.isConnected = false;
        console.log('[RedisGlobalMemory] Disconnected from Redis');
      }
    } catch (error) {
      console.error('[RedisGlobalMemory] Failed to disconnect:', error);
    }
  }

  /**
   * Get connection status
   */
  isRedisConnected(): boolean {
    return this.isConnected;
  }

  /**
   * Get memory stats
   */
  async getStats(): Promise<{
    isConnected: boolean;
    sessionCount?: number;
    entityCount?: number;
    relationCount?: number;
  }> {
    const stats: any = {
      isConnected: this.isConnected,
    };

    try {
      if (this.isConnected && this.redisClient) {
        const sessionKeys = await this.redisClient.keys(`${this.sessionKeyPrefix}*`);
        const entityKeys = await this.redisClient.keys(`${this.entityKeyPrefix}*`);
        const relationKeys = await this.redisClient.keys(`${this.relationKeyPrefix}*`);

        stats.sessionCount = sessionKeys.length;
        stats.entityCount = entityKeys.length;
        stats.relationCount = relationKeys.length;
      }
    } catch (error) {
      console.error('[RedisGlobalMemory] Failed to get stats:', error);
    }

    return stats;
  }
}

// Global Redis instance
let redisGlobalMemoryInstance: RedisGlobalMemory | null = null;

export async function getRedisGlobalMemory(): Promise<RedisGlobalMemory> {
  if (!redisGlobalMemoryInstance) {
    redisGlobalMemoryInstance = new RedisGlobalMemory();
    await redisGlobalMemoryInstance.initialize();
  }
  return redisGlobalMemoryInstance;
}
