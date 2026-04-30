/**
 * debugRouter - tRPC routes for debugging functionality
 */

import { router, protectedProcedure } from '../_core/trpc';
import { z } from 'zod';
import { DebugService } from '../services/DebugService';
import { MessageBus } from '../services/MessageBus';
import { getGlobalMemory } from '../services/GlobalMemory';

// Initialize services
const messageBus = new MessageBus();
const globalMemory = getGlobalMemory();
const debugService = new DebugService(messageBus, globalMemory);

export const debugRouter = router({
  /**
   * Diagnose a failed analysis task
   */
  diagnose: protectedProcedure
    .input(z.object({
      taskId: z.string(),
      failedAgentId: z.string(),
      failedError: z.string(),
      round: z.number().default(1),
    }))
    .mutation(async ({ input }) => {
      return await debugService.diagnose({
        taskId: input.taskId,
        failedAgentId: input.failedAgentId,
        failedError: input.failedError,
        round: input.round,
      });
    }),

  /**
   * Get debug history for a task
   */
  getHistory: protectedProcedure
    .input(z.object({
      taskId: z.string(),
    }))
    .query(async ({ input }) => {
      return await debugService.getDebugHistory(input.taskId);
    }),

  /**
   * Generate diagnosis report
   */
  generateReport: protectedProcedure
    .input(z.object({
      taskId: z.string(),
    }))
    .query(async ({ input }) => {
      return await debugService.generateReport(input.taskId);
    }),

  /**
   * Check if analysis needs debugging
   */
  shouldDebug: protectedProcedure
    .input(z.object({
      taskId: z.string(),
      agentId: z.string(),
    }))
    .query(async ({ input }) => {
      return await debugService.shouldDebug(input.taskId, input.agentId);
    }),

  /**
   * Validate agent output
   */
  validateOutput: protectedProcedure
    .input(z.object({
      agentId: z.string(),
      output: z.any(),
    }))
    .query(({ input }) => {
      return debugService.validateAgentOutput(input.agentId, input.output);
    }),

  /**
   * Inject debug logs
   */
  injectLogs: protectedProcedure
    .input(z.object({
      taskId: z.string(),
      agentId: z.string(),
    }))
    .mutation(async ({ input }) => {
      return await debugService.injectDebugLogs(input.taskId, input.agentId);
    }),

  /**
   * Get debug logs for a specific agent
   */
  getLogs: protectedProcedure
    .input(z.object({
      taskId: z.string(),
      agentId: z.string(),
    }))
    .query(async ({ input }) => {
      return await debugService.getDebugLogs(input.taskId, input.agentId);
    }),

  /**
   * Reset debug state
   */
  reset: protectedProcedure
    .input(z.object({
      taskId: z.string(),
    }))
    .mutation(async ({ input }) => {
      await debugService.reset(input.taskId);
      return { success: true };
    }),
});
