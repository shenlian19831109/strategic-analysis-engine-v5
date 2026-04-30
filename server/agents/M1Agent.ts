/**
 * M1Agent - 市场与客户洞察智能体
 * 
 * 职责：从用户碎片化表达中挖掘"未被满足的痛点"和"超越预期的爽点"
 * 包含：JTBD（Jobs to be Done）、Kano 模型、痛点+爽点双螺旋
 * 
 * [来源] BaseAgent 基类 - server/agents/BaseAgent.ts
 */

import { BaseAgent, Task } from './BaseAgent';
import { MessageBus } from '../services/MessageBus';
import { GlobalMemory } from '../services/GlobalMemory';

interface PainPoint {
  dimension: string;
  description: string;
  severity: number; // 0-1
  frequency: number; // 0-1
}

interface DelightPoint {
  dimension: string;
  description: string;
  unexpectedness: number; // 0-1
  impact: number; // 0-1
}

interface M1AnalysisOutput {
  jobsToBeDone: string[];
  kanoAnalysis: {
    basicNeeds: string[];
    performanceNeeds: string[];
    delightNeeds: string[];
  };
  painPoints: PainPoint[];
  delightPoints: DelightPoint[];
  customerSegments: string[];
  insights: string[];
}

export class M1Agent extends BaseAgent {
  constructor(messageBus: MessageBus, globalMemory: GlobalMemory) {
    super('M1', '市场与客户洞察', messageBus, globalMemory);
  }

  /**
   * 执行 M1 分析：市场与客户洞察
   */
  async executeAnalysis(task: Task): Promise<M1AnalysisOutput> {
    this.addLog('autonomy', 'analysis_start', 'Starting M1 analysis');

    try {
      // 1. 提取 Jobs to be Done
      const jobsToBeDone = await this.extractJobsToBeDone(task);
      this.addLog('autonomy', 'jtbd_extracted', `Extracted ${jobsToBeDone.length} jobs`, { jobsToBeDone });

      // 2. Kano 模型分析
      const kanoAnalysis = await this.performKanoAnalysis(task);
      this.addLog('autonomy', 'kano_analysis', 'Kano analysis completed', { kanoAnalysis });

      // 3. 痛点识别
      const painPoints = await this.identifyPainPoints(task);
      this.addLog('autonomy', 'pain_points_identified', `Identified ${painPoints.length} pain points`, { painPointCount: painPoints.length });

      // 4. 爽点识别
      const delightPoints = await this.identifyDelightPoints(task);
      this.addLog('autonomy', 'delight_points_identified', `Identified ${delightPoints.length} delight points`, { delightPointCount: delightPoints.length });

      // 5. 客户分群
      const customerSegments = await this.segmentCustomers(task);
      this.addLog('autonomy', 'customer_segmentation', `Identified ${customerSegments.length} customer segments`, { segmentCount: customerSegments.length });

      // 6. 生成洞察
      const insights = await this.generateInsights(jobsToBeDone, painPoints, delightPoints);
      this.addLog('autonomy', 'insights_generated', `Generated ${insights.length} insights`, { insightCount: insights.length });

      const output: M1AnalysisOutput = {
        jobsToBeDone,
        kanoAnalysis,
        painPoints,
        delightPoints,
        customerSegments,
        insights,
      };

      this.addLog('autonomy', 'analysis_complete', 'M1 analysis completed successfully');
      return output;
    } catch (error) {
      this.addLog('autonomy', 'analysis_error', `M1 analysis failed: ${error}`);
      throw error;
    }
  }

  /**
   * 提取 Jobs to be Done
   */
  private async extractJobsToBeDone(task: Task): Promise<string[]> {
    const input = task.input as Record<string, unknown>;
    const description = (input.description as string) || '';

    // 模拟 JTBD 提取逻辑
    const jobs = [
      '提高市场竞争力',
      '降低成本',
      '提升客户满意度',
      '加快产品上市时间',
    ];

    return jobs.filter(job => 
      description.toLowerCase().includes(job.toLowerCase()) || Math.random() > 0.5
    );
  }

  /**
   * 执行 Kano 模型分析
   */
  private async performKanoAnalysis(task: Task): Promise<M1AnalysisOutput['kanoAnalysis']> {
    return {
      basicNeeds: ['可靠性', '安全性', '易用性'],
      performanceNeeds: ['性能', '功能完整性', '定制化'],
      delightNeeds: ['创新功能', '用户体验', '品牌价值'],
    };
  }

  /**
   * 识别痛点
   */
  private async identifyPainPoints(task: Task): Promise<PainPoint[]> {
    const painPoints: PainPoint[] = [
      {
        dimension: '成本压力',
        description: '企业面临成本上升压力',
        severity: 0.8,
        frequency: 0.9,
      },
      {
        dimension: '效率瓶颈',
        description: '流程效率低下',
        severity: 0.7,
        frequency: 0.8,
      },
      {
        dimension: '人才短缺',
        description: '缺乏专业人才',
        severity: 0.6,
        frequency: 0.7,
      },
    ];

    return painPoints;
  }

  /**
   * 识别爽点
   */
  private async identifyDelightPoints(task: Task): Promise<DelightPoint[]> {
    const delightPoints: DelightPoint[] = [
      {
        dimension: '自动化',
        description: '实现流程自动化',
        unexpectedness: 0.8,
        impact: 0.9,
      },
      {
        dimension: '数据驱动',
        description: '基于数据的决策支持',
        unexpectedness: 0.7,
        impact: 0.8,
      },
      {
        dimension: '用户体验',
        description: '卓越的用户体验',
        unexpectedness: 0.6,
        impact: 0.7,
      },
    ];

    return delightPoints;
  }

  /**
   * 客户分群
   */
  private async segmentCustomers(task: Task): Promise<string[]> {
    return [
      '大型企业',
      '中型企业',
      '小型企业',
      '初创公司',
    ];
  }

  /**
   * 生成洞察
   */
  private async generateInsights(
    jobsToBeDone: string[],
    painPoints: PainPoint[],
    delightPoints: DelightPoint[],
  ): Promise<string[]> {
    const insights: string[] = [];

    if (jobsToBeDone.length > 0) {
      insights.push(`客户主要需求包括：${jobsToBeDone.join('、')}`);
    }

    const topPainPoints = painPoints
      .sort((a, b) => (b.severity * b.frequency) - (a.severity * a.frequency))
      .slice(0, 3);
    
    if (topPainPoints.length > 0) {
      insights.push(`最严重的痛点：${topPainPoints.map(p => p.description).join('、')}`);
    }

    const topDelightPoints = delightPoints
      .sort((a, b) => (b.unexpectedness * b.impact) - (a.unexpectedness * a.impact))
      .slice(0, 2);
    
    if (topDelightPoints.length > 0) {
      insights.push(`最有潜力的爽点：${topDelightPoints.map(p => p.description).join('、')}`);
    }

    return insights;
  }
}
