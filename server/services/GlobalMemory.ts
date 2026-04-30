/**
 * GlobalMemory - 多智能体系统的全局记忆系统
 * 
 * 由三层组成：短期记忆（Session）、中期记忆（知识图谱）、长期记忆（向量数据库）
 */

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
  // 短期记忆（Session）- 使用内存存储
  private sessionMemory: Map<string, any> = new Map();

  // 中期记忆（知识图谱）- 实际应连接 Neo4j
  private entities: Map<string, Entity> = new Map();
  private relations: Map<string, Relation> = new Map();

  // 长期记忆（向量数据库）- 实际应连接 Milvus/Weaviate
  private vectorMemory: Map<string, any> = new Map();

  /**
   * 短期记忆操作
   */

  async setSessionContext(key: string, value: any): Promise<void> {
    this.sessionMemory.set(key, value);
  }

  async getSessionContext(key: string): Promise<any> {
    return this.sessionMemory.get(key);
  }

  async clearSessionContext(): Promise<void> {
    this.sessionMemory.clear();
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

  async queryRelations(sourceId: string, targetId?: string): Promise<Relation[]> {
    const relations = Array.from(this.relations.values());
    
    if (targetId) {
      return relations.filter(r => r.sourceEntityId === sourceId && r.targetEntityId === targetId);
    }
    
    return relations.filter(r => r.sourceEntityId === sourceId);
  }

  async updateEntityWeight(entityId: string, newWeight: number): Promise<void> {
    const entity = this.entities.get(entityId);
    if (entity) {
      entity.weight = newWeight;
      console.log(`[GlobalMemory] Updated entity weight: ${entityId} -> ${newWeight}`);
    }
  }

  async updateRelationWeight(relationKey: string, newWeight: number): Promise<void> {
    const relation = this.relations.get(relationKey);
    if (relation) {
      relation.weight = newWeight;
      console.log(`[GlobalMemory] Updated relation weight: ${relationKey} -> ${newWeight}`);
    }
  }

  /**
   * 长期记忆操作（向量数据库）
   */

  async storeAnalysisResult(result: any): Promise<void> {
    const resultId = `result_${Date.now()}`;
    this.vectorMemory.set(resultId, result);
    console.log(`[GlobalMemory] Stored analysis result: ${resultId}`);
  }

  async retrieveSimilarResults(query: string, topK: number = 5): Promise<any[]> {
    // 简单的相似度检索（实际应使用向量相似度）
    const results = Array.from(this.vectorMemory.values());
    return results.slice(0, topK);
  }

  async forgetOldMemories(retentionDays: number): Promise<void> {
    // 实现遗忘机制
    const cutoffTime = Date.now() - retentionDays * 24 * 60 * 60 * 1000;
    
    const keysToDelete: string[] = [];
    this.vectorMemory.forEach((value, key) => {
      if (value.timestamp && value.timestamp < cutoffTime) {
        keysToDelete.push(key);
      }
    });
    
    keysToDelete.forEach(key => this.vectorMemory.delete(key));
    
    console.log(`[GlobalMemory] Forgot memories older than ${retentionDays} days`);
  }

  /**
   * 知识图谱统计
   */

  getKnowledgeGraphStats() {
    return {
      entityCount: this.entities.size,
      relationCount: this.relations.size,
      vectorMemorySize: this.vectorMemory.size,
    };
  }
}

// 全局 GlobalMemory 单例
let globalMemoryInstance: GlobalMemory | null = null;

export function getGlobalMemory(): GlobalMemory {
  if (!globalMemoryInstance) {
    globalMemoryInstance = new GlobalMemory();
  }
  return globalMemoryInstance;
}
