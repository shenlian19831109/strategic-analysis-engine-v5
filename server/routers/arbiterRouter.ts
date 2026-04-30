/**
 * HumanArbiter tRPC Router
 * 
 * Provides API endpoints for human arbitration in multi-agent analysis
 */

import { router, protectedProcedure } from '../_core/trpc';
import { z } from 'zod';
import { HumanArbiter } from '../services/HumanArbiter';
import { getGlobalMemory } from '../services/GlobalMemory';
import { MessageBus } from '../services/MessageBus';

// Initialize services
const globalMemory = getGlobalMemory();
const messageBus = new MessageBus();
const humanArbiter = new HumanArbiter(globalMemory, messageBus);

export const arbiterRouter = router({
  /**
   * Request negotiation arbitration
   */
  requestNegotiationArbitration: protectedProcedure
    .input(
      z.object({
        taskId: z.string(),
        agentIds: z.array(z.string()),
        proposedOutputs: z.record(z.string(), z.any()),
        context: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const request = await humanArbiter.requestNegotiationArbitration(
        input.taskId,
        input.agentIds,
        input.proposedOutputs,
        input.context
      );
      return request;
    }),

  /**
   * Request quality assessment
   */
  requestQualityAssessment: protectedProcedure
    .input(
      z.object({
        taskId: z.string(),
        analysisId: z.string(),
        agentId: z.string(),
        analysisContent: z.any(),
        context: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const request = await humanArbiter.requestQualityAssessment(
        input.taskId,
        input.analysisId,
        input.agentId,
        input.analysisContent,
        input.context
      );
      return request;
    }),

  /**
   * Request fact verification
   */
  requestFactVerification: protectedProcedure
    .input(
      z.object({
        taskId: z.string(),
        agentId: z.string(),
        fact: z.string(),
        sources: z.array(z.string()),
        context: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const request = await humanArbiter.requestFactVerification(
        input.taskId,
        input.agentId,
        input.fact,
        input.sources,
        input.context
      );
      return request;
    }),

  /**
   * Submit decision on arbitration request
   */
  submitDecision: protectedProcedure
    .input(
      z.object({
        requestId: z.string(),
        decision: z.enum(['accept', 'reject', 'modify', 'escalate']),
        selectedOutput: z.string().optional(),
        modifiedOutput: z.any().optional(),
        reasoning: z.string().optional(),
        confidence: z.number().min(0).max(1).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const decision = await humanArbiter.submitDecision(
        input.requestId,
        (ctx.user.id as unknown) as string,
        input.decision,
        input.selectedOutput,
        input.modifiedOutput,
        input.reasoning,
        input.confidence
      );
      return decision;
    }),

  /**
   * Submit quality feedback
   */
  submitQualityFeedback: protectedProcedure
    .input(
      z.object({
        taskId: z.string(),
        analysisId: z.string(),
        agentId: z.string(),
        rating: z.number().min(0).max(5),
        factAccuracy: z.number().min(0).max(1),
        logicCoherence: z.number().min(0).max(1),
        actionability: z.number().min(0).max(1),
        comments: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const feedback = await humanArbiter.submitQualityFeedback(
        input.taskId,
        input.analysisId,
        input.agentId,
        input.rating,
        input.factAccuracy,
        input.logicCoherence,
        input.actionability,
        input.comments
      );
      return feedback;
    }),

  /**
   * Submit fact verification result
   */
  submitFactVerification: protectedProcedure
    .input(
      z.object({
        taskId: z.string(),
        agentId: z.string(),
        fact: z.string(),
        verified: z.boolean(),
        verificationDetails: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const verification = await humanArbiter.submitFactVerification(
        input.taskId,
        input.agentId,
        input.fact,
        input.verified,
        input.verificationDetails
      );
      return verification;
    }),

  /**
   * Get pending arbitration requests
   */
  getPendingRequests: protectedProcedure
    .input(
      z.object({
        taskId: z.string().optional(),
      })
    )
    .query(async ({ input }) => {
      const requests = await humanArbiter.getPendingRequests(input.taskId);
      return requests;
    }),

  /**
   * Get decision for a request
   */
  getDecision: protectedProcedure
    .input(
      z.object({
        requestId: z.string(),
      })
    )
    .query(async ({ input }) => {
      const decision = await humanArbiter.getDecision(input.requestId);
      return decision;
    }),

  /**
   * Get all feedback for a task
   */
  getTaskFeedback: protectedProcedure
    .input(
      z.object({
        taskId: z.string(),
      })
    )
    .query(async ({ input }) => {
      const feedback = await humanArbiter.getTaskFeedback(input.taskId);
      return feedback;
    }),

  /**
   * Get all verifications for a task
   */
  getTaskVerifications: protectedProcedure
    .input(
      z.object({
        taskId: z.string(),
      })
    )
    .query(async ({ input }) => {
      const verifications = await humanArbiter.getTaskVerifications(input.taskId);
      return verifications;
    }),

  /**
   * Calculate agent performance
   */
  getAgentPerformance: protectedProcedure
    .input(
      z.object({
        agentId: z.string(),
      })
    )
    .query(async ({ input }) => {
      const performance = await humanArbiter.calculateAgentPerformance(input.agentId);
      return performance;
    }),

  /**
   * Get arbitration statistics
   */
  getArbitrationStats: protectedProcedure
    .query(async () => {
      const stats = await humanArbiter.getArbitrationStats();
      return stats;
    }),
});
