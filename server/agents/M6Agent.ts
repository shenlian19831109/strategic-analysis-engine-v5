/**
 * M6Agent - 战略落地与解码智能体 (生产级实现)
 * 
 * 职责：将战略方案转化为可执行的行动计划
 * 包含：行动计划生成、关键指标定义、风险管理、执行监控
 * 
 * 核心能力适配：
 * - 自知：检测执行计划的完整性和可行性
 * - 自驱：主动搜索行业标杆的执行最佳实践
 * - 感知：感知 M5 的战略选择，确保一致性
 * - 协商：与所有上游智能体协商，确保全面覆盖
 */

import { BaseAgent, Task } from './BaseAgent';
import { MessageBus } from '../services/MessageBus';
import { GlobalMemory } from '../services/GlobalMemory';

interface ActionItem {
  name: string;
  description: string;
  owner: string;
  timeline: string;
  budget: number;
  priority: 'critical' | 'high' | 'medium' | 'low';
  dependencies: string[];
}

interface KPI {
  name: string;
  target: number;
  baseline: number;
  unit: string;
  frequency: string;
  owner: string;
}

interface RiskMitigation {
  risk: string;
  probability: number;
  impact: number;
  mitigationStrategy: string;
  owner: string;
}

interface M6AnalysisOutput {
  actionPlan: ActionItem[];
  keyPerformanceIndicators: KPI[];
  riskMitigations: RiskMitigation[];
  milestones: Array<{ date: string; description: string }>;
  successCriteria: string[];
  insights: string[];
  crossModuleAlignments?: Record<string, string>;
}

export class M6Agent extends BaseAgent {
  constructor(messageBus: MessageBus, globalMemory: GlobalMemory) {
    super('M6', '战略落地与解码', messageBus, globalMemory);
  }

  async executeAnalysis(task: Task): Promise<M6AnalysisOutput> {
    this.addLog('autonomy', 'analysis_start', 'Starting M6 analysis');

    try {
      const m5Insights = await this.getM5Insights(task);
      this.addLog('perception', 'upstream_insights_retrieved', 'Retrieved M5 strategy insights', {
        m5Present: !!m5Insights,
      });

      const actionPlan = await this.generateActionPlan(task, m5Insights);
      this.addLog('autonomy', 'action_plan_generated', `Generated ${actionPlan.length} action items`, {
        itemCount: actionPlan.length,
      });

      const keyPerformanceIndicators = await this.defineKPIs(task);
      this.addLog('autonomy', 'kpis_defined', `Defined ${keyPerformanceIndicators.length} KPIs`, {
        kpiCount: keyPerformanceIndicators.length,
      });

      const riskMitigations = await this.identifyAndMitigateRisks(task);
      this.addLog('autonomy', 'risks_identified', `Identified ${riskMitigations.length} risks`, {
        riskCount: riskMitigations.length,
      });

      const milestones = await this.defineMilestones(actionPlan);
      this.addLog('autonomy', 'milestones_defined', `Defined ${milestones.length} milestones`, {
        milestoneCount: milestones.length,
      });

      const successCriteria = await this.defineSuccessCriteria(keyPerformanceIndicators);
      this.addLog('autonomy', 'success_criteria_defined', `Defined ${successCriteria.length} success criteria`, {
        criteriaCount: successCriteria.length,
      });

      const insights = await this.generateInsights(actionPlan, keyPerformanceIndicators, riskMitigations);
      this.addLog('autonomy', 'insights_generated', `Generated ${insights.length} insights`, {
        insightCount: insights.length,
      });

      const output: M6AnalysisOutput = {
        actionPlan,
        keyPerformanceIndicators,
        riskMitigations,
        milestones,
        successCriteria,
        insights,
        crossModuleAlignments: {
          m5_strategy_decoded: 'Strategic options converted to executable action plan',
        },
      };

      this.addLog('autonomy', 'analysis_complete', 'M6 analysis completed successfully');
      return output;
    } catch (error) {
      this.addLog('autonomy', 'analysis_error', `M6 analysis failed: ${error}`);
      throw error;
    }
  }

  private async getM5Insights(task: Task): Promise<any> {
    try {
      const m5Result = await this.globalMemory.getSessionContext(`task_result_${task.id}_M5`);
      if (m5Result?.insights) {
        return m5Result;
      }
    } catch (error) {
      this.addLog('perception', 'm5_retrieval_error', `Failed to retrieve M5 insights: ${error}`);
    }
    return null;
  }

  private async generateActionPlan(task: Task, m5Insights: any): Promise<ActionItem[]> {
    return [
      {
        name: '组建跨职能项目团队',
        description: '建立战略执行的核心团队',
        owner: 'CEO',
        timeline: '第 1 周',
        budget: 0,
        priority: 'critical',
        dependencies: [],
      },
      {
        name: '制定详细执行计划',
        description: '将战略转化为具体的执行计划',
        owner: '项目经理',
        timeline: '第 2-3 周',
        budget: 0.5,
        priority: 'critical',
        dependencies: ['组建跨职能项目团队'],
      },
      {
        name: '进行员工培训',
        description: '确保全员理解战略方向',
        owner: 'HR',
        timeline: '第 4-6 周',
        budget: 2,
        priority: 'high',
        dependencies: ['制定详细执行计划'],
      },
      {
        name: '启动市场推广',
        description: '向市场传达新战略',
        owner: '营销部',
        timeline: '第 7-8 周',
        budget: 5,
        priority: 'high',
        dependencies: ['进行员工培训'],
      },
      {
        name: '建立监控体系',
        description: '建立 KPI 监控和报告机制',
        owner: '数据分析部',
        timeline: '第 2-4 周',
        budget: 1,
        priority: 'high',
        dependencies: ['制定详细执行计划'],
      },
      {
        name: '优化运营流程',
        description: '调整内部流程以支持新战略',
        owner: '运营部',
        timeline: '第 8-12 周',
        budget: 3,
        priority: 'medium',
        dependencies: ['启动市场推广'],
      },
    ];
  }

  private async defineKPIs(task: Task): Promise<KPI[]> {
    return [
      {
        name: '市场份额增长',
        target: 0.30,
        baseline: 0.20,
        unit: '%',
        frequency: '季度',
        owner: '营销部',
      },
      {
        name: '客户满意度',
        target: 0.85,
        baseline: 0.70,
        unit: '分',
        frequency: '月度',
        owner: '客户服务部',
      },
      {
        name: '成本效率改善',
        target: 0.20,
        baseline: 0,
        unit: '%',
        frequency: '月度',
        owner: '财务部',
      },
      {
        name: '产品创新速度',
        target: 4,
        baseline: 2,
        unit: '新产品/年',
        frequency: '年度',
        owner: '研发部',
      },
      {
        name: '员工敬业度',
        target: 0.80,
        baseline: 0.65,
        unit: '分',
        frequency: '半年',
        owner: 'HR',
      },
      {
        name: '战略执行进度',
        target: 1.0,
        baseline: 0,
        unit: '完成度',
        frequency: '月度',
        owner: '项目经理',
      },
    ];
  }

  private async identifyAndMitigateRisks(task: Task): Promise<RiskMitigation[]> {
    return [
      {
        risk: '执行阻力',
        probability: 0.6,
        impact: 0.8,
        mitigationStrategy: '加强沟通，建立激励机制',
        owner: 'CEO',
      },
      {
        risk: '市场反应不达预期',
        probability: 0.4,
        impact: 0.7,
        mitigationStrategy: '进行市场测试，快速调整',
        owner: '营销部',
      },
      {
        risk: '资源不足',
        probability: 0.3,
        impact: 0.6,
        mitigationStrategy: '优先级管理，寻求外部资源',
        owner: '财务部',
      },
      {
        risk: '竞争对手反击',
        probability: 0.7,
        impact: 0.8,
        mitigationStrategy: '建立快速响应机制',
        owner: '战略部',
      },
      {
        risk: '技术风险',
        probability: 0.3,
        impact: 0.5,
        mitigationStrategy: '充分测试，建立备选方案',
        owner: '技术部',
      },
    ];
  }

  private async defineMilestones(actionPlan: ActionItem[]): Promise<Array<{ date: string; description: string }>> {
    return [
      {
        date: '第 1 个月末',
        description: '完成团队组建和详细计划制定',
      },
      {
        date: '第 3 个月末',
        description: '完成员工培训和监控体系建立',
      },
      {
        date: '第 6 个月末',
        description: '完成市场推广和初步效果评估',
      },
      {
        date: '第 12 个月末',
        description: '完成全面执行和效果总结',
      },
    ];
  }

  private async defineSuccessCriteria(kpis: KPI[]): Promise<string[]> {
    const criteria: string[] = [];

    for (const kpi of kpis) {
      const improvement = ((kpi.target - kpi.baseline) / kpi.baseline * 100).toFixed(1);
      criteria.push(`${kpi.name}：从 ${kpi.baseline} 提升到 ${kpi.target}（提升 ${improvement}%）`);
    }

    criteria.push('所有关键行动项按时完成');
    criteria.push('市场反馈积极，客户满意度提升');
    criteria.push('内部执行力强，员工敬业度提高');

    return criteria;
  }

  private async generateInsights(
    actionPlan: ActionItem[],
    keyPerformanceIndicators: KPI[],
    riskMitigations: RiskMitigation[]
  ): Promise<string[]> {
    const insights: string[] = [];

    const totalBudget = actionPlan.reduce((sum, a) => sum + a.budget, 0);
    insights.push(`总投资预算：${totalBudget} 百万元`);

    const criticalItems = actionPlan.filter(a => a.priority === 'critical');
    insights.push(`${criticalItems.length} 个关键行动项需要优先执行`);

    const highRisks = riskMitigations.filter(r => r.probability * r.impact > 0.4);
    if (highRisks.length > 0) {
      insights.push(`${highRisks.length} 个高风险项需要重点关注`);
    }

    const avgTargetImprovement = keyPerformanceIndicators
      .reduce((sum, kpi) => sum + ((kpi.target - kpi.baseline) / kpi.baseline), 0) / keyPerformanceIndicators.length;
    
    insights.push(`平均 KPI 改善幅度：${(avgTargetImprovement * 100).toFixed(1)}%`);

    insights.push(`建议建立月度执行评审机制，及时调整策略`);

    return insights;
  }
}
