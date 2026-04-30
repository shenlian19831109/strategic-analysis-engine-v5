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
import { GlobalMemory } from '../services/GlobalMemory';

// Initialize services (in production, these would be singletons)
const messageBus = new MessageBus();
const globalMemory = new GlobalMemory();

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
        
        // Start analysis asynchronously (don't wait for completion)
        // In production, this would be queued to a job processor
        // TODO: Integrate with AgentOrchestrator when available
        console.log(`Analysis task created: ${taskId}`);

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
    .input(z.object({ taskId: z.string() }))
    .query(async ({ ctx, input }) => {
      try {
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
    .input(z.object({ limit: z.number().default(20), offset: z.number().default(0) }))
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
    .input(z.object({ taskId: z.string(), agentId: z.enum(['M1', 'M2', 'M3', 'M4', 'M5', 'M6']) }))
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
    .input(z.object({ taskId: z.string() }))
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
