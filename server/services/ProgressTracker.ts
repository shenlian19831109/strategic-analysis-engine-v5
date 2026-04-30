/**
 * ProgressTracker - Real-time agent analysis progress tracking
 * 
 * Provides:
 * - Tracking of agent execution steps
 * - Real-time progress message broadcasting
 * - Step-by-step analysis visibility
 */

export interface ProgressStep {
  agentId: string;
  stepNumber: number;
  stepName: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number; // 0-100
  description: string;
  timestamp: number;
  data?: any; // Intermediate results
  error?: string;
}

export interface AgentProgress {
  agentId: string;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  overallProgress: number; // 0-100
  currentStep: number;
  totalSteps: number;
  steps: ProgressStep[];
  startTime?: number;
  endTime?: number;
  error?: string;
}

export class ProgressTracker {
  private agentProgress: Map<string, AgentProgress> = new Map();
  private taskProgress: Map<string, Map<string, AgentProgress>> = new Map();
  private subscribers: Map<string, Set<(progress: AgentProgress) => void>> = new Map();

  /**
   * Initialize tracking for a task
   */
  initializeTask(taskId: string): void {
    this.taskProgress.set(taskId, new Map());
  }

  /**
   * Initialize agent tracking for a task
   */
  initializeAgent(taskId: string, agentId: string, name: string, totalSteps: number): void {
    const taskAgents = this.taskProgress.get(taskId);
    if (!taskAgents) {
      this.initializeTask(taskId);
    }

    const agentProgress: AgentProgress = {
      agentId,
      name,
      status: 'pending',
      overallProgress: 0,
      currentStep: 0,
      totalSteps,
      steps: [],
      startTime: Date.now(),
    };

    this.taskProgress.get(taskId)!.set(agentId, agentProgress);
    this.notifySubscribers(taskId, agentId, agentProgress);
  }

  /**
   * Record a step execution
   */
  recordStep(
    taskId: string,
    agentId: string,
    stepNumber: number,
    stepName: string,
    status: 'pending' | 'running' | 'completed' | 'failed',
    description: string,
    data?: any,
    error?: string
  ): void {
    const taskAgents = this.taskProgress.get(taskId);
    if (!taskAgents) return;

    const agentProgress = taskAgents.get(agentId);
    if (!agentProgress) return;

    const step: ProgressStep = {
      agentId,
      stepNumber,
      stepName,
      status,
      progress: status === 'completed' ? 100 : status === 'running' ? 50 : 0,
      description,
      timestamp: Date.now(),
      data,
      error,
    };

    // Update or add step
    const existingStepIndex = agentProgress.steps.findIndex(s => s.stepNumber === stepNumber);
    if (existingStepIndex >= 0) {
      agentProgress.steps[existingStepIndex] = step;
    } else {
      agentProgress.steps.push(step);
    }

    // Update agent status
    agentProgress.currentStep = stepNumber;
    agentProgress.status = status === 'failed' ? 'failed' : status;
    agentProgress.overallProgress = Math.round((stepNumber / agentProgress.totalSteps) * 100);

    if (status === 'completed' && stepNumber === agentProgress.totalSteps) {
      agentProgress.status = 'completed';
      agentProgress.overallProgress = 100;
      agentProgress.endTime = Date.now();
    }

    this.notifySubscribers(taskId, agentId, agentProgress);
  }

  /**
   * Get current progress for an agent
   */
  getAgentProgress(taskId: string, agentId: string): AgentProgress | undefined {
    return this.taskProgress.get(taskId)?.get(agentId);
  }

  /**
   * Get all agent progress for a task
   */
  getTaskProgress(taskId: string): AgentProgress[] {
    const taskAgents = this.taskProgress.get(taskId);
    if (!taskAgents) return [];
    return Array.from(taskAgents.values());
  }

  /**
   * Subscribe to progress updates
   */
  subscribe(taskId: string, agentId: string, callback: (progress: AgentProgress) => void): () => void {
    const key = `${taskId}:${agentId}`;
    if (!this.subscribers.has(key)) {
      this.subscribers.set(key, new Set());
    }
    this.subscribers.get(key)!.add(callback);

    // Return unsubscribe function
    return () => {
      this.subscribers.get(key)?.delete(callback);
    };
  }

  /**
   * Notify all subscribers of progress update
   */
  private notifySubscribers(taskId: string, agentId: string, progress: AgentProgress): void {
    const key = `${taskId}:${agentId}`;
    const callbacks = this.subscribers.get(key);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(progress);
        } catch (error) {
          console.error('Error in progress subscriber:', error);
        }
      });
    }
  }

  /**
   * Clean up task tracking
   */
  cleanupTask(taskId: string): void {
    this.taskProgress.delete(taskId);
    // Clean up subscribers
    const keysToDelete = Array.from(this.subscribers.keys()).filter(key => key.startsWith(`${taskId}:`));
    keysToDelete.forEach(key => this.subscribers.delete(key));
  }
}

// Singleton instance
export const progressTracker = new ProgressTracker();
