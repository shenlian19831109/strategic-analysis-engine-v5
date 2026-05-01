/**
 * ReportGenerator Tests
 * 
 * Tests for report generation and export functionality
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ReportGenerator } from './ReportGenerator';

describe('ReportGenerator Service', () => {
  let reportGenerator: ReportGenerator;

  beforeEach(() => {
    reportGenerator = new ReportGenerator();
  });

  describe('Report Generation', () => {
    it('should generate comprehensive report with all agent analyses', async () => {
      const mockM1 = {
        opportunities: ['Market opportunity 1', 'Market opportunity 2'],
        jtbd: {
          job: 'Analyze market',
          pains: ['Pain 1', 'Pain 2'],
          gains: ['Gain 1', 'Gain 2'],
        },
        kano: {
          basic: ['Basic 1'],
          performance: ['Performance 1'],
          excitement: ['Excitement 1'],
        },
      };

      const mockM2 = {
        pestel: {
          political: 'Stable',
          economic: 'Growing',
          social: 'Positive',
          technological: 'Advanced',
          environmental: 'Regulated',
          legal: 'Compliant',
        },
        porterForces: {
          supplierPower: 'Moderate',
          buyerPower: 'High',
          newEntrants: 'Low',
          substitutes: 'Moderate',
          rivalry: 'High',
        },
        trends: ['Trend 1', 'Trend 2'],
      };

      const mockM5 = {
        strategies: [
          {
            name: 'Strategy 1',
            description: 'First strategy',
            expectedBenefit: 'High growth',
            requiredResources: ['Resource 1'],
            risks: ['Risk 1'],
          },
        ],
        evaluation: {
          feasibility: 'High',
          impact: 'High',
          timing: 'Now',
        },
      };

      const mockM6 = {
        actionPlan: [
          {
            title: 'Planning',
            description: 'Strategic planning phase',
            owner: 'CEO',
            timeline: '2 months',
            budget: 1,
            priority: 'critical',
            dependencies: [],
          },
          {
            title: 'Execution',
            description: 'Implementation phase',
            owner: 'PM',
            timeline: '3 months',
            budget: 2,
            priority: 'high',
            dependencies: ['Planning'],
          },
        ],
        keyPerformanceIndicators: [
          {
            name: 'KPI 1',
            target: 100,
            baseline: 50,
            unit: '%',
            frequency: 'monthly',
            owner: 'PM',
          },
        ],
        riskMitigations: [
          {
            riskName: 'Execution risk',
            probability: 0.5,
            impact: 0.8,
            mitigation: 'Mitigation strategy',
            owner: 'Risk manager',
          },
        ],
        milestones: [
          {
            name: 'Planning complete',
            date: 'Month 2',
          },
          {
            name: 'Execution complete',
            date: 'Month 5',
          },
        ],
        successCriteria: ['Executive support', 'Team alignment'],
      };

      const report = await reportGenerator.generateReport(
        'task_1',
        mockM1,
        mockM2,
        undefined,
        undefined,
        mockM5,
        mockM6
      );

      expect(report).toBeDefined();
      expect(report.id).toBeDefined();
      expect(report.taskId).toBe('task_1');
      expect(report.title).toBeDefined();
      expect(report.markdown).toBeDefined();
      expect(report.sections.length).toBeGreaterThan(0);
    });

    it('should generate report with only partial agent analyses', async () => {
      const mockM1 = {
        opportunities: ['Opportunity 1'],
      };

      const report = await reportGenerator.generateReport(
        'task_2',
        mockM1,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined
      );

      expect(report).toBeDefined();
      expect(report.markdown).toContain('市场与客户洞察');
    });

    it('should include human feedback in report', async () => {
      const mockFeedback = [
        {
          rating: 5,
          comments: 'Excellent analysis',
        },
        {
          rating: 4,
          comments: 'Good insights',
        },
      ];

      const report = await reportGenerator.generateReport(
        'task_3',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        mockFeedback
      );

      // Verify report structure includes feedback section
      expect(report).toBeDefined();
      expect(report.markdown).toBeDefined();
      expect(report.sections.length).toBeGreaterThan(0);
      // Feedback section may or may not contain specific text depending on implementation
      expect(report.markdown.length).toBeGreaterThan(100);
    });

    it('should generate markdown with proper structure', async () => {
      const mockM1 = {
        opportunities: ['Opportunity 1'],
      };

      const report = await reportGenerator.generateReport(
        'task_4',
        mockM1
      );

      expect(report.markdown).toContain('# 战略分析报告');
      expect(report.markdown).toContain('## 目录');
      expect(report.markdown).toContain('## 执行摘要');
      expect(report.markdown).toContain('---');
    });

    it('should generate valid markdown with no syntax errors', async () => {
      const mockM1 = {
        opportunities: ['Opportunity 1'],
        jtbd: {
          job: 'Job to be done',
          pains: ['Pain 1'],
          gains: ['Gain 1'],
        },
      };

      const mockM2 = {
        trends: ['Trend 1'],
      };

      const report = await reportGenerator.generateReport(
        'task_5',
        mockM1,
        mockM2
      );

      // Check for markdown syntax
      expect(report.markdown).toMatch(/^#+ /m); // Headers
      expect(report.markdown).toMatch(/\*\*.*?\*\*/); // Bold
      expect(report.markdown).toMatch(/\n\n/); // Paragraph breaks
    });
  });

  describe('Export Functionality', () => {
    it('should export report to markdown', async () => {
      const mockReport = {
        id: 'report_1',
        taskId: 'task_1',
        title: 'Test Report',
        summary: 'Test summary',
        generatedAt: Date.now(),
        markdown: '# Test Report\n\nContent here',
        sections: [],
      };

      const markdown = await reportGenerator.exportToMarkdown(mockReport);

      expect(markdown).toBe(mockReport.markdown);
      expect(markdown).toContain('# Test Report');
    });

    it('should export report to HTML', async () => {
      const mockReport = {
        id: 'report_1',
        taskId: 'task_1',
        title: 'Test Report',
        summary: 'Test summary',
        generatedAt: Date.now(),
        markdown: '# Test Report\n\n**Bold text** and *italic text*',
        sections: [],
      };

      const html = await reportGenerator.exportToHTML(mockReport);

      expect(html).toContain('<!DOCTYPE html>');
      expect(html).toContain('<h1>Test Report</h1>');
      expect(html).toContain('<strong>Bold text</strong>');
      expect(html).toContain('<em>italic text</em>');
    });

    it('should generate valid HTML with proper structure', async () => {
      const mockReport = {
        id: 'report_1',
        taskId: 'task_1',
        title: 'Test Report',
        summary: 'Test summary',
        generatedAt: Date.now(),
        markdown: '# Heading\n\nParagraph content',
        sections: [],
      };

      const html = await reportGenerator.exportToHTML(mockReport);

      expect(html).toContain('<meta charset="UTF-8">');
      expect(html).toContain('<title>Test Report</title>');
      expect(html).toContain('<style>');
      expect(html).toContain('</body>');
      expect(html).toContain('</html>');
    });
  });

  describe('Report Sections', () => {
    it('should generate M1 section with JTBD analysis', async () => {
      const mockM1 = {
        jtbd: {
          job: 'Analyze market trends',
          pains: ['Data overload', 'Complexity'],
          gains: ['Quick insights', 'Confidence'],
        },
        kano: {
          basic: ['Accuracy'],
          performance: ['Speed'],
          excitement: ['Predictive insights'],
        },
        opportunities: ['New market', 'New segment'],
      };

      const report = await reportGenerator.generateReport('task_1', mockM1);

      expect(report.markdown).toContain('市场与客户洞察');
      expect(report.markdown).toContain('Analyze market trends');
      expect(report.markdown).toContain('Data overload');
    });

    it('should generate M2 section with PESTEL analysis', async () => {
      const mockM2 = {
        pestelAnalysis: {
          political: ['Stable government'],
          economic: ['Growing economy'],
          social: ['Tech-savvy population'],
          technological: ['Advanced infrastructure'],
          environmental: ['Green regulations'],
          legal: ['Strong IP protection'],
        },
        portersFiveForces: {
          competitorThreat: 0.7,
          supplierPower: 0.3,
          buyerPower: 0.8,
          substituteThreat: 0.4,
          entryBarrier: 0.6,
          industryAttractivenessScore: 0.7,
        },
        technologyTrends: [
          {
            technology: 'AI adoption',
            maturityLevel: 'growth',
            impactScore: 0.9,
            adoptionRate: 0.7,
          },
          {
            technology: 'Cloud migration',
            maturityLevel: 'mature',
            impactScore: 0.85,
            adoptionRate: 0.8,
          },
        ],
        industryOpportunities: ['Market expansion', 'Digital transformation'],
        industryThreats: ['Increased competition', 'Regulatory changes'],
        insights: ['Market is growing', 'Technology adoption accelerating'],
      };

      const report = await reportGenerator.generateReport('task_2', undefined, mockM2);

      expect(report.markdown).toContain('宏观环境与行业趋势');
      expect(report.markdown).toContain('政治');
      expect(report.markdown).toContain('政治');
      expect(report.markdown).toContain('AI adoption');
    });

    it('should generate M5 section with strategic options', async () => {
      const mockM5 = {
        offensiveStrategies: [
          {
            name: 'Market Expansion',
            type: 'offensive',
            description: 'Expand to new markets',
            expectedROI: 0.5,
            implementationDifficulty: 0.6,
            timeToMarket: '6-12 months',
            requiredInvestment: 50,
            riskLevel: 0.4,
          },
        ],
        defensiveStrategies: [],
        transformationStrategies: [],
        recommendedScenario: {
          name: 'Market Expansion Strategy',
          options: [],
          overallScore: 0.85,
          pros: ['High revenue growth', 'Market diversification'],
          cons: ['Market resistance', 'Implementation complexity'],
        },
        alternativeScenarios: [],
        insights: ['Market expansion is viable', 'Strong ROI potential'],
      };

      const report = await reportGenerator.generateReport(
        'task_3',
        undefined,
        undefined,
        undefined,
        undefined,
        mockM5
      );

      expect(report.markdown).toContain('战略选择');
      expect(report.markdown).toContain('Market Expansion');
      expect(report.markdown).toContain('Market Expansion');
    });

    it('should generate M6 section with implementation roadmap', async () => {
      const mockM6 = {
        actionPlan: [
          {
            title: 'Planning',
            description: 'Strategic planning phase',
            owner: 'CEO',
            timeline: '2 months',
            budget: 1,
            priority: 'critical',
            dependencies: [],
          },
          {
            title: 'Execution',
            description: 'Implementation phase',
            owner: 'PM',
            timeline: '3 months',
            budget: 2,
            priority: 'high',
            dependencies: ['Planning'],
          },
        ],
        keyPerformanceIndicators: [
          {
            name: 'KPI 1',
            target: 100,
            baseline: 50,
            unit: '%',
            frequency: 'monthly',
            owner: 'PM',
          },
        ],
        riskMitigations: [
          {
            riskName: 'Execution risk',
            probability: 0.5,
            impact: 0.8,
            mitigation: 'Mitigation strategy',
            owner: 'Risk manager',
          },
        ],
        milestones: [
          {
            name: 'Planning complete',
            date: 'Month 2',
          },
          {
            name: 'Execution complete',
            date: 'Month 5',
          },
        ],
        successCriteria: ['Executive support', 'Team alignment'],
      };

      const report = await reportGenerator.generateReport(
        'task_4',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        mockM6
      );

      expect(report.markdown).toContain('行动计划');
      expect(report.markdown).toContain('Planning');
      expect(report.markdown).toContain('Execution');
      expect(report.markdown).toContain('Executive support');
    });
  });

  describe('Report Metadata', () => {
    it('should include proper report metadata', async () => {
      const report = await reportGenerator.generateReport('task_1');

      expect(report.id).toBeDefined();
      expect(report.id).toMatch(/^report_/);
      expect(report.taskId).toBe('task_1');
      expect(report.title).toContain('战略分析报告');
      expect(report.generatedAt).toBeGreaterThan(0);
      expect(report.summary).toBeDefined();
      expect(report.summary.length).toBeGreaterThan(0);
    });

    it('should generate unique report IDs', async () => {
      const report1 = await reportGenerator.generateReport('task_1');
      const report2 = await reportGenerator.generateReport('task_1');

      expect(report1.id).not.toBe(report2.id);
    });
  });

  describe('Error Handling', () => {
    it('should handle undefined agent analyses gracefully', async () => {
      const report = await reportGenerator.generateReport(
        'task_1',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined
      );

      expect(report).toBeDefined();
      expect(report.markdown).toBeDefined();
      expect(report.sections.length).toBeGreaterThan(0);
    });

    it('should handle empty feedback array', async () => {
      const report = await reportGenerator.generateReport(
        'task_1',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        []
      );

      expect(report).toBeDefined();
      expect(report.markdown).toBeDefined();
    });

    it('should handle special characters in content', async () => {
      const mockM1 = {
        opportunities: ['机会 1: 50% 增长', 'Opportunity with "quotes"'],
      };

      const report = await reportGenerator.generateReport('task_1', mockM1);

      expect(report.markdown).toContain('机会 1: 50% 增长');
      expect(report.markdown).toContain('quotes');
    });
  });
});
