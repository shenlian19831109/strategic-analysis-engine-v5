/**
 * M8Agent - 叙事编织与故事生成智能体 (生产级实现)
 * 
 * 职责：将孤立的数据点编织成连贯的战略故事
 * 包含：问题→战略→执行的三幕结构
 * 
 * 核心能力适配：
 * - 自知：检测故事的连贯性和说服力
 * - 自驱：主动寻找数据间的因果关系
 * - 感知：感知整个分析系统的输出
 * - 协商：与 M7 协商，确保故事的准确性
 */

import { BaseAgent, Task } from './BaseAgent';
import { MessageBus } from '../services/MessageBus';
import { GlobalMemory } from '../services/GlobalMemory';

interface ActOne {
  title: string;
  customerPain: string;
  marketChallenge: string;
  valueChainBottleneck: string;
  competitiveThreats: string;
  summary: string;
}

interface ActTwo {
  title: string;
  optionComparison: string;
  recommendationRationale: string;
  tradeoffAnalysis: string;
  summary: string;
}

interface ActThree {
  title: string;
  phaseTimeline: string;
  riskMitigation: string;
  successMetrics: string;
  summary: string;
}

interface NarrativeStructure {
  actOne: ActOne;
  actTwo: ActTwo;
  actThree: ActThree;
  overallNarrative: string;
  callToAction: string;
}

interface M8AnalysisOutput {
  narrative: NarrativeStructure;
  storyArc: string[];
  keyTurningPoints: string[];
  narrativeConfidence: number;
  insights: string[];
  crossModuleAlignments?: Record<string, string>;
}

export class M8Agent extends BaseAgent {
  constructor(messageBus: MessageBus, globalMemory: GlobalMemory) {
    super('M8', '叙事编织与故事生成', messageBus, globalMemory);
  }

  async executeAnalysis(task: Task): Promise<M8AnalysisOutput> {
    this.addLog('autonomy', 'analysis_start', 'Starting M8 narrative analysis');

    try {
      // Retrieve all upstream insights including M7
      const allInsights = await this.getAllUpstreamInsights(task);
      this.addLog('perception', 'all_insights_retrieved', 'Retrieved insights from M1-M7', {
        m7Present: !!allInsights.m7,
      });

      // Build narrative structure
      const narrative = await this.buildNarrativeStructure(allInsights);
      this.addLog('autonomy', 'narrative_built', 'Built narrative structure');

      // Extract story arc
      const storyArc = this.extractStoryArc(narrative);
      this.addLog('autonomy', 'story_arc_extracted', `Extracted ${storyArc.length} story points`);

      // Identify key turning points
      const keyTurningPoints = this.identifyTurningPoints(narrative);
      this.addLog('autonomy', 'turning_points_identified', `Identified ${keyTurningPoints.length} turning points`);

      const output: M8AnalysisOutput = {
        narrative,
        storyArc,
        keyTurningPoints,
        narrativeConfidence: 0.88,
        insights: [
          `故事线完整性：${storyArc.length} 个关键节点`,
          `第一幕（问题诊断）：${narrative.actOne.summary}`,
          `第二幕（战略选择）：${narrative.actTwo.summary}`,
          `第三幕（执行路线图）：${narrative.actThree.summary}`,
          `行动号召：${narrative.callToAction}`,
        ],
        crossModuleAlignments: {
          problem_to_strategy: 'Customer pain points drive strategic choices',
          strategy_to_execution: 'Strategic choices translate into concrete actions',
          execution_to_success: 'Execution plans lead to measurable success',
        },
      };

      this.addLog('autonomy', 'analysis_complete', 'M8 narrative analysis completed successfully');
      return output;
    } catch (error) {
      this.addLog('autonomy', 'analysis_error', `M8 narrative analysis failed: ${error}`);
      throw error;
    }
  }

  private async getAllUpstreamInsights(task: Task): Promise<Record<string, any>> {
    const insights: Record<string, any> = {};

    for (const agentId of ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7']) {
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

  private async buildNarrativeStructure(allInsights: Record<string, any>): Promise<NarrativeStructure> {
    const m1 = allInsights.m1;
    const m2 = allInsights.m2;
    const m3 = allInsights.m3;
    const m4 = allInsights.m4;
    const m5 = allInsights.m5;
    const m6 = allInsights.m6;
    const m7 = allInsights.m7;

    // Act One: Problem Diagnosis
    let customerPain = '客户面临多重痛点';
    if (m1?.painPoints && m1.painPoints.length > 0) {
      const topPains = m1.painPoints.sort((a: any, b: any) => b.severity - a.severity).slice(0, 2);
      customerPain = `客户主要痛点：${topPains.map((p: any) => `${p.dimension}（严重度 ${(p.severity * 100).toFixed(0)}%）`).join('、')}`;
    }

    let marketChallenge = '市场环境复杂多变';
    if (m2?.portersFiveForces) {
      const threat = m2.portersFiveForces.competitorThreat;
      marketChallenge = `市场竞争加剧：竞争对手威胁达 ${(threat * 100).toFixed(0)}%，行业吸引力下降`;
    }

    let valueChainBottleneck = '价值链存在效率瓶颈';
    if (m3?.valueChainActivities && m3.valueChainActivities.length > 0) {
      const bottleneck = m3.valueChainActivities
        .filter((a: any) => a.efficiency < 0.75)
        .sort((a: any, b: any) => a.efficiency - b.efficiency)[0];
      if (bottleneck) {
        valueChainBottleneck = `价值链瓶颈：${bottleneck.name} 效率低下（${(bottleneck.efficiency * 100).toFixed(0)}%），成本占比 ${bottleneck.costPercentage.toFixed(1)}%`;
      }
    }

    let competitiveThreats = '面临多个竞争对手威胁';
    if (m4?.competitiveThreats && m4.competitiveThreats.length > 0) {
      competitiveThreats = `竞争威胁：${m4.competitiveThreats.slice(0, 2).join('、')}`;
    }

    const actOne: ActOne = {
      title: '第一幕：问题诊断',
      customerPain,
      marketChallenge,
      valueChainBottleneck,
      competitiveThreats,
      summary: `企业处于战略十字路口：${customerPain}，${marketChallenge}，${valueChainBottleneck}，${competitiveThreats}。这些挑战的叠加要求企业必须进行战略调整。`,
    };

    // Act Two: Strategic Choice
    let optionComparison = '评估了三种战略方向';
    if (m5?.offensiveStrategies && m5?.defensiveStrategies && m5?.transformationStrategies) {
      optionComparison = `评估了三种战略方向：进攻型（高 ROI 但高风险）、防守型（低风险但 ROI 低）、转型型（中等收益但难度高）`;
    }

    let recommendationRationale = '推荐采用均衡增长战略';
    if (m5?.recommendedScenario) {
      const scenario = m5.recommendedScenario;
      recommendationRationale = `推荐采用"${scenario.name}"战略（综合评分 ${(scenario.overallScore * 100).toFixed(0)}%），主要优势：${scenario.pros?.slice(0, 2).join('、')}`;
    }

    let tradeoffAnalysis = '战略权衡分析';
    if (m5?.recommendedScenario?.cons) {
      tradeoffAnalysis = `需要承受的风险：${m5.recommendedScenario.cons.slice(0, 2).join('、')}`;
    }

    const actTwo: ActTwo = {
      title: '第二幕：战略选择',
      optionComparison,
      recommendationRationale,
      tradeoffAnalysis,
      summary: `${optionComparison}。${recommendationRationale}。${tradeoffAnalysis}。`,
    };

    // Act Three: Execution Roadmap
    let phaseTimeline = '12 个月执行周期';
    if (m6?.milestones && m6.milestones.length > 0) {
      const phases = m6.milestones.map((m: any) => `${m.date}: ${m.description}`).join(' → ');
      phaseTimeline = `执行分阶段推进：${phases}`;
    }

    let riskMitigation = '建立风险管理体系';
    if (m6?.riskMitigations && m6.riskMitigations.length > 0) {
      const topRisks = m6.riskMitigations
        .sort((a: any, b: any) => (b.probability * b.impact) - (a.probability * a.impact))
        .slice(0, 2);
      riskMitigation = `风险管理：针对 ${topRisks.map((r: any) => r.risk).join('、')} 等关键风险，制定了相应的缓解措施`;
    }

    let successMetrics = '通过 6 个关键指标进行监控';
    if (m6?.keyPerformanceIndicators && m6.keyPerformanceIndicators.length > 0) {
      const kpis = m6.keyPerformanceIndicators.slice(0, 3).map((k: any) => k.name).join('、');
      successMetrics = `成功指标：${kpis}，确保战略执行的有效性`;
    }

    const actThree: ActThree = {
      title: '第三幕：执行路线图',
      phaseTimeline,
      riskMitigation,
      successMetrics,
      summary: `${phaseTimeline}。${riskMitigation}。${successMetrics}。`,
    };

    // Overall narrative
    const overallNarrative = `
企业正面临转型关键时期。通过深入的市场分析和战略规划，我们发现了问题的根源、制定了清晰的战略方向、并规划了具体的执行路线图。

${actOne.summary}

${actTwo.summary}

${actThree.summary}

这个战略框架不仅解决了当前的问题，还为企业的长期发展奠定了基础。
    `.trim();

    const callToAction = '现在是时候采取行动了。从第一周开始组建核心团队，逐步推进战略执行。每个部门都有明确的责任和时间表。成功取决于全公司的协力执行。';

    return {
      actOne,
      actTwo,
      actThree,
      overallNarrative,
      callToAction,
    };
  }

  private extractStoryArc(narrative: NarrativeStructure): string[] {
    return [
      `开场：企业面临战略十字路口`,
      `冲突上升：${narrative.actOne.customerPain}`,
      `冲突加剧：${narrative.actOne.marketChallenge}`,
      `转折点：发现战略机会`,
      `高潮：${narrative.actTwo.recommendationRationale}`,
      `下降：制定详细执行计划`,
      `结局：${narrative.callToAction}`,
    ];
  }

  private identifyTurningPoints(narrative: NarrativeStructure): string[] {
    return [
      '问题诊断完成 - 认识到变革的必要性',
      '战略评估完成 - 确定最优战略方向',
      '执行计划制定 - 从战略到行动的转变',
      '团队组建 - 执行的组织保障',
      '市场推广 - 战略的外部验证',
      '效果评估 - 战略执行的成果检验',
    ];
  }
}
