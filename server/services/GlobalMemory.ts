/**
 * GlobalMemory - 多智能体系统的全局记忆系统
 * 
 * 由三层组成：短期记忆（Session）、中期记忆（知识图谱）、长期记忆（向量数据库）
 */

import { sessionMemory } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';

export interface Entity {
  entityId: string;
  entityType: string;
  name: string;
  description?: string;
  attributes?: Record<string, any>;
  weight: number;
}

export interface Relation {
  id?: number;
  sourceEntityId: string;
  targetEntityId: string;
  relationType: string;
  weight: number;
  confidence: number;
}

export interface GapReport {
  dimension: string;
  score: number;
  recommendation: string;
}

export class GlobalMemory {
  // 短期记忆（Session）- 使用内存存储作为缓存
  private sessionMemory: Map<string, any> = new Map();
  private db: any = null;

  // 中期记忆（知识图谱）- 实际应连接 Neo4j
  private entities: Map<string, Entity> = new Map();
  private relations: Map<string, Relation> = new Map();

  // 长期记忆（向量数据库）- 实际应连接 Milvus/Weaviate
  private vectorMemory: Map<string, any> = new Map();

  /**
   * 初始化数据库连接
   */
  async initDb(db: any): Promise<void> {
    this.db = db;
  }

  /**
   * 短期记忆操作
   */

  async setSessionContext(key: string, value: any): Promise<void> {
    // 先存储到内存缓存
    this.sessionMemory.set(key, value);
    
    // 如果数据库可用，也存储到数据库
    if (this.db) {
      try {
        const serializedValue = JSON.stringify(value);
        
        // 使用 upsert 操作
        await this.db
          .insert(sessionMemory)
          .values({
            sessionKey: key,
            value: serializedValue,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 小时后过期
          })
          .onDuplicateKeyUpdate({
            set: {
              value: serializedValue,
              updatedAt: new Date(),
            },
          });
      } catch (error) {
        console.warn(`[GlobalMemory] Failed to persist session context to DB: ${error}`);
        // 继续使用内存缓存
      }
    }
  }

  async getSessionContext(key: string): Promise<any> {
    // 先从内存缓存查询
    const cached = this.sessionMemory.get(key);
    if (cached !== undefined) {
      return cached;
    }
    
    // 如果缓存中没有，从数据库查询
    if (this.db) {
      try {
        
        const result = await this.db
          .select()
          .from(sessionMemory)
          .where(eq(sessionMemory.sessionKey, key))
          .limit(1);
        
        if (result && result.length > 0) {
          const value = JSON.parse(result[0].value);
          // 缓存到内存
          this.sessionMemory.set(key, value);
          return value;
        }
      } catch (error) {
        console.warn(`[GlobalMemory] Failed to retrieve session context from DB: ${error}`);
      }
    }
    
    return undefined;
  }

  async clearSessionContext(): Promise<void> {
    this.sessionMemory.clear();
    
    // 如果数据库可用，也清空数据库中的记录
    if (this.db) {
      try {
        await this.db.delete(sessionMemory);
      } catch (error) {
        console.warn(`[GlobalMemory] Failed to clear session context from DB: ${error}`);
      }
    }
  }

  /**
   * 中期记忆操作（知识图谱）
   */

  async addEntity(entity: Entity): Promise<void> {
    this.entities.set(entity.entityId, entity);
    console.log(`[GlobalMemory] Added entity: ${entity.entityId}`);
  }

  async addRelation(relation: Relation): Promise<void> {
    const relationKey = `${relation.sourceEntityId}_${relation.targetEntityId}_${relation.relationType}`;
    this.relations.set(relationKey, relation);
    console.log(`[GlobalMemory] Added relation: ${relationKey}`);
  }

  async queryEntities(query: string): Promise<Entity[]> {
    // 简单的文本匹配查询
    return Array.from(this.entities.values()).filter(entity =>
      entity.name.toLowerCase().includes(query.toLowerCase()) ||
      entity.description?.toLowerCase().includes(query.toLowerCase())
    );
  }

  async queryRelations(sourceEntityId: string, relationType?: string): Promise<Relation[]> {
    return Array.from(this.relations.values()).filter(relation =>
      relation.sourceEntityId === sourceEntityId &&
      (!relationType || relation.relationType === relationType)
    );
  }

  async getRelationPath(sourceId: string, targetId: string): Promise<Relation[]> {
    // 简单的 BFS 路径查询
    const visited = new Set<string>();
    const queue: Array<{ entityId: string; path: Relation[] }> = [
      { entityId: sourceId, path: [] },
    ];

    while (queue.length > 0) {
      const { entityId, path } = queue.shift()!;

      if (entityId === targetId) {
        return path;
      }

      if (visited.has(entityId)) {
        continue;
      }
      visited.add(entityId);

      const relations = await this.queryRelations(entityId);
      for (const relation of relations) {
        queue.push({
          entityId: relation.targetEntityId,
          path: [...path, relation],
        });
      }
    }

    return [];
  }

  /**
   * 长期记忆操作（向量数据库）
   */

  async storeVector(key: string, vector: number[]): Promise<void> {
    this.vectorMemory.set(key, vector);
  }

  async retrieveVector(key: string): Promise<number[] | null> {
    return this.vectorMemory.get(key) || null;
  }

  async searchSimilarVectors(queryVector: number[], topK: number = 5): Promise<string[]> {
    // 简单的余弦相似度计算
    const similarities: Array<{ key: string; score: number }> = [];

    const entries = Array.from(this.vectorMemory.entries());
    for (const [key, vector] of entries) {
      const score = this.cosineSimilarity(queryVector, vector as number[]);
      similarities.push({ key, score });
    }

    return similarities
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .map(item => item.key);
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    const denominator = Math.sqrt(normA) * Math.sqrt(normB);
    return denominator === 0 ? 0 : dotProduct / denominator;
  }

  /**
   * 存储分析结果
   */
  async storeAnalysisResult(result: any): Promise<void> {
    const key = `analysis_result_${Date.now()}_${Math.random()}`;
    await this.setSessionContext(key, result);
  }

  /**
   * 获取记忆统计信息
   */
  async getMemoryStats(): Promise<{
    sessionMemorySize: number;
    entitiesCount: number;
    relationsCount: number;
    vectorMemorySize: number;
  }> {
    return {
      sessionMemorySize: this.sessionMemory.size,
      entitiesCount: this.entities.size,
      relationsCount: this.relations.size,
      vectorMemorySize: this.vectorMemory.size,
    };
  }
}

/**
 * 全局单例实例
 */
let globalMemoryInstance: GlobalMemory | null = null;

export function getGlobalMemory(): GlobalMemory {
  if (!globalMemoryInstance) {
    globalMemoryInstance = new GlobalMemory();
  }
  return globalMemoryInstance;
}
