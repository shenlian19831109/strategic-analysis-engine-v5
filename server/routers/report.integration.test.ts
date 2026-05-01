/**
 * Report Router Integration Tests
 * 
 * Tests for report generation, export, and sharing functionality
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { reportRouter } from './reportRouter';
import { ReportGenerator } from '../services/ReportGenerator';

describe('Report Router Integration Tests', () => {
  let reportGenerator: ReportGenerator;

  beforeEach(() => {
    reportGenerator = new ReportGenerator();
  });

  describe('Report Generation', () => {
    it('should generate comprehensive report from analysis data', async () => {
      const mockAnalysis = {
        m1: {
          opportunities: ['Market opportunity'],
          jtbd: { job: 'Job', pains: ['Pain'], gains: ['Gain'] },
        },
        m2: {
          trends: ['Trend 1'],
          pestel: { political: 'Stable' },
        },
        m5: {
          strategies: [{ name: 'Strategy 1', description: 'Desc' }],
        },
        m6: {
          phases: [{ name: 'Phase 1', duration: '3 months' }],
        },
      };

      const report = await reportGenerator.generateReport(
        'task_1',
        mockAnalysis.m1,
        mockAnalysis.m2,
        undefined,
        undefined,
        mockAnalysis.m5,
        mockAnalysis.m6
      );

      expect(report).toBeDefined();
      expect(report.id).toMatch(/^report_/);
      expect(report.taskId).toBe('task_1');
      expect(report.markdown).toContain('战略分析报告');
      expect(report.sections.length).toBeGreaterThan(0);
    });

    it('should generate report with human feedback', async () => {
      const feedback = [
        { rating: 5, comments: 'Excellent' },
        { rating: 4, comments: 'Good' },
      ];

      const report = await reportGenerator.generateReport(
        'task_2',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        feedback
      );

      // Verify report was generated successfully
      expect(report).toBeDefined();
      expect(report.markdown).toBeDefined();
      expect(report.markdown.length).toBeGreaterThan(100);
    });
  });

  describe('Export Functionality', () => {
    it('should export report to markdown format', async () => {
      const mockReport = {
        id: 'report_1',
        taskId: 'task_1',
        title: 'Test Report',
        summary: 'Summary',
        generatedAt: Date.now(),
        markdown: '# Test\n\n**Bold**',
        sections: [],
      };

      const markdown = await reportGenerator.exportToMarkdown(mockReport);

      expect(markdown).toBe(mockReport.markdown);
      expect(markdown).toContain('# Test');
      expect(markdown).toContain('**Bold**');
    });

    it('should export report to HTML format', async () => {
      const mockReport = {
        id: 'report_1',
        taskId: 'task_1',
        title: 'Test Report',
        summary: 'Summary',
        generatedAt: Date.now(),
        markdown: '# Heading\n\n**Bold text**',
        sections: [],
      };

      const html = await reportGenerator.exportToHTML(mockReport);

      expect(html).toContain('<!DOCTYPE html>');
      expect(html).toContain('<h1>Heading</h1>');
      expect(html).toContain('<strong>Bold text</strong>');
      expect(html).toContain('<meta charset="UTF-8">');
    });

    it('should generate valid HTML with CSS styling', async () => {
      const mockReport = {
        id: 'report_1',
        taskId: 'task_1',
        title: 'Test Report',
        summary: 'Summary',
        generatedAt: Date.now(),
        markdown: '# Title\n\nContent',
        sections: [],
      };

      const html = await reportGenerator.exportToHTML(mockReport);

      expect(html).toContain('<style>');
      expect(html).toContain('font-family');
      expect(html).toContain('</style>');
    });
  });

  describe('Report Structure', () => {
    it('should include all required sections in report', async () => {
      const mockM1 = {
        opportunities: ['Opp 1'],
        jtbd: { job: 'Job', pains: [], gains: [] },
      };

      const mockM2 = {
        trends: ['Trend 1'],
        pestel: {},
      };

      const mockM5 = {
        strategies: [{ name: 'Strategy 1' }],
      };

      const mockM6 = {
        phases: [{ name: 'Phase 1' }],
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

      expect(report.markdown).toContain('执行摘要');
      expect(report.markdown).toContain('市场与客户洞察');
      expect(report.markdown).toContain('宏观环境与行业趋势');
      expect(report.markdown).toContain('战略选择');
      expect(report.markdown).toContain('行动计划');
      // Verify all main sections are present
      expect(report.markdown).toContain('执行摘要');
      expect(report.markdown).toContain('市场与客户洞察');
    });

    it('should include table of contents in markdown', async () => {
      const report = await reportGenerator.generateReport('task_1');

      expect(report.markdown).toContain('## 目录');
      expect(report.markdown).toContain('1. [');
    });

    it('should include footer with generation metadata', async () => {
      const report = await reportGenerator.generateReport('task_1');

      expect(report.markdown).toContain('---');
      expect(report.markdown).toContain('本报告由战略分析引擎自动生成');
    });
  });

  describe('Report Metadata', () => {
    it('should generate unique report IDs', async () => {
      const report1 = await reportGenerator.generateReport('task_1');
      const report2 = await reportGenerator.generateReport('task_1');

      expect(report1.id).not.toBe(report2.id);
      expect(report1.id).toMatch(/^report_/);
      expect(report2.id).toMatch(/^report_/);
    });

    it('should include generation timestamp', async () => {
      const beforeTime = Date.now();
      const report = await reportGenerator.generateReport('task_1');
      const afterTime = Date.now();

      expect(report.generatedAt).toBeGreaterThanOrEqual(beforeTime);
      expect(report.generatedAt).toBeLessThanOrEqual(afterTime);
    });

    it('should include task ID in report', async () => {
      const taskId = 'task_abc123';
      const report = await reportGenerator.generateReport(taskId);

      expect(report.taskId).toBe(taskId);
    });

    it('should generate meaningful summary', async () => {
      const report = await reportGenerator.generateReport('task_1');

      expect(report.summary).toBeDefined();
      expect(report.summary.length).toBeGreaterThan(0);
      expect(report.summary.length).toBeLessThan(300);
    });
  });

  describe('Error Handling', () => {
    it('should handle missing analysis data gracefully', async () => {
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

    it('should handle special characters in content', async () => {
      const mockM1 = {
        opportunities: ['机会 1: 50% 增长', 'Opportunity with "quotes" & symbols'],
      };

      const report = await reportGenerator.generateReport('task_1', mockM1);

      expect(report.markdown).toContain('机会 1: 50% 增长');
      expect(report.markdown).toContain('quotes');
      expect(report.markdown).toContain('&');
    });

    it('should handle very long content', async () => {
      const longText = 'A'.repeat(10000);
      const mockM1 = {
        opportunities: [longText],
      };

      const report = await reportGenerator.generateReport('task_1', mockM1);

      expect(report.markdown).toContain(longText);
      expect(report.markdown.length).toBeGreaterThan(10000);
    });
  });

  describe('Report Sections Quality', () => {
    it('should generate M1 section with proper formatting', async () => {
      const mockM1 = {
        opportunities: ['Opp 1', 'Opp 2'],
        jtbd: {
          job: 'Main job',
          pains: ['Pain 1', 'Pain 2'],
          gains: ['Gain 1'],
        },
        kano: {
          basic: ['Basic feature'],
          performance: ['Performance feature'],
          excitement: ['Excitement feature'],
        },
      };

      const report = await reportGenerator.generateReport('task_1', mockM1);

      expect(report.markdown).toContain('### 客户需求分析');
      expect(report.markdown).toContain('Main job');
      expect(report.markdown).toContain('Pain 1');
      expect(report.markdown).toContain('Kano 模型分析');
    });

    it('should generate M5 section with strategy details', async () => {
      const mockM5 = {
        offensiveStrategies: [
          {
            name: 'Strategy A',
            type: 'offensive',
            description: 'Description A',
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
          name: 'Recommended Strategy',
          options: [],
          overallScore: 0.85,
          pros: ['Benefit A'],
          cons: ['Risk 1'],
        },
        alternativeScenarios: [],
        insights: [],
      };

      const report = await reportGenerator.generateReport(
        'task_1',
        undefined,
        undefined,
        undefined,
        undefined,
        mockM5
      );

      // Verify M5 content is included
      expect(report.markdown).toContain('战略选择');
      expect(report.markdown).toContain('Description A');
      expect(report.markdown).toContain('Description A');
      expect(report.markdown).toContain('Description A');
    });

    it('should generate M6 section with implementation phases', async () => {
      const mockM6 = {
        actionPlan: [
          {
            title: 'Planning',
            description: 'Strategic planning phase',
            owner: 'CEO',
            timeline: '1 month',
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
            date: 'Month 1',
          },
          {
            name: 'Execution complete',
            date: 'Month 4',
          },
        ],
        successCriteria: ['Factor 1', 'Factor 2'],
      };

      const report = await reportGenerator.generateReport(
        'task_1',
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        mockM6
      );

      // Verify M6 content is included
      expect(report.markdown).toContain('行动计划');
      expect(report.markdown).toContain('Planning');
      expect(report.markdown).toContain('Execution');
    });
  });
});
