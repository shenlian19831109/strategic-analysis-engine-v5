import { describe, it, expect, beforeEach } from 'vitest';
import { ReportGenerator } from './ReportGenerator';
import { M7Agent } from '../agents/M7Agent';
import { M8Agent } from '../agents/M8Agent';
import { MessageBus } from './MessageBus';
import { GlobalMemory } from './GlobalMemory';

describe('Story-Driven Report Generation Integration', () => {
  let reportGenerator: ReportGenerator;
  let messageBus: MessageBus;
  let globalMemory: GlobalMemory;
  let m7Agent: M7Agent;
  let m8Agent: M8Agent;

  beforeEach(() => {
    reportGenerator = new ReportGenerator();
    messageBus = new MessageBus();
    globalMemory = new GlobalMemory();
    m7Agent = new M7Agent(messageBus, globalMemory);
    m8Agent = new M8Agent(messageBus, globalMemory);
  });

  it('should generate report with M7 executive summary', async () => {
    const mockM1 = {
      jobsToBeDone: ['提高市场竞争力', '提升客户满意度'],
      kanoAnalysis: {
        basicNeeds: ['可靠性', '安全性', '易用性'],
        performanceNeeds: ['性能', '功能完整性', '定制化'],
        delightNeeds: ['创新功能', '用户体验', '品牌价值'],
      },
      painPoints: [
        { dimension: '成本压力', description: '企业面临成本上升压力', severity: 0.8, frequency: 0.9 },
        { dimension: '效率瓶颈', description: '流程效率低下', severity: 0.7, frequency: 0.8 },
      ],
      marketOpportunities: ['市场扩张', '产品创新'],
      confidence: 0.8,
    };

    const mockM2 = {
      pestelAnalysis: [
        { dimension: '政治', factors: ['政策支持', '监管变化', '政治稳定性'] },
        { dimension: '经济', factors: ['GDP 增长', '利率变化', '汇率波动'] },
      ],
      portersFiveForces: {
        competitorThreat: 0.7,
        supplierPower: 0.5,
        buyerPower: 0.6,
        substituteThreat: 0.4,
        entryBarrier: 0.6,
        industryAttractiveness: 0.44,
      },
      technologyTrends: [
        { name: '人工智能', maturity: 'growth', impact: 0.95, adoptionRate: 0.7 },
        { name: '区块链', maturity: 'growth', impact: 0.7, adoptionRate: 0.3 },
      ],
      industryOpportunities: ['进入壁垒高，有利于建立竞争优势', '新技术机遇：AI 技术、云计算'],
      industryThreats: ['法律风险：数据保护法、竞争法'],
      confidence: 0.8,
    };

    const mockM3 = {
      valueChainActivities: [
        { name: '研发', category: 'primary', costPercentage: 15, valueContribution: 0.9, efficiency: 0.7 },
        { name: '生产', category: 'primary', costPercentage: 35, valueContribution: 0.8, efficiency: 0.8 },
        { name: '营销', category: 'primary', costPercentage: 20, valueContribution: 0.7, efficiency: 0.6 },
      ],
      coreCompetencies: ['技术创新', '客户服务', '品牌价值'],
      strengthAreas: ['研发能力强', '客户满意度高'],
      weaknessAreas: ['成本控制', '流程效率'],
      capabilityGaps: ['数字化转型', '人才储备'],
      confidence: 0.8,
    };

    const mockM4 = {
      competitorProfiles: [
        { name: '竞争对手 A', marketShare: 0.25, financialHealth: 'strong', strategicFocus: '成本领先', strengths: ['成本优势', '规模优势'], weaknesses: ['创新不足'] },
        { name: '竞争对手 B', marketShare: 0.15, financialHealth: 'stable', strategicFocus: '差异化', strengths: ['产品创新'], weaknesses: ['成本高'] },
      ],
      benchmarkMetrics: [
        { metric: '市场份额', ourPerformance: 0.2, bestInClass: 0.3, gap: -0.1, importance: 0.9 },
        { metric: '客户满意度', ourPerformance: 0.7, bestInClass: 0.85, gap: -0.15, importance: 0.8 },
      ],
      competitiveThreats: ['市场领导者威胁：竞争对手 A', '创新型竞争对手威胁：竞争对手 B'],
      competitiveOpportunities: ['财务困难的竞争对手：竞争对手 C', '竞争对手普遍弱点：创新能力弱、成本控制差'],
      confidence: 0.8,
    };

    const mockM5 = {
      offensiveStrategies: [
        { name: '市场扩张战略', type: 'offensive', description: '进入新地理市场或客户群体', expectedROI: 0.35, implementationDifficulty: 0.6, timeToMarket: '6-12 个月', requiredInvestment: 50, riskLevel: 0.6 },
        { name: '产品创新战略', type: 'offensive', description: '推出革命性新产品', expectedROI: 0.5, implementationDifficulty: 0.8, timeToMarket: '12-24 个月', requiredInvestment: 100, riskLevel: 0.7 },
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
        pros: ['风险相对均衡', '投资回报率较高', '实施难度适中', '覆盖多个增长维度'],
        cons: ['需要较大投资', '实施周期较长', '需要跨部门协作'],
      },
      alternativeScenarios: [],
      insights: ['市场扩张是可行的', '强大的投资回报潜力'],
      confidence: 0.8,
    };

    const mockM6 = {
      actionPlan: [
        { name: '建立战略执行的核心团队', description: '建立战略执行的核心团队', owner: 'CEO', timeline: '第 1 周', budget: 0, priority: 'critical', dependencies: [] },
        { name: '将战略转化为具体的执行计划', description: '将战略转化为具体的执行计划', owner: '项目经理', timeline: '第 2-3 周', budget: 0.5, priority: 'critical', dependencies: ['组建跨职能项目团队'] },
        { name: '确保全员理解战略方向', description: '确保全员理解战略方向', owner: 'HR', timeline: '第 4-6 周', budget: 2, priority: 'high', dependencies: ['制定详细执行计划'] },
        { name: '向市场传达新战略', description: '向市场传达新战略', owner: '营销部', timeline: '第 7-8 周', budget: 5, priority: 'high', dependencies: ['进行员工培训'] },
        { name: '建立 KPI 监控和报告机制', description: '建立 KPI 监控和报告机制', owner: '数据分析部', timeline: '第 2-4 周', budget: 1, priority: 'high', dependencies: ['制定详细执行计划'] },
        { name: '调整内部流程以支持新战略', description: '调整内部流程以支持新战略', owner: '运营部', timeline: '第 8-12 周', budget: 3, priority: 'medium', dependencies: ['启动市场推广'] },
      ],
      keyPerformanceIndicators: [
        { name: '市场份额增长', target: 0.3, baseline: 0.2, unit: '%', frequency: '季度', owner: '营销部' },
        { name: '客户满意度', target: 0.85, baseline: 0.7, unit: '分', frequency: '月度', owner: '客户服务部' },
        { name: '成本效率改善', target: 0.2, baseline: 0, unit: '%', frequency: '月度', owner: '财务部' },
        { name: '产品创新速度', target: 4, baseline: 2, unit: '新产品/年', frequency: '年度', owner: '研发部' },
        { name: '员工敬业度', target: 0.8, baseline: 0.65, unit: '分', frequency: '半年', owner: 'HR' },
        { name: '战略执行进度', target: 1.0, baseline: 0, unit: '完成度', frequency: '月度', owner: '项目经理' },
      ],
      riskMitigations: [
        { risk: '执行阻力', probability: 0.6, impact: 0.8, mitigationStrategy: '加强沟通，建立激励机制', owner: 'CEO' },
        { risk: '市场反应不达预期', probability: 0.4, impact: 0.7, mitigationStrategy: '进行市场测试，快速调整', owner: '营销部' },
        { risk: '资源不足', probability: 0.3, impact: 0.6, mitigationStrategy: '优先级管理，寻求外部资源', owner: '财务部' },
        { risk: '竞争对手反击', probability: 0.7, impact: 0.8, mitigationStrategy: '建立快速响应机制', owner: '战略部' },
        { risk: '技术风险', probability: 0.3, impact: 0.5, mitigationStrategy: '充分测试，建立备选方案', owner: '技术部' },
      ],
      milestones: [
        { date: '第 1 个月末', description: '完成团队组建和详细计划制定' },
        { date: '第 3 个月末', description: '完成员工培训和监控体系建立' },
        { date: '第 6 个月末', description: '完成市场推广和初步效果评估' },
        { date: '第 12 个月末', description: '完成全面执行和效果总结' },
      ],
      successCriteria: [
        '市场份额增长：从 0.2 提升到 0.3（提升 50%）',
        '客户满意度：从 0.7 提升到 0.85（提升 21%）',
        '成本效率改善：从 0 提升到 0.2（提升 ∞%）',
        '产品创新速度：从 2 提升到 4（提升 100%）',
        '员工敬业度：从 0.65 提升到 0.8（提升 23%）',
        '战略执行进度：从 0 提升到 1（提升 ∞%）',
        '所有关键行动项按时完成',
        '市场反馈积极，客户满意度提升',
        '内部执行力强，员工敬业度提高',
      ],
      insights: [],
      confidence: 0.8,
    };

    // Generate M7 synthesis
    const taskId = 'test-story-driven-report';
    await globalMemory.setSessionContext(`task_result_${taskId}_M1`, mockM1);
    await globalMemory.setSessionContext(`task_result_${taskId}_M2`, mockM2);
    await globalMemory.setSessionContext(`task_result_${taskId}_M3`, mockM3);
    await globalMemory.setSessionContext(`task_result_${taskId}_M4`, mockM4);
    await globalMemory.setSessionContext(`task_result_${taskId}_M5`, mockM5);
    await globalMemory.setSessionContext(`task_result_${taskId}_M6`, mockM6);

    const m7Result = await m7Agent.executeAnalysis({ id: taskId } as any);
    await globalMemory.setSessionContext(`task_result_${taskId}_M7`, m7Result);

    // Generate M8 narrative
    const m8Result = await m8Agent.executeAnalysis({ id: taskId } as any);

    // Generate report with M7 and M8
    const report = await reportGenerator.generateReport(
      taskId,
      mockM1,
      mockM2,
      mockM3,
      mockM4,
      mockM5,
      mockM6,
      m7Result,
      m8Result
    );

    // Verify report structure
    expect(report).toBeDefined();
    expect(report.markdown).toBeDefined();
    expect(report.sections).toBeDefined();
    expect(report.sections.length).toBeGreaterThan(0);

    // Verify M7 synthesis in executive summary
    expect(report.markdown).toContain('执行摘要');
    expect(report.markdown).toContain('市场机会');
    expect(report.markdown).toContain('行业趋势');
    expect(report.markdown).toContain('推荐战略');
    expect(report.markdown).toContain('关键行动');

    // Verify M8 narrative in report
    expect(report.markdown).toContain('战略故事线');
    expect(report.markdown).toContain('第一幕');
    expect(report.markdown).toContain('第二幕');
    expect(report.markdown).toContain('第三幕');
    expect(report.markdown).toContain('客户痛点');
    expect(report.markdown).toContain('市场挑战');
    expect(report.markdown).toContain('战略比较');
    expect(report.markdown).toContain('阶段时间表');

    // Verify data integrity
    expect(report.markdown).toContain('成本压力');
    expect(report.markdown).toContain('均衡增长战略');
    expect(report.markdown).toContain('市场份额增长');
    expect(report.markdown).toContain('第 1 个月末');
  });

  it('should create coherent story arc in report', async () => {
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
      confidence: 0.8,
    };

    const mockM3 = {
      valueChainActivities: [
        { name: '生产', category: 'primary', costPercentage: 35, valueContribution: 0.8, efficiency: 0.8 },
      ],
      coreCompetencies: ['技术创新'],
      weaknessAreas: ['成本控制'],
      confidence: 0.8,
    };

    const mockM4 = {
      competitorProfiles: [
        { name: '竞争对手 A', marketShare: 0.25, financialHealth: 'strong', strategicFocus: '成本领先', strengths: ['成本优势'], weaknesses: ['创新不足'] },
      ],
      competitiveThreats: ['市场领导者威胁'],
      competitiveOpportunities: ['财务困难的竞争对手'],
      confidence: 0.8,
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
      confidence: 0.8,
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
        { date: '第 3 个月末', description: '完成员工培训' },
      ],
      successCriteria: [
        '市场份额增长：从 0.2 提升到 0.3',
      ],
      confidence: 0.8,
    };

    const taskId = 'test-story-arc';
    await globalMemory.setSessionContext(`task_result_${taskId}_M1`, mockM1);
    await globalMemory.setSessionContext(`task_result_${taskId}_M2`, mockM2);
    await globalMemory.setSessionContext(`task_result_${taskId}_M3`, mockM3);
    await globalMemory.setSessionContext(`task_result_${taskId}_M4`, mockM4);
    await globalMemory.setSessionContext(`task_result_${taskId}_M5`, mockM5);
    await globalMemory.setSessionContext(`task_result_${taskId}_M6`, mockM6);

    const m7Result = await m7Agent.executeAnalysis({ id: taskId } as any);
    await globalMemory.setSessionContext(`task_result_${taskId}_M7`, m7Result);

    const m8Result = await m8Agent.executeAnalysis({ id: taskId } as any);

    // Verify story arc is complete
    expect(m8Result.storyArc).toBeDefined();
    expect(m8Result.storyArc.length).toBeGreaterThan(0);

    // Verify story arc includes key elements
    const storyArcText = m8Result.storyArc.join(' ');
    expect(storyArcText).toContain('开场');
    expect(storyArcText).toContain('冲突');
    expect(storyArcText).toContain('转折点');
    expect(storyArcText).toContain('高潮');
    expect(storyArcText).toContain('结局');

    // Generate report
    const report = await reportGenerator.generateReport(
      taskId,
      mockM1,
      mockM2,
      mockM3,
      mockM4,
      mockM5,
      mockM6,
      m7Result,
      m8Result
    );

    // Verify report contains narrative
    expect(report.markdown).toContain('战略故事线');
    expect(report.markdown).toContain('第一幕：问题诊断');
    expect(report.markdown).toContain('第二幕：战略选择');
    expect(report.markdown).toContain('第三幕：执行路线图');
  });

  it('should include all M1-M6 data in final report', async () => {
    const mockData = {
      m1: { confidence: 0.8, painPoints: [{ dimension: '成本压力', severity: 0.8 }] },
      m2: { confidence: 0.8, portersFiveForces: { competitorThreat: 0.7 } },
      m3: { confidence: 0.8, valueChainActivities: [{ name: '生产', costPercentage: 35 }] },
      m4: { confidence: 0.8, competitorProfiles: [{ name: '竞争对手 A', marketShare: 0.25 }] },
      m5: { confidence: 0.8, offensiveStrategies: [{ name: '市场扩张战略' }] },
      m6: { confidence: 0.8, actionPlan: [{ name: '建立战略执行的核心团队' }] },
    };

    const taskId = 'test-complete-data';
    for (const [key, value] of Object.entries(mockData)) {
      const agentId = key.toUpperCase();
      await globalMemory.setSessionContext(`task_result_${taskId}_${agentId}`, value);
    }

    const m7Result = await m7Agent.executeAnalysis({ id: taskId } as any);
    const m8Result = await m8Agent.executeAnalysis({ id: taskId } as any);

    const report = await reportGenerator.generateReport(
      taskId,
      mockData.m1,
      mockData.m2,
      mockData.m3,
      mockData.m4,
      mockData.m5,
      mockData.m6,
      m7Result,
      m8Result
    );

    // Verify all sections are present
    expect(report.sections.length).toBeGreaterThan(8); // At least: debug, executive summary, narrative, M1-M6
    expect(report.markdown).toContain('市场与客户洞察');
    expect(report.markdown).toContain('宏观环境与行业趋势');
    expect(report.markdown).toContain('价值链分析');
    expect(report.markdown).toContain('竞争分析');
    expect(report.markdown).toContain('战略选择');
    expect(report.markdown).toContain('战略落地与执行计划');
  });
});
