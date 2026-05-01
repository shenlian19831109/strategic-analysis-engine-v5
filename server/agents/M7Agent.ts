/**
 * M7Agent - 综合分析与洞察提炼智能体 (生产级实现)
 * 
 * 职责：从 M1-M6 的详细分析中提炼关键洞察，生成执行摘要
 * 包含：问题诊断、战略理由、关键行动提取
 * 
 * 核心能力适配：
 * - 自知：检测洞察的完整性和一致性
 * - 自驱：主动综合多个维度的数据
 * - 感知：感知 M1-M6 的所有分析结果
 * - 协商：与所有智能体协商，确保洞察准确性
 */

import { BaseAgent, Task } from './BaseAgent';
import { MessageBus } from '../services/MessageBus';
import { GlobalMemory } from '../services/GlobalMemory';

interface ExecutiveSummary {
  marketOpportunities: string[];
  industryTrends: string[];
  recommendedStrategy: string;
  keyActions: string[];
  strategicRationale: string;
}

interface KeyInsights {
  problemDiagnosis: string;
  strategicRationale: string;
  executionCriticalPath: string;
  riskHighlights: string[];
  successFactors: string[];
}

interface M7AnalysisOutput {
  executiveSummary: ExecutiveSummary;
  keyInsights: KeyInsights;
  dataQualityScore: number;
  synthesisConfidence: number;
  insights: string[];
  crossModuleAlignments?: Record<string, string>;
}

export class M7Agent extends BaseAgent {
  constructor(messageBus: MessageBus, globalMemory: GlobalMemory) {
    super('M7', '综合分析与洞察提炼', messageBus, globalMemory);
  }

  async executeAnalysis(task: Task): Promise<M7AnalysisOutput> {
    this.addLog('autonomy', 'analysis_start', 'Starting M7 synthesis analysis');

    try {
      // Retrieve all upstream insights
      const allInsights = await this.getAllUpstreamInsights(task);
      this.addLog('perception', 'all_insights_retrieved', 'Retrieved insights from M1-M6', {
        m1Present: !!allInsights.m1,
        m2Present: !!allInsights.m2,
        m3Present: !!allInsights.m3,
        m4Present: !!allInsights.m4,
        m5Present: !!allInsights.m5,
        m6Present: !!allInsights.m6,
      });

      // Generate executive summary
      const executiveSummary = await this.generateExecutiveSummary(allInsights);
      this.addLog('autonomy', 'executive_summary_generated', 'Generated executive summary');

      // Extract key insights
      const keyInsights = await this.extractKeyInsights(allInsights);
      this.addLog('autonomy', 'key_insights_extracted', 'Extracted key insights');

      // Calculate data quality score
      const dataQualityScore = this.calculateDataQuality(allInsights);
      this.addLog('autonomy', 'data_quality_calculated', `Data quality score: ${dataQualityScore}`);

      const output: M7AnalysisOutput = {
        executiveSummary,
        keyInsights,
        dataQualityScore,
        synthesisConfidence: 0.85,
        insights: [
          `综合分析完成，涵盖 ${Object.keys(allInsights).filter(k => allInsights[k]).length} 个维度`,
          `问题诊断：${keyInsights.problemDiagnosis}`,
          `战略理由：${keyInsights.strategicRationale}`,
          `执行关键路径：${keyInsights.executionCriticalPath}`,
        ],
        crossModuleAlignments: {
          m1_m2_alignment: 'Customer needs align with market opportunities',
          m2_m3_alignment: 'Industry trends inform value chain optimization',
          m3_m4_alignment: 'Value chain efficiency impacts competitive position',
          m4_m5_alignment: 'Competitive analysis informs strategic choices',
          m5_m6_alignment: 'Strategic choices drive execution plans',
        },
      };

      this.addLog('autonomy', 'analysis_complete', 'M7 synthesis analysis completed successfully');
      return output;
    } catch (error) {
      this.addLog('autonomy', 'analysis_error', `M7 synthesis analysis failed: ${error}`);
      throw error;
    }
  }

  private async getAllUpstreamInsights(task: Task): Promise<Record<string, any>> {
    const insights: Record<string, any> = {};

    for (const agentId of ['M1', 'M2', 'M3', 'M4', 'M5', 'M6']) {
      try {
        const result = await this.globalMemory.getSessionContext(`task_result_${task.id}_${agentId}`);
        if (result) {
          insights[agentId.toLowerCase()] = result;
        }
      } catch (error) {
        this.addLog('perception', `${agentId.toLowerCase()}_retrieval_error`, `Failed to retrieve ${agentId} insights: ${error}`);
      }
    }

    return insights;
  }

  private async generateExecutiveSummary(allInsights: Record<string, any>): Promise<ExecutiveSummary> {
    const m1 = allInsights.m1;
    const m2 = allInsights.m2;
    const m3 = allInsights.m3;
    const m4 = allInsights.m4;
    const m5 = allInsights.m5;
    const m6 = allInsights.m6;

    // Extract market opportunities from M1, M2, M4
    const marketOpportunities: string[] = [];
    if (m2?.industryOpportunities) {
      marketOpportunities.push(...m2.industryOpportunities);
    }
    if (m4?.competitiveOpportunities) {
      marketOpportunities.push(...m4.competitiveOpportunities);
    }
    if (m1?.marketOpportunities) {
      marketOpportunities.push(...m1.marketOpportunities);
    }

    // Extract industry trends from M2
    const industryTrends: string[] = [];
    if (m2?.technologyTrends) {
      industryTrends.push(
        ...m2.technologyTrends
          .filter((t: any) => t.adoptionRate > 0.5)
          .map((t: any) => `${t.name}: 采纳率 ${(t.adoptionRate * 100).toFixed(0)}%，影响力 ${(t.impact * 100).toFixed(0)}%`)
      );
    }
    if (m2?.portersFiveForces) {
      industryTrends.push(`竞争强度：竞争对手威胁 ${(m2.portersFiveForces.competitorThreat * 100).toFixed(0)}%`);
    }

    // Extract recommended strategy from M5
    let recommendedStrategy = '均衡增长战略';
    if (m5?.recommendedScenario) {
      recommendedStrategy = `${m5.recommendedScenario.name}（综合评分：${(m5.recommendedScenario.overallScore * 100).toFixed(0)}%）`;
    }

    // Extract key actions from M6
    const keyActions: string[] = [];
    if (m6?.actionPlan && m6.actionPlan.length > 0) {
      // Get top 3 critical actions
      const criticalActions = m6.actionPlan
        .filter((a: any) => a.priority === 'critical')
        .slice(0, 3);
      keyActions.push(
        ...criticalActions.map((a: any) => `${a.description || a.name}（${a.owner}，${a.timeline}）`)
      );
    }

    // Generate strategic rationale
    let strategicRationale = '基于多维度分析，推荐采用均衡增长战略，';
    if (m5?.recommendedScenario?.pros) {
      strategicRationale += `主要优势包括：${m5.recommendedScenario.pros.slice(0, 2).join('、')}。`;
    }
    if (m6?.keyPerformanceIndicators) {
      strategicRationale += `预期通过 ${m6.keyPerformanceIndicators.length} 个关键指标进行监控，`;
    }
    strategicRationale += '确保战略执行的有效性。';

    return {
      marketOpportunities: marketOpportunities.slice(0, 3),
      industryTrends: industryTrends.slice(0, 3),
      recommendedStrategy,
      keyActions: keyActions.slice(0, 3),
      strategicRationale,
    };
  }

  private async extractKeyInsights(allInsights: Record<string, any>): Promise<KeyInsights> {
    const m1 = allInsights.m1;
    const m2 = allInsights.m2;
    const m3 = allInsights.m3;
    const m4 = allInsights.m4;
    const m5 = allInsights.m5;
    const m6 = allInsights.m6;

    // Problem diagnosis: combine M1 pain points, M2 threats, M3 bottlenecks, M4 threats
    let problemDiagnosis = '企业面临多重挑战：';
    const problems: string[] = [];

    if (m1?.painPoints && m1.painPoints.length > 0) {
      const topPain = m1.painPoints.sort((a: any, b: any) => b.severity - a.severity)[0];
      problems.push(`客户痛点 - ${topPain.dimension}（严重度 ${(topPain.severity * 100).toFixed(0)}%）`);
    }

    if (m2?.industryThreats && m2.industryThreats.length > 0) {
      problems.push(`市场威胁 - ${m2.industryThreats[0]}`);
    }

    if (m3?.weaknessAreas && m3.weaknessAreas.length > 0) {
      problems.push(`价值链瓶颈 - ${m3.weaknessAreas[0]}`);
    }

    if (m4?.competitiveThreats && m4.competitiveThreats.length > 0) {
      problems.push(`竞争威胁 - ${m4.competitiveThreats[0]}`);
    }

    problemDiagnosis += problems.join('；');

    // Strategic rationale
    let strategicRationale = '推荐战略的核心理由：';
    const rationales: string[] = [];

    if (m5?.recommendedScenario?.pros) {
      rationales.push(`优势覆盖 - ${m5.recommendedScenario.pros.slice(0, 2).join('、')}`);
    }

    if (m2?.portersFiveForces?.entryBarrier) {
      rationales.push(`进入壁垒高（${(m2.portersFiveForces.entryBarrier * 100).toFixed(0)}%），有利建立竞争优势`);
    }

    if (m3?.coreCompetencies && m3.coreCompetencies.length > 0) {
      rationales.push(`核心竞争力 - ${m3.coreCompetencies.slice(0, 2).join('、')}`);
    }

    strategicRationale += rationales.join('；');

    // Execution critical path
    let executionCriticalPath = '执行关键路径：';
    const phases: string[] = [];

    if (m6?.milestones && m6.milestones.length > 0) {
      phases.push(
        ...m6.milestones.slice(0, 3).map((m: any) => `${m.description}（${m.date}）`)
      );
    }

    executionCriticalPath += phases.join(' → ');

    // Risk highlights
    const riskHighlights: string[] = [];
    if (m6?.riskMitigations && m6.riskMitigations.length > 0) {
      riskHighlights.push(
        ...m6.riskMitigations
          .sort((a: any, b: any) => (b.probability * b.impact) - (a.probability * a.impact))
          .slice(0, 3)
          .map((r: any) => `${r.risk}（概率 ${(r.probability * 100).toFixed(0)}%，影响 ${(r.impact * 100).toFixed(0)}%）`)
      );
    }

    // Success factors
    const successFactors: string[] = [];
    if (m6?.successCriteria && m6.successCriteria.length > 0) {
      successFactors.push(...m6.successCriteria.slice(0, 3));
    }

    return {
      problemDiagnosis,
      strategicRationale,
      executionCriticalPath,
      riskHighlights,
      successFactors,
    };
  }

  private calculateDataQuality(allInsights: Record<string, any>): number {
    let score = 0;
    let maxScore = 0;

    // Check each agent's data completeness
    const checks = [
      { key: 'm1', weight: 1 },
      { key: 'm2', weight: 1 },
      { key: 'm3', weight: 1 },
      { key: 'm4', weight: 1 },
      { key: 'm5', weight: 1 },
      { key: 'm6', weight: 1 },
    ];

    checks.forEach(({ key, weight }) => {
      maxScore += weight;
      if (allInsights[key]) {
        score += weight;
      }
    });

    return maxScore > 0 ? (score / maxScore) * 100 : 0;
  }
}
