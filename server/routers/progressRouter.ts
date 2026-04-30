/**
 * Progress Router - Real-time analysis progress tracking API
 */

import { z } from 'zod';
import { protectedProcedure, router } from '../_core/trpc';
import { progressTracker } from '../services/ProgressTracker';

export const progressRouter = router({
  /**
   * Get progress for all agents in a task
   */
  getTaskProgress: protectedProcedure
    .input(z.object({ taskId: z.string() }))
    .query(async ({ input }) => {
      const progress = progressTracker.getTaskProgress(input.taskId);
      return {
        taskId: input.taskId,
        agents: progress,
        timestamp: Date.now(),
      };
    }),

  /**
   * Get progress for a specific agent
   */
  getAgentProgress: protectedProcedure
    .input(z.object({ taskId: z.string(), agentId: z.string() }))
    .query(async ({ input }) => {
      const progress = progressTracker.getAgentProgress(input.taskId, input.agentId);
      return {
        taskId: input.taskId,
        agentId: input.agentId,
        progress,
        timestamp: Date.now(),
      };
    }),
});
