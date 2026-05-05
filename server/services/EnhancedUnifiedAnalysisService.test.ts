import { describe, it, expect, beforeAll, vi } from 'vitest';
import { EnhancedUnifiedAnalysisService } from './EnhancedUnifiedAnalysisService';
import { DeepSeekProvider } from '../_core/deepseek';

// Mock DeepSeekProvider
vi.mock('../_core/deepseek', () => {
  return {
    DeepSeekProvider: vi.fn().mockImplementation(() => ({
      thinkingCompleteWithSystem: vi.fn().mockResolvedValue({
        thinking: 'Mock thinking process',
        answer: JSON.stringify({
          m1: {
            customerPain: ['High cost', 'Poor UX'],
            marketSize: '$10B',
            marketGrowth: '20% YoY',
            targetSegments: ['Enterprise', 'SMB'],
            marketOpportunities: ['AI integration', 'Mobile-first'],
            reasoning: 'Based on JTBD analysis'
          },
          m2: {
            pestelAnalysis: {
              political: 'Favorable regulations',
              economic: 'Strong growth',
              social: 'Digital transformation',
              technological: 'AI/ML adoption',
              environmental: 'Sustainability focus',
              legal: 'GDPR compliance'
            },
            porterForces: {
              threatOfNewEntrants: 0.7,
              bargainingPowerOfSuppliers: 0.5,
              bargainingPowerOfBuyers: 0.8,
              threatOfSubstitutes: 0.6,
              competitiveRivalry: 0.9
            },
            industryTrends: ['Cloud migration', 'AI adoption'],
            industryOpportunities: ['Market consolidation', 'New segments'],
            industryThreats: ['Price pressure', 'New entrants'],
            reasoning: 'Based on PESTEL and Porter analysis',
            dependsOn: ['m1']
          },
          m3: {
            valueChainActivities: [
              {
                activity: 'R&D',
                description: 'Product development',
                costPercentage: 20,
                valueContribution: 'High'
              }
            ],
            coreCompetencies: ['Technology', 'Brand'],
            strengthAreas: ['Innovation', 'Customer service'],
            weaknessAreas: ['Distribution', 'Cost structure'],
            capabilityGaps: ['International presence', 'AI capabilities'],
            reasoning: 'Based on value chain analysis',
            dependsOn: ['m1', 'm2']
          },
          m4: {
            competitorProfiles: [
              {
                name: 'Competitor A',
                marketShare: '30%',
                strengths: ['Scale', 'Brand'],
                weaknesses: ['Legacy tech', 'Slow innovation'],
                strategy: 'Market consolidation'
              }
            ],
            benchmarkMetrics: {
              'Time to market': 'Competitor A: 6 months, Us: 3 months',
              'Customer satisfaction': 'Competitor A: 7.5/10, Us: 8.2/10'
            },
            competitiveThreats: ['Price war', 'Market share loss'],
            competitiveOpportunities: ['Niche markets', 'Technology differentiation'],
            competitiveResponses: ['Aggressive pricing', 'Product bundling'],
            reasoning: 'Based on competitive analysis',
            dependsOn: ['m1', 'm3']
          },
          m5: {
            offensiveStrategies: [
              {
                name: 'Market expansion',
                description: 'Enter new geographic markets',
                roi: '150%',
                difficulty: 0.7,
                risk: 0.6
              }
            ],
            defensiveStrategies: [
              {
                name: 'Cost optimization',
                description: 'Reduce operational costs',
                roi: '50%',
                difficulty: 0.4,
                risk: 0.3
              }
            ],
            transformationStrategies: [
              {
                name: 'Digital transformation',
                description: 'Modernize technology stack',
                roi: '200%',
                difficulty: 0.8,
                risk: 0.7
              }
            ],
            recommendedScenario: {
              name: 'Balanced growth',
              rationale: 'Combine offensive and defensive strategies',
              expectedOutcome: 'Sustainable growth',
              timeframe: '24 months',
              investmentRequired: '$50M'
            },
            reasoning: 'Based on SWOT and Ansoff analysis',
            dependsOn: ['m1', 'm2', 'm3', 'm4']
          },
          m6: {
            actionPlan: [
              {
                phase: 'Phase 1',
                duration: '6 months',
                actions: ['Hire team', 'Build infrastructure'],
                owner: 'CTO'
              }
            ],
            keyPerformanceIndicators: [
              {
                metric: 'Revenue growth',
                target: '50%',
                timeline: 'Q4 2026'
              }
            ],
            riskMitigations: [
              {
                risk: 'Market adoption',
                probability: 0.6,
                impact: 0.8,
                mitigationStrategy: 'Early customer engagement'
              }
            ],
            milestones: [
              {
                description: 'MVP launch',
                timeline: '3 months',
                successCriteria: '1000 users'
              }
            ],
            successCriteria: ['Revenue target', 'Customer satisfaction'],
            reasoning: 'Based on strategic options',
            dependsOn: ['m5']
          }
        })
      })
    }))
  };
});

describe('EnhancedUnifiedAnalysisService', () => {
  let service: EnhancedUnifiedAnalysisService;
  let mockDeepSeekProvider: any;

  beforeAll(() => {
    mockDeepSeekProvider = new DeepSeekProvider();
    service = new EnhancedUnifiedAnalysisService(mockDeepSeekProvider);
  });

  it('should initialize with DeepSeekProvider', () => {
    expect(service).toBeDefined();
  });

  it('should have validation queries for all agents', () => {
    const agents = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'];
    for (const agent of agents) {
      expect((service as any).validationQueries[agent]).toBeDefined();
      expect((service as any).validationQueries[agent].length).toBe(3);
    }
  });

  it('should have correct validation queries for M1', () => {
    const m1Queries = (service as any).validationQueries.m1;
    expect(m1Queries[0].question).toBe('How to identify unmet customer needs?');
    expect(m1Queries[0].theory).toContain('Jobs-to-be-Done');
  });

  it('should have correct validation queries for M2', () => {
    const m2Queries = (service as any).validationQueries.m2;
    expect(m2Queries[0].question).toBe('How to assess policy impact on our industry?');
    expect(m2Queries[0].theory).toContain('PESTEL');
  });

  it('should have correct validation queries for M3', () => {
    const m3Queries = (service as any).validationQueries.m3;
    expect(m3Queries[0].question).toBe('What are our core competencies and competitive advantages?');
    expect(m3Queries[0].theory).toContain('Resource-Based View');
  });

  it('should have correct validation queries for M4', () => {
    const m4Queries = (service as any).validationQueries.m4;
    expect(m4Queries[0].question).toBe('What are the key competitors in our market?');
    expect(m4Queries[0].theory).toContain('Competitive Landscape');
  });

  it('should have correct validation queries for M5', () => {
    const m5Queries = (service as any).validationQueries.m5;
    expect(m5Queries[0].question).toBe('What are our strategic options?');
    expect(m5Queries[0].theory).toContain('SWOT');
  });

  it('should have correct validation queries for M6', () => {
    const m6Queries = (service as any).validationQueries.m6;
    expect(m6Queries[0].question).toBe('How to structure the execution plan?');
    expect(m6Queries[0].theory).toContain('Project Management');
  });

  it('should build enhanced system prompt with theory foundations', () => {
    const prompt = (service as any).buildEnhancedSystemPrompt();
    expect(prompt).toContain('Jobs-to-be-Done');
    expect(prompt).toContain('Porter');
    expect(prompt).toContain('PESTEL');
    expect(prompt).toContain('Blue Ocean');
    expect(prompt).toContain('Resource-Based View');
  });

  it('should build enhanced system prompt with dependency relationships', () => {
    const prompt = (service as any).buildEnhancedSystemPrompt();
    expect(prompt).toContain('depends_on');
    expect(prompt).toContain('["m1"]');
    expect(prompt).toContain('["m1", "m2"]');
  });

  it('should build enhanced system prompt with validation queries', () => {
    const prompt = (service as any).buildEnhancedSystemPrompt();
    expect(prompt).toContain('How to identify unmet customer needs?');
    expect(prompt).toContain('How to assess policy impact on our industry?');
    expect(prompt).toContain('What are our core competencies and competitive advantages?');
  });

  it('should build enhanced user prompt with strategic question', () => {
    const input = {
      strategicQuestion: 'How to enter the Asian market?',
      industry: 'SaaS',
      competitors: ['Salesforce', 'HubSpot']
    };
    const prompt = (service as any).buildEnhancedUserPrompt(input);
    expect(prompt).toContain('How to enter the Asian market?');
    expect(prompt).toContain('SaaS');
    expect(prompt).toContain('Salesforce');
  });

  it('should analyze strategy with validation queries', async () => {
    const input = {
      strategicQuestion: 'How to enter the Asian market?',
      industry: 'SaaS',
      competitors: ['Salesforce', 'HubSpot']
    };

    const result = await service.analyzeStrategyWithValidation(input);

    expect(result).toBeDefined();
    expect(result.analysis).toBeDefined();
    expect(result.validationResults).toBeDefined();
    expect(result.evidenceChains).toBeDefined();
  });

  it('should have M1-M6 analysis in the result', async () => {
    const input = {
      strategicQuestion: 'How to enter the Asian market?',
      industry: 'SaaS',
      competitors: ['Salesforce', 'HubSpot']
    };

    const result = await service.analyzeStrategyWithValidation(input);

    expect(result.analysis.m1).toBeDefined();
    expect(result.analysis.m2).toBeDefined();
    expect(result.analysis.m3).toBeDefined();
    expect(result.analysis.m4).toBeDefined();
    expect(result.analysis.m5).toBeDefined();
    expect(result.analysis.m6).toBeDefined();
  });

  it('should have validation results for all agents', async () => {
    const input = {
      strategicQuestion: 'How to enter the Asian market?',
      industry: 'SaaS',
      competitors: ['Salesforce', 'HubSpot']
    };

    const result = await service.analyzeStrategyWithValidation(input);

    expect(result.validationResults.m1).toBeDefined();
    expect(result.validationResults.m2).toBeDefined();
    expect(result.validationResults.m3).toBeDefined();
    expect(result.validationResults.m4).toBeDefined();
    expect(result.validationResults.m5).toBeDefined();
    expect(result.validationResults.m6).toBeDefined();
  });

  it('should have evidence chains for all agents', async () => {
    const input = {
      strategicQuestion: 'How to enter the Asian market?',
      industry: 'SaaS',
      competitors: ['Salesforce', 'HubSpot']
    };

    const result = await service.analyzeStrategyWithValidation(input);

    expect(result.evidenceChains.m1).toBeDefined();
    expect(result.evidenceChains.m2).toBeDefined();
    expect(result.evidenceChains.m3).toBeDefined();
    expect(result.evidenceChains.m4).toBeDefined();
    expect(result.evidenceChains.m5).toBeDefined();
    expect(result.evidenceChains.m6).toBeDefined();
  });

  it('should have correct M1 analysis structure', async () => {
    const input = {
      strategicQuestion: 'How to enter the Asian market?',
      industry: 'SaaS',
      competitors: ['Salesforce', 'HubSpot']
    };

    const result = await service.analyzeStrategyWithValidation(input);
    const m1 = result.analysis.m1;

    expect(m1.customerPain).toBeDefined();
    expect(m1.marketSize).toBeDefined();
    expect(m1.marketGrowth).toBeDefined();
    expect(m1.targetSegments).toBeDefined();
    expect(m1.marketOpportunities).toBeDefined();
    expect(m1.reasoning).toBeDefined();
  });

  it('should have correct M2 analysis structure with PESTEL', async () => {
    const input = {
      strategicQuestion: 'How to enter the Asian market?',
      industry: 'SaaS',
      competitors: ['Salesforce', 'HubSpot']
    };

    const result = await service.analyzeStrategyWithValidation(input);
    const m2 = result.analysis.m2;

    expect(m2.pestelAnalysis).toBeDefined();
    expect(m2.pestelAnalysis.political).toBeDefined();
    expect(m2.pestelAnalysis.economic).toBeDefined();
    expect(m2.pestelAnalysis.social).toBeDefined();
    expect(m2.pestelAnalysis.technological).toBeDefined();
    expect(m2.pestelAnalysis.environmental).toBeDefined();
    expect(m2.pestelAnalysis.legal).toBeDefined();
  });

  it('should have correct M2 analysis structure with Porter forces', async () => {
    const input = {
      strategicQuestion: 'How to enter the Asian market?',
      industry: 'SaaS',
      competitors: ['Salesforce', 'HubSpot']
    };

    const result = await service.analyzeStrategyWithValidation(input);
    const m2 = result.analysis.m2;

    expect(m2.porterForces).toBeDefined();
    expect(m2.porterForces.threatOfNewEntrants).toBeDefined();
    expect(m2.porterForces.bargainingPowerOfSuppliers).toBeDefined();
    expect(m2.porterForces.bargainingPowerOfBuyers).toBeDefined();
    expect(m2.porterForces.threatOfSubstitutes).toBeDefined();
    expect(m2.porterForces.competitiveRivalry).toBeDefined();
  });

  it('should have M2 dependency on M1', async () => {
    const input = {
      strategicQuestion: 'How to enter the Asian market?',
      industry: 'SaaS',
      competitors: ['Salesforce', 'HubSpot']
    };

    const result = await service.analyzeStrategyWithValidation(input);
    const m2 = result.analysis.m2;

    expect(m2.dependsOn).toBeDefined();
    expect(m2.dependsOn).toContain('m1');
  });

  it('should have M5 dependency on M1-M4', async () => {
    const input = {
      strategicQuestion: 'How to enter the Asian market?',
      industry: 'SaaS',
      competitors: ['Salesforce', 'HubSpot']
    };

    const result = await service.analyzeStrategyWithValidation(input);
    const m5 = result.analysis.m5;

    expect(m5.dependsOn).toBeDefined();
    expect(m5.dependsOn).toContain('m1');
    expect(m5.dependsOn).toContain('m2');
    expect(m5.dependsOn).toContain('m3');
    expect(m5.dependsOn).toContain('m4');
  });

  it('should have M6 dependency on M5', async () => {
    const input = {
      strategicQuestion: 'How to enter the Asian market?',
      industry: 'SaaS',
      competitors: ['Salesforce', 'HubSpot']
    };

    const result = await service.analyzeStrategyWithValidation(input);
    const m6 = result.analysis.m6;

    expect(m6.dependsOn).toBeDefined();
    expect(m6.dependsOn).toContain('m5');
  });
});
