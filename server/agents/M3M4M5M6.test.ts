/**
 * Unit Tests for M3-M6 Agents
 * 
 * Tests cover:
 * - Individual agent analysis execution
 * - Cross-module perception and data retrieval
 * - Output structure validation
 * - Error handling
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { M3Agent } from './M3Agent';
import { M4Agent } from './M4Agent';
import { M5Agent } from './M5Agent';
import { M6Agent } from './M6Agent';
import { MessageBus } from '../services/MessageBus';
import { GlobalMemory } from '../services/GlobalMemory';
import { Task } from './BaseAgent';

describe('M3-M6 Agents Integration Tests', () => {
  let messageBus: MessageBus;
  let globalMemory: GlobalMemory;
  let m3Agent: M3Agent;
  let m4Agent: M4Agent;
  let m5Agent: M5Agent;
  let m6Agent: M6Agent;

  const mockTask: Task = {
    id: 'task-001',
    propositionId: 1,
    agentId: 'M3',
    taskType: 'strategic_analysis',
    input: {
      businessProposition: 'Test business proposition',
      industry: 'Technology',
      marketSize: 1000000000,
    },
    createdAt: new Date(),
  };

  beforeEach(() => {
    messageBus = new MessageBus();
    globalMemory = new GlobalMemory();
    m3Agent = new M3Agent(messageBus, globalMemory);
    m4Agent = new M4Agent(messageBus, globalMemory);
    m5Agent = new M5Agent(messageBus, globalMemory);
    m6Agent = new M6Agent(messageBus, globalMemory);
  });

  describe('M3Agent - Value Chain Analysis', () => {
    it('should execute M3 analysis and return valid output structure', async () => {
      const result = await m3Agent.executeAnalysis(mockTask);

      expect(result).toBeDefined();
      expect(result.valueChainActivities).toBeInstanceOf(Array);
      expect(result.coreCompetencies).toBeInstanceOf(Array);
      expect(result.strengthAreas).toBeInstanceOf(Array);
      expect(result.weaknessAreas).toBeInstanceOf(Array);
      expect(result.capabilityGaps).toBeInstanceOf(Array);
      expect(result.insights).toBeInstanceOf(Array);
    });

    it('should identify value chain activities with required properties', async () => {
      const result = await m3Agent.executeAnalysis(mockTask);

      expect(result.valueChainActivities.length).toBeGreaterThan(0);
      result.valueChainActivities.forEach(activity => {
        expect(activity).toHaveProperty('name');
        expect(activity).toHaveProperty('category');
        expect(activity).toHaveProperty('costPercentage');
        expect(activity).toHaveProperty('valueContribution');
        expect(activity).toHaveProperty('efficiency');
        expect(['primary', 'support']).toContain(activity.category);
        expect(activity.costPercentage).toBeGreaterThanOrEqual(0);
        expect(activity.valueContribution).toBeGreaterThanOrEqual(0);
        expect(activity.valueContribution).toBeLessThanOrEqual(1);
        expect(activity.efficiency).toBeGreaterThanOrEqual(0);
        expect(activity.efficiency).toBeLessThanOrEqual(1);
      });
    });

    it('should identify core competencies with VRIO analysis', async () => {
      const result = await m3Agent.executeAnalysis(mockTask);

      expect(result.coreCompetencies.length).toBeGreaterThan(0);
      result.coreCompetencies.forEach(competency => {
        expect(competency).toHaveProperty('name');
        expect(competency).toHaveProperty('vrioScore');
        expect(competency).toHaveProperty('description');
        expect(competency).toHaveProperty('developmentTime');
        
        const vrio = competency.vrioScore;
        expect(vrio.value).toBeGreaterThanOrEqual(0);
        expect(vrio.value).toBeLessThanOrEqual(1);
        expect(vrio.rarity).toBeGreaterThanOrEqual(0);
        expect(vrio.rarity).toBeLessThanOrEqual(1);
        expect(vrio.imitability).toBeGreaterThanOrEqual(0);
        expect(vrio.imitability).toBeLessThanOrEqual(1);
        expect(vrio.organization).toBeGreaterThanOrEqual(0);
        expect(vrio.organization).toBeLessThanOrEqual(1);
        expect(['sustained', 'temporary', 'none']).toContain(vrio.competitiveAdvantage);
      });
    });

    it('should generate insights based on analysis', async () => {
      const result = await m3Agent.executeAnalysis(mockTask);

      expect(result.insights.length).toBeGreaterThan(0);
      result.insights.forEach(insight => {
        expect(typeof insight).toBe('string');
        expect(insight.length).toBeGreaterThan(0);
      });
    });

    it('should store result in global memory with correct key', async () => {
      const m3Task = { ...mockTask, agentId: 'M3' };
      const result = await m3Agent.execute(m3Task);

      expect(result.status).toBe('success');
      
      const storedResult = await globalMemory.getSessionContext(`task_result_${m3Task.id}_M3`);
      expect(storedResult).toBeDefined();
      expect(storedResult).toEqual(result.output);
    });
  });

  describe('M4Agent - Competitive Analysis', () => {
    it('should execute M4 analysis and return valid output structure', async () => {
      const result = await m4Agent.executeAnalysis(mockTask);

      expect(result).toBeDefined();
      expect(result.competitorProfiles).toBeInstanceOf(Array);
      expect(result.benchmarkMetrics).toBeInstanceOf(Array);
      expect(result.competitiveResponses).toBeInstanceOf(Array);
      expect(result.competitiveThreats).toBeInstanceOf(Array);
      expect(result.competitiveOpportunities).toBeInstanceOf(Array);
      expect(result.insights).toBeInstanceOf(Array);
    });

    it('should identify competitor profiles with required properties', async () => {
      const result = await m4Agent.executeAnalysis(mockTask);

      expect(result.competitorProfiles.length).toBeGreaterThan(0);
      result.competitorProfiles.forEach(profile => {
        expect(profile).toHaveProperty('name');
        expect(profile).toHaveProperty('marketShare');
        expect(profile).toHaveProperty('strengths');
        expect(profile).toHaveProperty('weaknesses');
        expect(profile).toHaveProperty('strategicFocus');
        expect(profile).toHaveProperty('financialHealth');
        expect(profile.marketShare).toBeGreaterThanOrEqual(0);
        expect(profile.marketShare).toBeLessThanOrEqual(1);
        expect(profile.financialHealth).toBeGreaterThanOrEqual(0);
        expect(profile.financialHealth).toBeLessThanOrEqual(1);
      });
    });

    it('should conduct benchmarking with valid metrics', async () => {
      const result = await m4Agent.executeAnalysis(mockTask);

      expect(result.benchmarkMetrics.length).toBeGreaterThan(0);
      result.benchmarkMetrics.forEach(metric => {
        expect(metric).toHaveProperty('metric');
        expect(metric).toHaveProperty('ourPerformance');
        expect(metric).toHaveProperty('bestInClass');
        expect(metric).toHaveProperty('gap');
        expect(metric).toHaveProperty('importance');
        expect(metric.ourPerformance).toBeGreaterThanOrEqual(0);
        expect(metric.ourPerformance).toBeLessThanOrEqual(1);
        expect(metric.bestInClass).toBeGreaterThanOrEqual(0);
        expect(metric.bestInClass).toBeLessThanOrEqual(1);
        expect(metric.importance).toBeGreaterThanOrEqual(0);
        expect(metric.importance).toBeLessThanOrEqual(1);
      });
    });

    it('should predict competitive responses', async () => {
      const result = await m4Agent.executeAnalysis(mockTask);

      expect(result.competitiveResponses.length).toBeGreaterThan(0);
      result.competitiveResponses.forEach(response => {
        expect(response).toHaveProperty('scenario');
        expect(response).toHaveProperty('likelyResponse');
        expect(response).toHaveProperty('probability');
        expect(response).toHaveProperty('timeToRespond');
        expect(response.probability).toBeGreaterThanOrEqual(0);
        expect(response.probability).toBeLessThanOrEqual(1);
      });
    });
  });

  describe('M5Agent - Strategic Options Generation', () => {
    it('should execute M5 analysis and return valid output structure', async () => {
      const result = await m5Agent.executeAnalysis(mockTask);

      expect(result).toBeDefined();
      expect(result.offensiveStrategies).toBeInstanceOf(Array);
      expect(result.defensiveStrategies).toBeInstanceOf(Array);
      expect(result.transformationStrategies).toBeInstanceOf(Array);
      expect(result.recommendedScenario).toBeDefined();
      expect(result.alternativeScenarios).toBeInstanceOf(Array);
      expect(result.insights).toBeInstanceOf(Array);
    });

    it('should generate strategic options with valid properties', async () => {
      const result = await m5Agent.executeAnalysis(mockTask);

      const allStrategies = [
        ...result.offensiveStrategies,
        ...result.defensiveStrategies,
        ...result.transformationStrategies,
      ];

      expect(allStrategies.length).toBeGreaterThan(0);
      allStrategies.forEach(strategy => {
        expect(strategy).toHaveProperty('name');
        expect(strategy).toHaveProperty('type');
        expect(strategy).toHaveProperty('description');
        expect(strategy).toHaveProperty('expectedROI');
        expect(strategy).toHaveProperty('implementationDifficulty');
        expect(strategy).toHaveProperty('timeToMarket');
        expect(strategy).toHaveProperty('requiredInvestment');
        expect(strategy).toHaveProperty('riskLevel');
        expect(['offensive', 'defensive', 'transformation']).toContain(strategy.type);
        expect(strategy.expectedROI).toBeGreaterThanOrEqual(0);
        expect(strategy.expectedROI).toBeLessThanOrEqual(1);
        expect(strategy.implementationDifficulty).toBeGreaterThanOrEqual(0);
        expect(strategy.implementationDifficulty).toBeLessThanOrEqual(1);
        expect(strategy.riskLevel).toBeGreaterThanOrEqual(0);
        expect(strategy.riskLevel).toBeLessThanOrEqual(1);
      });
    });

    it('should provide recommended scenario with evaluation score', async () => {
      const result = await m5Agent.executeAnalysis(mockTask);

      expect(result.recommendedScenario).toHaveProperty('name');
      expect(result.recommendedScenario).toHaveProperty('options');
      expect(result.recommendedScenario).toHaveProperty('overallScore');
      expect(result.recommendedScenario).toHaveProperty('pros');
      expect(result.recommendedScenario).toHaveProperty('cons');
      expect(result.recommendedScenario.overallScore).toBeGreaterThanOrEqual(0);
      expect(result.recommendedScenario.overallScore).toBeLessThanOrEqual(1);
      expect(result.recommendedScenario.pros.length).toBeGreaterThan(0);
      expect(result.recommendedScenario.cons.length).toBeGreaterThan(0);
    });

    it('should generate alternative scenarios', async () => {
      const result = await m5Agent.executeAnalysis(mockTask);

      expect(result.alternativeScenarios.length).toBeGreaterThan(0);
      result.alternativeScenarios.forEach(scenario => {
        expect(scenario).toHaveProperty('name');
        expect(scenario).toHaveProperty('options');
        expect(scenario).toHaveProperty('overallScore');
        expect(scenario.overallScore).toBeGreaterThanOrEqual(0);
        expect(scenario.overallScore).toBeLessThanOrEqual(1);
      });
    });
  });

  describe('M6Agent - Strategic Implementation', () => {
    it('should execute M6 analysis and return valid output structure', async () => {
      const result = await m6Agent.executeAnalysis(mockTask);

      expect(result).toBeDefined();
      expect(result.actionPlan).toBeInstanceOf(Array);
      expect(result.keyPerformanceIndicators).toBeInstanceOf(Array);
      expect(result.riskMitigations).toBeInstanceOf(Array);
      expect(result.milestones).toBeInstanceOf(Array);
      expect(result.successCriteria).toBeInstanceOf(Array);
      expect(result.insights).toBeInstanceOf(Array);
    });

    it('should generate action plan with required properties', async () => {
      const result = await m6Agent.executeAnalysis(mockTask);

      expect(result.actionPlan.length).toBeGreaterThan(0);
      result.actionPlan.forEach(action => {
        expect(action).toHaveProperty('name');
        expect(action).toHaveProperty('description');
        expect(action).toHaveProperty('owner');
        expect(action).toHaveProperty('timeline');
        expect(action).toHaveProperty('budget');
        expect(action).toHaveProperty('priority');
        expect(action).toHaveProperty('dependencies');
        expect(['critical', 'high', 'medium', 'low']).toContain(action.priority);
        expect(action.budget).toBeGreaterThanOrEqual(0);
      });
    });

    it('should define KPIs with baseline and target', async () => {
      const result = await m6Agent.executeAnalysis(mockTask);

      expect(result.keyPerformanceIndicators.length).toBeGreaterThan(0);
      result.keyPerformanceIndicators.forEach(kpi => {
        expect(kpi).toHaveProperty('name');
        expect(kpi).toHaveProperty('target');
        expect(kpi).toHaveProperty('baseline');
        expect(kpi).toHaveProperty('unit');
        expect(kpi).toHaveProperty('frequency');
        expect(kpi).toHaveProperty('owner');
      });
    });

    it('should identify and mitigate risks', async () => {
      const result = await m6Agent.executeAnalysis(mockTask);

      expect(result.riskMitigations.length).toBeGreaterThan(0);
      result.riskMitigations.forEach(risk => {
        expect(risk).toHaveProperty('risk');
        expect(risk).toHaveProperty('probability');
        expect(risk).toHaveProperty('impact');
        expect(risk).toHaveProperty('mitigationStrategy');
        expect(risk).toHaveProperty('owner');
        expect(risk.probability).toBeGreaterThanOrEqual(0);
        expect(risk.probability).toBeLessThanOrEqual(1);
        expect(risk.impact).toBeGreaterThanOrEqual(0);
        expect(risk.impact).toBeLessThanOrEqual(1);
      });
    });

    it('should define success criteria', async () => {
      const result = await m6Agent.executeAnalysis(mockTask);

      expect(result.successCriteria.length).toBeGreaterThan(0);
      result.successCriteria.forEach(criterion => {
        expect(typeof criterion).toBe('string');
        expect(criterion.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Cross-Module Perception', () => {
    it('should retrieve M3 results from global memory in M4', async () => {
      const m3Task = { ...mockTask, agentId: 'M3' };
      const m4Task = { ...mockTask, agentId: 'M4' };

      await m3Agent.execute(m3Task);
      const m4Result = await m4Agent.executeAnalysis(m4Task);

      expect(m4Result.crossModuleAlignments).toBeDefined();
      expect(m4Result.crossModuleAlignments?.m3_internal_capabilities).toBeDefined();
    });

    it('should retrieve M1-M4 results from global memory in M5', async () => {
      const m5Task = { ...mockTask, agentId: 'M5' };
      const m5Result = await m5Agent.executeAnalysis(m5Task);

      expect(m5Result.crossModuleAlignments).toBeDefined();
      expect(m5Result.crossModuleAlignments?.m1_m2_m3_m4_synthesis).toBeDefined();
    });

    it('should retrieve M5 results from global memory in M6', async () => {
      const m6Task = { ...mockTask, agentId: 'M6' };
      const m6Result = await m6Agent.executeAnalysis(m6Task);

      expect(m6Result.crossModuleAlignments).toBeDefined();
      expect(m6Result.crossModuleAlignments?.m5_strategy_decoded).toBeDefined();
    });
  });

  describe('Error Handling', () => {
    it('should handle missing task input gracefully', async () => {
      const invalidTask: Task = {
        id: 'task-invalid',
        propositionId: 1,
        agentId: 'M3',
        taskType: 'strategic_analysis',
        input: {},
        createdAt: new Date(),
      };

      const result = await m3Agent.execute(invalidTask);
      expect(result.status).toBe('success');
      expect(result.output).toBeDefined();
    });

    it('should log errors when analysis fails', async () => {
      const m3Task = { ...mockTask, agentId: 'M3' };
      const result = await m3Agent.execute(m3Task);

      expect(result.logs).toBeInstanceOf(Array);
      expect(result.logs.length).toBeGreaterThan(0);
    });
  });
});
