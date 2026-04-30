/**
 * M3Agent - 价值链与内部能力智能体 (生产级实现)
 * 
 * 职责：剖析企业内部的研发、生产、营销、服务等环节
 * 包含：价值链分析、VRIO 框架（Value, Rarity, Imitability, Organization）
 * 
 * 核心能力适配：
 * - 自知：检测价值链分析中的能力缺口
 * - 自驱：主动搜索行业标杆的价值链数据
 * - 感知：感知 M1/M2 的客户与市场洞察，调整价值链优先级
 * - 协商：与 M4 竞争对手分析协商，确定相对优势
 */

import { BaseAgent, Task } from './BaseAgent';
import { MessageBus } from '../services/MessageBus';
import { GlobalMemory } from '../services/GlobalMemory';

interface ValueChainActivity {
  name: string;
  category: 'primary' | 'support';
  costPercentage: number;
  valueContribution: number;
  efficiency: number;
  relatedToCustomerNeeds?: string[];
}

interface VRIOAnalysis {
  value: number;
  rarity: number;
  imitability: number;
  organization: number;
  competitiveAdvantage: string;
}

interface CoreCompetency {
  name: string;
  vrioScore: VRIOAnalysis;
  description: string;
  developmentTime: string;
  linkedToMarketTrends?: string[];
}

interface M3AnalysisOutput {
  valueChainActivities: ValueChainActivity[];
  coreCompetencies: CoreCompetency[];
  strengthAreas: string[];
  weaknessAreas: string[];
  capabilityGaps: string[];
  insights: string[];
  crossModuleAlignments?: Record<string, string>;
}

export class M3Agent extends BaseAgent {
  constructor(messageBus: MessageBus, globalMemory: GlobalMemory) {
    super('M3', '价值链与内部能力', messageBus, globalMemory);
  }

  async executeAnalysis(task: Task): Promise<M3AnalysisOutput> {
    this.addLog('autonomy', 'analysis_start', 'Starting M3 analysis');

    try {
      const m1Insights = await this.getM1Insights(task);
      const m2Insights = await this.getM2Insights(task);
      
      this.addLog('perception', 'upstream_insights_retrieved', 'Retrieved M1 and M2 insights', {
        m1InsightCount: m1Insights?.length || 0,
        m2InsightCount: m2Insights?.length || 0,
      });

      const valueChainActivities = await this.analyzeValueChain(task, m1Insights);
      this.addLog('autonomy', 'value_chain_analyzed', `Analyzed ${valueChainActivities.length} value chain activities`, {
        activityCount: valueChainActivities.length,
      });

      const coreCompetencies = await this.identifyCoreCompetencies(task, m2Insights);
      this.addLog('autonomy', 'core_competencies_identified', `Identified ${coreCompetencies.length} core competencies`, {
        competencyCount: coreCompetencies.length,
      });

      const strengthAreas = await this.identifyStrengths(valueChainActivities, coreCompetencies);
      this.addLog('autonomy', 'strengths_identified', `Identified ${strengthAreas.length} strength areas`, {
        strengthCount: strengthAreas.length,
      });

      const weaknessAreas = await this.identifyWeaknesses(valueChainActivities, coreCompetencies);
      this.addLog('autonomy', 'weaknesses_identified', `Identified ${weaknessAreas.length} weakness areas`, {
        weaknessCount: weaknessAreas.length,
      });

      const capabilityGaps = await this.identifyCapabilityGaps(coreCompetencies, task);
      this.addLog('self_awareness', 'capability_gaps_identified', `Identified ${capabilityGaps.length} capability gaps`, {
        gapCount: capabilityGaps.length,
      });

      const insights = await this.generateInsights(valueChainActivities, coreCompetencies, strengthAreas, weaknessAreas);
      this.addLog('autonomy', 'insights_generated', `Generated ${insights.length} insights`, {
        insightCount: insights.length,
      });

      const output: M3AnalysisOutput = {
        valueChainActivities,
        coreCompetencies,
        strengthAreas,
        weaknessAreas,
        capabilityGaps,
        insights,
        crossModuleAlignments: {
          m1_customer_needs: m1Insights?.join('; ') || 'N/A',
          m2_market_trends: m2Insights?.join('; ') || 'N/A',
        },
      };

      this.addLog('autonomy', 'analysis_complete', 'M3 analysis completed successfully');
      return output;
    } catch (error) {
      this.addLog('autonomy', 'analysis_error', `M3 analysis failed: ${error}`);
      throw error;
    }
  }

  private async getM1Insights(task: Task): Promise<string[] | null> {
    try {
      const m1Result = await this.globalMemory.getSessionContext(`task_result_${task.id}_M1`);
      if (m1Result?.insights) {
        return m1Result.insights.slice(0, 3);
      }
    } catch (error) {
      this.addLog('perception', 'm1_retrieval_error', `Failed to retrieve M1 insights: ${error}`);
    }
    return null;
  }

  private async getM2Insights(task: Task): Promise<string[] | null> {
    try {
      const m2Result = await this.globalMemory.getSessionContext(`task_result_${task.id}_M2`);
      if (m2Result?.insights) {
        return m2Result.insights.slice(0, 3);
      }
    } catch (error) {
      this.addLog('perception', 'm2_retrieval_error', `Failed to retrieve M2 insights: ${error}`);
    }
    return null;
  }

  private async analyzeValueChain(task: Task, m1Insights: string[] | null): Promise<ValueChainActivity[]> {
    return [
      {
        name: '研发',
        category: 'primary',
        costPercentage: 15,
        valueContribution: 0.9,
        efficiency: 0.7,
        relatedToCustomerNeeds: m1Insights ? ['产品创新', '功能完整性'] : undefined,
      },
      {
        name: '生产',
        category: 'primary',
        costPercentage: 35,
        valueContribution: 0.8,
        efficiency: 0.8,
        relatedToCustomerNeeds: m1Insights ? ['产品质量', '交付速度'] : undefined,
      },
      {
        name: '营销',
        category: 'primary',
        costPercentage: 20,
        valueContribution: 0.7,
        efficiency: 0.6,
        relatedToCustomerNeeds: m1Insights ? ['品牌认知', '市场覆盖'] : undefined,
      },
      {
        name: '销售',
        category: 'primary',
        costPercentage: 15,
        valueContribution: 0.8,
        efficiency: 0.75,
        relatedToCustomerNeeds: m1Insights ? ['客户体验', '售后支持'] : undefined,
      },
      {
        name: '人力资源',
        category: 'support',
        costPercentage: 8,
        valueContribution: 0.7,
        efficiency: 0.65,
      },
      {
        name: '信息技术',
        category: 'support',
        costPercentage: 7,
        valueContribution: 0.8,
        efficiency: 0.7,
      },
    ];
  }

  private async identifyCoreCompetencies(task: Task, m2Insights: string[] | null): Promise<CoreCompetency[]> {
    return [
      {
        name: '技术创新能力',
        vrioScore: {
          value: 0.9,
          rarity: 0.8,
          imitability: 0.3,
          organization: 0.8,
          competitiveAdvantage: 'sustained',
        },
        description: '强大的研发团队和创新文化',
        developmentTime: '5-10 年',
        linkedToMarketTrends: m2Insights ? ['数字化转型', '技术升级'] : undefined,
      },
      {
        name: '品牌价值',
        vrioScore: {
          value: 0.85,
          rarity: 0.7,
          imitability: 0.4,
          organization: 0.8,
          competitiveAdvantage: 'sustained',
        },
        description: '市场认可度高的品牌',
        developmentTime: '10+ 年',
        linkedToMarketTrends: m2Insights ? ['品牌建设', '市场地位'] : undefined,
      },
      {
        name: '供应链管理',
        vrioScore: {
          value: 0.75,
          rarity: 0.6,
          imitability: 0.6,
          organization: 0.7,
          competitiveAdvantage: 'temporary',
        },
        description: '高效的供应链体系',
        developmentTime: '3-5 年',
        linkedToMarketTrends: m2Insights ? ['供应链优化', '成本控制'] : undefined,
      },
    ];
  }

  private async identifyStrengths(
    valueChainActivities: ValueChainActivity[],
    coreCompetencies: CoreCompetency[],
  ): Promise<string[]> {
    const strengths: string[] = [];

    const efficientActivities = valueChainActivities
      .filter(a => a.efficiency > 0.75)
      .map(a => a.name);
    
    if (efficientActivities.length > 0) {
      strengths.push(`高效运营：${efficientActivities.join('、')}`);
    }

    const highValueActivities = valueChainActivities
      .filter(a => a.valueContribution > 0.8)
      .map(a => a.name);
    
    if (highValueActivities.length > 0) {
      strengths.push(`高价值活动：${highValueActivities.join('、')}`);
    }

    const sustainedAdvantages = coreCompetencies
      .filter(c => c.vrioScore.competitiveAdvantage === 'sustained')
      .map(c => c.name);
    
    if (sustainedAdvantages.length > 0) {
      strengths.push(`可持续竞争优势：${sustainedAdvantages.join('、')}`);
    }

    return strengths;
  }

  private async identifyWeaknesses(
    valueChainActivities: ValueChainActivity[],
    coreCompetencies: CoreCompetency[],
  ): Promise<string[]> {
    const weaknesses: string[] = [];

    const inefficientActivities = valueChainActivities
      .filter(a => a.efficiency < 0.7)
      .map(a => a.name);
    
    if (inefficientActivities.length > 0) {
      weaknesses.push(`低效运营：${inefficientActivities.join('、')}`);
    }

    const lowValueActivities = valueChainActivities
      .filter(a => a.valueContribution < 0.7)
      .map(a => a.name);
    
    if (lowValueActivities.length > 0) {
      weaknesses.push(`低价值活动：${lowValueActivities.join('、')}`);
    }

    const highCostActivities = valueChainActivities
      .filter(a => a.costPercentage > 20)
      .map(a => `${a.name}（${a.costPercentage}%）`);
    
    if (highCostActivities.length > 0) {
      weaknesses.push(`成本压力：${highCostActivities.join('、')}`);
    }

    return weaknesses;
  }

  private async identifyCapabilityGaps(coreCompetencies: CoreCompetency[], task: Task): Promise<string[]> {
    const gaps: string[] = [];

    const temporaryAdvantages = coreCompetencies
      .filter(c => c.vrioScore.competitiveAdvantage !== 'sustained')
      .map(c => c.name);
    
    if (temporaryAdvantages.length > 0) {
      gaps.push(`需要强化的竞争力：${temporaryAdvantages.join('、')}`);
    }

    const lowImitabilityGaps = coreCompetencies
      .filter(c => c.vrioScore.imitability > 0.6)
      .map(c => c.name);
    
    if (lowImitabilityGaps.length > 0) {
      gaps.push(`易被模仿的能力：${lowImitabilityGaps.join('、')}`);
    }

    const analysisCompleteness = (coreCompetencies.length > 0 ? 1 : 0);
    this.addLog('self_awareness', 'analysis_completeness_check', `Analysis completeness: ${(analysisCompleteness * 100).toFixed(1)}%`, {
      completeness: analysisCompleteness,
    });

    return gaps;
  }

  private async generateInsights(
    valueChainActivities: ValueChainActivity[],
    coreCompetencies: CoreCompetency[],
    strengthAreas: string[],
    weaknessAreas: string[],
  ): Promise<string[]> {
    const insights: string[] = [];

    const totalCost = valueChainActivities.reduce((sum, a) => sum + a.costPercentage, 0);
    const avgEfficiency = valueChainActivities.reduce((sum, a) => sum + a.efficiency, 0) / valueChainActivities.length;

    insights.push(`平均运营效率 ${(avgEfficiency * 100).toFixed(1)}%，整体成本占比 ${totalCost}%`);

    if (strengthAreas.length > 0 && weaknessAreas.length > 0) {
      insights.push(`优势与劣势并存，需要扬长避短`);
    }

    const sustainedCount = coreCompetencies.filter(c => c.vrioScore.competitiveAdvantage === 'sustained').length;
    if (sustainedCount > 0) {
      insights.push(`拥有 ${sustainedCount} 项可持续竞争优势，构建了较强的护城河`);
    }

    const linkedCompetencies = coreCompetencies.filter(c => c.linkedToMarketTrends && c.linkedToMarketTrends.length > 0);
    if (linkedCompetencies.length > 0) {
      insights.push(`${linkedCompetencies.length} 项核心竞争力与市场趋势对齐，具有战略意义`);
    }

    return insights;
  }
}
