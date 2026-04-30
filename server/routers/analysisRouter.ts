/**
 * Analysis Router - tRPC procedures for strategic analysis
 * 
 * Handles:
 * - Starting new analysis tasks
 * - Retrieving analysis results
 * - Managing analysis history
 * - Accessing agent-specific insights
 */

import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { protectedProcedure, router } from '../_core/trpc';
import { getDb } from '../db';
import { propositions } from '../../drizzle/schema';
import { MessageBus } from '../services/MessageBus';
import { getGlobalMemory } from '../services/GlobalMemory';
import { M1Agent } from '../agents/M1Agent';
import { M2Agent } from '../agents/M2Agent';
import { M3Agent } from '../agents/M3Agent';
import { M4Agent } from '../agents/M4Agent';
import { M5Agent } from '../agents/M5Agent';
import { M6Agent } from '../agents/M6Agent';
import { progressTracker } from '../services/ProgressTracker';

// Initialize services (in production, these would be singletons)
const messageBus = new MessageBus();
const globalMemory = getGlobalMemory();

/**
 * Analysis input schema
 */
const AnalysisInputSchema = z.object({
  proposition: z.string().min(10, 'Proposition must be at least 10 characters'),
  industry: z.string().optional(),
  marketSize: z.number().optional(),
  additionalContext: z.string().optional(),
});

/**
 * Analysis result schema
 */
const AnalysisResultSchema = z.object({
  taskId: z.string(),
  propositionId: z.number(),
  status: z.enum(['pending', 'running', 'completed', 'failed']),
  m1Result: z.any().optional(),
  m2Result: z.any().optional(),
  m3Result: z.any().optional(),
  m4Result: z.any().optional(),
  m5Result: z.any().optional(),
  m6Result: z.any().optional(),
  createdAt: z.date(),
  completedAt: z.date().optional(),
  error: z.string().optional(),
});

export const analysisRouter = router({
  /**
   * Start a new strategic analysis
   */
  startAnalysis: protectedProcedure
    .input(AnalysisInputSchema)
    .mutation(async ({ ctx, input }) => {
      try {
        // Create proposition record in database
        const dbInstance = await getDb();
        if (!dbInstance) {
          throw new Error('Database not available');
        }

        const propositionData = {
          userId: ctx.user.id,
          title: input.proposition.substring(0, 255),
          description: input.proposition,
          status: 'pending' as const,
        };

        await dbInstance.insert(propositions).values(propositionData);

        // Create analysis task
        const taskId = `task-${Date.now()}`;
        
        // Start analysis asynchronously
        console.log(`Analysis task created: ${taskId}`);
        
        // Execute agents asynchronously (don't wait, but log errors)
        executeAgentAnalysis(taskId, input.proposition, input.industry, input.marketSize).catch(err => {
          console.error(`Analysis failed for task ${taskId}:`, err);
        });

        // Wait a bit for analysis to start
        await new Promise(resolve => setTimeout(resolve, 100));

        return {
          taskId,
          propositionId: 1,
          status: 'running' as const,
          createdAt: new Date(),
        };
      } catch (error) {
        console.error('Failed to start analysis:', error);
        throw error;
      }
    }),

  /**
   * Get analysis status and results
   */
  getAnalysis: protectedProcedure
    .input(z.object({ taskId: z.string().min(1, 'taskId is required') }))
    .query(async ({ ctx, input }) => {
      try {
        // Validate taskId
        if (!input.taskId || input.taskId.trim() === '') {
          throw new Error('Invalid taskId: taskId cannot be empty');
        }

        // Retrieve results from global memory
        const m1Result = await globalMemory.getSessionContext(`task_result_${input.taskId}_M1`);
        const m2Result = await globalMemory.getSessionContext(`task_result_${input.taskId}_M2`);
        const m3Result = await globalMemory.getSessionContext(`task_result_${input.taskId}_M3`);
        const m4Result = await globalMemory.getSessionContext(`task_result_${input.taskId}_M4`);
        const m5Result = await globalMemory.getSessionContext(`task_result_${input.taskId}_M5`);
        const m6Result = await globalMemory.getSessionContext(`task_result_${input.taskId}_M6`);

        // Determine overall status
        const allResults = [m1Result, m2Result, m3Result, m4Result, m5Result, m6Result];
        const completedCount = allResults.filter(r => r).length;
        const status = completedCount === 0 ? 'pending' : completedCount === 6 ? 'completed' : 'running';

        return {
          taskId: input.taskId,
          status,
          m1Result,
          m2Result,
          m3Result,
          m4Result,
          m5Result,
          m6Result,
          progress: (completedCount / 6) * 100,
        };
      } catch (error) {
        console.error('Failed to get analysis:', error);
        throw error;
      }
    }),

  /**
   * Get analysis history for current user
   */
  getHistory: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).default(20), offset: z.number().int().min(0).default(0) }))
    .query(async ({ ctx, input }) => {
      try {
        const dbInstance = await getDb();
        if (!dbInstance) {
          return [];
        }

        const propositionsList = await dbInstance
          .select()
          .from(propositions)
          .where(eq(propositions.userId, ctx.user.id))
          .limit(input.limit)
          .offset(input.offset);
        
        return propositionsList.map((prop: any) => ({
          id: prop.id,
          description: prop.description,
          title: prop.title,
          createdAt: prop.createdAt,
          status: prop.status,
        }));
      } catch (error) {
        console.error('Failed to get history:', error);
        throw error;
      }
    }),

  /**
   * Get specific agent result
   */
  getAgentResult: protectedProcedure
    .input(z.object({ taskId: z.string().min(1, 'taskId is required'), agentId: z.enum(['M1', 'M2', 'M3', 'M4', 'M5', 'M6']) }))
    .query(async ({ ctx, input }) => {
      try {
        const result = await globalMemory.getSessionContext(`task_result_${input.taskId}_${input.agentId}`);
        
        if (!result) {
          return {
            agentId: input.agentId,
            status: 'pending',
            output: null,
          };
        }

        return {
          agentId: input.agentId,
          status: 'completed',
          output: result,
        };
      } catch (error) {
        console.error(`Failed to get ${input.agentId} result:`, error);
        throw error;
      }
    }),

  /**
   * Export analysis as markdown report
   */
  exportReport: protectedProcedure
    .input(z.object({ taskId: z.string().min(1, 'taskId is required') }))
    .query(async ({ ctx, input }) => {
      try {
        // Retrieve all agent results
        const m1Result = await globalMemory.getSessionContext(`task_result_${input.taskId}_M1`);
        const m2Result = await globalMemory.getSessionContext(`task_result_${input.taskId}_M2`);
        const m3Result = await globalMemory.getSessionContext(`task_result_${input.taskId}_M3`);
        const m4Result = await globalMemory.getSessionContext(`task_result_${input.taskId}_M4`);
        const m5Result = await globalMemory.getSessionContext(`task_result_${input.taskId}_M5`);
        const m6Result = await globalMemory.getSessionContext(`task_result_${input.taskId}_M6`);

        // Generate markdown report
        const report = generateMarkdownReport({
          taskId: input.taskId,
          m1: m1Result,
          m2: m2Result,
          m3: m3Result,
          m4: m4Result,
          m5: m5Result,
          m6: m6Result,
        });

        return {
          taskId: input.taskId,
          markdown: report,
          filename: `analysis-${input.taskId}-${new Date().toISOString().split('T')[0]}.md`,
        };
      } catch (error) {
        console.error('Failed to export report:', error);
        throw error;
      }
    }),
});

/**
 * Execute agent analysis pipeline
 */
async function executeAgentAnalysis(
  taskId: string,
  proposition: string,
  industry?: string,
  marketSize?: number
): Promise<void> {
  try {
    // Initialize progress tracking for this task
    progressTracker.initializeTask(taskId);

    // Create task context for each agent
    const createTaskForAgent = (agentId: string) => ({
      id: taskId,
      propositionId: 1,
      agentId,
      taskType: 'strategic_analysis',
      input: {
        proposition,
        industry: industry || 'General',
        marketSize: marketSize || 0,
      },
      createdAt: new Date(),
    });

    // Initialize agents
    const m1Agent = new M1Agent(messageBus, globalMemory);
    const m2Agent = new M2Agent(messageBus, globalMemory);
    const m3Agent = new M3Agent(messageBus, globalMemory);
    const m4Agent = new M4Agent(messageBus, globalMemory);
    const m5Agent = new M5Agent(messageBus, globalMemory);
    const m6Agent = new M6Agent(messageBus, globalMemory);

    // Agent metadata for progress tracking
    const agents = [
      { id: 'M1', name: '市场与客户洞察', steps: 6 },
      { id: 'M2', name: '宏观环境与行业趋势', steps: 6 },
      { id: 'M3', name: '价值链与内部能力', steps: 6 },
      { id: 'M4', name: '竞争与标杆研究', steps: 6 },
      { id: 'M5', name: '战略选择与生成', steps: 6 },
      { id: 'M6', name: '战略落地与解码', steps: 6 },
    ];

    // Initialize progress tracking for each agent
    agents.forEach(agent => {
      progressTracker.initializeAgent(taskId, agent.id, agent.name, agent.steps);
    });

    // Execute M1 analysis via BaseAgent.execute() to ensure proper data storage
    console.log(`[${taskId}] Starting M1 analysis...`);
    progressTracker.recordStep(taskId, 'M1', 1, '初始化分析', 'running', '开始市场与客户洞察分析');
    const m1Result = await m1Agent.execute(createTaskForAgent('M1'));
    progressTracker.recordStep(taskId, 'M1', 6, '分析完成', 'completed', '市场与客户洞察分析完成', m1Result.output);
    console.log(`[${taskId}] M1 analysis completed`);

    // Execute M2 analysis
    console.log(`[${taskId}] Starting M2 analysis...`);
    progressTracker.recordStep(taskId, 'M2', 1, '初始化分析', 'running', '开始宏观环境与行业趋势分析');
    const m2Result = await m2Agent.execute(createTaskForAgent('M2'));
    progressTracker.recordStep(taskId, 'M2', 6, '分析完成', 'completed', '宏观环境与行业趋势分析完成', m2Result.output);
    console.log(`[${taskId}] M2 analysis completed`);

    // Execute M3 analysis
    console.log(`[${taskId}] Starting M3 analysis...`);
    progressTracker.recordStep(taskId, 'M3', 1, '初始化分析', 'running', '开始价值链与内部能力分析');
    const m3Result = await m3Agent.execute(createTaskForAgent('M3'));
    progressTracker.recordStep(taskId, 'M3', 6, '分析完成', 'completed', '价值链与内部能力分析完成', m3Result.output);
    console.log(`[${taskId}] M3 analysis completed`);

    // Execute M4 analysis
    console.log(`[${taskId}] Starting M4 analysis...`);
    progressTracker.recordStep(taskId, 'M4', 1, '初始化分析', 'running', '开始竞争与标杆研究分析');
    const m4Result = await m4Agent.execute(createTaskForAgent('M4'));
    progressTracker.recordStep(taskId, 'M4', 6, '分析完成', 'completed', '竞争与标杆研究分析完成', m4Result.output);
    console.log(`[${taskId}] M4 analysis completed`);

    // Execute M5 analysis
    console.log(`[${taskId}] Starting M5 analysis...`);
    progressTracker.recordStep(taskId, 'M5', 1, '初始化分析', 'running', '开始战略选择与生成分析');
    const m5Result = await m5Agent.execute(createTaskForAgent('M5'));
    progressTracker.recordStep(taskId, 'M5', 6, '分析完成', 'completed', '战略选择与生成分析完成', m5Result.output);
    console.log(`[${taskId}] M5 analysis completed`);

    // Execute M6 analysis
    console.log(`[${taskId}] Starting M6 analysis...`);
    progressTracker.recordStep(taskId, 'M6', 1, '初始化分析', 'running', '开始战略落地与解码分析');
    const m6Result = await m6Agent.execute(createTaskForAgent('M6'));
    progressTracker.recordStep(taskId, 'M6', 6, '分析完成', 'completed', '战略落地与解码分析完成', m6Result.output);
    console.log(`[${taskId}] M6 analysis completed`);

    console.log(`[${taskId}] All agents completed successfully`);
    
    // Clean up progress tracking after completion
    // Note: We keep it for a short period to allow clients to fetch final status
    setTimeout(() => progressTracker.cleanupTask(taskId), 5000);
  } catch (error) {
    console.error(`Analysis pipeline failed for task ${taskId}:`, error);
    throw error;
  }
}

/**
 * Generate markdown report from agent results
 */
function generateMarkdownReport(data: {
  taskId: string;
  m1?: any;
  m2?: any;
  m3?: any;
  m4?: any;
  m5?: any;
  m6?: any;
}): string {
  const sections: string[] = [];

  sections.push('# 战略分析报告\n');
  sections.push(`**分析 ID**: ${data.taskId}\n`);
  sections.push(`**生成时间**: ${new Date().toLocaleString()}\n\n`);

  if (data.m1) {
    sections.push('## M1: 市场与客户洞察\n');
    sections.push(formatAgentSection(data.m1));
  }

  if (data.m2) {
    sections.push('## M2: 宏观环境与行业趋势\n');
    sections.push(formatAgentSection(data.m2));
  }

  if (data.m3) {
    sections.push('## M3: 价值链与内部能力\n');
    sections.push(formatAgentSection(data.m3));
  }

  if (data.m4) {
    sections.push('## M4: 竞争与标杆研究\n');
    sections.push(formatAgentSection(data.m4));
  }

  if (data.m5) {
    sections.push('## M5: 战略选择与生成\n');
    sections.push(formatAgentSection(data.m5));
  }

  if (data.m6) {
    sections.push('## M6: 战略落地与解码\n');
    sections.push(formatAgentSection(data.m6));
  }

  sections.push('\n---\n');
  sections.push('*本报告由战略分析引擎自动生成*\n');

  return sections.join('\n');
}

/**
 * Format agent section for markdown
 */
function formatAgentSection(agentResult: any): string {
  const lines: string[] = [];

  if (agentResult.insights && Array.isArray(agentResult.insights)) {
    lines.push('### 关键洞察\n');
    agentResult.insights.forEach((insight: string) => {
      lines.push(`- ${insight}`);
    });
    lines.push('');
  }

  if (agentResult.strengthAreas && Array.isArray(agentResult.strengthAreas)) {
    lines.push('### 优势领域\n');
    agentResult.strengthAreas.forEach((area: string) => {
      lines.push(`- ${area}`);
    });
    lines.push('');
  }

  if (agentResult.weaknessAreas && Array.isArray(agentResult.weaknessAreas)) {
    lines.push('### 劣势领域\n');
    agentResult.weaknessAreas.forEach((area: string) => {
      lines.push(`- ${area}`);
    });
    lines.push('');
  }

  if (agentResult.capabilityGaps && Array.isArray(agentResult.capabilityGaps)) {
    lines.push('### 能力缺口\n');
    agentResult.capabilityGaps.forEach((gap: string) => {
      lines.push(`- ${gap}`);
    });
    lines.push('');
  }

  return lines.join('\n');
}
