/**
 * HumanArbiter Service
 * 
 * Manages human intervention points in multi-agent strategic analysis
 * Handles:
 * - Decision requests at critical analysis stages
 * - Multi-agent negotiation arbitration
 * - Analysis quality feedback and scoring
 * - Knowledge graph fact verification
 */

import { GlobalMemory } from './GlobalMemory';
import { MessageBus } from './MessageBus';

export interface ArbiterRequest {
  id: string;
  taskId: string;
  type: 'negotiation_conflict' | 'quality_assessment' | 'fact_verification' | 'decision_point';
  agentIds: string[];
  proposedOutputs: Record<string, any>;
  context: string;
  timestamp: number;
  status: 'pending' | 'resolved' | 'escalated';
}

export interface ArbiterDecision {
  requestId: string;
  taskId: string;
  decidedBy: string; // user ID
  decision: 'accept' | 'reject' | 'modify' | 'escalate';
  selectedOutput?: string; // agentId of selected output
  modifiedOutput?: any;
  reasoning: string;
  confidence: number; // 0-1
  timestamp: number;
}

export interface QualityFeedback {
  taskId: string;
  analysisId: string;
  agentId: string;
  rating: number; // 0-5
  comments: string;
  factAccuracy: number; // 0-1
  logicCoherence: number; // 0-1
  actionability: number; // 0-1
  timestamp: number;
}

export interface FactVerification {
  id: string;
  taskId: string;
  agentId: string;
  fact: string;
  sources: string[];
  verified: boolean;
  verificationDetails: string;
  timestamp: number;
}

export class HumanArbiter {
  private globalMemory: GlobalMemory;
  private messageBus: MessageBus;
  private pendingRequests: Map<string, ArbiterRequest> = new Map();
  private decisions: Map<string, ArbiterDecision> = new Map();
  private feedback: Map<string, QualityFeedback> = new Map();
  private verifications: Map<string, FactVerification> = new Map();

  constructor(globalMemory: GlobalMemory, messageBus: MessageBus) {
    this.globalMemory = globalMemory;
    this.messageBus = messageBus;
  }

  /**
   * Create a negotiation conflict arbitration request
   */
  async requestNegotiationArbitration(
    taskId: string,
    agentIds: string[],
    proposedOutputs: Record<string, any>,
    context: string
  ): Promise<ArbiterRequest> {
    const request: ArbiterRequest = {
      id: `arbiter_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      taskId,
      type: 'negotiation_conflict',
      agentIds,
      proposedOutputs,
      context,
      timestamp: Date.now(),
      status: 'pending',
    };

    this.pendingRequests.set(request.id, request);

    // Store in global memory for persistence
    await this.globalMemory.setSessionContext(
      `arbiter_request_${request.id}`,
      request as any
    );

    // Publish event
    this.messageBus.publish({
      type: 'arbiter:request_created',
      payload: {
        requestId: request.id,
        taskId,
        type: request.type,
      },
    } as any);

    console.log(`[HumanArbiter] Created negotiation arbitration request: ${request.id}`);
    return request;
  }

  /**
   * Request quality assessment feedback
   */
  async requestQualityAssessment(
    taskId: string,
    analysisId: string,
    agentId: string,
    analysisContent: any,
    context: string
  ): Promise<ArbiterRequest> {
    const request: ArbiterRequest = {
      id: `arbiter_qa_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      taskId,
      type: 'quality_assessment',
      agentIds: [agentId],
      proposedOutputs: { [agentId]: analysisContent },
      context,
      timestamp: Date.now(),
      status: 'pending',
    };

    this.pendingRequests.set(request.id, request);

    await this.globalMemory.setSessionContext(
      `arbiter_request_${request.id}`,
      request as any
    );

    this.messageBus.publish({
      type: 'arbiter:quality_assessment_requested',
      payload: {
        requestId: request.id,
        taskId,
        agentId,
      },
    } as any);

    console.log(`[HumanArbiter] Created quality assessment request: ${request.id}`);
    return request;
  }

  /**
   * Request fact verification
   */
  async requestFactVerification(
    taskId: string,
    agentId: string,
    fact: string,
    sources: string[],
    context: string
  ): Promise<ArbiterRequest> {
    const request: ArbiterRequest = {
      id: `arbiter_fv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      taskId,
      type: 'fact_verification',
      agentIds: [agentId],
      proposedOutputs: { fact, sources },
      context,
      timestamp: Date.now(),
      status: 'pending',
    };

    this.pendingRequests.set(request.id, request);

    await this.globalMemory.setSessionContext(
      `arbiter_request_${request.id}`,
      request as any
    );

    this.messageBus.publish({
      type: 'arbiter:fact_verification_requested',
      payload: {
        requestId: request.id,
        taskId,
        agentId,
        fact,
      },
    } as any);

    console.log(`[HumanArbiter] Created fact verification request: ${request.id}`);
    return request;
  }

  /**
   * Submit human decision on arbitration request
   */
  async submitDecision(
    requestId: string,
    decidedBy: string,
    decision: 'accept' | 'reject' | 'modify' | 'escalate',
    selectedOutput?: string,
    modifiedOutput?: any,
    reasoning?: string,
    confidence?: number
  ): Promise<ArbiterDecision> {
    const request = this.pendingRequests.get(requestId);
    if (!request) {
      throw new Error(`Arbitration request not found: ${requestId}`);
    }

    const arbitrationDecision: ArbiterDecision = {
      requestId,
      taskId: request.taskId,
      decidedBy,
      decision,
      selectedOutput,
      modifiedOutput,
      reasoning: reasoning || '',
      confidence: confidence || 0.8,
      timestamp: Date.now(),
    };

    this.decisions.set(requestId, arbitrationDecision);

    // Update request status
    request.status = 'resolved';
    await this.globalMemory.setSessionContext(
      `arbiter_request_${requestId}`,
      request as any
    );

    // Store decision
    await this.globalMemory.setSessionContext(
      `arbiter_decision_${requestId}`,
      arbitrationDecision as any
    );

    // Publish event
    this.messageBus.publish({
      type: 'arbiter:decision_made',
      payload: {
        requestId,
        taskId: request.taskId,
        decision,
        decidedBy,
      },
    } as any);

    console.log(`[HumanArbiter] Decision submitted for request ${requestId}: ${decision}`);
    return arbitrationDecision;
  }

  /**
   * Submit quality feedback
   */
  async submitQualityFeedback(
    taskId: string,
    analysisId: string,
    agentId: string,
    rating: number,
    factAccuracy: number,
    logicCoherence: number,
    actionability: number,
    comments?: string
  ): Promise<QualityFeedback> {
    const feedback: QualityFeedback = {
      taskId,
      analysisId,
      agentId,
      rating,
      comments: comments || '',
      factAccuracy,
      logicCoherence,
      actionability,
      timestamp: Date.now(),
    };

    const feedbackId = `feedback_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.feedback.set(feedbackId, feedback);

    await this.globalMemory.setSessionContext(
      `quality_feedback_${feedbackId}`,
      feedback as any
    );

    this.messageBus.publish({
      type: 'arbiter:feedback_submitted',
      payload: {
        taskId,
        agentId,
        rating,
      },
    } as any);

    console.log(`[HumanArbiter] Quality feedback submitted for ${agentId}: rating ${rating}`);
    return feedback;
  }

  /**
   * Submit fact verification result
   */
  async submitFactVerification(
    taskId: string,
    agentId: string,
    fact: string,
    verified: boolean,
    verificationDetails: string
  ): Promise<FactVerification> {
    const verification: FactVerification = {
      id: `verification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      taskId,
      agentId,
      fact,
      sources: [],
      verified,
      verificationDetails,
      timestamp: Date.now(),
    };

    this.verifications.set(verification.id, verification);

    await this.globalMemory.setSessionContext(
      `fact_verification_${verification.id}`,
      verification as any
    );

    this.messageBus.publish({
      type: 'arbiter:fact_verified',
      payload: {
        taskId,
        agentId,
        fact,
        verified,
      },
    } as any);

    console.log(`[HumanArbiter] Fact verification submitted: ${fact} - ${verified ? 'verified' : 'rejected'}`);
    return verification;
  }

  /**
   * Get pending arbitration requests
   */
  async getPendingRequests(taskId?: string): Promise<ArbiterRequest[]> {
    const requests = Array.from(this.pendingRequests.values());
    
    if (taskId) {
      return requests.filter((r: ArbiterRequest) => r.taskId === taskId && r.status === 'pending');
    }
    
    return requests.filter((r: ArbiterRequest) => r.status === 'pending');
  }

  /**
   * Get decision for a request
   */
  async getDecision(requestId: string): Promise<ArbiterDecision | null> {
    return this.decisions.get(requestId) || null;
  }

  /**
   * Get all feedback for a task
   */
  async getTaskFeedback(taskId: string): Promise<QualityFeedback[]> {
    return Array.from(this.feedback.values()).filter((f: QualityFeedback) => f.taskId === taskId);
  }

  /**
   * Get all verifications for a task
   */
  async getTaskVerifications(taskId: string): Promise<FactVerification[]> {
    return Array.from(this.verifications.values()).filter((v: FactVerification) => v.taskId === taskId);
  }

  /**
   * Calculate agent performance score based on feedback
   */
  async calculateAgentPerformance(agentId: string): Promise<{
    averageRating: number;
    factAccuracy: number;
    logicCoherence: number;
    actionability: number;
    feedbackCount: number;
  }> {
    const agentFeedback = Array.from(this.feedback.values()).filter(
      f => f.agentId === agentId
    );

    if (agentFeedback.length === 0) {
      return {
        averageRating: 0,
        factAccuracy: 0,
        logicCoherence: 0,
        actionability: 0,
        feedbackCount: 0,
      };
    }

    const avgRating = agentFeedback.reduce((sum, f) => sum + f.rating, 0) / agentFeedback.length;
    const avgFactAccuracy = agentFeedback.reduce((sum, f) => sum + f.factAccuracy, 0) / agentFeedback.length;
    const avgLogicCoherence = agentFeedback.reduce((sum, f) => sum + f.logicCoherence, 0) / agentFeedback.length;
    const avgActionability = agentFeedback.reduce((sum, f) => sum + f.actionability, 0) / agentFeedback.length;

    return {
      averageRating: avgRating,
      factAccuracy: avgFactAccuracy,
      logicCoherence: avgLogicCoherence,
      actionability: avgActionability,
      feedbackCount: agentFeedback.length,
    };
  }

  /**
   * Get arbitration statistics
   */
  async getArbitrationStats(): Promise<{
    totalRequests: number;
    resolvedRequests: number;
    pendingRequests: number;
    acceptanceRate: number;
    averageDecisionTime: number;
  }> {
    const allRequests = Array.from(this.pendingRequests.values());
    const resolved = allRequests.filter(r => r.status === 'resolved');
    const pending = allRequests.filter(r => r.status === 'pending');

    const acceptedDecisions = Array.from(this.decisions.values()).filter(
      d => d.decision === 'accept'
    ).length;

    const totalDecisions = this.decisions.size;
    const acceptanceRate = totalDecisions > 0 ? acceptedDecisions / totalDecisions : 0;

    const decisionTimes = resolved.map(r => {
      const decision = this.decisions.get(r.id);
      return decision ? decision.timestamp - r.timestamp : 0;
    });

    const avgDecisionTime = decisionTimes.length > 0
      ? decisionTimes.reduce((a, b) => a + b, 0) / decisionTimes.length
      : 0;

    return {
      totalRequests: allRequests.length,
      resolvedRequests: resolved.length,
      pendingRequests: pending.length,
      acceptanceRate,
      averageDecisionTime: avgDecisionTime,
    };
  }
}
