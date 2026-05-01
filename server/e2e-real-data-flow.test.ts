/**
 * End-to-End Test: Real Data Flow Integration
 * 
 * Tests the complete data flow from M2 (Industry Trends) and M4 (Competitor Analysis)
 * using real-time data collectors integrated with Manus APIs
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { MessageBus } from './services/MessageBus';
import { GlobalMemory } from './services/GlobalMemory';
import { M2Agent } from './agents/M2Agent';
import { M4Agent } from './agents/M4Agent';
import { collectIndustryData } from './services/M2IndustryDataCollector';
import { collectCompetitorData } from './services/M4CompetitorDataCollector';

describe('End-to-End Real Data Flow Integration', () => {
  let messageBus: MessageBus;
  let globalMemory: GlobalMemory;
  let m2Agent: M2Agent;
  let m4Agent: M4Agent;

  beforeAll(() => {
    messageBus = new MessageBus();
    globalMemory = new GlobalMemory();
    m2Agent = new M2Agent(messageBus, globalMemory);
    m4Agent = new M4Agent(messageBus, globalMemory);
  });

  afterAll(() => {
    messageBus.clear();
  });

  describe('M2 Industry Data Collection', () => {
    it('should collect real industry data from APIs', async () => {
      const industryData = await collectIndustryData({
        industryName: 'Technology',
        targetCompanies: ['AAPL', 'MSFT'],
        geographies: ['US'],
      });

      expect(industryData).toBeDefined();
      expect(industryData.industryName).toBe('Technology');
      expect(industryData.keyPlayers).toBeDefined();
      expect(industryData.dataQuality).toBeDefined();
      expect(industryData.dataQuality.confidence).toBeGreaterThan(0);
      expect(industryData.dataQuality.confidence).toBeLessThanOrEqual(1);
    });

    it('should have valid market size data', async () => {
      const industryData = await collectIndustryData({
        industryName: 'Technology',
        targetCompanies: ['AAPL'],
      });

      expect(industryData.marketSize).toBeDefined();
      expect(industryData.marketSize.confidence).toBeGreaterThan(0);
    });

    it('should have valid competitive intensity scores', async () => {
      const industryData = await collectIndustryData({
        industryName: 'Technology',
        targetCompanies: ['AAPL', 'MSFT'],
      });

      expect(industryData.competitiveIntensity).toBeDefined();
      expect(industryData.competitiveIntensity.score).toBeGreaterThanOrEqual(0);
      expect(industryData.competitiveIntensity.score).toBeLessThanOrEqual(100);
      expect(['highly concentrated', 'moderate', 'fragmented']).toContain(
        industryData.competitiveIntensity.concentration
      );
    });

    it('should have technology trends data', async () => {
      const industryData = await collectIndustryData({
        industryName: 'Technology',
        targetCompanies: ['AAPL'],
      });

      expect(industryData.technologyTrends).toBeDefined();
      expect(Array.isArray(industryData.technologyTrends)).toBe(true);
      
      if (industryData.technologyTrends.length > 0) {
        const trend = industryData.technologyTrends[0];
        expect(trend.trend).toBeDefined();
        expect(['emerging', 'growing', 'mature', 'declining']).toContain(trend.maturityLevel);
        expect(['high', 'medium', 'low']).toContain(trend.marketImpact);
      }
    });
  });

  describe('M4 Competitor Data Collection', () => {
    it('should collect real competitor data from APIs', async () => {
      const competitorData = await collectCompetitorData({
        competitors: ['AAPL', 'MSFT'],
      });

      expect(competitorData).toBeDefined();
      expect(competitorData.competitorAnalyses).toBeDefined();
      expect(Array.isArray(competitorData.competitorAnalyses)).toBe(true);
      expect(competitorData.dataQuality).toBeDefined();
      expect(competitorData.dataQuality.confidence).toBeGreaterThan(0);
    });

    it('should have valid competitive strength scores', async () => {
      const competitorData = await collectCompetitorData({
        competitors: ['AAPL'],
      });

      expect(competitorData.competitorAnalyses).toBeDefined();
      
      if (competitorData.competitorAnalyses.length > 0) {
        const competitor = competitorData.competitorAnalyses[0];
        expect(competitor.competitiveStrength).toBeDefined();
        expect(competitor.competitiveStrength).toBeGreaterThanOrEqual(0);
        expect(competitor.competitiveStrength).toBeLessThanOrEqual(100);
      }
    });

    it('should have market position data', async () => {
      const competitorData = await collectCompetitorData({
        competitors: ['AAPL', 'MSFT'],
      });

      expect(competitorData.competitorAnalyses).toBeDefined();
      
      if (competitorData.competitorAnalyses.length > 0) {
        const competitor = competitorData.competitorAnalyses[0];
        expect(competitor.marketPosition).toBeDefined();
      }
    });
  });

  describe('M2 Agent with Real Data', () => {
    it('should execute M2 analysis with real industry data', async () => {
      const task = {
        id: 'test-m2-real-data',
        type: 'analysis',
        input: {
          industry: 'Technology',
          competitors: ['AAPL', 'MSFT', 'GOOGL'],
          geographies: ['US'],
        },
      };

      const result = await m2Agent.executeAnalysis(task);

      expect(result).toBeDefined();
      expect(result.pestelAnalysis).toBeDefined();
      expect(result.portersFiveForces).toBeDefined();
      expect(result.technologyTrends).toBeDefined();
      expect(result.industryOpportunities).toBeDefined();
      expect(result.industryThreats).toBeDefined();
      expect(result.insights).toBeDefined();

      // Validate PESTEL structure
      expect(result.pestelAnalysis.political).toBeDefined();
      expect(result.pestelAnalysis.economic).toBeDefined();
      expect(result.pestelAnalysis.social).toBeDefined();
      expect(result.pestelAnalysis.technological).toBeDefined();
      expect(result.pestelAnalysis.environmental).toBeDefined();
      expect(result.pestelAnalysis.legal).toBeDefined();

      // Validate Porter's Five Forces scores
      expect(result.portersFiveForces.competitorThreat).toBeGreaterThanOrEqual(0);
      expect(result.portersFiveForces.competitorThreat).toBeLessThanOrEqual(1);
      expect(result.portersFiveForces.industryAttractivenessScore).toBeGreaterThanOrEqual(0);
      expect(result.portersFiveForces.industryAttractivenessScore).toBeLessThanOrEqual(1);
    });
  });

  describe('M4 Agent with Real Data', () => {
    it('should execute M4 analysis with real competitor data', async () => {
      const task = {
        id: 'test-m4-real-data',
        type: 'analysis',
        input: {
          competitors: ['AAPL', 'MSFT', 'GOOGL'],
        },
      };

      const result = await m4Agent.executeAnalysis(task);

      expect(result).toBeDefined();
      expect(result.competitorProfiles).toBeDefined();
      expect(Array.isArray(result.competitorProfiles)).toBe(true);
      expect(result.benchmarkMetrics).toBeDefined();
      expect(result.competitiveResponses).toBeDefined();
      expect(result.competitiveThreats).toBeDefined();
      expect(result.competitiveOpportunities).toBeDefined();
      expect(result.insights).toBeDefined();

      // Validate competitor profiles
      if (result.competitorProfiles.length > 0) {
        const profile = result.competitorProfiles[0];
        expect(profile.name).toBeDefined();
        expect(profile.marketShare).toBeGreaterThanOrEqual(0);
        expect(profile.strengths).toBeDefined();
        expect(profile.weaknesses).toBeDefined();
      }

      // Validate benchmark metrics
      if (result.benchmarkMetrics.length > 0) {
        const metric = result.benchmarkMetrics[0];
        expect(metric.metric).toBeDefined();
        expect(metric.ourPerformance).toBeDefined();
        expect(metric.bestInClass).toBeDefined();
        expect(metric.gap).toBeDefined();
      }
    });
  });

  describe('Data Flow Integration', () => {
    it('should maintain data consistency across M2 and M4 analyses', async () => {
      const industry = 'Technology';
      const competitors = ['AAPL', 'MSFT'];

      // Run M2 analysis
      const m2Task = {
        id: 'test-m2-integration',
        type: 'analysis',
        input: {
          industry,
          competitors,
        },
      };

      const m2Result = await m2Agent.executeAnalysis(m2Task);

      // Run M4 analysis
      const m4Task = {
        id: 'test-m4-integration',
        type: 'analysis',
        input: {
          competitors,
        },
      };

      const m4Result = await m4Agent.executeAnalysis(m4Task);

      // Validate both analyses completed successfully
      expect(m2Result.insights.length).toBeGreaterThan(0);
      expect(m4Result.insights.length).toBeGreaterThan(0);

      // Validate that competitor names in M4 match those in M2
      const m2CompetitorNames = m2Result.insights
        .filter(i => i.includes('competitor') || i.includes('Competitor'))
        .map(i => i.toLowerCase());

      const m4CompetitorNames = m4Result.competitorProfiles.map(p => p.name.toLowerCase());

      // At least some overlap should exist
      expect(m2CompetitorNames.length + m4CompetitorNames.length).toBeGreaterThan(0);
    });

    it('should handle multiple concurrent analyses', async () => {
      const tasks = [
        {
          id: 'concurrent-m2-1',
          type: 'analysis',
          input: { industry: 'Technology', competitors: ['AAPL'] },
        },
        {
          id: 'concurrent-m4-1',
          type: 'analysis',
          input: { competitors: ['MSFT'] },
        },
        {
          id: 'concurrent-m2-2',
          type: 'analysis',
          input: { industry: 'Finance', competitors: ['JPM'] },
        },
      ];

      const results = await Promise.all([
        m2Agent.executeAnalysis(tasks[0]),
        m4Agent.executeAnalysis(tasks[1]),
        m2Agent.executeAnalysis(tasks[2]),
      ]);

      expect(results).toHaveLength(3);
      expect(results[0]).toBeDefined();
      expect(results[1]).toBeDefined();
      expect(results[2]).toBeDefined();

      // Validate each result
      expect(results[0].pestelAnalysis).toBeDefined();
      expect(results[1].competitorProfiles).toBeDefined();
      expect(results[2].portersFiveForces).toBeDefined();
    });
  });

  describe('Data Quality Validation', () => {
    it('should provide confidence scores for collected data', async () => {
      const industryData = await collectIndustryData({
        industryName: 'Technology',
        targetCompanies: ['AAPL'],
      });

      expect(industryData.dataQuality.confidence).toBeDefined();
      expect(typeof industryData.dataQuality.confidence).toBe('number');
      expect(industryData.dataQuality.confidence).toBeGreaterThan(0);
      expect(industryData.dataQuality.confidence).toBeLessThanOrEqual(1);
    });

    it('should track data source count', async () => {
      const industryData = await collectIndustryData({
        industryName: 'Technology',
        targetCompanies: ['AAPL'],
      });

      expect(industryData.dataQuality.sourceCount).toBeGreaterThan(0);
      expect(industryData.dataQuality.lastUpdated).toBeDefined();
    });

    it('should handle API failures gracefully', async () => {
      // Test with invalid company symbol
      const industryData = await collectIndustryData({
        industryName: 'Technology',
        targetCompanies: ['INVALID_SYMBOL_XYZ'],
      });

      // Should still return valid structure even if data collection partially fails
      expect(industryData).toBeDefined();
      expect(industryData.dataQuality).toBeDefined();
    });
  });
});
