/**
 * End-to-End Analysis Flow Test
 * 
 * Tests the complete analysis pipeline:
 * 1. Start analysis task
 * 2. Execute M1-M6 agents
 * 3. Verify results are stored in GlobalMemory
 * 4. Retrieve results via getAnalysis
 * 5. Generate report with all agent data
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { getGlobalMemory } from './services/GlobalMemory';
import { MessageBus } from './services/MessageBus';
import { M1Agent } from './agents/M1Agent';
import { M2Agent } from './agents/M2Agent';
import { M3Agent } from './agents/M3Agent';
import { M4Agent } from './agents/M4Agent';
import { M5Agent } from './agents/M5Agent';
import { M6Agent } from './agents/M6Agent';
import { ReportGenerator } from './services/ReportGenerator';

describe('End-to-End Analysis Flow', () => {
  let globalMemory: ReturnType<typeof getGlobalMemory>;
  let messageBus: MessageBus;
  const taskId = `test-task-${Date.now()}`;

  beforeAll(() => {
    globalMemory = getGlobalMemory();
    messageBus = new MessageBus();
  });

  afterAll(async () => {
    // Cleanup
    await globalMemory.clearSessionContext();
  });

  it('should execute complete analysis pipeline with all agents', async () => {
    const proposition = 'We are a SaaS company looking to enter the Asian market';
    const industry = 'SaaS';
    const marketSize = 100000000;

    // Create task context
    const createTaskForAgent = (agentId: string) => ({
      id: taskId,
      propositionId: 1,
      agentId,
      taskType: 'strategic_analysis',
      input: {
        proposition,
        industry,
        marketSize,
      },
      createdAt: new Date(),
    });

    // Initialize all agents
    const m1Agent = new M1Agent(messageBus, globalMemory);
    const m2Agent = new M2Agent(messageBus, globalMemory);
    const m3Agent = new M3Agent(messageBus, globalMemory);
    const m4Agent = new M4Agent(messageBus, globalMemory);
    const m5Agent = new M5Agent(messageBus, globalMemory);
    const m6Agent = new M6Agent(messageBus, globalMemory);

    // Execute all agents
    console.log('Starting M1 analysis...');
    const m1Result = await m1Agent.execute(createTaskForAgent('M1'));
    expect(m1Result.status).toBe('success');
    expect(m1Result.output).toBeDefined();
    console.log('M1 analysis completed');

    console.log('Starting M2 analysis...');
    const m2Result = await m2Agent.execute(createTaskForAgent('M2'));
    expect(m2Result.status).toBe('success');
    expect(m2Result.output).toBeDefined();
    console.log('M2 analysis completed');

    console.log('Starting M3 analysis...');
    const m3Result = await m3Agent.execute(createTaskForAgent('M3'));
    expect(m3Result.status).toBe('success');
    expect(m3Result.output).toBeDefined();
    console.log('M3 analysis completed');

    console.log('Starting M4 analysis...');
    const m4Result = await m4Agent.execute(createTaskForAgent('M4'));
    expect(m4Result.status).toBe('success');
    expect(m4Result.output).toBeDefined();
    console.log('M4 analysis completed');

    console.log('Starting M5 analysis...');
    const m5Result = await m5Agent.execute(createTaskForAgent('M5'));
    expect(m5Result.status).toBe('success');
    expect(m5Result.output).toBeDefined();
    console.log('M5 analysis completed');

    console.log('Starting M6 analysis...');
    const m6Result = await m6Agent.execute(createTaskForAgent('M6'));
    expect(m6Result.status).toBe('success');
    expect(m6Result.output).toBeDefined();
    console.log('M6 analysis completed');
  });

  it('should verify all agent results are stored in GlobalMemory', async () => {
    // Verify each agent's result is stored
    const m1Result = await globalMemory.getSessionContext(`task_result_${taskId}_M1`);
    expect(m1Result).toBeDefined();
    console.log('M1 result found in GlobalMemory');

    const m2Result = await globalMemory.getSessionContext(`task_result_${taskId}_M2`);
    expect(m2Result).toBeDefined();
    console.log('M2 result found in GlobalMemory');

    const m3Result = await globalMemory.getSessionContext(`task_result_${taskId}_M3`);
    expect(m3Result).toBeDefined();
    console.log('M3 result found in GlobalMemory');

    const m4Result = await globalMemory.getSessionContext(`task_result_${taskId}_M4`);
    expect(m4Result).toBeDefined();
    console.log('M4 result found in GlobalMemory');

    const m5Result = await globalMemory.getSessionContext(`task_result_${taskId}_M5`);
    expect(m5Result).toBeDefined();
    console.log('M5 result found in GlobalMemory');

    const m6Result = await globalMemory.getSessionContext(`task_result_${taskId}_M6`);
    expect(m6Result).toBeDefined();
    console.log('M6 result found in GlobalMemory');
  });

  it('should generate complete report with all agent data', async () => {
    // Retrieve all results
    const m1Result = await globalMemory.getSessionContext(`task_result_${taskId}_M1`);
    const m2Result = await globalMemory.getSessionContext(`task_result_${taskId}_M2`);
    const m3Result = await globalMemory.getSessionContext(`task_result_${taskId}_M3`);
    const m4Result = await globalMemory.getSessionContext(`task_result_${taskId}_M4`);
    const m5Result = await globalMemory.getSessionContext(`task_result_${taskId}_M5`);
    const m6Result = await globalMemory.getSessionContext(`task_result_${taskId}_M6`);

    // Generate report
    const reportGenerator = new ReportGenerator();
    const report = await reportGenerator.generateReport(
      taskId,
      'We are a SaaS company looking to enter the Asian market',
      {
        m1Result,
        m2Result,
        m3Result,
        m4Result,
        m5Result,
        m6Result,
      }
    );

    expect(report).toBeDefined();
    expect(report.markdown).toBeDefined();
    expect(report.markdown.length).toBeGreaterThan(0);

    // Verify report contains all agent sections
    expect(report.markdown).toContain('市场与客户洞察');
    expect(report.markdown).toContain('宏观环境与行业趋势');
    expect(report.markdown).toContain('价值链分析');
    expect(report.markdown).toContain('竞争分析');
    expect(report.markdown).toContain('战略选择');
    expect(report.markdown).toContain('战略落地与执行计划');

    console.log('Report generated successfully');
    console.log('Report length:', report.markdown.length);
  });

  it('should verify data persistence across multiple queries', async () => {
    // First query
    const m1Result1 = await globalMemory.getSessionContext(`task_result_${taskId}_M1`);
    expect(m1Result1).toBeDefined();

    // Second query (should return same data)
    const m1Result2 = await globalMemory.getSessionContext(`task_result_${taskId}_M1`);
    expect(m1Result2).toBeDefined();
    expect(m1Result2).toEqual(m1Result1);

    console.log('Data persistence verified');
  });
});
