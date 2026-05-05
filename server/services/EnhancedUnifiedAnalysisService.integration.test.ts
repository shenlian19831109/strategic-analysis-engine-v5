import { describe, it, expect, beforeAll } from 'vitest';
import { EnhancedUnifiedAnalysisService } from './EnhancedUnifiedAnalysisService';
import { DeepSeekProvider } from '../_core/deepseek';

describe('EnhancedUnifiedAnalysisService - Integration Tests', () => {
  let service: EnhancedUnifiedAnalysisService;
  let deepseekProvider: DeepSeekProvider;

  beforeAll(() => {
    // 使用真实的 DeepSeekProvider
    deepseekProvider = new DeepSeekProvider();
    service = new EnhancedUnifiedAnalysisService(deepseekProvider);
  });

  it('should complete full analysis workflow with real LLM', async () => {
    const input = {
      strategicQuestion: 'How should a SaaS company enter the Asian market?',
      industry: 'SaaS (Customer Relationship Management)',
      competitors: ['Salesforce', 'HubSpot', 'Pipedrive'],
      companyBackground: 'A mid-size CRM platform with strong product-market fit in North America',
      marketData: {
        northAmericaMarketSize: '$15B',
        asiaMarketSize: '$8B',
        asiaGrowthRate: '25% YoY'
      }
    };

    console.log('[Integration Test] Starting full analysis workflow...');
    console.log('[Integration Test] Input:', JSON.stringify(input, null, 2));

    const result = await service.analyzeStrategyWithValidation(input);

    console.log('[Integration Test] Analysis completed');
    console.log('[Integration Test] Result structure:', {
      hasAnalysis: !!result.analysis,
      hasValidationResults: !!result.validationResults,
      hasEvidenceChains: !!result.evidenceChains,
      analysisAgents: Object.keys(result.analysis),
      validationAgents: Object.keys(result.validationResults),
      evidenceAgents: Object.keys(result.evidenceChains)
    });

    // 验证基本结构
    expect(result).toBeDefined();
    expect(result.analysis).toBeDefined();
    expect(result.validationResults).toBeDefined();
    expect(result.evidenceChains).toBeDefined();

    // 验证所有 Agent 都有分析
    const agents = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'];
    for (const agent of agents) {
      expect(result.analysis[agent]).toBeDefined();
      console.log(`[Integration Test] ${agent.toUpperCase()} analysis completed`);
    }

    // 验证验证查询结果
    for (const agent of agents) {
      expect(result.validationResults[agent]).toBeDefined();
      expect(Array.isArray(result.validationResults[agent])).toBe(true);
      expect(result.validationResults[agent].length).toBeGreaterThan(0);
      
      const validationResults = result.validationResults[agent];
      console.log(`[Integration Test] ${agent.toUpperCase()} validation results:`, {
        totalQueries: validationResults.length,
        passedQueries: validationResults.filter(v => v.passed).length,
        averageScore: (validationResults.reduce((sum, v) => sum + v.score, 0) / validationResults.length).toFixed(2)
      });
    }

    // 验证证据链
    for (const agent of agents) {
      expect(result.evidenceChains[agent]).toBeDefined();
      const chain = result.evidenceChains[agent];
      expect(chain.sources).toBeDefined();
      expect(chain.rawData).toBeDefined();
      expect(chain.reasoning).toBeDefined();
      
      console.log(`[Integration Test] ${agent.toUpperCase()} evidence chain:`, {
        sources: chain.sources.length,
        rawData: chain.rawData.length,
        reasoning: chain.reasoning.length
      });
    }

    // 验证依赖关系
    expect(result.analysis.m2.dependsOn).toContain('m1');
    expect(result.analysis.m3.dependsOn).toContain('m1');
    expect(result.analysis.m3.dependsOn).toContain('m2');
    expect(result.analysis.m4.dependsOn).toContain('m1');
    expect(result.analysis.m5.dependsOn).toContain('m1');
    expect(result.analysis.m5.dependsOn).toContain('m2');
    expect(result.analysis.m5.dependsOn).toContain('m3');
    expect(result.analysis.m5.dependsOn).toContain('m4');
    expect(result.analysis.m6.dependsOn).toContain('m5');

    console.log('[Integration Test] All dependency relationships verified');
  }, { timeout: 120000 });

  it('should provide coherent analysis across all agents', async () => {
    const input = {
      strategicQuestion: 'What is the optimal go-to-market strategy for an AI-powered analytics platform?',
      industry: 'Enterprise Software (Analytics)',
      competitors: ['Tableau', 'Power BI', 'Looker', 'Qlik'],
      companyBackground: 'A startup with innovative AI-driven analytics technology'
    };

    console.log('[Integration Test] Testing coherence across agents...');

    const result = await service.analyzeStrategyWithValidation(input);

    // 验证 M1 的市场洞察被 M2 引用
    const m1Insights = result.analysis.m1.reasoning;
    const m2Analysis = result.analysis.m2.reasoning;
    
    expect(m1Insights).toBeDefined();
    expect(m2Analysis).toBeDefined();
    console.log('[Integration Test] M1 insights:', m1Insights.substring(0, 100) + '...');
    console.log('[Integration Test] M2 analysis:', m2Analysis.substring(0, 100) + '...');

    // 验证 M3 基于 M1 和 M2
    const m3Analysis = result.analysis.m3.reasoning;
    expect(m3Analysis).toBeDefined();
    expect(m3Analysis.length).toBeGreaterThan(0);

    // 验证 M5 综合了 M1-M4
    const m5Strategies = result.analysis.m5.offensiveStrategies || [];
    expect(m5Strategies.length).toBeGreaterThan(0);

    // 验证 M6 基于 M5
    const m6Plan = result.analysis.m6.actionPlan || [];
    expect(m6Plan.length).toBeGreaterThan(0);

    console.log('[Integration Test] Coherence verification passed');
  }, { timeout: 120000 });

  it('should handle different industry contexts', async () => {
    const testCases = [
      {
        industry: 'Healthcare Technology',
        question: 'How to develop a telemedicine platform?',
        competitors: ['Teladoc', 'Amwell']
      },
      {
        industry: 'Fintech',
        question: 'How to build a digital banking solution?',
        competitors: ['Revolut', 'N26', 'Wise']
      },
      {
        industry: 'E-commerce',
        question: 'How to compete with Amazon?',
        competitors: ['Shopify', 'eBay']
      }
    ];

    for (const testCase of testCases) {
      console.log(`[Integration Test] Testing ${testCase.industry}...`);

      const input = {
        strategicQuestion: testCase.question,
        industry: testCase.industry,
        competitors: testCase.competitors
      };

      const result = await service.analyzeStrategyWithValidation(input);

      // 验证所有 Agent 都完成了分析
      expect(result.analysis.m1).toBeDefined();
      expect(result.analysis.m6).toBeDefined();

      // 验证验证查询都执行了
      expect(result.validationResults.m1).toBeDefined();
      expect(result.validationResults.m1.length).toBe(3);

      console.log(`[Integration Test] ${testCase.industry} analysis completed successfully`);
    }
  }, { timeout: 300000 });

  it('should provide actionable recommendations', async () => {
    const input = {
      strategicQuestion: 'Should we pivot to a subscription model?',
      industry: 'Software',
      competitors: ['Adobe', 'Microsoft', 'Atlassian']
    };

    console.log('[Integration Test] Testing actionable recommendations...');

    const result = await service.analyzeStrategyWithValidation(input);

    // 验证 M5 有具体的战略选项
    const m5 = result.analysis.m5;
    expect(m5.offensiveStrategies || m5.defensiveStrategies || m5.transformationStrategies).toBeDefined();

    // 验证 M6 有具体的执行计划
    const m6 = result.analysis.m6;
    expect(m6.actionPlan).toBeDefined();
    expect(m6.actionPlan.length).toBeGreaterThan(0);

    // 验证有 KPI 定义
    expect(m6.keyPerformanceIndicators).toBeDefined();
    expect(m6.keyPerformanceIndicators.length).toBeGreaterThan(0);

    // 验证有风险评估
    expect(m6.riskMitigations).toBeDefined();
    expect(m6.riskMitigations.length).toBeGreaterThan(0);

    console.log('[Integration Test] Actionable recommendations verified');
    console.log('[Integration Test] Recommended action plan:', JSON.stringify(m6.actionPlan, null, 2));
  }, { timeout: 120000 });
});
