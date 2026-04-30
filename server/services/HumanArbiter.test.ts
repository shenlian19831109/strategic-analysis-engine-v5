/**
 * HumanArbiter Integration Tests
 * 
 * Tests for human arbitration service and API endpoints
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { HumanArbiter } from './HumanArbiter';
import { GlobalMemory } from './GlobalMemory';
import { MessageBus } from './MessageBus';

describe('HumanArbiter Service', () => {
  let humanArbiter: HumanArbiter;
  let globalMemory: GlobalMemory;
  let messageBus: MessageBus;

  beforeEach(() => {
    globalMemory = new GlobalMemory();
    messageBus = new MessageBus();
    humanArbiter = new HumanArbiter(globalMemory, messageBus);
  });

  describe('Negotiation Arbitration', () => {
    it('should create negotiation arbitration request', async () => {
      const request = await humanArbiter.requestNegotiationArbitration(
        'task_1',
        ['M3', 'M4'],
        {
          M3: { analysis: 'M3 proposal' },
          M4: { analysis: 'M4 proposal' },
        },
        'Conflict between M3 and M4'
      );

      expect(request).toBeDefined();
      expect(request.type).toBe('negotiation_conflict');
      expect(request.taskId).toBe('task_1');
      expect(request.agentIds).toContain('M3');
      expect(request.agentIds).toContain('M4');
      expect(request.status).toBe('pending');
    });

    it('should retrieve pending requests', async () => {
      await humanArbiter.requestNegotiationArbitration(
        'task_1',
        ['M3', 'M4'],
        { M3: {}, M4: {} },
        'Test conflict'
      );

      const pending = await humanArbiter.getPendingRequests('task_1');
      expect(pending.length).toBeGreaterThan(0);
      expect(pending[0].type).toBe('negotiation_conflict');
    });

    it('should submit decision on arbitration request', async () => {
      const request = await humanArbiter.requestNegotiationArbitration(
        'task_2',
        ['M3', 'M4'],
        { M3: { value: 'A' }, M4: { value: 'B' } },
        'Test'
      );

      const decision = await humanArbiter.submitDecision(
        request.id,
        'user_123',
        'accept',
        'M3',
        undefined,
        'M3 analysis is more accurate',
        0.9
      );

      expect(decision).toBeDefined();
      expect(decision.decision).toBe('accept');
      expect(decision.selectedOutput).toBe('M3');
      expect(decision.confidence).toBe(0.9);
    });

    it('should retrieve submitted decision', async () => {
      const request = await humanArbiter.requestNegotiationArbitration(
        'task_3',
        ['M5', 'M6'],
        { M5: {}, M6: {} },
        'Test'
      );

      await humanArbiter.submitDecision(
        request.id,
        'user_456',
        'reject',
        undefined,
        undefined,
        'Both proposals need revision'
      );

      const decision = await humanArbiter.getDecision(request.id);
      expect(decision).toBeDefined();
      expect(decision?.decision).toBe('reject');
    });
  });

  describe('Quality Assessment', () => {
    it('should request quality assessment', async () => {
      const request = await humanArbiter.requestQualityAssessment(
        'task_4',
        'analysis_1',
        'M1',
        { insights: ['insight1', 'insight2'] },
        'Assess M1 analysis quality'
      );

      expect(request).toBeDefined();
      expect(request.type).toBe('quality_assessment');
      expect(request.agentIds).toContain('M1');
    });

    it('should submit quality feedback', async () => {
      const feedback = await humanArbiter.submitQualityFeedback(
        'task_5',
        'analysis_2',
        'M2',
        4,
        0.85,
        0.9,
        0.8,
        'Good analysis with minor issues'
      );

      expect(feedback).toBeDefined();
      expect(feedback.rating).toBe(4);
      expect(feedback.factAccuracy).toBe(0.85);
      expect(feedback.logicCoherence).toBe(0.9);
      expect(feedback.actionability).toBe(0.8);
    });

    it('should retrieve task feedback', async () => {
      await humanArbiter.submitQualityFeedback(
        'task_6',
        'analysis_3',
        'M3',
        5,
        0.95,
        0.95,
        0.9
      );

      const feedback = await humanArbiter.getTaskFeedback('task_6');
      expect(feedback.length).toBeGreaterThan(0);
      expect(feedback[0].rating).toBe(5);
    });
  });

  describe('Fact Verification', () => {
    it('should request fact verification', async () => {
      const request = await humanArbiter.requestFactVerification(
        'task_7',
        'M4',
        'Market size is $10B',
        ['source1', 'source2'],
        'Verify market size claim'
      );

      expect(request).toBeDefined();
      expect(request.type).toBe('fact_verification');
      expect(request.proposedOutputs.fact).toBe('Market size is $10B');
    });

    it('should submit fact verification result', async () => {
      const verification = await humanArbiter.submitFactVerification(
        'task_8',
        'M5',
        'Growth rate is 15% CAGR',
        true,
        'Verified against industry reports'
      );

      expect(verification).toBeDefined();
      expect(verification.verified).toBe(true);
      expect(verification.verificationDetails).toBe('Verified against industry reports');
    });

    it('should retrieve task verifications', async () => {
      await humanArbiter.submitFactVerification(
        'task_9',
        'M6',
        'Competitor has 30% market share',
        false,
        'Actual share is 25%'
      );

      const verifications = await humanArbiter.getTaskVerifications('task_9');
      expect(verifications.length).toBeGreaterThan(0);
      expect(verifications[0].verified).toBe(false);
    });
  });

  describe('Agent Performance', () => {
    it('should calculate agent performance score', async () => {
      // Submit multiple feedback entries
      await humanArbiter.submitQualityFeedback(
        'task_10',
        'analysis_4',
        'M1',
        5,
        0.9,
        0.85,
        0.8
      );

      await humanArbiter.submitQualityFeedback(
        'task_11',
        'analysis_5',
        'M1',
        4,
        0.8,
        0.9,
        0.85
      );

      const performance = await humanArbiter.calculateAgentPerformance('M1');

      expect(performance).toBeDefined();
      expect(performance.averageRating).toBe(4.5);
      expect(performance.feedbackCount).toBe(2);
      expect(performance.factAccuracy).toBeCloseTo(0.85, 1);
      expect(performance.logicCoherence).toBeCloseTo(0.875, 1);
    });

    it('should return zero performance for agent with no feedback', async () => {
      const performance = await humanArbiter.calculateAgentPerformance('M_unknown');

      expect(performance).toBeDefined();
      expect(performance.averageRating).toBe(0);
      expect(performance.feedbackCount).toBe(0);
    });
  });

  describe('Arbitration Statistics', () => {
    it('should calculate arbitration statistics', async () => {
      // Create multiple requests
      const req1 = await humanArbiter.requestNegotiationArbitration(
        'task_12',
        ['M3', 'M4'],
        { M3: {}, M4: {} },
        'Test 1'
      );

      const req2 = await humanArbiter.requestNegotiationArbitration(
        'task_13',
        ['M5', 'M6'],
        { M5: {}, M6: {} },
        'Test 2'
      );

      // Submit decision for first request
      await humanArbiter.submitDecision(
        req1.id,
        'user_789',
        'accept',
        'M3'
      );

      const stats = await humanArbiter.getArbitrationStats();

      expect(stats).toBeDefined();
      expect(stats.totalRequests).toBeGreaterThanOrEqual(2);
      expect(stats.resolvedRequests).toBeGreaterThanOrEqual(1);
      expect(stats.pendingRequests).toBeGreaterThanOrEqual(1);
      expect(stats.acceptanceRate).toBeGreaterThanOrEqual(0);
      expect(stats.acceptanceRate).toBeLessThanOrEqual(1);
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid request ID', async () => {
      const decision = await humanArbiter.getDecision('invalid_id');
      expect(decision).toBeNull();
    });

    it('should handle empty feedback list', async () => {
      const feedback = await humanArbiter.getTaskFeedback('nonexistent_task');
      expect(feedback).toBeDefined();
      expect(Array.isArray(feedback)).toBe(true);
      expect(feedback.length).toBe(0);
    });

    it('should handle empty verification list', async () => {
      const verifications = await humanArbiter.getTaskVerifications('nonexistent_task');
      expect(verifications).toBeDefined();
      expect(Array.isArray(verifications)).toBe(true);
      expect(verifications.length).toBe(0);
    });
  });

  describe('Data Persistence', () => {
    it('should persist arbitration request in global memory', async () => {
      const request = await humanArbiter.requestNegotiationArbitration(
        'task_14',
        ['M3'],
        { M3: {} },
        'Test persistence'
      );

      const stored = await globalMemory.getSessionContext(
        `arbiter_request_${request.id}`
      );

      expect(stored).toBeDefined();
      expect(stored.id).toBe(request.id);
    });

    it('should persist decision in global memory', async () => {
      const request = await humanArbiter.requestNegotiationArbitration(
        'task_15',
        ['M4'],
        { M4: {} },
        'Test'
      );

      const decision = await humanArbiter.submitDecision(
        request.id,
        'user_999',
        'accept',
        'M4'
      );

      const stored = await globalMemory.getSessionContext(
        `arbiter_decision_${request.id}`
      );

      expect(stored).toBeDefined();
      expect(stored.decision).toBe('accept');
    });
  });

  describe('Message Bus Integration', () => {
    it('should publish events when requests are created', async () => {
      let eventReceived = false;
      let eventPayload: any = null;

      messageBus.subscribe('arbiter:request_created', async (message) => {
        eventReceived = true;
        eventPayload = message.payload;
      });

      await humanArbiter.requestNegotiationArbitration(
        'task_16',
        ['M5'],
        { M5: {} },
        'Test event'
      );

      // Give async handler time to process
      await new Promise(resolve => setTimeout(resolve, 100));

      expect(eventReceived).toBe(true);
      expect(eventPayload).toBeDefined();
      expect(eventPayload.type).toBe('negotiation_conflict');
    });

    it('should publish events when decisions are made', async () => {
      let eventReceived = false;

      messageBus.subscribe('arbiter:decision_made', async () => {
        eventReceived = true;
      });

      const request = await humanArbiter.requestNegotiationArbitration(
        'task_17',
        ['M6'],
        { M6: {} },
        'Test'
      );

      await humanArbiter.submitDecision(
        request.id,
        'user_111',
        'accept',
        'M6'
      );

      await new Promise(resolve => setTimeout(resolve, 100));

      expect(eventReceived).toBe(true);
    });
  });
});
