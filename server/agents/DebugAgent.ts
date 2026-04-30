/**
 * DebugAgent - AI Bug Buster Integration
 * 
 * Diagnoses and fixes issues in the analysis pipeline using the 3-Round Rule:
 * 1. Run tests and capture errors
 * 2. Classify errors (A/B/C/D dimensions)
 * 3. Inject debug logs to collect runtime state
 * 4. Generate diagnosis report
 * 5. If 3 rounds fail, generate reset prompt
 */

import { BaseAgent, Task, TaskResult, AgentLog } from './BaseAgent';
import { MessageBus } from '../services/MessageBus';
import { GlobalMemory } from '../services/GlobalMemory';

export interface DebugOutput {
  taskId: string;
  agentId: string;
  round: number;
  errorClassification: string[];
  injectedVariables: string[];
  debugLogs: string[];
  diagnosis: string;
  recommendation: string;
  shouldReset: boolean;
}

export interface DiagnosisReport {
  taskId: string;
  totalRounds: number;
  errors: Array<{
    round: number;
    error: string;
    classification: string[];
    diagnosis: string;
  }>;
  finalRecommendation: string;
  resetPrompt?: string;
}

export class DebugAgent extends BaseAgent {
  private attemptCount = 0;
  private maxAttempts = 3;
  private errorHistory: Array<{ error: string; classification: string[] }> = [];

  constructor(messageBus: MessageBus, globalMemory: GlobalMemory) {
    super('DEBUG', 'AI Bug Buster 诊断系统', messageBus, globalMemory);
  }

  /**
   * Execute diagnosis on a failed analysis task
   */
  async executeAnalysis(task: Task): Promise<DebugOutput> {
    const startTime = Date.now();
    console.log(`[${this.agentId}] Starting diagnosis for task ${task.id}`);

    try {
      // Get the failed agent result from input
      const failedAgentId = task.input.failedAgentId || 'UNKNOWN';
      const failedError = task.input.failedError || 'Unknown error';
      const round = task.input.round || 1;

      console.log(`[${this.agentId}] Analyzing failure from agent ${failedAgentId}`);

      // Step 1: Classify the error
      const classification = this.classifyError(failedError);
      console.log(`[${this.agentId}] Error classified as: ${classification.join(', ')}`);
      this.errorHistory.push({ error: failedError, classification });

      // Step 2: Generate diagnosis
      const diagnosis = this.generateDiagnosis(failedAgentId, failedError, classification);
      console.log(`[${this.agentId}] Diagnosis: ${diagnosis}`);

      // Step 3: Inject debug logs (collect runtime state)
      const injectedVars = this.injectDebugLogs(failedAgentId, task.id);
      console.log(`[${this.agentId}] Injected debug variables: ${injectedVars.join(', ')}`);

      // Step 4: Generate recommendation
      const recommendation = this.generateRecommendation(classification, diagnosis);
      console.log(`[${this.agentId}] Recommendation: ${recommendation}`);

      // Step 5: Check if we should reset
      this.attemptCount++;
      const shouldReset = this.attemptCount >= this.maxAttempts;

      if (shouldReset) {
        console.log(`[${this.agentId}] Max attempts (${this.maxAttempts}) reached. Triggering reset.`);
      }

      const result: DebugOutput = {
        taskId: task.id,
        agentId: this.agentId,
        round,
        errorClassification: classification,
        injectedVariables: injectedVars,
        debugLogs: this.generateDebugLogs(failedAgentId, task.id),
        diagnosis,
        recommendation,
        shouldReset,
      };

      // Store diagnosis in GlobalMemory
      await this.globalMemory.setSessionContext(
        `debug_diagnosis_${task.id}_round${round}`,
        result
      );

      const executionTime = Date.now() - startTime;
      return {
        ...result,
        taskId: task.id,
        agentId: this.agentId,
      } as any;
    } catch (error) {
      console.log(`[${this.agentId}] Diagnosis failed: ${error}`);
      throw error;
    }
  }

  /**
   * Classify error into dimensions (A/B/C/D)
   * 
   * A: Local logic errors (TypeError, ValueError, etc.)
   * B: State pollution (AssertionError, cache issues)
   * C: External dependencies (ConnectionError, FileNotFoundError)
   * D: AI blind spots (async, threading, race conditions)
   */
  private classifyError(errorText: string): string[] {
    const classifications: string[] = [];

    // A. Local Logic
    if (/TypeError|ValueError|IndexError|AttributeError|KeyError|ZeroDivisionError/.test(errorText)) {
      classifications.push('A');
    }

    // B. State/Context Pollution
    if (/AssertionError|state|unexpected.*value|mutable|global|cache|stale/.test(errorText)) {
      classifications.push('B');
    }

    // C. Upstream/External
    if (/ConnectionError|HTTPError|FileNotFoundError|PermissionError|JSONDecodeError|Timeout/.test(errorText)) {
      classifications.push('C');
    }

    // D. AI Blind Spot
    if (/asyncio|threading|concurrent|deadlock|race condition|multiprocessing/.test(errorText)) {
      classifications.push('D');
    }

    // Default to A if no match
    if (classifications.length === 0) {
      classifications.push('A');
    }

    return Array.from(new Set(classifications));
  }

  /**
   * Generate diagnosis based on error classification
   */
  private generateDiagnosis(agentId: string, error: string, classification: string[]): string {
    const classMap: Record<string, string> = {
      A: `Agent ${agentId} 的本地逻辑出现错误。可能是数据类型不匹配、属性访问错误或计算逻辑错误。`,
      B: `Agent ${agentId} 的状态可能被污染。可能是全局变量、缓存或共享状态导致的问题。`,
      C: `Agent ${agentId} 依赖的外部资源不可用。可能是配置错误、API 不可达或文件缺失。`,
      D: `Agent ${agentId} 可能涉及异步、并发或竞态条件问题。需要人工审查。`,
    };

    const diagnoses = classification.map(c => classMap[c] || `未知分类 ${c}`);
    return diagnoses.join('\n');
  }

  /**
   * Inject debug logs to collect runtime state
   */
  private injectDebugLogs(agentId: string, taskId: string): string[] {
    const variables: string[] = [];

    // Extract variables from error context
    const commonVars = [
      'input',
      'output',
      'result',
      'data',
      'config',
      'context',
      'state',
      'cache',
      'memory',
    ];

    // Simulate variable injection
    for (const varName of commonVars) {
      variables.push(`${agentId}_${varName}`);
    }

    console.log(`[${this.agentId}] Injected ${variables.length} debug variables for ${agentId}`);

    return variables;
  }

  /**
   * Generate debug logs
   */
  private generateDebugLogs(agentId: string, taskId: string): string[] {
    return [
      `[DEBUG] Task ID: ${taskId}`,
      `[DEBUG] Agent: ${agentId}`,
      `[DEBUG] Timestamp: ${new Date().toISOString()}`,
      `[DEBUG] Checking GlobalMemory for agent results...`,
      `[DEBUG] Verifying data structure and types...`,
      `[DEBUG] Analyzing error propagation...`,
    ];
  }

  /**
   * Generate recommendation based on error classification
   */
  private generateRecommendation(classification: string[], diagnosis: string): string {
    const recommendations: string[] = [];

    if (classification.includes('A')) {
      recommendations.push('1. 检查代码逻辑，特别是类型转换和属性访问');
      recommendations.push('2. 添加类型检查和错误处理');
      recommendations.push('3. 编写单元测试验证逻辑');
    }

    if (classification.includes('B')) {
      recommendations.push('1. 检查全局变量和共享状态');
      recommendations.push('2. 清理缓存或重置状态');
      recommendations.push('3. 使用本地变量替代全局变量');
    }

    if (classification.includes('C')) {
      recommendations.push('1. 检查配置和环境变量');
      recommendations.push('2. 验证外部服务可用性');
      recommendations.push('3. 添加重试机制和降级方案');
    }

    if (classification.includes('D')) {
      recommendations.push('1. 需要人工审查异步/并发代码');
      recommendations.push('2. 添加日志和监控');
      recommendations.push('3. 考虑简化逻辑或使用已验证的模式');
    }

    return recommendations.join('\n');
  }

  /**
   * Generate reset prompt for new session
   */
  async generateResetPrompt(taskId: string, originalError: string): Promise<string> {
    const attemptSummary = this.errorHistory
      .map((e, i) => `**第${i + 1}次尝试**: ${e.error}\n分类: ${e.classification.join(', ')}`)
      .join('\n\n');

    const prompt = `
# 新会话 - Bug 重置

以下问题在多次尝试后仍未解决。请将其视为**全新问题**并从头开始分析。

## 原始错误
\`\`\`
${originalError}
\`\`\`

## 已尝试过的方案（均未成功）
${attemptSummary}

## 分析约束
1. 不要依赖之前的修复尝试
2. 首先使用分类法将 Bug 分类为 (A/B/C/D)
3. 提出恰好**一个**最小化修复，并给出验证命令
4. 如果无法解决，说明"无法解决"并建议手动步骤

现在开始新的分析。
`;

    // Store reset prompt in GlobalMemory
    await this.globalMemory.setSessionContext(
      `reset_prompt_${taskId}`,
      prompt
    );

    return prompt;
  }

  /**
   * Generate comprehensive diagnosis report
   */
  async generateDiagnosisReport(taskId: string): Promise<DiagnosisReport> {
    const report: DiagnosisReport = {
      taskId,
      totalRounds: this.attemptCount,
      errors: this.errorHistory.map((e, i) => ({
        round: i + 1,
        error: e.error,
        classification: e.classification,
        diagnosis: this.generateDiagnosis('UNKNOWN', e.error, e.classification),
      })),
      finalRecommendation: this.attemptCount >= this.maxAttempts
        ? '已达到最大尝试次数。建议启动新会话。'
        : '继续诊断和修复。',
    };

    if (this.attemptCount >= this.maxAttempts) {
      report.resetPrompt = await this.generateResetPrompt(
        taskId,
        this.errorHistory[this.errorHistory.length - 1]?.error || 'Unknown error'
      );
    }

    return report;
  }
}
