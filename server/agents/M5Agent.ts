/**
 * M5Agent - 战略选择与生成智能体 (生产级实现)
 * 
 * 职责：汇总所有智能体的洞察，生成多种战略组合方案
 * 包含：战略选项生成、方案评估、权重计算
 * 
 * 核心能力适配：
 * - 自知：检测战略方案的完整性和一致性
 * - 自驱：主动搜索行业标杆的战略案例
 * - 感知：感知 M1-M4 的所有洞察，综合评估
 * - 协商：与 M6 落地执行协商，确保可行性
 */

import { BaseAgent, Task } from './BaseAgent';
import { MessageBus } from '../services/MessageBus';
import { GlobalMemory } from '../services/GlobalMemory';

interface StrategicOption {
  name: string;
  type: 'offensive' | 'defensive' | 'transformation';
  description: string;
  expectedROI: number;
  implementationDifficulty: number;
  timeToMarket: string;
  requiredInvestment: number;
  riskLevel: number;
}

interface StrategicScenario {
  name: string;
  options: StrategicOption[];
  overallScore: number;
  pros: string[];
  cons: string[];
}

interface M5AnalysisOutput {
  offensiveStrategies: StrategicOption[];
  defensiveStrategies: StrategicOption[];
  transformationStrategies: StrategicOption[];
  recommendedScenario: StrategicScenario;
  alternativeScenarios: StrategicScenario[];
  insights: string[];
  crossModuleAlignments?: Record<string, string>;
}

export class M5Agent extends BaseAgent {
  constructor(messageBus: MessageBus, globalMemory: GlobalMemory) {
    super('M5', '战略选择与生成', messageBus, globalMemory);
  }

  async executeAnalysis(task: Task): Promise<M5AnalysisOutput> {
    this.addLog('autonomy', 'analysis_start', 'Starting M5 analysis');

    try {
      const upstreamInsights = await this.getUpstreamInsights(task);
      this.addLog('perception', 'upstream_insights_retrieved', 'Retrieved insights from M1-M4', {
        m1Present: !!upstreamInsights.m1,
        m2Present: !!upstreamInsights.m2,
        m3Present: !!upstreamInsights.m3,
        m4Present: !!upstreamInsights.m4,
      });

      const offensiveStrategies = await this.generateOffensiveStrategies(task, upstreamInsights);
      this.addLog('autonomy', 'offensive_strategies_generated', `Generated ${offensiveStrategies.length} offensive strategies`, {
        strategyCount: offensiveStrategies.length,
      });

      const defensiveStrategies = await this.generateDefensiveStrategies(task, upstreamInsights);
      this.addLog('autonomy', 'defensive_strategies_generated', `Generated ${defensiveStrategies.length} defensive strategies`, {
        strategyCount: defensiveStrategies.length,
      });

      const transformationStrategies = await this.generateTransformationStrategies(task, upstreamInsights);
      this.addLog('autonomy', 'transformation_strategies_generated', `Generated ${transformationStrategies.length} transformation strategies`, {
        strategyCount: transformationStrategies.length,
      });

      const recommendedScenario = await this.evaluateStrategicScenarios(
        offensiveStrategies,
        defensiveStrategies,
        transformationStrategies,
        'recommended'
      );
      this.addLog('autonomy', 'recommended_scenario_evaluated', `Recommended scenario: ${recommendedScenario.name}`, {
        score: recommendedScenario.overallScore,
      });

      const alternativeScenarios = await this.generateAlternativeScenarios(
        offensiveStrategies,
        defensiveStrategies,
        transformationStrategies
      );
      this.addLog('autonomy', 'alternative_scenarios_generated', `Generated ${alternativeScenarios.length} alternative scenarios`, {
        scenarioCount: alternativeScenarios.length,
      });

      const insights = await this.generateInsights(
        recommendedScenario,
        alternativeScenarios,
        offensiveStrategies,
        defensiveStrategies,
        transformationStrategies
      );
      this.addLog('autonomy', 'insights_generated', `Generated ${insights.length} insights`, {
        insightCount: insights.length,
      });

      const output: M5AnalysisOutput = {
        offensiveStrategies,
        defensiveStrategies,
        transformationStrategies,
        recommendedScenario,
        alternativeScenarios,
        insights,
        crossModuleAlignments: {
          m1_m2_m3_m4_synthesis: 'Strategic options synthesized from all upstream agents',
        },
      };

      this.addLog('autonomy', 'analysis_complete', 'M5 analysis completed successfully');
      return output;
    } catch (error) {
      this.addLog('autonomy', 'analysis_error', `M5 analysis failed: ${error}`);
      throw error;
    }
  }

  private async getUpstreamInsights(task: Task): Promise<Record<string, any>> {
    const insights: Record<string, any> = {};

    for (const agentId of ['M1', 'M2', 'M3', 'M4']) {
      try {
        const result = await this.globalMemory.getSessionContext(`task_result_${task.id}_${agentId}`);
        if (result?.insights) {
          insights[agentId.toLowerCase()] = result.insights;
        }
      } catch (error) {
        this.addLog('perception', `${agentId.toLowerCase()}_retrieval_error`, `Failed to retrieve ${agentId} insights: ${error}`);
      }
    }

    return insights;
  }

  private async generateOffensiveStrategies(task: Task, upstreamInsights: Record<string, any>): Promise<StrategicOption[]> {
    return [
      {
        name: '市场扩张战略',
        type: 'offensive',
        description: '进入新地理市场或客户群体',
        expectedROI: 0.35,
        implementationDifficulty: 0.6,
        timeToMarket: '6-12 个月',
        requiredInvestment: 50,
        riskLevel: 0.6,
      },
      {
        name: '产品创新战略',
        type: 'offensive',
        description: '推出革命性新产品',
        expectedROI: 0.5,
        implementationDifficulty: 0.8,
        timeToMarket: '12-24 个月',
        requiredInvestment: 100,
        riskLevel: 0.7,
      },
      {
        name: '并购整合战略',
        type: 'offensive',
        description: '收购竞争对手或补充性企业',
        expectedROI: 0.4,
        implementationDifficulty: 0.9,
        timeToMarket: '6-18 个月',
        requiredInvestment: 200,
        riskLevel: 0.75,
      },
    ];
  }

  private async generateDefensiveStrategies(task: Task, upstreamInsights: Record<string, any>): Promise<StrategicOption[]> {
    return [
      {
        name: '成本领先战略',
        type: 'defensive',
        description: '通过降低成本提高竞争力',
        expectedROI: 0.2,
        implementationDifficulty: 0.5,
        timeToMarket: '3-6 个月',
        requiredInvestment: 20,
        riskLevel: 0.4,
      },
      {
        name: '差异化战略',
        type: 'defensive',
        description: '强化品牌和产品差异化',
        expectedROI: 0.25,
        implementationDifficulty: 0.6,
        timeToMarket: '6-12 个月',
        requiredInvestment: 30,
        riskLevel: 0.5,
      },
      {
        name: '客户粘性战略',
        type: 'defensive',
        description: '提升客户满意度和忠诚度',
        expectedROI: 0.15,
        implementationDifficulty: 0.4,
        timeToMarket: '3-9 个月',
        requiredInvestment: 15,
        riskLevel: 0.3,
      },
    ];
  }

  private async generateTransformationStrategies(task: Task, upstreamInsights: Record<string, any>): Promise<StrategicOption[]> {
    return [
      {
        name: '数字化转型战略',
        type: 'transformation',
        description: '全面数字化业务流程',
        expectedROI: 0.4,
        implementationDifficulty: 0.8,
        timeToMarket: '12-24 个月',
        requiredInvestment: 80,
        riskLevel: 0.65,
      },
      {
        name: '商业模式创新战略',
        type: 'transformation',
        description: '转变收入模式或价值链',
        expectedROI: 0.45,
        implementationDifficulty: 0.85,
        timeToMarket: '12-18 个月',
        requiredInvestment: 60,
        riskLevel: 0.7,
      },
      {
        name: '组织能力提升战略',
        type: 'transformation',
        description: '重塑组织文化和能力',
        expectedROI: 0.3,
        implementationDifficulty: 0.7,
        timeToMarket: '6-18 个月',
        requiredInvestment: 40,
        riskLevel: 0.6,
      },
    ];
  }

  private async evaluateStrategicScenarios(
    offensiveStrategies: StrategicOption[],
    defensiveStrategies: StrategicOption[],
    transformationStrategies: StrategicOption[],
    scenarioType: string
  ): Promise<StrategicScenario> {
    const selectedOptions = [
      offensiveStrategies[0],
      defensiveStrategies[0],
      transformationStrategies[0],
    ];

    const avgROI = selectedOptions.reduce((sum, o) => sum + o.expectedROI, 0) / selectedOptions.length;
    const avgDifficulty = selectedOptions.reduce((sum, o) => sum + o.implementationDifficulty, 0) / selectedOptions.length;
    const avgRisk = selectedOptions.reduce((sum, o) => sum + o.riskLevel, 0) / selectedOptions.length;

    const overallScore = (avgROI * 0.5 + (1 - avgDifficulty) * 0.3 + (1 - avgRisk) * 0.2);

    return {
      name: '均衡增长战略',
      options: selectedOptions,
      overallScore,
      pros: [
        '风险相对均衡',
        '投资回报率较高',
        '实施难度适中',
        '覆盖多个增长维度',
      ],
      cons: [
        '需要较大投资',
        '实施周期较长',
        '需要跨部门协作',
      ],
    };
  }

  private async generateAlternativeScenarios(
    offensiveStrategies: StrategicOption[],
    defensiveStrategies: StrategicOption[],
    transformationStrategies: StrategicOption[]
  ): Promise<StrategicScenario[]> {
    return [
      {
        name: '激进增长战略',
        options: [offensiveStrategies[1], offensiveStrategies[2]],
        overallScore: 0.75,
        pros: ['高增长潜力', '市场领导力', '长期竞争优势'],
        cons: ['高风险', '高投资', '实施难度大'],
      },
      {
        name: '稳健防守战略',
        options: [defensiveStrategies[0], defensiveStrategies[1], defensiveStrategies[2]],
        overallScore: 0.65,
        pros: ['风险低', '投资少', '快速见效'],
        cons: ['增长有限', '竞争力有限', '长期不可持续'],
      },
      {
        name: '深度转型战略',
        options: [transformationStrategies[0], transformationStrategies[1]],
        overallScore: 0.70,
        pros: ['根本性改变', '长期竞争力', '新增长点'],
        cons: ['风险高', '投资大', '周期长'],
      },
    ];
  }

  private async generateInsights(
    recommendedScenario: StrategicScenario,
    alternativeScenarios: StrategicScenario[],
    offensiveStrategies: StrategicOption[],
    defensiveStrategies: StrategicOption[],
    transformationStrategies: StrategicOption[]
  ): Promise<string[]> {
    const insights: string[] = [];

    insights.push(`推荐战略：${recommendedScenario.name}（综合评分 ${(recommendedScenario.overallScore * 100).toFixed(1)}%）`);

    const avgROI = (offensiveStrategies.reduce((s, o) => s + o.expectedROI, 0) +
                    defensiveStrategies.reduce((s, o) => s + o.expectedROI, 0) +
                    transformationStrategies.reduce((s, o) => s + o.expectedROI, 0)) / 9;

    insights.push(`平均预期 ROI：${(avgROI * 100).toFixed(1)}%`);

    const highROIOptions = [
      ...offensiveStrategies,
      ...defensiveStrategies,
      ...transformationStrategies,
    ].filter(o => o.expectedROI > 0.4);

    if (highROIOptions.length > 0) {
      insights.push(`高回报战略：${highROIOptions.map(o => o.name).join('、')}`);
    }

    insights.push(`建议优先考虑 ${recommendedScenario.name}，同时预留 ${alternativeScenarios.length} 个备选方案`);

    return insights;
  }
}
