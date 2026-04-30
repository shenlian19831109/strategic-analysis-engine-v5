/**
 * MultiDimensionalAwareness - 感知能力
 * 
 * 感知其他智能体的状态、输出、冲突信号
 * 五维评分机制：信息完整性、逻辑一致性、时效性、可信度、相关性
 */

import { MessageBus } from '../services/MessageBus';
import { GlobalMemory } from '../services/GlobalMemory';

export interface CrossModuleInsight {
  sourceAgent: string;
  dimension: string;
  score: number;
  insight: string;
}

export class MultiDimensionalAwareness {
  private agentId: string;
  private messageBus: MessageBus;
  private globalMemory: GlobalMemory;

  // 五维评分维度
  private dimensions = [
    'information_completeness',   // 信息完整性
    'logical_consistency',        // 逻辑一致性
    'timeliness',                 // 时效性
    'trustworthiness',            // 可信度
    'relevance',                  // 相关性
  ];

  constructor(agentId: string, messageBus: MessageBus, globalMemory: GlobalMemory) {
    this.agentId = agentId;
    this.messageBus = messageBus;
    this.globalMemory = globalMemory;
  }

  /**
   * 感知跨模块信息
   */
  async perceive(task: any): Promise<CrossModuleInsight[]> {
    const insights: CrossModuleInsight[] = [];

    // 获取其他智能体的输出
    const otherAgentOutputs = await this.getOtherAgentOutputs(task);

    for (const [sourceAgent, output] of Object.entries(otherAgentOutputs)) {
      for (const dimension of this.dimensions) {
        const score = await this.evaluateDimension(dimension, output as any);
        
        if (score > 0.6) {  // 只记录高于阈值的洞察
          insights.push({
            sourceAgent,
            dimension,
            score,
            insight: this.generateInsight(sourceAgent, dimension, score),
          });
        }
      }
    }

    return insights;
  }

  /**
   * 获取其他智能体的输出
   */
  private async getOtherAgentOutputs(task: any): Promise<Record<string, any>> {
    const outputs: Record<string, any> = {};

    // 从全局记忆中获取其他智能体的结果
    const agentIds = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'];
    
    for (const agentId of agentIds) {
      if (agentId !== this.agentId) {
        const result = await this.globalMemory.getSessionContext(`task_result_${task.id}_${agentId}`);
        if (result) {
          outputs[agentId] = result;
        }
      }
    }

    return outputs;
  }

  /**
   * 评估单个维度
   */
  private async evaluateDimension(dimension: string, output: any): Promise<number> {
    switch (dimension) {
      case 'information_completeness':
        return this.evaluateInformationCompleteness(output);
      case 'logical_consistency':
        return this.evaluateLogicalConsistency(output);
      case 'timeliness':
        return this.evaluateTimeliness(output);
      case 'trustworthiness':
        return this.evaluateTrustworthiness(output);
      case 'relevance':
        return this.evaluateRelevance(output);
      default:
        return 0.5;
    }
  }

  /**
   * 评估信息完整性
   */
  private evaluateInformationCompleteness(output: any): number {
    // 检查输出是否包含必要的字段
    const requiredFields = ['analysis', 'conclusion', 'confidence'];
    const presentFields = requiredFields.filter(field => field in output).length;
    return presentFields / requiredFields.length;
  }

  /**
   * 评估逻辑一致性
   */
  private evaluateLogicalConsistency(output: any): number {
    // 简化的逻辑一致性检查
    // 实际应进行更复杂的逻辑验证
    return 0.8;
  }

  /**
   * 评估时效性
   */
  private evaluateTimeliness(output: any): number {
    if (!output.timestamp) return 0.5;
    
    const age = Date.now() - new Date(output.timestamp).getTime();
    const maxAge = 24 * 60 * 60 * 1000;  // 24小时
    
    return Math.max(0, 1 - age / maxAge);
  }

  /**
   * 评估可信度
   */
  private evaluateTrustworthiness(output: any): number {
    // 基于历史准确率的信任评分
    // 这里简化为固定值，实际应查询历史数据
    return output.confidence || 0.75;
  }

  /**
   * 评估相关性
   */
  private evaluateRelevance(output: any): number {
    // 检查输出与当前任务的相关性
    // 这里简化为固定值，实际应进行语义相似度计算
    return 0.7;
  }

  /**
   * 生成洞察
   */
  private generateInsight(sourceAgent: string, dimension: string, score: number): string {
    const insights: Record<string, string> = {
      'information_completeness': `${sourceAgent} 的信息完整性评分为 ${(score * 100).toFixed(1)}%`,
      'logical_consistency': `${sourceAgent} 的逻辑一致性评分为 ${(score * 100).toFixed(1)}%`,
      'timeliness': `${sourceAgent} 的信息时效性评分为 ${(score * 100).toFixed(1)}%`,
      'trustworthiness': `${sourceAgent} 的可信度评分为 ${(score * 100).toFixed(1)}%`,
      'relevance': `${sourceAgent} 的相关性评分为 ${(score * 100).toFixed(1)}%`,
    };

    return insights[dimension] || '检测到跨模块洞察';
  }

  /**
   * 检测冲突
   */
  async detectConflict(output1: any, output2: any): Promise<boolean> {
    // 简化的冲突检测
    // 实际应进行更复杂的冲突分析
    const conclusion1 = output1.conclusion || '';
    const conclusion2 = output2.conclusion || '';

    return conclusion1 !== conclusion2;
  }
}
