import { describe, it, expect, beforeEach } from 'vitest';
import { M7Agent } from './M7Agent';
import { M8Agent } from './M8Agent';
import { MessageBus } from '../services/MessageBus';
import { GlobalMemory } from '../services/GlobalMemory';

describe('M7 & M8 Agents - Synthesis and Narrative', () => {
  let messageBus: MessageBus;
  let globalMemory: GlobalMemory;
  let m7Agent: M7Agent;
  let m8Agent: M8Agent;

  beforeEach(() => {
    messageBus = new MessageBus();
    globalMemory = new GlobalMemory();
    m7Agent = new M7Agent(messageBus, globalMemory);
    m8Agent = new M8Agent(messageBus, globalMemory);
  });

  describe('M7 Agent - Synthesis', () => {
    it('should generate executive summary from M1-M6 insights', async () => {
      const mockM1 = {
        painPoints: [
          { dimension: '成本压力', description: '企业面临成本上升压力', severity: 0.8, frequency: 0.9 },
          { dimension: '效率瓶颈', description: '流程效率低下', severity: 0.7, frequency: 0.8 },
        ],
        marketOpportunities: ['市场扩张', '产品创新'],
      };

      const mockM2 = {
        portersFiveForces: {
          competitorThreat: 0.7,
          entryBarrier: 0.6,
        },
        industryOpportunities: ['AI 技术应用', '云计算转型'],
        industryThreats: ['法律风险', '竞争加剧'],
        technologyTrends: [
          { name: '人工智能', adoptionRate: 0.7, impact: 0.95 },
          { name: '区块链', adoptionRate: 0.3, impact: 0.7 },
        ],
      };

      const mockM3 = {
        valueChainActivities: [
          { name: '研发', category: 'primary', costPercentage: 15, valueContribution: 0.9, efficiency: 0.7 },
          { name: '生产', category: 'primary', costPercentage: 35, valueContribution: 0.8, efficiency: 0.8 },
        ],
        coreCompetencies: ['技术创新', '客户服务'],
        weaknessAreas: ['成本控制'],
      };

      const mockM4 = {
        competitorProfiles: [
          { name: '竞争对手 A', marketShare: 0.25, financialHealth: 'strong', strategicFocus: '成本领先' },
        ],
        competitiveThreats: ['市场领导者威胁', '创新型竞争对手威胁'],
        competitiveOpportunities: ['财务困难的竞争对手', '竞争对手普遍弱点'],
      };

      const mockM5 = {
        offensiveStrategies: [
          { name: '市场扩张战略', type: 'offensive', description: '进入新地理市场', expectedROI: 0.35, implementationDifficulty: 0.6, timeToMarket: '6-12 个月', requiredInvestment: 50, riskLevel: 0.6 },
        ],
        defensiveStrategies: [
          { name: '成本领先战略', type: 'defensive', description: '通过降低成本提高竞争力', expectedROI: 0.2, implementationDifficulty: 0.5, timeToMarket: '3-6 个月', requiredInvestment: 20, riskLevel: 0.4 },
        ],
        transformationStrategies: [
          { name: '组织能力提升战略', type: 'transformation', description: '重塑组织文化和能力', expectedROI: 0.3, implementationDifficulty: 0.7, timeToMarket: '6-18 个月', requiredInvestment: 30, riskLevel: 0.6 },
        ],
        recommendedScenario: {
          name: '均衡增长战略',
          options: [],
          overallScore: 0.85,
          pros: ['风险相对均衡', '投资回报率较高', '实施难度适中'],
          cons: ['需要较大投资', '实施周期较长'],
        },
      };

      const mockM6 = {
        actionPlan: [
          { name: '建立战略执行的核心团队', description: '建立战略执行的核心团队', owner: 'CEO', timeline: '第 1 周', budget: 0, priority: 'critical', dependencies: [] },
          { name: '将战略转化为具体的执行计划', description: '将战略转化为具体的执行计划', owner: '项目经理', timeline: '第 2-3 周', budget: 0.5, priority: 'critical', dependencies: ['组建跨职能项目团队'] },
        ],
        keyPerformanceIndicators: [
          { name: '市场份额增长', target: 0.3, baseline: 0.2, unit: '%', frequency: '季度', owner: '营销部' },
          { name: '客户满意度', target: 0.85, baseline: 0.7, unit: '分', frequency: '月度', owner: '客户服务部' },
        ],
        riskMitigations: [
          { risk: '执行阻力', probability: 0.6, impact: 0.8, mitigationStrategy: '加强沟通，建立激励机制', owner: 'CEO' },
          { risk: '市场反应不达预期', probability: 0.4, impact: 0.7, mitigationStrategy: '进行市场测试，快速调整', owner: '营销部' },
        ],
        milestones: [
          { date: '第 1 个月末', description: '完成团队组建和详细计划制定' },
          { date: '第 3 个月末', description: '完成员工培训和监控体系建立' },
        ],
        successCriteria: [
          '市场份额增长：从 0.2 提升到 0.3（提升 50%）',
          '客户满意度：从 0.7 提升到 0.85（提升 21%）',
        ],
      };

      // Store all upstream data in global memory
      const taskId = 'test-task-m7-m8';
      await globalMemory.setSessionContext(`task_result_${taskId}_M1`, mockM1);
      await globalMemory.setSessionContext(`task_result_${taskId}_M2`, mockM2);
      await globalMemory.setSessionContext(`task_result_${taskId}_M3`, mockM3);
      await globalMemory.setSessionContext(`task_result_${taskId}_M4`, mockM4);
      await globalMemory.setSessionContext(`task_result_${taskId}_M5`, mockM5);
      await globalMemory.setSessionContext(`task_result_${taskId}_M6`, mockM6);

      // Execute M7 analysis
      const m7Result = await m7Agent.executeAnalysis({ id: taskId } as any);

      // Verify M7 output structure
      expect(m7Result).toBeDefined();
      expect(m7Result.executiveSummary).toBeDefined();
      expect(m7Result.keyInsights).toBeDefined();
      expect(m7Result.dataQualityScore).toBeGreaterThan(0);

      // Verify executive summary content
      const summary = m7Result.executiveSummary;
      expect(summary.marketOpportunities).toBeDefined();
      expect(summary.marketOpportunities.length).toBeGreaterThan(0);
      expect(summary.industryTrends).toBeDefined();
      expect(summary.recommendedStrategy).toBeDefined();
      expect(summary.keyActions).toBeDefined();

      // Verify key insights
      const insights = m7Result.keyInsights;
      expect(insights.problemDiagnosis).toContain('成本压力');
      expect(insights.strategicRationale).toBeDefined();
      expect(insights.executionCriticalPath).toBeDefined();
      expect(insights.riskHighlights.length).toBeGreaterThan(0);
      expect(insights.successFactors.length).toBeGreaterThan(0);
    });

    it('should calculate data quality score correctly', async () => {
      const mockData = {
        m1: { data: 'test' },
        m2: { data: 'test' },
        m3: { data: 'test' },
        m4: { data: 'test' },
        m5: { data: 'test' },
        m6: { data: 'test' },
      };

      const taskId = 'test-task-quality';
      for (const [key, value] of Object.entries(mockData)) {
        const agentId = key.toUpperCase();
        await globalMemory.setSessionContext(`task_result_${taskId}_${agentId}`, value);
      }

      const m7Result = await m7Agent.executeAnalysis({ id: taskId } as any);

      expect(m7Result.dataQualityScore).toBe(100);
    });
  });

  describe('M8 Agent - Narrative', () => {
    it('should weave data into coherent narrative structure', async () => {
      const mockM7 = {
        executiveSummary: {
          marketOpportunities: ['AI 技术应用', '云计算转型'],
          industryTrends: ['竞争加剧', '技术驱动'],
          recommendedStrategy: '均衡增长战略',
          keyActions: ['组建核心团队', '制定详细计划'],
          strategicRationale: '基于多维度分析，推荐采用均衡增长战略',
        },
        keyInsights: {
          problemDiagnosis: '企业面临多重挑战',
          strategicRationale: '推荐战略的核心理由',
          executionCriticalPath: '执行关键路径',
          riskHighlights: ['执行阻力', '市场反应不达预期'],
          successFactors: ['市场份额增长', '客户满意度提升'],
        },
      };

      const mockM1 = {
        painPoints: [
          { dimension: '成本压力', description: '企业面临成本上升压力', severity: 0.8, frequency: 0.9 },
        ],
      };

      const mockM2 = {
        portersFiveForces: { competitorThreat: 0.7 },
        industryThreats: ['法律风险'],
      };

      const mockM3 = {
        valueChainActivities: [
          { name: '生产', category: 'primary', costPercentage: 35, valueContribution: 0.8, efficiency: 0.8 },
        ],
        weaknessAreas: ['成本控制'],
      };

      const mockM4 = {
        competitiveThreats: ['市场领导者威胁'],
      };

      const mockM5 = {
        offensiveStrategies: [
          { name: '市场扩张战略', expectedROI: 0.35, riskLevel: 0.6 },
        ],
        defensiveStrategies: [
          { name: '成本领先战略', expectedROI: 0.2, riskLevel: 0.4 },
        ],
        transformationStrategies: [
          { name: '组织能力提升战略', expectedROI: 0.3, riskLevel: 0.6 },
        ],
        recommendedScenario: {
          name: '均衡增长战略',
          overallScore: 0.85,
          pros: ['风险相对均衡', '投资回报率较高'],
          cons: ['需要较大投资', '实施周期较长'],
        },
      };

      const mockM6 = {
        milestones: [
          { date: '第 1 个月末', description: '完成团队组建' },
          { date: '第 3 个月末', description: '完成员工培训' },
          { date: '第 6 个月末', description: '完成市场推广' },
        ],
        riskMitigations: [
          { risk: '执行阻力', probability: 0.6, impact: 0.8, mitigationStrategy: '加强沟通' },
          { risk: '市场反应不达预期', probability: 0.4, impact: 0.7, mitigationStrategy: '进行市场测试' },
        ],
        keyPerformanceIndicators: [
          { name: '市场份额增长' },
          { name: '客户满意度' },
          { name: '成本效率改善' },
        ],
        successCriteria: [
          '市场份额增长：从 0.2 提升到 0.3',
          '客户满意度：从 0.7 提升到 0.85',
        ],
      };

      // Store all data in global memory
      const taskId = 'test-task-narrative';
      await globalMemory.setSessionContext(`task_result_${taskId}_M1`, mockM1);
      await globalMemory.setSessionContext(`task_result_${taskId}_M2`, mockM2);
      await globalMemory.setSessionContext(`task_result_${taskId}_M3`, mockM3);
      await globalMemory.setSessionContext(`task_result_${taskId}_M4`, mockM4);
      await globalMemory.setSessionContext(`task_result_${taskId}_M5`, mockM5);
      await globalMemory.setSessionContext(`task_result_${taskId}_M6`, mockM6);
      await globalMemory.setSessionContext(`task_result_${taskId}_M7`, mockM7);

      // Execute M8 analysis
      const m8Result = await m8Agent.executeAnalysis({ id: taskId } as any);

      // Verify M8 output structure
      expect(m8Result).toBeDefined();
      expect(m8Result.narrative).toBeDefined();
      expect(m8Result.storyArc).toBeDefined();
      expect(m8Result.keyTurningPoints).toBeDefined();

      // Verify narrative structure
      const narrative = m8Result.narrative;
      expect(narrative.actOne).toBeDefined();
      expect(narrative.actOne.customerPain).toContain('成本压力');
      expect(narrative.actOne.marketChallenge).toContain('竞争');
      expect(narrative.actOne.valueChainBottleneck).toBeDefined();
      expect(narrative.actOne.competitiveThreats).toBeDefined();
      expect(narrative.actOne.summary).toBeDefined();

      expect(narrative.actTwo).toBeDefined();
      expect(narrative.actTwo.optionComparison).toBeDefined();
      expect(narrative.actTwo.recommendationRationale).toContain('均衡增长战略');
      expect(narrative.actTwo.tradeoffAnalysis).toBeDefined();

      expect(narrative.actThree).toBeDefined();
      expect(narrative.actThree.phaseTimeline).toContain('第 1 个月末');
      expect(narrative.actThree.riskMitigation).toBeDefined();
      expect(narrative.actThree.successMetrics).toBeDefined();

      expect(narrative.overallNarrative).toBeDefined();
      expect(narrative.callToAction).toBeDefined();

      // Verify story arc
      expect(m8Result.storyArc.length).toBeGreaterThan(0);
      expect(m8Result.storyArc[0]).toContain('开场');
      expect(m8Result.storyArc[m8Result.storyArc.length - 1]).toContain('结局');

      // Verify turning points
      expect(m8Result.keyTurningPoints.length).toBeGreaterThan(0);
    });

    it('should identify key turning points in narrative', async () => {
      const mockM7 = {
        executiveSummary: {
          marketOpportunities: ['AI 技术应用'],
          industryTrends: ['竞争加剧'],
          recommendedStrategy: '均衡增长战略',
          keyActions: ['组建核心团队'],
          strategicRationale: '基于多维度分析',
        },
        keyInsights: {
          problemDiagnosis: '企业面临多重挑战',
          strategicRationale: '推荐战略的核心理由',
          executionCriticalPath: '执行关键路径',
          riskHighlights: ['执行阻力'],
          successFactors: ['市场份额增长'],
        },
      };

      const mockM6 = {
        milestones: [
          { date: '第 1 个月末', description: '完成团队组建' },
          { date: '第 3 个月末', description: '完成员工培训' },
        ],
        riskMitigations: [
          { risk: '执行阻力', probability: 0.6, impact: 0.8, mitigationStrategy: '加强沟通' },
        ],
        keyPerformanceIndicators: [
          { name: '市场份额增长' },
        ],
        successCriteria: [
          '市场份额增长：从 0.2 提升到 0.3',
        ],
      };

      const taskId = 'test-task-turning-points';
      await globalMemory.setSessionContext(`task_result_${taskId}_M7`, mockM7);
      await globalMemory.setSessionContext(`task_result_${taskId}_M6`, mockM6);

      const m8Result = await m8Agent.executeAnalysis({ id: taskId } as any);

      // Verify turning points include key milestones
      const turningPoints = m8Result.keyTurningPoints;
      expect(turningPoints).toContain('问题诊断完成 - 认识到变革的必要性');
      expect(turningPoints).toContain('战略评估完成 - 确定最优战略方向');
      expect(turningPoints).toContain('执行计划制定 - 从战略到行动的转变');
    });
  });

  describe('M7 & M8 Integration', () => {
    it('should work together to create complete story-driven report', async () => {
      const mockM1 = {
        painPoints: [
          { dimension: '成本压力', description: '企业面临成本上升压力', severity: 0.8, frequency: 0.9 },
        ],
      };

      const mockM2 = {
        portersFiveForces: { competitorThreat: 0.7, entryBarrier: 0.6 },
        industryOpportunities: ['AI 技术应用'],
        industryThreats: ['法律风险'],
        technologyTrends: [
          { name: '人工智能', adoptionRate: 0.7, impact: 0.95 },
        ],
      };

      const mockM3 = {
        valueChainActivities: [
          { name: '生产', category: 'primary', costPercentage: 35, valueContribution: 0.8, efficiency: 0.8 },
        ],
        coreCompetencies: ['技术创新'],
        weaknessAreas: ['成本控制'],
      };

      const mockM4 = {
        competitorProfiles: [
          { name: '竞争对手 A', marketShare: 0.25, financialHealth: 'strong', strategicFocus: '成本领先' },
        ],
        competitiveThreats: ['市场领导者威胁'],
        competitiveOpportunities: ['财务困难的竞争对手'],
      };

      const mockM5 = {
        offensiveStrategies: [
          { name: '市场扩张战略', type: 'offensive', expectedROI: 0.35, implementationDifficulty: 0.6, timeToMarket: '6-12 个月', requiredInvestment: 50, riskLevel: 0.6 },
        ],
        defensiveStrategies: [
          { name: '成本领先战略', type: 'defensive', expectedROI: 0.2, implementationDifficulty: 0.5, timeToMarket: '3-6 个月', requiredInvestment: 20, riskLevel: 0.4 },
        ],
        transformationStrategies: [
          { name: '组织能力提升战略', type: 'transformation', expectedROI: 0.3, implementationDifficulty: 0.7, timeToMarket: '6-18 个月', requiredInvestment: 30, riskLevel: 0.6 },
        ],
        recommendedScenario: {
          name: '均衡增长战略',
          options: [],
          overallScore: 0.85,
          pros: ['风险相对均衡', '投资回报率较高'],
          cons: ['需要较大投资', '实施周期较长'],
        },
      };

      const mockM6 = {
        actionPlan: [
          { name: '建立战略执行的核心团队', description: '建立战略执行的核心团队', owner: 'CEO', timeline: '第 1 周', budget: 0, priority: 'critical', dependencies: [] },
        ],
        keyPerformanceIndicators: [
          { name: '市场份额增长', target: 0.3, baseline: 0.2, unit: '%', frequency: '季度', owner: '营销部' },
        ],
        riskMitigations: [
          { risk: '执行阻力', probability: 0.6, impact: 0.8, mitigationStrategy: '加强沟通', owner: 'CEO' },
        ],
        milestones: [
          { date: '第 1 个月末', description: '完成团队组建' },
        ],
        successCriteria: [
          '市场份额增长：从 0.2 提升到 0.3',
        ],
      };

      const taskId = 'test-task-integration';
      await globalMemory.setSessionContext(`task_result_${taskId}_M1`, mockM1);
      await globalMemory.setSessionContext(`task_result_${taskId}_M2`, mockM2);
      await globalMemory.setSessionContext(`task_result_${taskId}_M3`, mockM3);
      await globalMemory.setSessionContext(`task_result_${taskId}_M4`, mockM4);
      await globalMemory.setSessionContext(`task_result_${taskId}_M5`, mockM5);
      await globalMemory.setSessionContext(`task_result_${taskId}_M6`, mockM6);

      // Execute M7
      const m7Result = await m7Agent.executeAnalysis({ id: taskId } as any);
      await globalMemory.setSessionContext(`task_result_${taskId}_M7`, m7Result);

      // Execute M8
      const m8Result = await m8Agent.executeAnalysis({ id: taskId } as any);

      // Verify both agents produced valid output
      expect(m7Result.executiveSummary).toBeDefined();
      expect(m8Result.narrative).toBeDefined();

      // Verify narrative is built on synthesis
      expect(m8Result.narrative.actOne.customerPain).toContain('成本压力');
      expect(m8Result.narrative.actTwo.recommendationRationale).toContain('均衡增长战略');
      expect(m8Result.narrative.actThree.phaseTimeline).toContain('第 1 个月末');
    });
  });
});
