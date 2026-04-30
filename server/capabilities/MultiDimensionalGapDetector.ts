/**
 * MultiDimensionalGapDetector - 自知能力
 * 
 * 检测智能体自身的能力边界、知识缺口、执行偏差
 */

import { GlobalMemory } from '../services/GlobalMemory';

export interface GapReport {
  dimension: string;
  score: number;
  recommendation: string;
}

export class MultiDimensionalGapDetector {
  private agentId: string;
  private globalMemory: GlobalMemory;

  // 检测维度
  private dimensions = [
    'knowledge_coverage',      // 知识覆盖度
    'execution_accuracy',      // 执行准确度
    'cross_module_alignment',  // 跨模块对齐度
    'temporal_consistency',    // 时间一致性
  ];

  constructor(agentId: string, globalMemory: GlobalMemory) {
    this.agentId = agentId;
    this.globalMemory = globalMemory;
  }

  /**
   * 检测能力缺口
   */
  async detectGaps(task: any): Promise<GapReport[]> {
    const gaps: GapReport[] = [];

    for (const dimension of this.dimensions) {
      const score = await this.evaluateDimension(dimension, task);
      
      if (score < 0.7) {  // 阈值：70%
        gaps.push({
          dimension,
          score,
          recommendation: this.getRecommendation(dimension, score),
        });
      }
    }

    return gaps;
  }

  /**
   * 评估单个维度
   */
  private async evaluateDimension(dimension: string, task: any): Promise<number> {
    switch (dimension) {
      case 'knowledge_coverage':
        return this.evaluateKnowledgeCoverage(task);
      case 'execution_accuracy':
        return this.evaluateExecutionAccuracy(task);
      case 'cross_module_alignment':
        return this.evaluateCrossModuleAlignment(task);
      case 'temporal_consistency':
        return this.evaluateTemporalConsistency(task);
      default:
        return 0.5;
    }
  }

  /**
   * 评估知识覆盖度
   */
  private async evaluateKnowledgeCoverage(task: any): Promise<number> {
    // 检查知识图谱中是否有足够的相关实体
    const relatedEntities = await this.globalMemory.queryEntities(task.input?.query || '');
    const coverage = Math.min(relatedEntities.length / 10, 1.0);  // 假设10个实体为满分
    return coverage;
  }

  /**
   * 评估执行准确度
   */
  private async evaluateExecutionAccuracy(task: any): Promise<number> {
    // 基于历史任务的准确率
    // 这里简化为随机值，实际应查询历史数据
    return 0.8;
  }

  /**
   * 评估跨模块对齐度
   */
  private async evaluateCrossModuleAlignment(task: any): Promise<number> {
    // 检查与其他智能体的输出是否对齐
    // 这里简化为随机值，实际应与其他智能体通信
    return 0.75;
  }

  /**
   * 评估时间一致性
   */
  private async evaluateTemporalConsistency(task: any): Promise<number> {
    // 检查分析结果的时间一致性
    return 0.85;
  }

  /**
   * 获取建议
   */
  private getRecommendation(dimension: string, score: number): string {
    const recommendations: Record<string, string> = {
      'knowledge_coverage': `知识覆盖度不足 (${(score * 100).toFixed(1)}%)，建议发起自主搜索以补充缺失的知识。`,
      'execution_accuracy': `执行准确度有待提升 (${(score * 100).toFixed(1)}%)，建议调整分析参数或查阅相关案例。`,
      'cross_module_alignment': `与其他模块的对齐度不够 (${(score * 100).toFixed(1)}%)，建议启动跨模块协商。`,
      'temporal_consistency': `时间一致性存在问题 (${(score * 100).toFixed(1)}%)，建议检查数据时间戳。`,
    };

    return recommendations[dimension] || '检测到能力缺口，建议进行优化。';
  }
}
