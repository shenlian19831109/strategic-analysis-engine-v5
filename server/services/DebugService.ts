/**
 * DebugService - Manages the 3-Round debugging workflow
 * 
 * Integrates DebugAgent with the analysis pipeline to diagnose and fix issues
 */

import { DebugAgent, DebugOutput, DiagnosisReport } from '../agents/DebugAgent';
import { MessageBus } from './MessageBus';
import { GlobalMemory } from './GlobalMemory';

export interface DebugRequest {
  taskId: string;
  failedAgentId: string;
  failedError: string;
  round: number;
}

export interface DebugResult {
  taskId: string;
  round: number;
  diagnosis: string;
  recommendation: string;
  shouldReset: boolean;
  resetPrompt?: string;
}

export class DebugService {
  private debugAgent: DebugAgent;
  private debugHistory: Map<string, DebugResult[]> = new Map();

  constructor(
    private messageBus: MessageBus,
    private globalMemory: GlobalMemory
  ) {
    this.debugAgent = new DebugAgent(messageBus, globalMemory);
  }

  /**
   * Diagnose a failed analysis task
   */
  async diagnose(request: DebugRequest): Promise<DebugResult> {
    console.log(`[DebugService] Diagnosing task ${request.taskId}, round ${request.round}`);

    try {
      // Execute diagnosis
      const debugOutput = await this.debugAgent.executeAnalysis({
        id: request.taskId,
        input: {
          failedAgentId: request.failedAgentId,
          failedError: request.failedError,
          round: request.round,
        },
        status: 'running',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const result: DebugResult = {
        taskId: request.taskId,
        round: request.round,
        diagnosis: debugOutput.diagnosis,
        recommendation: debugOutput.recommendation,
        shouldReset: debugOutput.shouldReset,
      };

      // If should reset, generate reset prompt
      if (debugOutput.shouldReset) {
        result.resetPrompt = await this.debugAgent.generateResetPrompt(
          request.taskId,
          request.failedError
        );
      }

      // Store in history
      if (!this.debugHistory.has(request.taskId)) {
        this.debugHistory.set(request.taskId, []);
      }
      this.debugHistory.get(request.taskId)!.push(result);

      // Store in GlobalMemory
      await this.globalMemory.setSessionContext(
        `debug_result_${request.taskId}_round${request.round}`,
        result
      );

      return result;
    } catch (error) {
      console.error(`[DebugService] Diagnosis failed: ${error}`);
      throw error;
    }
  }

  /**
   * Get debug history for a task
   */
  async getDebugHistory(taskId: string): Promise<DebugResult[]> {
    return this.debugHistory.get(taskId) || [];
  }

  /**
   * Generate comprehensive diagnosis report
   */
  async generateReport(taskId: string): Promise<DiagnosisReport> {
    console.log(`[DebugService] Generating diagnosis report for task ${taskId}`);

    const report = await this.debugAgent.generateDiagnosisReport(taskId);
    
    // Store report in GlobalMemory
    await this.globalMemory.setSessionContext(
      `diagnosis_report_${taskId}`,
      report
    );

    return report;
  }

  /**
   * Check if analysis needs debugging
   */
  async shouldDebug(taskId: string, agentId: string): Promise<boolean> {
    try {
      // Check if agent result exists in GlobalMemory
      const result = await this.globalMemory.getSessionContext(
        `task_result_${taskId}_${agentId}`
      );

      // If result is null or empty, we should debug
      if (!result || Object.keys(result).length === 0) {
        console.log(`[DebugService] Agent ${agentId} returned empty result, needs debugging`);
        return true;
      }

      return false;
    } catch (error) {
      console.error(`[DebugService] Error checking debug status: ${error}`);
      return true; // Default to debug if error
    }
  }

  /**
   * Validate agent output structure
   */
  validateAgentOutput(agentId: string, output: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check if output is an object
    if (!output || typeof output !== 'object') {
      errors.push(`Output is not an object: ${typeof output}`);
      return { valid: false, errors };
    }

    // Check required fields based on agent type
    const requiredFields: Record<string, string[]> = {
      M1: ['customerNeeds', 'marketOpportunities', 'painPoints', 'delightPoints'],
      M2: ['pestelAnalysis', 'porterAnalysis', 'trendPredictions'],
      M3: ['valueChainAnalysis', 'internalCapabilities'],
      M4: ['competitiveAnalysis', 'benchmarks'],
      M5: ['strategicOptions', 'recommendations'],
      M6: ['implementationPlan', 'roadmap'],
    };

    const fields = requiredFields[agentId] || [];
    for (const field of fields) {
      if (!(field in output)) {
        errors.push(`Missing required field: ${field}`);
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Inject debug logs into analysis
   */
  async injectDebugLogs(taskId: string, agentId: string): Promise<string[]> {
    console.log(`[DebugService] Injecting debug logs for ${agentId} in task ${taskId}`);

    const logs: string[] = [
      `[DEBUG] Task: ${taskId}`,
      `[DEBUG] Agent: ${agentId}`,
      `[DEBUG] Timestamp: ${new Date().toISOString()}`,
      `[DEBUG] Checking GlobalMemory...`,
      `[DEBUG] Validating output structure...`,
      `[DEBUG] Analyzing data flow...`,
    ];

    // Store logs in GlobalMemory
    await this.globalMemory.setSessionContext(
      `debug_logs_${taskId}_${agentId}`,
      logs
    );

    return logs;
  }

  /**
   * Get debug logs for a specific agent
   */
  async getDebugLogs(taskId: string, agentId: string): Promise<string[]> {
    try {
      const logs = await this.globalMemory.getSessionContext(
        `debug_logs_${taskId}_${agentId}`
      );
      return logs || [];
    } catch (error) {
      console.error(`[DebugService] Error retrieving debug logs: ${error}`);
      return [];
    }
  }

  /**
   * Reset debug state for a task
   */
  async reset(taskId: string): Promise<void> {
    console.log(`[DebugService] Resetting debug state for task ${taskId}`);
    this.debugHistory.delete(taskId);
  }
}
