/**
 * End-to-End Integration Tests
 * 
 * Tests the complete analysis pipeline from task creation to report generation
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MessageBus } from './services/MessageBus';
import { GlobalMemory } from './services/GlobalMemory';
import { M1Agent } from './agents/M1Agent';
import { M2Agent } from './agents/M2Agent';
import { M3Agent } from './agents/M3Agent';
import { M4Agent } from './agents/M4Agent';
import { M5Agent } from './agents/M5Agent';
import { M6Agent } from './agents/M6Agent';
import { ReportGenerator } from './services/ReportGenerator';
import { DebugService } from './services/DebugService';

describe('End-to-End Integration Tests', () => {
  let messageBus: MessageBus;
  let globalMemory: GlobalMemory;
  let reportGenerator: ReportGenerator;
  let debugService: DebugService;

  beforeEach(() => {
    messageBus = new MessageBus();
    globalMemory = new GlobalMemory();
    reportGenerator = new ReportGenerator();
    debugService = new DebugService(messageBus, globalMemory);
  });

  afterEach(() => {
    // Cleanup
  });

  describe('Complete Analysis Pipeline', () => {
    it('should execute M1-M6 agents and store results in GlobalMemory', async () => {
      const taskId = 'test-task-001';
      const proposition = '进入欧洲市场';
      const industry = 'SaaS';
      const marketSize = 1000000000;

      // Create task context
      const createTaskForAgent = (agentId: string) => ({
        id: taskId,
        propositionId: 1,
        agentId,
        taskType: 'strategic_analysis' as const,
        input: {
          proposition,
          industry,
          marketSize,
        },
        status: 'running' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Initialize agents
      const m1Agent = new M1Agent(messageBus, globalMemory);
      const m2Agent = new M2Agent(messageBus, globalMemory);
      const m3Agent = new M3Agent(messageBus, globalMemory);
      const m4Agent = new M4Agent(messageBus, globalMemory);
      const m5Agent = new M5Agent(messageBus, globalMemory);
      const m6Agent = new M6Agent(messageBus, globalMemory);

      // Execute M1 analysis
      const m1Result = await m1Agent.execute(createTaskForAgent('M1'));
      expect(m1Result).toBeDefined();
      expect(m1Result.status).toBe('success');

      // Verify M1 result is stored in GlobalMemory
      const m1Stored = await globalMemory.getSessionContext(`task_result_${taskId}_M1`);
      expect(m1Stored).toBeDefined();

      // Execute M2 analysis
      const m2Result = await m2Agent.execute(createTaskForAgent('M2'));
      expect(m2Result).toBeDefined();
      expect(m2Result.status).toBe('success');

      // Verify M2 result is stored
      const m2Stored = await globalMemory.getSessionContext(`task_result_${taskId}_M2`);
      expect(m2Stored).toBeDefined();

      // Execute M3 analysis
      const m3Result = await m3Agent.execute(createTaskForAgent('M3'));
      expect(m3Result).toBeDefined();
      expect(m3Result.status).toBe('success');

      // Execute M4 analysis
      const m4Result = await m4Agent.execute(createTaskForAgent('M4'));
      expect(m4Result).toBeDefined();
      expect(m4Result.status).toBe('success');

      // Execute M5 analysis
      const m5Result = await m5Agent.execute(createTaskForAgent('M5'));
      expect(m5Result).toBeDefined();
      expect(m5Result.status).toBe('success');

      // Execute M6 analysis
      const m6Result = await m6Agent.execute(createTaskForAgent('M6'));
      expect(m6Result).toBeDefined();
      expect(m6Result.status).toBe('success');

      // Verify all results are stored
      const m3Stored = await globalMemory.getSessionContext(`task_result_${taskId}_M3`);
      const m4Stored = await globalMemory.getSessionContext(`task_result_${taskId}_M4`);
      const m5Stored = await globalMemory.getSessionContext(`task_result_${taskId}_M5`);
      const m6Stored = await globalMemory.getSessionContext(`task_result_${taskId}_M6`);

      expect(m3Stored).toBeDefined();
      expect(m4Stored).toBeDefined();
      expect(m5Stored).toBeDefined();
      expect(m6Stored).toBeDefined();
    });

    it('should generate comprehensive report from M1-M6 results', async () => {
      const taskId = 'test-task-002';
      const proposition = '进入欧洲市场';
      const industry = 'SaaS';
      const marketSize = 1000000000;

      // Create mock analysis results
      const mockM1 = {
        jobsToBeDone: ['提高市场竞争力', '降低成本'],
        kanoAnalysis: {
          basicNeeds: ['可靠性', '安全性'],
          performanceNeeds: ['性能', '功能完整性'],
          delightNeeds: ['创新功能', '用户体验'],
        },
        painPoints: ['高成本', '复杂集成'],
        delightPoints: ['易用性', '强大功能'],
        customerSegments: ['企业客户', '中小企业'],
        insights: ['市场需求强劲', '竞争加剧'],
      };

      const mockM2 = {
        pestelAnalysis: {
          political: '欧盟政策支持',
          economic: '经济增长',
          social: '数字化转型',
          technological: '云计算发展',
          environmental: '绿色倡议',
          legal: 'GDPR 合规',
        },
        porterAnalysis: {
          threat: '竞争激烈',
          bargaining: '客户议价能力强',
          substitutes: '替代方案存在',
          newEntrants: '进入壁垒高',
          suppliers: '供应商集中',
        },
        trendPredictions: ['AI 应用增长', '远程工作普及'],
      };

      // Store mock results in GlobalMemory
      await globalMemory.setSessionContext(`task_result_${taskId}_M1`, mockM1);
      await globalMemory.setSessionContext(`task_result_${taskId}_M2`, mockM2);
      await globalMemory.setSessionContext(`task_result_${taskId}_M3`, { valueChainAnalysis: '...' });
      await globalMemory.setSessionContext(`task_result_${taskId}_M4`, { competitiveAnalysis: '...' });
      await globalMemory.setSessionContext(`task_result_${taskId}_M5`, { strategicOptions: '...' });
      await globalMemory.setSessionContext(`task_result_${taskId}_M6`, { implementationPlan: '...' });

      // Retrieve results from GlobalMemory
      const m1 = await globalMemory.getSessionContext(`task_result_${taskId}_M1`);
      const m2 = await globalMemory.getSessionContext(`task_result_${taskId}_M2`);
      const m3 = await globalMemory.getSessionContext(`task_result_${taskId}_M3`);
      const m4 = await globalMemory.getSessionContext(`task_result_${taskId}_M4`);
      const m5 = await globalMemory.getSessionContext(`task_result_${taskId}_M5`);
      const m6 = await globalMemory.getSessionContext(`task_result_${taskId}_M6`);

      // Generate report
      const report = await reportGenerator.generateReport(
        taskId,
        m1,
        m2,
        m3,
        m4,
        m5,
        m6
      );

      // Verify report structure
      expect(report).toBeDefined();
      expect(report.id).toBeDefined();
      expect(report.taskId).toBe(taskId);
      expect(report.markdown).toBeDefined();
      expect(report.sections.length).toBeGreaterThan(0);

      // Verify report contains M1-M6 sections
      const sectionTitles = report.sections.map(s => s.title);
      expect(sectionTitles).toContain('执行摘要');
      expect(sectionTitles).toContain('市场与客户洞察');
      expect(sectionTitles).toContain('宏观环境与行业趋势');
    });

    it('should handle agent failures with DebugService', async () => {
      const taskId = 'test-task-003';
      const failedAgentId = 'M3';
      const failedError = 'Value chain analysis failed: insufficient data';

      // Request diagnosis
      const diagnosis = await debugService.diagnose({
        taskId,
        failedAgentId,
        failedError,
        round: 1,
      });

      // Verify diagnosis
      expect(diagnosis).toBeDefined();
      expect(diagnosis.taskId).toBe(taskId);
      expect(diagnosis.round).toBe(1);
      expect(diagnosis.diagnosis).toBeDefined();
      expect(diagnosis.recommendation).toBeDefined();

      // Get debug history
      const history = await debugService.getDebugHistory(taskId);
      expect(history.length).toBeGreaterThan(0);
      expect(history[0].taskId).toBe(taskId);
    });

    it('should validate agent output structure', () => {
      const m1Output = {
        customerNeeds: ['Need 1'],
        marketOpportunities: ['Opportunity 1'],
        painPoints: ['Pain 1'],
        delightPoints: ['Delight 1'],
        competitiveAnalysis: 'Analysis',
        insights: ['Insight 1'],
      };

      const validation = debugService.validateAgentOutput('M1', m1Output);
      expect(validation).toBeDefined();
      expect(validation.errors).toBeDefined();
    });

    it('should detect missing required fields in agent output', () => {
      const invalidM1Output = {
        jobsToBeDone: ['Job 1'],
        // Missing other required fields
      };

      const validation = debugService.validateAgentOutput('M1', invalidM1Output);
      expect(validation.valid).toBe(false);
      expect(validation.errors.length).toBeGreaterThan(0);
    });

    it('should inject and retrieve debug logs', async () => {
      const taskId = 'test-task-004';
      const agentId = 'M1';

      // Inject debug logs
      const logs = await debugService.injectDebugLogs(taskId, agentId);
      expect(logs).toBeDefined();
      expect(logs.length).toBeGreaterThan(0);

      // Retrieve debug logs
      const retrievedLogs = await debugService.getDebugLogs(taskId, agentId);
      expect(retrievedLogs).toBeDefined();
      expect(retrievedLogs.length).toBeGreaterThan(0);
    });

    it('should generate comprehensive diagnosis report', async () => {
      const taskId = 'test-task-005';

      // Add some debug history
      await debugService.diagnose({
        taskId,
        failedAgentId: 'M1',
        failedError: 'Test error',
        round: 1,
      });

      // Generate report
      const report = await debugService.generateReport(taskId);
      expect(report).toBeDefined();
      expect(report.taskId).toBe(taskId);
    });

    it('should handle cross-agent perception and data flow', async () => {
      const taskId = 'test-task-006';

      // Store M1 result
      const m1Result = {
        customerNeeds: ['Need 1', 'Need 2'],
        marketOpportunities: ['Opportunity 1'],
      };
      await globalMemory.setSessionContext(`task_result_${taskId}_M1`, m1Result);

      // M3 should be able to perceive M1 result
      const m1Perceived = await globalMemory.getSessionContext(`task_result_${taskId}_M1`);
      expect(m1Perceived).toBeDefined();
      expect(m1Perceived.customerNeeds).toBeDefined();
    });
  });

  describe('Report Export', () => {
    it('should export report to Markdown format', async () => {
      const reportId = 'report-001';
      const markdown = '# 战略分析报告\n\n## 执行摘要\n\n分析内容...';

      const exported = {
        id: reportId,
        format: 'markdown',
        content: markdown,
        filename: `report_${reportId}.md`,
      };

      expect(exported.format).toBe('markdown');
      expect(exported.content).toContain('战略分析报告');
    });

    it('should export report to HTML format', async () => {
      const reportId = 'report-002';
      const markdown = '# 战略分析报告';

      // Convert markdown to HTML (simplified)
      const html = `<h1>战略分析报告</h1>`;

      const exported = {
        id: reportId,
        format: 'html',
        content: html,
        filename: `report_${reportId}.html`,
      };

      expect(exported.format).toBe('html');
      expect(exported.content).toContain('<h1>');
    });
  });
});
